import { isObj } from '../core/stored';
import { callClaude, ClaudeError, getClaude, textOf, type ClaudeModel } from './claude';
import type { InkImage } from './inkImage';

export type IssueCategory =
  'letter_shape' | 'dots' | 'joining' | 'proportion' | 'baseline' | 'spacing' | 'spelling' | 'grammar' | 'word_choice' | 'other';

export interface AuditIssue {
  category: IssueCategory;
  severity: 'minor' | 'major';
  written: string;
  expected: string;
  explanation: string;
  letters: string[];
  /** [x1, y1, x2, y2] in image pixels, or empty */
  box: number[];
}

export interface AuditResult {
  legible: boolean;
  transcription: string;
  corrected: string;
  /** The corrected text with full vowel marks, used only for speech */
  vocalized: string;
  translation: string;
  summary: string;
  strengths: string[];
  issues: AuditIssue[];
  practice: { letters: string[]; words: { text: string; vocalized: string }[] };
  recurring: { pattern: string; status: 'improved' | 'still_present' | 'not_tested' }[];
}

export const CATEGORY_LABEL: Record<IssueCategory, string> = {
  letter_shape: 'Letter shape',
  dots: 'Dots',
  joining: 'Joining',
  proportion: 'Size',
  baseline: 'Baseline',
  spacing: 'Spacing',
  spelling: 'Spelling',
  grammar: 'Grammar',
  word_choice: 'Word choice',
  other: 'Other',
};

const SYSTEM = `You review handwriting from an adult learner of Arabic (Modern Standard Arabic) who writes with a pen on a tablet. You get one image of their page: dark ink on white, with light gray horizontal lines that mark the notebook baselines. The gray lines are not ink.

Do the following:
1. Transcribe exactly what is written, as written, including wrong letters, missing or extra dots, and misspellings. Do not fix anything in the transcription. Write ؟ for a letter you cannot read. Separate lines with a newline.
2. Write the corrected text: what the learner most likely meant, in correct MSA spelling and grammar, without vowel marks, the way it would normally be written. If they told you what they meant, use it as a guide, and correct it if it is itself wrong. Also give the same corrected text fully vowelled (every letter with its harakat, including case endings where they are pronounced) for a text-to-speech voice to read aloud.
3. Translate the corrected text into plain English.
4. List the issues, most important first, one per mistake. Cover handwriting (letter shapes, dots, joining between letters, proportions, sitting on the baseline, spacing between words) and language (spelling, grammar, word choice). Handwriting legitimately differs from print: two dots written as a short dash, three dots as a caret, and simplified forms of kāf and hāʾ are normal, so do not flag them.
5. For each issue give a bounding box around the mistake as [x1, y1, x2, y2] in pixel coordinates of this image, origin at the top left. Use an empty array when the issue has no single place, such as a missing word.
6. For each issue, list the Arabic letters involved (single letters, for example ت), or an empty array for issues that are not about specific letters.
7. Name what they did well in one or two short points. Only real strengths.
8. Suggest practice: up to 4 single Arabic letters and up to 4 short Arabic words that target the issues, each word also fully vowelled for speech. Leave them empty if there is nothing to practice.
9. If recurring issues from earlier sessions are listed, report for each one whether it is improved, still present, or not tested by this page. Copy each pattern text exactly.

Write explanations in plain English, short, addressed to the learner as "you". Be direct and honest; do not inflate praise. If the image has no legible Arabic, set legible to false, say so in the summary, and return empty lists.`;

const str = { type: 'string' };
const strArr = { type: 'array', items: { type: 'string' } };

const SCHEMA = {
  type: 'object',
  properties: {
    legible: { type: 'boolean' },
    transcription: str,
    corrected: str,
    vocalized: { type: 'string', description: 'The corrected text with full harakat, for text-to-speech' },
    translation: str,
    summary: str,
    strengths: strArr,
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string', enum: Object.keys(CATEGORY_LABEL) },
          severity: { type: 'string', enum: ['minor', 'major'] },
          written: str,
          expected: str,
          explanation: str,
          letters: strArr,
          box: { type: 'array', items: { type: 'number' }, description: '[x1, y1, x2, y2] in image pixels, or empty' },
        },
        required: ['category', 'severity', 'written', 'expected', 'explanation', 'letters', 'box'],
        additionalProperties: false,
      },
    },
    practice: {
      type: 'object',
      properties: {
        letters: strArr,
        words: {
          type: 'array',
          items: {
            type: 'object',
            properties: { text: str, vocalized: str },
            required: ['text', 'vocalized'],
            additionalProperties: false,
          },
        },
      },
      required: ['letters', 'words'],
      additionalProperties: false,
    },
    recurring: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          pattern: str,
          status: { type: 'string', enum: ['improved', 'still_present', 'not_tested'] },
        },
        required: ['pattern', 'status'],
        additionalProperties: false,
      },
    },
  },
  required: [
    'legible',
    'transcription',
    'corrected',
    'vocalized',
    'translation',
    'summary',
    'strengths',
    'issues',
    'practice',
    'recurring',
  ],
  additionalProperties: false,
};

const ARABIC_LETTER = /^[\u0621-\u064A]$/;
const HARAKAT = /[\u064B-\u0652\u0670]/g;
const ARABIC_WORD = /^[\u0621-\u0652\u0670]{1,14}$/;

const arr = <T>(v: unknown, f: (x: unknown) => x is T): T[] => (Array.isArray(v) ? v.filter(f) : []);
const isStr = (x: unknown): x is string => typeof x === 'string';

/** Validate and clean Claude's JSON. Exported for tests. */
export function sanitizeAudit(raw: Record<string, unknown>, img: Pick<InkImage, 'width' | 'height'>): AuditResult {
  const issues = arr(raw.issues, (x): x is Record<string, unknown> => !!x && typeof x === 'object').map((i): AuditIssue => {
    let box = arr(i.box, (n): n is number => typeof n === 'number' && Number.isFinite(n));
    if (box.length !== 4) box = [];
    else {
      const [a, b, c, d] = box;
      box = [
        Math.max(0, Math.min(a, c)),
        Math.max(0, Math.min(b, d)),
        Math.min(img.width, Math.max(a, c)),
        Math.min(img.height, Math.max(b, d)),
      ];
    }
    const category = (Object.keys(CATEGORY_LABEL).includes(String(i.category)) ? i.category : 'other') as IssueCategory;
    return {
      category,
      severity: i.severity === 'major' ? 'major' : 'minor',
      written: String(i.written ?? ''),
      expected: String(i.expected ?? ''),
      explanation: String(i.explanation ?? ''),
      letters: arr(i.letters, isStr).filter((l) => ARABIC_LETTER.test(l)),
      box,
    };
  });
  const practice = (raw.practice ?? {}) as Record<string, unknown>;
  return {
    legible: raw.legible !== false,
    transcription: String(raw.transcription ?? ''),
    corrected: String(raw.corrected ?? ''),
    vocalized: String(raw.vocalized ?? ''),
    translation: String(raw.translation ?? ''),
    summary: String(raw.summary ?? ''),
    strengths: arr(raw.strengths, isStr).slice(0, 3),
    issues,
    practice: {
      letters: [
        ...new Set(
          arr(practice.letters, isStr)
            .map((s) => s.trim())
            .filter((l) => ARABIC_LETTER.test(l)),
        ),
      ].slice(0, 4),
      words: arr(practice.words, (x): x is { text: string; vocalized: string } => !!x && typeof x === 'object')
        .map((w) => ({
          text: String(w.text ?? '')
            .trim()
            .replace(HARAKAT, ''),
          vocalized: String(w.vocalized ?? '').trim(),
        }))
        .filter((w, i, all) => ARABIC_WORD.test(w.text) && all.findIndex((o) => o.text === w.text) === i)
        .slice(0, 4),
    },
    recurring: arr(
      raw.recurring,
      (x): x is { pattern: string; status: AuditResult['recurring'][number]['status'] } =>
        !!x &&
        typeof x === 'object' &&
        isStr((x as { pattern?: unknown }).pattern) &&
        ['improved', 'still_present', 'not_tested'].includes(String((x as { status?: unknown }).status)),
    ),
  };
}

export interface AuditOutcome {
  result: AuditResult;
  usage: { input: number; output: number };
  model: ClaudeModel;
}

export async function auditWriting(
  img: InkImage,
  opts: { intended: string; recurring: string[] },
  signal?: AbortSignal,
): Promise<AuditOutcome> {
  const c = getClaude();
  const lines = [
    `Image size: ${img.width} x ${img.height} pixels.`,
    opts.intended.trim() ? `What I meant to write: ${opts.intended.trim()}` : 'I did not say what I meant to write.',
    opts.recurring.length
      ? `Recurring issues from earlier sessions:\n${opts.recurring.map((p) => `- ${p}`).join('\n')}`
      : 'There are no earlier sessions yet.',
  ];
  const resp = await callClaude(
    {
      model: c.model,
      max_tokens: 16000,
      system: SYSTEM,
      output_config: { effort: c.effort, format: { type: 'json_schema', schema: SCHEMA } },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: 'image/png', data: img.base64 } },
            { type: 'text', text: lines.join('\n\n') },
          ],
        },
      ],
    },
    signal,
  );
  const text = textOf(resp);
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    raw = undefined;
  }
  // The request asks for one JSON object. Anything else (null, a list, a bare value) is checked
  // here like every other parse in the app, instead of failing inside sanitizeAudit (TO-33 V-5).
  if (!isObj(raw)) throw new ClaudeError("Claude's reply could not be read. Try again.", 'parse');
  return {
    result: sanitizeAudit(raw, img),
    usage: { input: resp.usage?.input_tokens ?? 0, output: resp.usage?.output_tokens ?? 0 },
    model: c.model,
  };
}
