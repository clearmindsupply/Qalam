import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '../audio/sfx';
import { afterClosing, sayChoice, sayClosing, sayNow, stopItemSpeech } from '../audio/speech';
import { union } from '../core/geom';
import { reducedMotion } from '../core/motion';
import { getSettings, updateSettings, useSettings } from '../core/settings';
import { MODULES } from '../course';
import { InkPad, type InkPadHandle, type StrokeStart } from '../ink/InkPad';
import { padInkStyle } from '../ink/render';
import { strokeBox, strokeLength, strokesBox, type Stroke } from '../ink/types';
import { arabic, ARABIC_LETTER_NAMES } from '../script/arabic';
import {
  boundaryPolicy,
  expectationFor,
  gracePending,
  nextWordStarts,
  splittable,
  wordBoundary,
  type BoundaryPolicy,
  type Hover,
  type PenStroke,
  type TargetShape,
  type WordExpectation,
} from '../writing/boundary';
import { playDemo } from '../writing/demo';
import {
  bodyCentreline,
  FLOW_FADE,
  FLOW_LIFT,
  FLOW_NARROW,
  FLOW_SETTLE,
  FLOW_SWEEP,
  flowHeight,
  flowLine,
  guideLayout,
  inPadSlot,
  needsLift,
  nextRight,
  padLine,
  printRight,
  type FlowLine,
} from '../writing/flowLine';
import { drawFeedback, drawGhost, drawGuides } from '../writing/guides';
import { layoutLine, textBox, textWidth, type LineLayout } from '../writing/layout';
import { scopeFor } from '../writing/recognize';
import { recognizeMiss, type MissRun } from '../writing/recognizeRun';
import { getRefInfo, scoreWriting, verdictFor, type ScoreResult } from '../writing/scorer';
import { gatePad, scopeBuildLog, type GateOutcome, type GateRun } from '../writing/padGate';
import { offersDone, splitWords } from '../writing/sentence';
import { buildModelsIdle, idleSlice, type LayoutFor, type Slice } from '../writing/wordModel';
import { differentTitle, explain, explainText, namedOtherWord } from './explain';
import { ExplainSlip } from './ExplainSlip';
import { FlowLayer, type Cue, type Fade, type TypedWord } from './FlowLayer';
import { hintMore, hintStart } from './hint';
import { useLater } from './later';
import {
  answer,
  answerWord,
  canRetry,
  currentWord,
  endSentence,
  reported,
  retry,
  retryWord,
  sentenceFirst,
  setWord as setWordTry,
  showAnswer,
  showsAnswerRow,
  showWord,
  startSentence,
  startTries,
  type Reward,
  type SentenceTries,
  type Tries,
} from './tries';
import type { WriteExercise } from './types';
import { CheckBar, Icon, ScoreRing, SpeakButton, type BarAction } from './ui';
import { RetryBanner, RewardLine, XpPop, type PopAt } from './XpPop';

const TITLES = { trace: 'Trace', copy: 'Copy', recall: 'Write from memory' } as const;

/**
 * How long the pen rests before "You wrote" works on a miss found as the learner writes on, ms: longer
 * than the gap between the strokes of a word, well under the settle time (FLOW_SETTLE, 600).
 */
const WROTE_REST = 300;

/** F-7 (TO-27): px of a letter's or a word's pad kept in view while a result shows. */
const PAD_IN_VIEW = 240;
/** And the ink with this much room below it (TO-32 IV&V F-2), px. */
const INK_MARGIN = 16;

/** What a longer wait waits for, in the bar while its dotted wait line shows (TO-54 item E). */
const WAIT_NOTE = {
  dots: 'Waiting a little longer for any dots or hamza.',
  parts: 'Waiting a little longer for the rest of the word.',
} as const;

/** Render runs of Arabic inside an English hint in the Naskh face. */
function withArabic(text: string) {
  return text.split(/([؀-ۿ]+)/).map((part, i) =>
    /[؀-ۿ]/.test(part) ? (
      <bdi key={i} className="ar-inline" lang="ar">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

function titleFor(r: ScoreResult, pass: number) {
  if (r.confusedWith) return 'Different letter';
  if (r.dots && !r.dots.ok) return 'Check the dots';
  return verdictFor(r.score, pass);
}

function feedbackFor(result: ScoreResult, passed: boolean) {
  if (result.hints.length)
    return (
      <ul className="hints">
        {result.hints.map((h) => (
          <li key={h}>{withArabic(h)}</li>
        ))}
      </ul>
    );
  if (result.missed.length > 3) return 'Green shows the model. Red marks parts you missed.';
  return passed ? 'Green shows the model under your writing.' : 'Compare with the green model and try again.';
}

/** One accepted answer, split into words with the vowelled form and VOCAB key of each. */
interface Candidate {
  text: string;
  say?: string;
  keys?: string[];
  words: string[];
  says: (string | undefined)[];
  wordKeys: (string | undefined)[];
}

function candidate(text: string, say?: string, keys?: string[]): Candidate {
  const words = splitWords(text);
  const sw = say ? splitWords(say) : [];
  return {
    text,
    say,
    keys,
    words,
    says: words.map((_, i) => (sw.length === words.length ? sw[i] : undefined)),
    wordKeys: words.map((_, i) => (keys?.length === words.length ? keys[i] : undefined)),
  };
}

/** Something the pad's ink can be scored against: a whole answer, or the next word of one. */
interface Target {
  text: string;
  say?: string;
  keys?: string[];
}

/** A word of a sentence that has been written and set into the answer line. */
interface SetWord {
  word: string;
  say?: string;
  score: number;
  /** Right on its first check */
  firstTry: boolean;
  /** Filled in for the learner (Skip word, or Continue after a missed retry) */
  skipped: boolean;
}

interface Attempt {
  target: Target;
  result: ScoreResult;
  layout: LineLayout;
  ok: boolean;
  /** Flow: the strokes of the word that was checked, still on the pad while the miss shows */
  ids?: number[];
  /**
   * A single word's pad refused ink the scorer accepted, because the recognizer named this other
   * course word (gate G1, R-113). The score is the scorer's, unchanged.
   */
  named?: string;
}

/**
 * A sentence's state from the words set so far: the answers still possible, the one the set words
 * complete (if any), the one the answer line follows, and what the next word can be.
 *
 * The answer line follows the item's own sentence (the first candidate) while the words set so far fit
 * it and it still has a word to write, so a Copy's model, a Trace's faint words and a Listen and answer
 * item's slots name the sentence its prompt, transliteration and Hint name (TO-53 items B and C). Once
 * the words leave it for another accepted answer, or a longer answer goes on from it, the line follows
 * the longest answer still possible. Every answer stays accepted either way.
 */
function sentenceView(candidates: Candidate[], words: SetWord[]) {
  const k = words.length;
  const live = candidates.filter((c) => words.every((w, i) => c.words[i] === w.word));
  const matched = live.find((c) => c.words.length === k);
  const longest = live.reduce<Candidate | undefined>((a, c) => (!a || c.words.length > a.words.length ? c : a), undefined);
  const own = candidates[0];
  const model = live.includes(own) && own.words.length > k ? own : longest;
  const targets: Target[] = [];
  for (const c of live)
    if (c.words[k] && !targets.some((t) => t.text === c.words[k]))
      targets.push({ text: c.words[k], say: c.says[k], keys: c.wordKeys[k] ? [c.wordKeys[k]] : undefined });
  const offers = offersDone(
    live.map((c) => c.words),
    words.map((w) => w.word),
  );
  return { k, live, matched, model, targets, offers };
}

/** What setting `word` as the next word does: it completes an answer, and whether a longer one is still possible. */
function afterSet(live: Candidate[], k: number, word: string) {
  const after = live.filter((c) => c.words[k] === word);
  const complete = after.find((c) => c.words.length === k + 1);
  const longer = after.some((c) => c.words.length > k + 1);
  return { complete, last: !!complete && !longer };
}

/** The left edge of the typed words on the line (pad px), or undefined on an empty line. */
function lineLeftOf(L: FlowLine, typed: TypedWord[]) {
  const on = typed.filter((t) => t.phase !== 'leaving');
  return on.length ? Math.min(...on.map((t) => L.w - t.printFR - t.printW)) : undefined;
}

const isNarrow = () => !!globalThis.matchMedia?.(FLOW_NARROW).matches;

/** A finished stroke as the word-boundary module reads it. */
function penStrokeOf(s: Stroke, up: number | undefined): PenStroke {
  const p0 = s.points[0];
  return { down: p0.t, up: up ?? s.points[s.points.length - 1].t, start: { x: p0.x, y: p0.y }, box: strokeBox(s), length: strokeLength(s) };
}

/**
 * A writing exercise. A letter or a single word is written whole and checked. A sentence is
 * written on one notebook line that types itself (MER-02-flow): each word is checked when the pen
 * rests or the next word starts (or by Check word), turned from ink into print in place, spoken,
 * and set in the answer line, and the learner writes the next word to its left. A miss is marked
 * in place and explains itself, with one retry that earns nothing (gamify addendum 3); a sentence
 * has one retry per word and is decided once, when its last word is set or Done is pressed (R-55).
 */
export function WritingExercise({
  ex,
  onDone,
  onAnswer,
}: {
  ex: WriteExercise;
  onDone: (ok: boolean) => void;
  /** Called once, at the first answer (for a sentence, when its last word is set): returns what it earned */
  onAnswer?: (ok: boolean) => Reward | null;
}) {
  const settings = useSettings();
  const script = arabic;
  const pad = useRef<InkPadHandle>(null);
  const root = useRef<HTMLDivElement>(null);
  const answerBox = useRef<HTMLDivElement>(null);
  const layout = useRef<LineLayout | null>(null);
  const demoStop = useRef<(() => void) | null>(null);
  /** Show answer's model is waiting for the bar to settle before it plays */
  const demoPending = useRef(false);
  const [inkIds, setInkIds] = useState<number[]>([]);
  const [tool, setToolState] = useState<'ink' | 'erase'>('ink');
  const [demoing, setDemoing] = useState(false);
  /** The last check of what is on the pad, kept while it is shown */
  const [attempt, setAttemptState] = useState<Attempt | null>(null);
  /** A single item's tries */
  const [tries, setTries] = useState<Tries>(startTries);
  /** A sentence's tries, one per word */
  const [sent, setSentState] = useState<SentenceTries>(startSentence);
  const [setWords, setSetWordsState] = useState<SetWord[]>([]);
  const [fresh, setFresh] = useState(-1);
  const [status, setStatus] = useState('');
  const [retried, setRetried] = useState(false);
  const [reward, setReward] = useState<Reward | null>(null);
  const [pop, setPop] = useState<PopAt | null>(null);
  const [hintOpen, setHintOpen] = useState(false);
  /** Skip was pressed on an item that plays its Arabic: what was said shows before the next item (TO-53 item F) */
  const [skipShown, setSkipShown] = useState(false);
  const hintId = `hint-${useId().replace(/:/g, '')}`;
  const later = useLater();
  /** "You wrote X" (AF-9): the course word the recognizer named for the miss on show, or null */
  const [wrote, setWrote] = useState<string | null>(null);
  /** The recognizer's run for the miss on show, while it runs, and how to start it again */
  const wroteRun = useRef<{ run: MissRun; again: () => void } | null>(null);
  /** A run waiting for the pen to rest (stopped by a pen-down, or not begun mid-word): starts once the pen has rested */
  const wroteAgain = useRef<(() => void) | null>(null);
  const wroteRest = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearRest = () => {
    if (wroteRest.current) clearTimeout(wroteRest.current);
    wroteRest.current = null;
  };
  /** Forget a run that waits for the pen to rest. */
  const dropWaiting = () => {
    clearRest();
    wroteAgain.current = null;
  };
  /** A test hook on the item: what the recognizer is doing (running, paused, named, silent or stopped). */
  const markWrote = (state: string) => {
    if (root.current) root.current.dataset.wrote = state;
  };
  /** G1 on a single word's pad (R-113): the run that decides an accept, while it runs. The pad is locked meanwhile. */
  const gateRun = useRef<GateRun | null>(null);
  const [gating, setGating] = useState(false);
  /** A test hook on the item: G1's state for the last check (pending, then refused, passed, sure or late). */
  const markGate = (state: 'pending' | GateOutcome) => {
    if (root.current) root.current.dataset.gate = state;
  };
  const cancelWrote = (mark: 'stopped' | null = 'stopped') => {
    const job = wroteRun.current;
    if (!job) return;
    job.run.cancel();
    wroteRun.current = null;
    if (mark) markWrote(mark);
  };
  /** The pen went down: the recognizer stops at once, so the pen never waits on it, and starts over once the pen rests. */
  const pauseWrote = () => {
    clearRest();
    const job = wroteRun.current;
    if (!job) return;
    cancelWrote(null);
    wroteAgain.current = job.again;
    markWrote('paused');
  };
  /**
   * The pen is up: a run that waits starts once the pen has rested WROTE_REST ms. Only a sentence's
   * miss stays on show while the pen writes on (strokes held in the settle time).
   */
  const resumeWrote = () => {
    clearRest();
    if (!wroteAgain.current) return;
    wroteRest.current = setTimeout(() => {
      wroteRest.current = null;
      const again = wroteAgain.current;
      wroteAgain.current = null;
      again?.();
    }, WROTE_REST);
  };

  // The pen and the timers act between renders, so what they read is kept in refs as it is set.
  const sentRef = useRef(sent);
  const wordsRef = useRef(setWords);
  const attemptRef = useRef(attempt);
  const commitSent = (s: SentenceTries) => {
    sentRef.current = s;
    setSentState(s);
  };
  const commitWords = (ws: SetWord[]) => {
    wordsRef.current = ws;
    setSetWordsState(ws);
  };
  const commitAttempt = (a: Attempt | null) => {
    // A new check, or none: whatever the recognizer said or is working out belongs to the old one.
    if (a !== attemptRef.current) {
      cancelWrote();
      dropWaiting();
      setWrote(null);
    }
    attemptRef.current = a;
    setAttemptState(a);
  };

  const listening = !!ex.audio;
  const hint = useMemo(() => hintStart(ex), [ex]);
  const title = ex.title ?? TITLES[ex.mode];
  const candidates = useMemo(
    () => [candidate(ex.text, ex.say, ex.keys), ...(ex.answers ?? []).map((a) => candidate(a.text, a.say, a.keys))],
    [ex],
  );
  /** The item's own texts, its text and every accepted answer: the recognizer's scope comes from their words */
  const texts = useMemo(() => [ex.text, ...(ex.answers ?? []).map((a) => a.text)], [ex]);
  const multi = candidates.some((c) => c.words.length > 1);
  const pass = settings.passScore;
  const opts = { script, mode: ex.mode, names: ARABIC_LETTER_NAMES, passScore: pass };

  // ---------- the flow line (sentences) ----------

  const [narrow, setNarrow] = useState(isNarrow);
  const [padW, setPadW] = useState(0);
  const L = useMemo(() => flowLine(padW, narrow, script), [padW, narrow, script]);
  const Lref = useRef(L);
  const padH = useMemo(() => flowHeight(narrow, script), [narrow, script]);
  const [typed, setTypedState] = useState<TypedWord[]>([]);
  const typedRef = useRef(typed);
  const setTyped = (f: (ts: TypedWord[]) => TypedWord[]) => {
    typedRef.current = f(typedRef.current);
    setTypedState(typedRef.current);
  };
  /** Every typed word leaves the line at once, with no lift (reduced motion, or a pad width change, 2.7) */
  const dropTyped = () => {
    setTyped(() => []);
    timelines.current.clear();
    leaving.current.clear();
    liftBy.current.clear();
    setLifts(0);
  };
  const [cue, setCue] = useState<Cue | null>(null);
  const [fades, setFades] = useState<Fade[]>([]);
  /** Strokes held at 35 percent while a miss shows (5.1, 5.2): never checked */
  const [held, setHeldState] = useState<number[]>([]);
  const heldRef = useRef(held);
  const [penIsDown, setPenIsDown] = useState(false);
  /** Lifts decided and not yet ended: the nuqta waits for them */
  const [lifts, setLifts] = useState(0);
  /** The last word was set at a pen-down: the done state shows at that pen's up (2.6) */
  const [holdDone, setHoldDone] = useState(false);
  const [retryBy, setRetryBy] = useState<'button' | 'pen'>('button');
  const keySeq = useRef(1);
  /** Typed words whose sweep and lift timers start once they are on the line: key to whether a lift is due */
  const timelines = useRef(new Map<number, boolean>());
  /** Typed words whose lift has started, and the words that decided a lift (the nuqta waits for them) */
  const leaving = useRef(new Set<number>());
  const liftBy = useRef(new Set<number>());
  /** When each stroke ended (performance.now) */
  const ups = useRef(new Map<number, number>());
  /** The ink stroke in progress: where and when it started */
  const active = useRef<StrokeStart | null>(null);
  /**
   * What happens at the pen-up of the stroke in progress (a miss or the finished sentence found at its
   * pen-down); called with null when that stroke was cancelled (R-98), as it is then not on the pad.
   */
  const atPenUp = useRef<((s: Stroke | null) => void) | null>(null);
  /** The stroke in progress started inside the settle time: hold it at its pen-up */
  const holdNext = useRef(false);
  /** A W1 found on the next word's pen-down: the settle clock's start (5.2); null when there is no settle */
  const settleFrom = useRef<number | null>(null);
  const hover = useRef<Hover | null>(null);
  /** The time of the last pen-up (PointerEvent.timeStamp) */
  const lastUp = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cueTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** The pen-up the wait line is shown or scheduled for */
  const cueFor = useRef<number | null>(null);
  const toolRef = useRef(tool);
  const shapeCache = useRef(new Map<string, TargetShape[]>());
  /** Each target's score for a run of unchecked strokes: the boundary's pass test, reused as the check */
  const scoreCache = useRef(new Map<string, Attempt | null>());
  const idleJob = useRef<(() => void) | null>(null);
  /** The pen rested on a small word that passes: Check word is cued instead of a check (R-91) */
  const [checkCued, setCheckCued] = useState(false);
  const inkStyle = useMemo(
    () => padInkStyle({ nibSize: settings.nibSize, penStyle: settings.penStyle, nibAngle: settings.nibAngle }),
    [settings.nibSize, settings.penStyle, settings.nibAngle],
  );

  useEffect(() => {
    Lref.current = L;
    // A new word size (the viewport crossed 760 px): the typed words lift at once and the line redraws (2.7).
    if (L.w && typedRef.current.some((x) => x.F !== L.F)) dropTyped();
    // dropTyped works on refs and state setters only; the line is what changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L]);

  // The line's word size follows the viewport (761 px and up, or 760 and under).
  useEffect(() => {
    const mql = globalThis.matchMedia?.(FLOW_NARROW);
    if (!mql) return;
    const on = () => setNarrow(mql.matches);
    mql.addEventListener('change', on);
    return () => mql.removeEventListener('change', on);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (cueTimer.current) clearTimeout(cueTimer.current);
      idleJob.current?.();
      // Leaving the item stops the recognizer, and G1 if a check is waiting on it.
      wroteRun.current?.run.cancel();
      wroteRun.current = null;
      gateRun.current?.cancel();
      gateRun.current = null;
      if (wroteRest.current) clearTimeout(wroteRest.current);
    },
    [],
  );

  // Sentence state: the answers still possible given the words set so far.
  const view = sentenceView(candidates, setWords);
  const { k, matched } = view;
  const finished = multi && sent.done;
  /** The done state shows once the pen that set the last word is up (2.6) */
  const finishedView = finished && !holdDone;
  const shown = (finished ? matched : view.model) ?? candidates[0];
  const targets: Target[] = multi ? view.targets : candidates.map((c) => ({ text: c.text, say: c.say, keys: c.keys }));
  // Once the last word is set, the pad keeps its layout rather than jumping to the whole line.
  const current = targets[0]?.text ?? setWords.at(-1)?.word ?? ex.text;

  // The tries of what is on the pad now: the item, or the sentence's current word.
  const t = multi ? currentWord(sent) : tries;
  const phase = finishedView ? 'done' : t.phase;
  const w1 = !!attempt && phase === 'wrong' && canRetry(t);
  const sState = !!attempt && phase === 'wrong' && t.shown;
  const w2 = !!attempt && phase === 'wrong' && !w1 && !sState;
  const locked = finished || !!attempt || gating || skipShown;
  const result = finishedView || !!attempt;
  const unchecked = inkIds.filter((id) => !held.includes(id));
  const offers = multi && !finished && !attempt && t.n === 0 && view.offers;
  const onRetry = multi && !finished && !attempt && t.n === 1 && t.phase === 'answering';
  const nextRightX = nextRight(L, lineLeftOf(L, typed));

  const play = useCallback((slow = false) => ex.audio && sayNow(ex.audio, ex.audio, slow ? { rate: 0.6 } : {}), [ex.audio]);

  // Listen-and-write items play their audio as they open, after the last item's closing sentence.
  useEffect(() => {
    if (!ex.audio) return;
    const stop = afterClosing(() => play(), 350);
    return () => {
      stop();
      stopItemSpeech();
    };
  }, [ex.audio, play]);

  /**
   * The whole sentence, spoken after the last word (as in build 4) when it is due. Continue speaks it at
   * once if it has not played yet, and leaving the item never cuts it off (40A-25).
   */
  const closingDue = useRef<(() => void) | null>(null);
  const closeWith = (text: string, say: string | undefined, ms: number) => {
    const fire = () => {
      if (closingDue.current !== fire) return;
      closingDue.current = null;
      sayClosing(text, say);
    };
    closingDue.current = fire;
    later(fire, ms);
  };

  // In trace, the ghost of the words still to write, laid right to left from the next slot (2.4).
  const ghost = multi && ex.mode === 'trace' && !finished ? `${k}|${Math.round(L.w - nextRightX)}|${shown.words.join(' ')}` : '';

  // The pad is laid out for what is being written now: the whole item, or the sentence's line.
  const drawBackground = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      if (multi) {
        const FL = flowLine(w, isNarrow(), script);
        drawGuides(ctx, guideLayout(FL));
        if (ghost) {
          const words = shown.words.slice(k);
          let r = nextRight(FL, lineLeftOf(FL, typedRef.current));
          for (const word of words) {
            const tw = textWidth(word, script, FL.F);
            if (r - tw < FL.inset) break;
            drawGhost(ctx, word, inPadSlot(FL, r, word, script, tw), script);
            r -= tw + 0.3 * FL.F;
          }
        }
        return;
      }
      const L1 = layoutLine(w, h, current, script);
      layout.current = L1;
      drawGuides(ctx, L1);
      if (ex.mode === 'trace' && !finished) drawGhost(ctx, current, L1, script);
    },
    // `ghost` stands for the ghost's words and place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [multi, current, ex.mode, finished, script, ghost],
  );

  const stopDemo = () => {
    demoStop.current?.();
    demoStop.current = null;
    setDemoing(false);
  };
  useEffect(() => () => demoStop.current?.(), []);

  /** Play the model of `text` on the pad, stroke by stroke (Show me, and Show answer), at a layout or the pad's own. */
  const runDemo = useCallback(
    (text: string, reduced: boolean, at?: LineLayout) => {
      const L1 = at ?? layout.current,
        ctx = pad.current?.overlay();
      if (!L1 || !ctx) return;
      demoStop.current?.();
      pad.current!.clearOverlay();
      setDemoing(true);
      demoStop.current = playDemo(ctx, text, L1, script, {
        color: 'rgba(28, 37, 65, 0.55)',
        tip: '#E0A526',
        reduced,
        onDone: () => setDemoing(false),
      });
    },
    [script],
  );

  // The green model goes over checked ink. The bar below grows when it shows a result, which
  // resizes a single item's pad and clears its overlay, so this runs again after every resize too.
  // After Show answer the model drawn in is what the overlay keeps.
  const shownText = sState ? attempt.target.text : null;
  const paintFeedback = useCallback(() => {
    const p = pad.current,
      ctx = p?.overlay();
    if (!p || !ctx) return;
    if (shownText) {
      if (!demoPending.current) runDemo(shownText, true, attempt?.layout);
      return;
    }
    if (demoStop.current) return;
    p.clearOverlay();
    if (attempt) drawFeedback(ctx, attempt.result, attempt.target.text, attempt.layout, script);
  }, [attempt, script, shownText, runDemo]);
  useEffect(paintFeedback, [paintFeedback]);

  const clearPad = () => {
    pad.current?.reset();
    pad.current?.clearOverlay();
    setInkIds([]);
    setTool('ink');
  };

  /** Where the pop goes: above the pad at the centre of the ink (a single item). */
  const popOverInk = (strokes: Stroke[]): PopAt => {
    const el = root.current?.querySelector<HTMLElement>('.pad') ?? null;
    if (!el || !strokes.length) return { kind: 'above', el, gap: 6 };
    let x0 = Infinity,
      x1 = -Infinity;
    for (const s of strokes) {
      const b = strokeBox(s);
      x0 = Math.min(x0, b.x0);
      x1 = Math.max(x1, b.x1);
    }
    return { kind: 'above', el, x: el.getBoundingClientRect().left + (x0 + x1) / 2, gap: 6 };
  };

  /** The item is decided: ask what it earned, and show the pop for a right first answer. */
  const decide = (ok: boolean, at: () => PopAt) => {
    const r = onAnswer?.(ok) ?? null;
    setReward(r);
    if (ok && r && r.xp > 0 && r.pop !== false) setPop(at());
  };

  // ---------- "You wrote X" (AF-9, the TO-31 wiring) ----------

  /**
   * After a miss is shown, ask the recognizer which course word the ink is. It makes one scorer call
   * per macrotask, names a word only when it is confident, never names one of `exclude` (every target
   * the ink was just scored against), and never sets, accepts or scores anything: the slip's You wrote
   * row is all it can change. `at` lays each candidate out where the ink was scored. `midWord`: the
   * miss showed as the learner writes on (the settle time holds the next strokes), so the run waits
   * for the pen to rest rather than start under it.
   */
  const nameMiss = (strokes: Stroke[], exclude: string[], at: LayoutFor, midWord = false) => {
    const shown = attemptRef.current;
    const start = () => {
      cancelWrote(null);
      const run = recognizeMiss({ strokes, targets: texts, exclude, layout: at, mode: ex.mode, passScore: pass, script });
      wroteRun.current = { run, again: start };
      markWrote('running');
      void run.result.then((r) => {
        if (wroteRun.current?.run !== run) return;
        wroteRun.current = null;
        const named = attemptRef.current === shown && !!r?.word && !exclude.includes(r.word);
        if (named) setWrote(r.word);
        markWrote(named ? 'named' : 'silent');
      });
    };
    if (!midWord) {
      start();
      return;
    }
    wroteAgain.current = start;
    markWrote('paused');
    resumeWrote();
  };

  // The recognizer ranks the words of the lessons that teach this item's words, so their models are
  // built in idle time as the item opens, one word per idle slice (TO-31 wiring, step 1). A slice
  // waits while the pen is down; in a sentence, while ink on the line waits for its check (the
  // boundary's pause and timers run then) or a word sweeps into print or the line lifts; once the
  // item is answered right (its XP pop and the goal's burst play then); or while the pad has no
  // layout yet. Without the models the first miss builds them itself, one per macrotask, and the
  // row comes a few seconds later.
  useEffect(() => {
    const busy = () =>
      !!pad.current?.penDown() ||
      (multi && !attemptRef.current && (pad.current?.strokes() ?? []).some((x) => !heldRef.current.includes(x.id))) ||
      typedRef.current.some((x) => x.phase !== 'set') ||
      attemptRef.current?.ok === true ||
      !!gateRun.current ||
      sentRef.current.done ||
      !(multi ? Lref.current.w : layout.current);
    const slice: Slice = (fn) => {
      let stop = () => {};
      const tick = () => {
        if (!busy()) {
          fn();
          return;
        }
        const h = setTimeout(() => {
          stop = idleSlice(tick);
        }, 100);
        stop = () => clearTimeout(h);
      };
      stop = idleSlice(tick);
      return () => stop();
    };
    const at: LayoutFor = (t) => {
      const L1 = layout.current;
      return multi || !L1 ? inPadSlot(Lref.current, Lref.current.firstRight, t, script) : layoutLine(L1.w, L1.h, t, script);
    };
    const scope = scopeFor(texts, MODULES).lesson;
    const opened = performance.now();
    if (root.current) root.current.dataset.models = 'building';
    const build = buildModelsIdle(scope, at, script, slice);
    void build.done.then((n) => {
      const ms = performance.now() - opened;
      scopeBuildLog.push({ words: scope.length, built: n, ms, at: opened });
      if (scopeBuildLog.length > 500) scopeBuildLog.splice(0, scopeBuildLog.length - 500);
      // A test hook: the lesson scope's models are built (or the item closed first).
      if (root.current) {
        root.current.dataset.models = 'ready';
        root.current.dataset.modelsMs = String(Math.round(ms));
      }
    });
    return () => build.cancel();
  }, [texts, multi, script]);

  // ---------- flow: the word-boundary decision and the pen-up wait line (sections 4 and 13) ----------

  /** Stop the boundary's timer; any cue to Check word goes with it until the boundary is asked again. */
  const clearAuto = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setCheckCued(false);
  };
  const hideWait = () => {
    if (cueTimer.current) clearTimeout(cueTimer.current);
    cueTimer.current = null;
    cueFor.current = null;
    setCue((c) => (c?.kind === 'waiting' ? null : c));
  };
  /** A press on Undo, Eraser, Clear or Show me this word: no wait line, and the timer restarts at the next pen-up. */
  const interrupt = () => {
    if (!multi) return;
    clearAuto();
    cancelIdle();
    hideWait();
  };
  const setTool = (v: 'ink' | 'erase') => {
    toolRef.current = v;
    setToolState(v);
    interrupt();
  };

  /**
   * The live targets as the model draws them at the line's size, for the boundary's expectation
   * (TO-28 Q4): the size floor from each body's centreline at F (R-87), the marks and parts from its parts.
   */
  const shapesFor = (ts: Target[], FL: FlowLine): TargetShape[] => {
    const key = `${FL.F}|${FL.w}|${ts.map((x) => x.text).join(' ')}`;
    const hit = shapeCache.current.get(key);
    if (hit) return hit;
    const markPx = boundaryPolicy().dotEm * FL.F;
    const shapes = ts.map((x): TargetShape => {
      const info = getRefInfo(x.text, inPadSlot(FL, FL.firstRight, x.text, script), script);
      return {
        centreEm: bodyCentreline(info, markPx) / FL.F,
        dotCount: info.dotCount,
        mains: info.main.map((c) => c.box),
        fontSize: FL.F,
      };
    });
    shapeCache.current.set(key, shapes);
    return shapes;
  };

  /**
   * Score unchecked strokes against one target at its slot: the scorer fits the ink freely, so a slot
   * at the ink is as good as any; trace compares in place, at the ghost. Cached by the strokes, so the
   * boundary's score and the check that follows it score once.
   */
  const scoreKey = (strokes: Stroke[], tg: Target) => {
    const FL = Lref.current;
    const right = ex.mode === 'trace' ? nextRight(FL, lineLeftOf(FL, typedRef.current)) : strokesBox(strokes)!.x1;
    return { FL, right, key: `${FL.F}|${FL.w}|${Math.round(right)}|${pass}|${tg.text}|${strokes.map((x) => x.id).join(',')}` };
  };
  /** A score already worked out, or undefined. */
  const cachedScore = (strokes: Stroke[], tg: Target): Attempt | null | undefined => scoreCache.current.get(scoreKey(strokes, tg).key);
  const scoreTarget = (strokes: Stroke[], tg: Target): Attempt | null => {
    const { FL, right, key } = scoreKey(strokes, tg);
    if (scoreCache.current.has(key)) return scoreCache.current.get(key)!;
    if (scoreCache.current.size > 300) scoreCache.current.clear();
    const tl = inPadSlot(FL, right, tg.text, script);
    const r = scoreWriting({ ...opts, strokes, text: tg.text, layout: tl });
    const a = r ? { target: tg, result: r, layout: tl, ok: r.score >= pass } : null;
    scoreCache.current.set(key, a);
    return a;
  };

  /** The shape score of one result: 100 x F^0.75 with F = 2PR / (P + R) from its precision and recall. */
  const shapeOf = (r?: ScoreResult | null) =>
    !r || r.precision + r.recall <= 0 ? 0 : 100 * Math.pow((2 * r.precision * r.recall) / (r.precision + r.recall), 0.75);
  /**
   * The boundary's score (TO-28 Q4, R-76): the best shape score of these strokes over the live
   * targets, 100 x F^0.75 with F = 2PR / (P + R) from the scorer's precision and recall, so a part
   * whose dots are not written yet is not held at the pass score minus one.
   */
  const shapeScoreFor = (strokes: Stroke[]): number => Math.max(0, ...shapeScoresFor(strokes));
  /** The same shape score for each live target, in target order (TO-42A item J: the per-target join test). */
  const shapeScoresFor = (strokes: Stroke[]): number[] =>
    sentenceView(candidates, wordsRef.current).targets.map((tg) => shapeOf(scoreTarget(strokes, tg)?.result));
  /**
   * How well these strokes fit the last piece of each live target and the piece before it
   * (ScriptConfig.finalPiece: هذا's ا and هذ), in target order, or null for a target of one piece
   * (TO-42A fix round 2, R-118). Asked only at a next-word split, for ink that passes; scored through the cache.
   */
  const pieceFitsFor = (strokes: Stroke[]): ({ piece: number; before: number } | null)[] =>
    sentenceView(candidates, wordsRef.current).targets.map((tg) => {
      const f = script.finalPiece(tg.text);
      if (!f) return null;
      const fit = (text: string) => shapeOf(scoreTarget(strokes, { text })?.result);
      return { piece: fit(f.piece), before: fit(f.before) };
    });
  /** Whether these strokes pass each live target, in target order. */
  const passesEachFor = (strokes: Stroke[]): boolean[] =>
    sentenceView(candidates, wordsRef.current).targets.map((tg) => !!scoreTarget(strokes, tg)?.ok);

  /** The best of the live targets for these strokes: a pass first, then the higher score (as build 4's Check). */
  const bestFor = (strokes: Stroke[]): Attempt | null => {
    let best: Attempt | null = null;
    for (const tg of sentenceView(candidates, wordsRef.current).targets) {
      const a = scoreTarget(strokes, tg);
      if (a && (!best || Number(a.ok) > Number(best.ok) || (a.ok === best.ok && a.result.score > best.result.score))) best = a;
    }
    return best;
  };

  /**
   * The boundary's pass test (R-87 part 2, narrowed by R-90): do the first `count` unchecked strokes
   * pass a live target? Asked only at the next-word split, for the ink before a stroke started past
   * the gap; scored at once if idle time has not reached it, as its score is.
   */
  const passesFor = (ink: Stroke[], count: number): boolean => !!bestFor(ink.slice(0, count))?.ok;

  const cancelIdle = () => {
    idleJob.current?.();
    idleJob.current = null;
  };
  /**
   * After a pen-up, score the unchecked ink in idle time, one target at a time: when the next stroke
   * starts far to the left, the boundary compares the score with and without it, and asks whether
   * the ink without it passes, and both are then ready (TO-28 Q4, R-87 part 2). Ink under the size
   * floor is scored too, since the split may end it on a pass.
   */
  const precompute = (ink: Stroke[]) => {
    cancelIdle();
    const v = sentenceView(candidates, wordsRef.current);
    if (!ink.length || !v.targets.length) return;
    const queue = v.targets.filter((tg) => cachedScore(ink, tg) === undefined);
    if (!queue.length) return;
    const w = window as unknown as { requestIdleCallback?: (cb: () => void) => number; cancelIdleCallback?: (h: number) => void };
    const next = () => {
      idleJob.current = null;
      // Not while a word sweeps into print or the line lifts: a score holds the page for tens of ms,
      // and those run on timers. The next-word split scores at once anyway if this has not run.
      if (typedRef.current.some((t) => t.phase !== 'set')) {
        const h = setTimeout(schedule, 100);
        idleJob.current = () => clearTimeout(h);
        return;
      }
      const tg = queue.shift();
      if (!tg) return;
      scoreTarget(ink, tg);
      if (queue.length) schedule();
    };
    const schedule = () => {
      if (w.requestIdleCallback) {
        const h = w.requestIdleCallback(next);
        idleJob.current = () => w.cancelIdleCallback?.(h);
      } else {
        const h = setTimeout(next, 1);
        idleJob.current = () => clearTimeout(h);
      }
    };
    schedule();
  };

  const uncheckedStrokes = () => (pad.current?.strokes() ?? []).filter((s) => !heldRef.current.includes(s.id));

  /**
   * Show the wait line under the unchecked ink at 0.4 of the wait, filling over the rest (section 4). A wait made longer
   * because the ink has fewer dots or parts than the word could have (the boundary's grace, three quarters of the pause)
   * says so: the line is dotted and the bar says what it waits for (TO-54 item E, cold run friction 25).
   */
  const scheduleWait = (ink: Stroke[], until: number, now: number, why: 'pause' | 'dots' | 'parts') => {
    const lastUp = Math.max(...ink.map((s) => ups.current.get(s.id) ?? s.points[s.points.length - 1].t));
    if (cueFor.current === lastUp) return;
    if (cueTimer.current) clearTimeout(cueTimer.current);
    cueFor.current = lastUp;
    const FL = Lref.current;
    const b = strokesBox(ink)!;
    const showAt = lastUp + 0.4 * (until - lastUp);
    const show = () => {
      cueTimer.current = null;
      setCue({
        key: keySeq.current++,
        kind: 'waiting',
        longer: why === 'pause' ? undefined : why,
        left: b.x0 + 4,
        width: Math.max(4, b.x1 - b.x0 - 8),
        top: Math.min(FL.h - 8, Math.max(FL.cue, b.y1 + 6)),
        fill: Math.max(0, Math.round(until - Math.max(performance.now(), showAt))),
      });
    };
    if (now >= showAt) show();
    else cueTimer.current = setTimeout(show, showAt - now);
  };

  /** What the next word can be, for the boundary: the live targets' shapes, and the item's scorer on the first `count` strokes (R-76). */
  const expectFor = (ink: Stroke[], targets: Target[], FL: FlowLine, policy: BoundaryPolicy): WordExpectation => ({
    ...expectationFor(
      shapesFor(targets, FL),
      policy,
      (count) => shapeScoreFor(ink.slice(0, count)),
      (count) => passesFor(ink, count),
    ),
    scoreEach: (count) => shapeScoresFor(ink.slice(0, count)),
    passEach: (count) => passesEachFor(ink.slice(0, count)),
    pieceFitEach: (ks) => pieceFitsFor(ks.map((k) => ink[k])),
  });

  /**
   * How many of these unchecked strokes make the first word, by the next-word rule alone (no pause): the ink may hold
   * more than one word when Check word is pressed, as with Check words as I write off (TO-54 item D, cold run
   * friction 24). All of it when no stroke starts the next word.
   */
  const firstWordOf = (ink: Stroke[]): number => {
    const FL = Lref.current;
    const v = sentenceView(candidates, wordsRef.current);
    if (ink.length < 2 || !FL.w || !v.targets.length) return ink.length;
    const policy = boundaryPolicy(getSettings().checkPause);
    const pens = ink.map((s) => penStrokeOf(s, ups.current.get(s.id) ?? s.points[s.points.length - 1].t));
    const b = wordBoundary(pens, performance.now(), padLine(FL, script), policy, expectFor(ink, v.targets, FL, policy), null);
    // Only a first part that passes is a word on its own; a wrong word is checked whole, as before (TO-54 IV&V F-2:
    // كتاب written for أنا was split, and its rest was checked with the next word).
    return b.kind === 'finish' && b.reason === 'next-word' && bestFor(ink.slice(0, b.count))?.ok ? b.count : ink.length;
  };

  /** What the word after this one can be: the next word of every answer still possible, whichever live target this word is. */
  const nextTargetsOf = (targets: Target[]): Target[] => {
    const out: Target[] = [];
    for (const t of targets)
      for (const n of sentenceView(candidates, [...wordsRef.current, { word: t.text, score: 0, firstTry: true, skipped: false }]).targets)
        if (!out.some((o) => o.text === n.text)) out.push(n);
    return out;
  };

  /**
   * TO-54 item B (cold run friction 19): a wrong word written on at once could keep the next word's strokes, when they
   * raised its score by R-75's margin or within its reach, so the two were checked together at the pause, the miss came
   * seconds late, and Skip word took the next word's ink with it. When the ink passes no live target and the strokes
   * from a next-word start (nextWordStarts, the widest gap first) pass a target of the next word, after strokes the
   * next-word rule could end as a word (splittable), the word ends there,
   * at once: it is checked by itself, and the strokes after it are the next word's (held while a miss shows, and kept
   * by Skip word). A right word merged the same way is set right. Not in trace, where each word is written on its ghost.
   */
  const nextWordCut = (ink: Stroke[], pens: PenStroke[], targets: Target[], FL: FlowLine, policy: BoundaryPolicy): number | null => {
    if (ex.mode === 'trace' || ink.length < 2) return null;
    const starts = nextWordStarts(pens, padLine(FL, script), policy);
    if (!starts.length) return null;
    const next = nextTargetsOf(targets);
    if (!next.length || bestFor(ink)?.ok) return null;
    const line = padLine(FL, script);
    const exp = expectFor(ink, targets, FL, policy);
    for (const j of starts.slice(0, 2)) {
      // The strokes before must be a word the next-word rule could end (splittable: big enough, or a pass), never a
      // part of one: المطبخ written wide is its alif, then لمطبخ, which also passes as أكبر.
      if (!splittable(pens.slice(0, j), line, policy, exp)) continue;
      if (next.some((tg) => scoreTarget(ink.slice(j), tg)?.ok)) return j;
    }
    return null;
  };

  /** Ask the boundary module whether the unchecked ink is a finished word (at pen-down, pen-up and its timer). */
  const evaluate = () => {
    clearAuto();
    const p = pad.current,
      FL = Lref.current;
    if (!multi || !p || !FL.w || !getSettings().autoCheck || toolRef.current === 'erase') return;
    if (attemptRef.current || sentRef.current.done || atPenUp.current) return;
    const v = sentenceView(candidates, wordsRef.current);
    if (!v.targets.length) return;
    const ink = uncheckedStrokes();
    const pens = ink.map((s) => penStrokeOf(s, ups.current.get(s.id)));
    const a = active.current;
    if (a) pens.push({ down: a.t, up: null, start: { x: a.x, y: a.y }, box: { x0: a.x, y0: a.y, x1: a.x, y1: a.y }, length: 0 });
    const now = performance.now();
    const policy = boundaryPolicy(getSettings().checkPause);
    const line = padLine(FL, script);
    const exp = expectFor(ink, v.targets, FL, policy);
    const b = wordBoundary(pens, now, line, policy, exp, hover.current);
    // A word the rule kept whole whose strokes from a next-word start are the next word (TO-54 B), only at the plain
    // pause: with every stroke up and no dots, hamza or parts still due by the grace, waiting or at its end. While the
    // grace runs the word may still be being written, body first (TO-54 IV&V F-1: سأسافر, whose فر passes as إلى).
    const plain =
      !a &&
      ((b.kind === 'wait' && b.reason === 'pause') ||
        (b.kind === 'finish' && b.reason === 'pause' && !gracePending(pens, line, policy, exp)));
    const cut = plain ? nextWordCut(ink, pens, v.targets, FL, policy) : null;
    if (b.kind === 'finish' || cut !== null) {
      const count = cut ?? (b.kind === 'finish' ? b.count : ink.length);
      cancelIdle();
      flowCheck(ink.slice(0, count), cut !== null ? 'next-word' : b.kind === 'finish' ? b.reason : 'pause');
      // The next word started: its strokes are unchecked ink, judged in their turn.
      if (count < ink.length && !attemptRef.current && !sentRef.current.done) timer.current = setTimeout(() => evaluateRef.current(), 0);
      return;
    }
    if (b.kind === 'cue') {
      // A small word that passes, rested on: judge nothing, point to Check word (R-91).
      hideWait();
      setCheckCued(true);
      return;
    }
    if (b.kind !== 'wait') return;
    if (!a) precompute(ink);
    if (b.until !== null) timer.current = setTimeout(() => evaluateRef.current(), Math.max(0, b.until - now) + 2);
    if (b.reason === 'small' || b.until === null) hideWait();
    else scheduleWait(ink, b.until, now, b.reason);
  };
  const evaluateRef = useRef(evaluate);
  useEffect(() => {
    evaluateRef.current = evaluate;
  });

  // ---------- flow: checking a word, setting it in print, and a miss ----------

  /** Put the held strokes at 35 percent: they are never checked while held. */
  const hold = (ids: number[]) => {
    if (!ids.length) return;
    heldRef.current = [...heldRef.current, ...ids];
    setHeldState(heldRef.current);
    pad.current?.setAlpha(ids, 0.35);
  };
  const releaseHeld = () => {
    const ids = heldRef.current;
    heldRef.current = [];
    setHeldState([]);
    return ids;
  };

  /** Ink taken off the line fades where it was (a filled-in word with its marks, a stroke after the last word). */
  const addFade = (strokes: Stroke[], marks?: Fade['marks']) => {
    const FL = Lref.current;
    if (!strokes.length || reducedMotion()) return;
    const key = keySeq.current++;
    setFades((fs) => [...fs, { key, left: 0, top: 0, width: FL.w, height: FL.h, strokes, marks }]);
    later(() => setFades((fs) => fs.filter((f) => f.key !== key)), FLOW_FADE + 40);
  };

  /** The sentence is decided (its last word set, or Done): XP is granted now; the pop rises over the last word. */
  const decideSentence = (s: SentenceTries, index: number, popDelay: number) => {
    const ok = sentenceFirst(s);
    const r = onAnswer?.(ok) ?? null;
    setReward(r);
    if (!(ok && r && r.xp > 0 && r.pop !== false)) return;
    const at = (): PopAt => ({ kind: 'above', el: root.current?.querySelectorAll<HTMLElement>('.aword')[index] ?? null, gap: 4 });
    const set = performance.now();
    const show = () => later(() => setPop(at()), reducedMotion() ? 0 : Math.max(0, popDelay - (performance.now() - set)));
    if (active.current) {
      const then = atPenUp.current;
      atPenUp.current = (stroke) => {
        then?.(stroke);
        show();
      };
    } else show();
  };

  /**
   * Set the current word: its strokes leave the pad, its print is typed in place (the sweep), the
   * answer line takes it, and if the line is now too full for the next word the typed words lift.
   */
  const commitFlowWord = (s: SentenceTries, target: Target, score: number, o: { last: boolean; strokes: Stroke[]; skipped: boolean }) => {
    const FL = Lref.current;
    const kk = wordsRef.current.length;
    const word = currentWord(s);
    const next = setWordTry(s, o.last);
    commitSent(next);
    commitWords([
      ...wordsRef.current,
      { word: target.text, say: target.say, score, firstTry: word.first === true && !o.skipped, skipped: o.skipped },
    ]);
    setFresh(kk);
    commitAttempt(null);
    stopDemo();
    const p = pad.current;
    const taken = p ? p.takeStrokes(o.strokes.map((x) => x.id)) : [];
    const reduced = reducedMotion();
    // Where the print goes: where the learner began the word, on the baseline (3.1).
    const on = typedRef.current.filter((x) => x.phase !== 'leaving');
    const prev = on.at(-1);
    const tb = textBox(target.text, script, FL.F);
    const nr = nextRight(FL, lineLeftOf(FL, typedRef.current));
    const inkW = tb.left + tb.right;
    const ink = strokesBox(taken) ?? { x0: nr - inkW, x1: nr, y0: FL.ascender, y1: FL.descender };
    const pr = printRight(ink.x1, FL, prev ? FL.w - prev.printFR - prev.printW : undefined);
    const u = union(ink, { x0: pr - inkW, x1: pr, y0: FL.baseline - tb.ascent, y1: FL.baseline + tb.descent });
    const bx0 = Math.floor(u.x0 - 6),
      bx1 = Math.ceil(u.x1 + 6),
      by0 = Math.floor(u.y0 - 2),
      by1 = Math.ceil(u.y1 + 2);
    const key = keySeq.current++;
    const sweep = !reduced && !o.skipped && taken.length > 0;
    const tw: TypedWord = {
      key,
      word: target.text,
      F: FL.F,
      printFR: FL.w - pr,
      printW: inkW,
      alignX: tb.right,
      box: { right: FL.w - bx1, top: by0, width: bx1 - bx0, height: by1 - by0 },
      skipped: o.skipped,
      fixed: !o.skipped && word.n > 1,
      phase: sweep ? 'sweep' : 'set',
      ink: sweep ? { strokes: taken, dx: -bx0, dy: -by0 } : undefined,
    };
    setTyped((ts) => [...ts, tw]);
    // A right word's wait line goes with its ink; a miss's red line goes with the filled-in word.
    const cueKey = keySeq.current;
    setCue((c) => (c?.kind === 'waiting' ? { ...c, kind: 'gone', key: cueKey } : o.skipped ? null : c));
    keySeq.current++;
    later(() => setCue((c) => (c?.key === cueKey ? null : c)), FLOW_FADE);
    if (cueTimer.current) clearTimeout(cueTimer.current);
    cueFor.current = null;

    // Line full (2.5): decided now, run when the sweep ends.
    let lift = false;
    if (!o.last) {
      const left = Math.min(...[...on, tw].map((x) => FL.w - x.printFR - x.printW));
      const nv = sentenceView(candidates, wordsRef.current);
      lift = needsLift(
        left - FL.inset,
        nv.targets.map((x) => textWidth(x.text, script, FL.F)),
        FL.F,
      );
    }
    if (reduced) {
      if (lift) dropTyped();
    } else {
      // The sweep's end and the lift are timed from the frame the typed word appears (below).
      if (lift) setLifts((n) => n + 1);
      timelines.current.set(key, lift);
    }
    if (next.done) decideSentence(next, kk, o.skipped ? 0 : FLOW_SWEEP);
  };

  // Each typed word's timeline (3.2) starts in the commit that puts it on the line, so the sweep in
  // CSS and the timers here share one start: the sweep ends at 380 ms, then a lift runs for 240 ms
  // from the commit that starts it, so its animation always plays whole, however busy the page is.
  useLayoutEffect(() => {
    for (const [key, lift] of [...timelines.current]) {
      if (!typed.some((x) => x.key === key)) continue;
      timelines.current.delete(key);
      if (lift) liftBy.current.add(key);
      later(() => {
        setTyped((ts) =>
          ts.map((x) =>
            lift && x.key <= key ? { ...x, phase: 'leaving', ink: undefined } : x.key === key ? { ...x, phase: 'set', ink: undefined } : x,
          ),
        );
      }, FLOW_SWEEP);
    }
    for (const x of typed) {
      if (x.phase !== 'leaving' || leaving.current.has(x.key)) continue;
      leaving.current.add(x.key);
      later(() => {
        leaving.current.delete(x.key);
        setTyped((ts) => ts.filter((y) => y.key !== x.key));
        if (liftBy.current.delete(x.key)) setLifts((n) => n - 1);
      }, FLOW_LIFT);
    }
    // setTyped is a plain function over a ref; later is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed]);

  /** A right word on the line. */
  const flowRight = (s1: SentenceTries, best: Attempt, strokes: Stroke[]) => {
    const v = sentenceView(candidates, wordsRef.current);
    const w = best.target.text;
    const { complete, last } = afterSet(v.live, v.k, w);
    const fixed = currentWord(s1).n > 1;
    setStatus(
      last
        ? `Right: ${w}.`
        : complete
          ? `Right: ${w}. That is a full answer. Keep writing, or press Done.`
          : `${fixed ? 'Right on the retry' : 'Right'}: ${w}. Write the next word.`,
    );
    // The spoken word is the confirmation; the chime plays when it is not spoken, and for the last word (8.1).
    const spoke = sayChoice(w, best.target.say);
    if (last || !spoke) sfx('good');
    if (last) {
      // The line is finished: ink written after the last word (the next word's first stroke that set
      // it) fades where it is, never checked (2.6). A stroke still in progress fades at its pen-up,
      // where the done state then shows.
      const word = new Set(strokes.map((x) => x.id));
      const after = uncheckedStrokes().filter((x) => !word.has(x.id));
      if (after.length) addFade(pad.current?.takeStrokes(after.map((x) => x.id)) ?? []);
      if (active.current) {
        setHoldDone(true);
        atPenUp.current = (stroke) => {
          if (stroke) addFade(pad.current?.takeStrokes([stroke.id]) ?? []);
          setHoldDone(false);
        };
      }
    }
    commitFlowWord(s1, best.target, best.result.score, { last, strokes, skipped: false });
    if (last) closeWith(complete!.text, complete!.say, 1100);
  };

  /**
   * A miss: marked in place, the W1 slip in the bar. Strokes after the missed word are held. When the
   * miss was found as the next word started (at that stroke's pen-up), or with a stroke in progress
   * (Check word or Enter pressed while the pen is down, shown at that pen-up), the learner is mid-word:
   * the settle time applies before a pen-down counts as Try again (5.2).
   */
  const flowMiss = (s1: SentenceTries, best: Attempt, strokes: Stroke[], how: 'pause' | 'next-word' | 'button', scored: string[]) => {
    const FL = Lref.current;
    const b = strokesBox(strokes)!;
    // Where the ink was scored: each candidate word in its own slot there, as the check laid out the targets.
    const { right } = scoreKey(strokes, best.target);
    const missed = new Set(strokes.map((x) => x.id));
    // Strokes after the missed word are held, not checked: they may be the start of the next word.
    const rest = uncheckedStrokes()
      .filter((x) => !missed.has(x.id))
      .map((x) => x.id);
    const show = (heldIds: number[], settle: boolean) => {
      sfx('bad');
      sayNow(best.target.text, best.target.say);
      commitSent(s1);
      commitAttempt({ ...best, ids: [...missed] });
      nameMiss(strokes, scored, (t) => inPadSlot(FL, right, t, script), settle);
      setStatus('');
      setCue({
        key: keySeq.current++,
        kind: 'miss',
        left: b.x0 + 4,
        width: Math.max(4, b.x1 - b.x0 - 8),
        top: Math.min(FL.h - 8, Math.max(FL.cue, b.y1 + 6)),
      });
      hold(heldIds);
      settleFrom.current = settle ? lastUp.current : null;
    };
    if (active.current) atPenUp.current = (stroke) => show(stroke ? [...rest, stroke.id] : rest, true);
    else show(rest, how === 'next-word');
  };

  /** Check the given unchecked strokes as the current word (pause, next word, or Check word: the same check, R-69). */
  const flowCheck = (strokes: Stroke[], how: 'pause' | 'next-word' | 'button') => {
    if (!strokes.length || attemptRef.current || sentRef.current.done) return;
    const best = bestFor(strokes);
    if (!best) return;
    clearAuto();
    cancelIdle();
    stopDemo();
    const s1 = answerWord(sentRef.current, best.ok);
    if (best.ok) flowRight(s1, best, strokes);
    else {
      hideWait();
      // bestFor scored the ink against every live target: none of them may be named as what was written.
      const v = sentenceView(candidates, wordsRef.current);
      const scored = v.targets.map((x) => x.text);
      // In Copy and Trace the line shows the word to write next: a miss is explained against that word,
      // never against another accepted answer's word the ink happened to fit better (TO-53 item H, R-140).
      const asked = ex.mode !== 'recall' ? v.targets.find((x) => x.text === v.model?.words[v.k]) : undefined;
      flowMiss(s1, (asked && scoreTarget(strokes, asked)) || best, strokes, how, scored);
    }
  };

  /**
   * Check word: the word in progress is checked at once. When the unchecked ink holds more than one word (written on
   * with Check words as I write off), each is checked as its own word, in turn, as the line would have checked them
   * (TO-54 item D): a right word is set and the next is checked; a miss holds the rest as the next word's start.
   */
  const checkWordNow = () => {
    if (finished || attemptRef.current) return;
    interrupt();
    const ink = uncheckedStrokes();
    const n = firstWordOf(ink);
    flowCheck(ink.slice(0, n), 'button');
    if (n < ink.length && !attemptRef.current && !sentRef.current.done) timer.current = setTimeout(() => checkWordRef.current(), 0);
  };
  const checkWordRef = useRef(checkWordNow);
  useEffect(() => {
    checkWordRef.current = checkWordNow;
  });

  const onFlowStrokeStart = (at: StrokeStart) => {
    pauseWrote();
    setPenIsDown(true);
    clearAuto();
    cancelIdle();
    hideWait();
    if (at.erase) {
      active.current = null;
      return;
    }
    active.current = at;
    if (attemptRef.current) {
      const tw = currentWord(sentRef.current);
      if (tw.phase === 'wrong' && canRetry(tw)) {
        // A stroke of the next word that lands while W1 is still new is held, not taken as Try again (5.2, R-73 N-1).
        if (settleFrom.current !== null && at.t - settleFrom.current < FLOW_SETTLE) holdNext.current = true;
        else tryAgain('pen');
      }
      return;
    }
    // Writing clears whatever Show me drew.
    if (demoStop.current) stopDemo();
    pad.current?.clearOverlay();
    evaluate();
  };

  const onFlowStrokeEnd = (stroke: Stroke, at: { t: number }) => {
    // Pen times are the events' own times, so a busy moment on the page never stretches a rest.
    const now = at.t;
    ups.current.set(stroke.id, now);
    lastUp.current = now;
    active.current = null;
    setPenIsDown(false);
    resumeWrote();
    if (holdNext.current) {
      holdNext.current = false;
      hold([stroke.id]);
      settleFrom.current = now;
      return;
    }
    const f = atPenUp.current;
    if (f) {
      atPenUp.current = null;
      f(stroke);
      return;
    }
    evaluate();
  };

  /**
   * A stroke cancelled by the browser or the OS (R-98): it is not on the pad and is never checked. The
   * pen is up; whatever waited for that stroke's pen-up runs without it, and the strokes before it are
   * judged as they would be after any pen-up.
   */
  const onFlowStrokeCancel = () => {
    active.current = null;
    setPenIsDown(false);
    resumeWrote();
    holdNext.current = false;
    const f = atPenUp.current;
    if (f) {
      atPenUp.current = null;
      f(null);
      return;
    }
    evaluate();
  };

  /** A pad width change (2.7): typed words keep their distance from the margin; a new size or no room lifts them at once. */
  const onPadResize = () => {
    paintFeedback();
    if (!multi) return;
    const s = pad.current?.size();
    if (!s) return;
    const nw = isNarrow();
    const FL = flowLine(s.w, nw, script);
    Lref.current = FL;
    setPadW(s.w);
    setNarrow(nw);
    if (typedRef.current.some((x) => x.F !== FL.F || s.w - x.printFR - x.printW < FL.inset)) dropTyped();
  };

  // ---------- the single item, and the actions both share ----------

  const check = () => {
    const L1 = layout.current,
      p = pad.current;
    if (!L1 || !p || locked || gateRun.current) return;
    const strokes = p.strokes();
    if (!strokes.length) return;
    let best: Attempt | null = null;
    let own: Attempt | null = null;
    let bestMs = 0;
    for (const tg of targets) {
      const tl = tg.text === current ? L1 : layoutLine(L1.w, L1.h, tg.text, script);
      const t0 = performance.now();
      const result = scoreWriting({ ...opts, strokes, text: tg.text, layout: tl });
      // The gate expects each candidate to take what this call took without the last-letter check (TO-56), which
      // ranking leaves out.
      const ms = performance.now() - t0 - (result?.lastLetterMs ?? 0);
      if (!result) continue;
      const ok = result.score >= pass;
      if (tg.text === ex.text) own = { target: tg, result, layout: tl, ok };
      if (!best || Number(ok) > Number(best.ok) || (ok === best.ok && result.score > best.result.score)) {
        best = { target: tg, result, layout: tl, ok };
        bestMs = ms;
      }
    }
    if (!best) return;
    stopDemo();
    if (!best.ok) {
      // Copy and Trace show the item's own word: a miss is explained against it, never against another accepted
      // answer the ink happened to fit better (TO-54 item K, R-145; the sentence line does the same since TO-53 H).
      grade((ex.mode !== 'recall' && own) || best, strokes, L1);
      return;
    }
    // G1 (R-113): the scorer accepted; the recognizer may still name another course word. The grade
    // waits for it at most PAD_GATE_BUDGET ms past the accept, then the scorer's grade stands.
    const accepted = best;
    const run = gatePad({
      strokes,
      accepted: texts,
      target: best.target.text,
      score: best.result.score,
      precision: best.result.precision,
      recall: best.result.recall,
      scoreMs: bestMs,
      acceptedAt: performance.now(),
      layout: L1,
      mode: ex.mode,
      passScore: pass,
      script,
    });
    gateRun.current = run;
    setGating(true);
    markGate('pending');
    void run.result.then((g) => {
      if (gateRun.current !== run) return;
      gateRun.current = null;
      setGating(false);
      if (!g) return;
      markGate(g.outcome);
      grade(g.outcome === 'refused' && g.word ? { ...accepted, ok: false, named: g.word } : accepted, strokes, L1);
    });
  };

  /** Show the grade of a single item's check: its sound, the bar, the tries and the XP, and "You wrote" for a miss. */
  const grade = (best: Attempt, strokes: Stroke[], L1: LineLayout) => {
    sfx(best.ok ? 'good' : 'bad');
    commitAttempt(best);
    if (best.named) {
      // G1 named the word already: the You wrote row shows it at once.
      setWrote(best.named);
      markWrote('named');
    } else if (!best.ok)
      // Every target was scored at the check, so none of them may be named as what was written.
      nameMiss(
        strokes,
        targets.map((x) => x.text),
        L1,
      );
    setTries(answer(tries, best.ok));
    if (tries.n === 0) decide(best.ok, () => popOverInk(strokes));
    later(() => sayChoice(best.target.text, best.target.say), 400);
  };

  /** The retry: the pad clears for another go at the same word, or the whole item. */
  const tryAgain = (by: 'button' | 'pen' = 'button') => {
    stopDemo();
    const a = attemptRef.current;
    commitAttempt(null);
    if (multi) {
      // The missed word, its marks and the red line go, and so do the held strokes (5.1 R).
      commitSent(retryWord(sentRef.current));
      pad.current?.takeStrokes([...(a?.ids ?? []), ...releaseHeld()]);
      pad.current?.clearOverlay();
      setCue(null);
      settleFrom.current = null;
      setRetryBy(by);
      return;
    }
    setTries((x) => retry(x));
    setRetried(true);
    clearPad();
  };

  /** Show answer: the model is drawn in on the pad, stroke by stroke, and spoken. */
  const show = () => {
    const a = attemptRef.current;
    if (!a) return;
    if (multi) commitSent(showWord(sentRef.current));
    else setTries((x) => showAnswer(x));
    // The answer is going in: a row not named by now is not needed (a row already shown stays).
    cancelWrote();
    dropWaiting();
    sayNow(a.target.text, a.target.say);
    stopDemo();
    demoPending.current = true;
    // The bar grows with the Answer row, which resizes a single item's pad: play once it has settled.
    later(() => {
      demoPending.current = false;
      runDemo(a.target.text, reducedMotion(), a.layout);
    }, 80);
  };

  /** Give up on this word: it is set for the learner in red, marked, and spoken. */
  const skipWord = () => {
    const a = attemptRef.current;
    const v = sentenceView(candidates, wordsRef.current);
    const target = a?.target ?? v.targets[0];
    if (!target) return;
    const tw = currentWord(sentRef.current);
    if (!tw.shown) sayNow(target.text, target.say);
    const { last } = afterSet(v.live, v.k, target.text);
    setStatus(`Filled in: ${target.text}.${last ? '' : ' Write the next word.'}`);
    const p = pad.current;
    const missed = a?.ids && p ? p.strokes().filter((x) => a.ids!.includes(x.id)) : [];
    // The missed ink and its marks fade where they were; held strokes are the start of the next word.
    if (a && missed.length)
      addFade(missed, (ctx) => {
        if (!tw.shown) drawFeedback(ctx, a.result, a.target.text, a.layout, script);
      });
    const back = releaseHeld();
    p?.setAlpha(back, 1);
    p?.clearOverlay();
    setCue(null);
    settleFrom.current = null;
    commitFlowWord(sentRef.current, target, 0, { last, strokes: missed, skipped: true });
    if (!last && back.length && p) {
      // The held strokes are the start of the next word. When the rest of a miss the line cut short comes before the
      // next word's strokes, it fades: the strokes stay from the next-word start whose strokes pass as the next word
      // (TO-54 IV&V F-2). When they pass as the next word, they are checked by themselves after a rest counted from Skip
      // word, since the learner stopped writing to read the miss (TO-54 item C, cold run friction 23). Otherwise they
      // stay as they are, the start of a word still being written, checked with what comes next.
      const { kept, passes } = keptAfterSkip(p.strokes().filter((x) => back.includes(x.id)));
      const gone = back.filter((id) => !kept.includes(id));
      if (gone.length) addFade(p.takeStrokes(gone));
      if (passes) {
        const t = performance.now();
        for (const id of kept) ups.current.set(id, t);
        lastUp.current = t;
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => evaluateRef.current(), 0);
      }
    }
  };

  /** What stays of the held strokes after Skip word: all, or from the next-word start whose strokes pass as the next word. */
  const keptAfterSkip = (held: Stroke[]): { kept: number[]; passes: boolean } => {
    const FL = Lref.current;
    const next = sentenceView(candidates, wordsRef.current).targets;
    const all = held.map((x) => x.id);
    const ok = (ss: Stroke[]) => ss.length > 0 && next.some((tg) => !!scoreTarget(ss, tg)?.ok);
    if (!held.length || !next.length || !FL.w) return { kept: all, passes: false };
    if (ok(held)) return { kept: all, passes: true };
    const pens = held.map((x) => penStrokeOf(x, ups.current.get(x.id) ?? x.points[x.points.length - 1].t));
    const j = nextWordStarts(pens, padLine(FL, script), boundaryPolicy(getSettings().checkPause)).find((k) => ok(held.slice(k)));
    return j === undefined ? { kept: all, passes: false } : { kept: held.slice(j).map((x) => x.id), passes: true };
  };

  /** Done (6.2): the sentence ends with the words set; unchecked ink is dropped, never checked. */
  const done = () => {
    const s = endSentence(sentRef.current);
    if (s === sentRef.current) return;
    interrupt();
    const p = pad.current;
    if (p) p.takeStrokes(uncheckedStrokes().map((x) => x.id));
    commitSent(s);
    const m = sentenceView(candidates, wordsRef.current).matched;
    if (m) closeWith(m.text, m.say, 0);
    decideSentence(s, wordsRef.current.length - 1, 0);
  };

  /**
   * Skip. An item that plays its Arabic (Listen and write, Listen and answer) first shows what was said
   * and what it means, as a check does, and Continue moves on (cold run item 11). Others move on at once.
   */
  const skip = () => {
    if (!ex.reveal) return onDone(false);
    interrupt();
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    cancelWrote(null);
    gateRun.current?.cancel();
    gateRun.current = null;
    setGating(false);
    stopDemo();
    setSkipShown(true);
  };

  const finish = () => {
    cancelWrote();
    // A closing sentence not played yet plays now, so Continue never drops it (40A-25).
    closingDue.current?.();
    onDone(multi ? sentenceFirst(sentRef.current) : reported(tries));
  };

  const onInk = (strokes: Stroke[]) => setInkIds(strokes.map((s) => s.id));

  const showMe = () => {
    interrupt();
    if (multi) runDemo(current, reducedMotion(), inPadSlot(L, nextRightX, current, script));
    else runDemo(current, reducedMotion());
  };

  // Ctrl+Z / Ctrl+Y on the pad (unchecked ink only: a set word has left the pad)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || locked) return;
      const key = e.key.toLowerCase();
      if (key !== 'z' && key !== 'y') return;
      e.preventDefault();
      if (multi) {
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
        if (cueTimer.current) clearTimeout(cueTimer.current);
        cueFor.current = null;
        setCue((c) => (c?.kind === 'waiting' ? null : c));
      }
      if (key === 'y' || e.shiftKey) pad.current?.redo();
      else pad.current?.undo();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [locked, multi]);

  // At each miss and after Show answer, the pad (with its marks or the answer on it) stays in view.
  // W2 too (F-7, TO-27): a longer slip in a wider body font must not leave the pad under the bar.
  useEffect(() => {
    if (w1 || w2 || sState)
      root.current?.querySelector('.pad')?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'instant' : 'auto' });
  }, [w1, w2, sState]);

  // The answer line keeps one height for the whole item (7.2): every accepted answer is measured in
  // a hidden copy of the line, in each state it can show, and the tallest sets its minimum height.
  const revealWords = ex.mode !== 'recall';
  const [reserve, setReserve] = useState(0);
  useLayoutEffect(() => {
    const box = answerBox.current,
      ol = box?.querySelector<HTMLElement>('.answer-line:not(.answer-measure)');
    if (!multi || !box || !ol) return;
    let width = -1;
    const measure = () => {
      if (ol.clientWidth === width) return;
      width = ol.clientWidth;
      let tallest = 0;
      for (const c of candidates)
        for (let j = revealWords ? c.words.length : 0; j <= c.words.length; j++) {
          const m = document.createElement('ol');
          m.className = 'answer-line answer-measure';
          m.dir = 'rtl';
          m.setAttribute('aria-hidden', 'true');
          m.style.width = `${width}px`;
          c.words.forEach((w, i) => {
            const li = document.createElement('li');
            li.className = `aword ${i < j ? 'is-set' : 'is-todo'}`;
            li.style.borderBottomWidth = '3px';
            if (i < j || revealWords) {
              const span = document.createElement('span');
              span.className = 'aword-btn';
              const bdi = document.createElement('bdi');
              bdi.lang = 'ar';
              bdi.textContent = w;
              span.appendChild(bdi);
              li.appendChild(span);
            } else {
              const blank = document.createElement('span');
              blank.className = 'aword-blank';
              li.appendChild(blank);
            }
            m.appendChild(li);
          });
          box.appendChild(m);
          tallest = Math.max(tallest, m.getBoundingClientRect().height);
          m.remove();
        }
      setReserve(Math.ceil(tallest));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    return () => ro.disconnect();
  }, [multi, candidates, revealWords]);

  // The explanation of the miss on the pad.
  const rows = useMemo(() => {
    if (!attempt || attempt.ok) return [];
    return explain(
      ex,
      {
        kind: 'write',
        result: attempt.result,
        target: attempt.target,
        word: multi ? k : undefined,
        retried: !canRetry(t),
        passScore: pass,
        wrote,
        refused: !!attempt.named,
      },
      script,
    );
  }, [attempt, ex, multi, k, t, pass, script, wrote]);
  const shownRows = rows.filter((r) => r.mark !== 'answer' || showsAnswerRow(t));

  // R-71 (1): in a sentence the writing line stays whole and in place in W1, W2 and S. Where a long
  // slip would bring the bar over the line (phone widths, with the re-queue note and a two-row answer
  // line), the slip scrolls inside the bar instead of the line moving. F-7 (TO-27) for a letter or a
  // word: at least 240 px of the pad stays in view, and the whole ink with a margin below it (TO-32
  // IV&V F-2: the ink stays where it was drawn when the pad shrinks); a slip that would leave less,
  // as the You wrote row can at phone widths, scrolls inside the bar for the rest.
  useLayoutEffect(() => {
    const el = root.current;
    const padEl = el?.querySelector<HTMLElement>('.pad');
    if (padEl) padEl.style.minHeight = '';
    if (!el || !(w1 || w2 || sState)) return;
    const bodyEl = el.querySelector<HTMLElement>('.write-body'),
      barEl = el.querySelector<HTMLElement>('.checkbar'),
      slip = barEl?.querySelector<HTMLElement>('.slip');
    if (!padEl || !bodyEl || !barEl || !slip) return;
    slip.style.maxHeight = '';
    slip.style.overflowY = '';
    // A single item's pad is kept at least as tall as its ink and a margin below it: the pad shrinks as
    // the bar grows, but the ink stays where it was drawn (TO-32 IV&V F-2).
    const ink = multi ? null : strokesBox(pad.current?.strokes() ?? []);
    if (ink) padEl.style.minHeight = `${Math.ceil(Math.max(PAD_IN_VIEW, ink.y1 + INK_MARGIN))}px`;
    const p = padEl.getBoundingClientRect(),
      b = bodyEl.getBoundingClientRect(),
      c = barEl.getBoundingClientRect();
    const top = Math.max(p.top, b.top);
    const need = Math.max(top + PAD_IN_VIEW, ink ? p.top + ink.y1 + INK_MARGIN : -Infinity);
    const over = multi ? Math.ceil(p.bottom - c.top) : Math.ceil(need - Math.min(p.bottom, b.bottom, c.top));
    if (over > 0) {
      slip.style.maxHeight = `${Math.max(72, slip.offsetHeight - over)}px`;
      slip.style.overflowY = 'auto';
    }
  }, [multi, w1, w2, sState, shownRows.length]);

  // What the bottom bar shows.
  const firstTry = setWords.filter((w) => w.firstTry).length;
  const skipped = setWords.filter((w) => w.skipped).length;
  const sentenceScore = setWords.length ? Math.round(setWords.reduce((a, w) => a + w.score, 0) / setWords.length) : 0;
  const reveal = ex.reveal && (
    <p className="reveal">
      <bdi lang="ar" className="reveal-ar">
        {ex.reveal.ar}
      </bdi>{' '}
      <span className="reveal-en">{ex.reveal.en}</span>
      {ex.answers?.length ? (
        <>
          {' '}
          <span className="reveal-answer">
            {skipShown ? 'One answer: ' : 'Answer: '}
            <bdi lang="ar">{skipShown ? ex.text : multi ? matched?.text : attempt?.target.text}</bdi>
          </span>
        </>
      ) : null}
    </p>
  );

  let bar: Parameters<typeof CheckBar>[0];
  if (skipShown) {
    // Skipped: what was said and what it means, then on to the next item, which counts this one as missed.
    bar = {
      state: 'wrong',
      onContinue: () => onDone(false),
      actions: [{ label: 'Continue', run: () => onDone(false), kind: 'primary' }],
      title: 'Skipped',
      detail: reveal,
    };
  } else if (finishedView) {
    const all = sentenceFirst(sent);
    // The ring agrees with the count (40C-21): every word right on the first try shows the handwriting
    // score; a word that took its retry shows the share of words right on the first try, in the done
    // sentence's green whatever the share (TO-42A fix round 1, F-6).
    const share = setWords.length ? Math.round((100 * firstTry) / setWords.length) : 0;
    bar = {
      state: skipped ? 'wrong' : 'correct',
      onContinue: finish,
      actions: [{ label: 'Continue', run: finish, kind: 'primary' }],
      badge: skipped ? undefined : all ? (
        <ScoreRing score={sentenceScore} pass={pass} />
      ) : (
        <ScoreRing score={share} pass={pass} good label={`${firstTry} of ${setWords.length} words right on the first try`} />
      ),
      title: skipped
        ? skipped === 1
          ? 'One word was filled in for you'
          : `${skipped} words were filled in for you`
        : all
          ? verdictFor(sentenceScore, pass)
          : 'Sentence done',
      detail: (
        <>
          {reveal}
          {all ? 'Every word right on the first try.' : `${firstTry} of ${setWords.length} words right on the first try.`}
          {all && <RewardLine reward={reward} />}
        </>
      ),
    };
  } else if (attempt?.ok) {
    // A single item, right: on its first answer or on the retry.
    const first = tries.n === 1;
    bar = {
      state: 'correct',
      onContinue: finish,
      actions: [{ label: 'Continue', run: finish, kind: 'primary' }],
      badge: <ScoreRing score={attempt.result.score} pass={pass} />,
      title: first ? titleFor(attempt.result, pass) : 'Right on the retry',
      detail: (
        <>
          {reveal}
          {feedbackFor(attempt.result, true)}
          {first ? <RewardLine reward={reward} /> : ' Retries earn no XP.'}
        </>
      ),
    };
  } else if (attempt) {
    // Ink the recognizer names as another course word is a different word, not a dot slip (40B-08); so
    // is ink G1 refused (R-113), a letter named as another letter included.
    const head = attempt.named
      ? differentTitle(attempt.target.text, attempt.named)
      : namedOtherWord(attempt.target.text, wrote)
        ? 'Different word'
        : titleFor(attempt.result, pass);
    // After Show answer the one button says what it does: the word goes in and the line moves on (40C-22).
    const nextLabel = multi && afterSet(view.live, view.k, attempt.target.text).last ? 'Finish sentence' : 'Next word';
    const actions: BarAction[] = w1
      ? [
          multi ? { label: 'Skip word', run: skipWord, kind: 'quiet' } : { label: 'Continue', run: finish, kind: 'secondary' },
          { label: 'Try again', run: () => tryAgain('button'), kind: 'primary' },
        ]
      : w2
        ? [
            { label: 'Show answer', run: show, kind: 'secondary' },
            { label: 'Continue', run: multi ? skipWord : finish, kind: 'primary' },
          ]
        : [multi ? { label: nextLabel, run: skipWord, kind: 'primary' } : { label: 'Continue', run: finish, kind: 'primary' }];
    bar = {
      state: 'wrong',
      onContinue: multi ? skipWord : finish,
      actions,
      // G1 keeps the scorer's score; the ring shows it as a miss.
      badge: <ScoreRing score={attempt.result.score} pass={pass} good={attempt.named ? false : undefined} />,
      title: head,
      detail: shownRows.length ? undefined : (
        <>
          {!multi && reveal}
          {feedbackFor(attempt.result, false)}
        </>
      ),
      explain: <ExplainSlip rows={shownRows} note={w1} />,
      actionsNote: w1 ? 'Retries earn no XP.' : undefined,
      liveText: `${head}. ${explainText(shownRows)}${w1 ? ' Retries earn no XP. Try again, or continue.' : w2 ? ' Show answer, or continue.' : ''}`,
    };
  } else if (multi) {
    // The flow line's idle bar (5.4, 6.2): Skip, the retry banner or the full-answer note, Done, Check word.
    bar = {
      state: 'idle',
      canCheck: unchecked.length > 0 && !finished,
      checkLabel: 'Check word',
      onCheck: checkWordNow,
      // R-91: a small word that passes, rested on, is never checked by itself; Check word pulses instead.
      checkClass: checkCued && unchecked.length > 0 ? 'is-cued' : undefined,
      idleLive: checkCued && unchecked.length > 0 ? 'Tap Check word to check this word.' : '',
      onSkip: skip,
      onContinue: () => onDone(false),
      idleActions: offers ? [{ label: 'Done', run: done, kind: 'secondary', className: 'flow-done' }] : [],
      aside: onRetry ? (
        <RetryBanner focus={retryBy === 'button'} />
      ) : offers ? (
        <p className="flow-note" role="status">
          That is a full answer. Keep writing, or press Done.
        </p>
      ) : cue?.kind === 'waiting' && cue.longer ? (
        <p className="flow-note flow-wait-note" role="status">
          {WAIT_NOTE[cue.longer]}
        </p>
      ) : undefined,
    };
  } else {
    bar = {
      state: 'idle',
      // While G1 decides (at most PAD_GATE_BUDGET ms), Check waits with the pad.
      canCheck: inkIds.length > 0 && !gating,
      checkLabel: 'Check',
      onCheck: check,
      onSkip: skip,
      onContinue: () => onDone(false),
    };
  }

  // The "write here" nuqta: on an empty stretch of line, with the pen up and nothing pending (2.4).
  const here =
    multi && padW > 0 && !result && !finished && !penIsDown && !unchecked.length && !lifts && !typed.some((x) => x.phase !== 'set')
      ? nextRightX
      : null;

  const padLabel =
    (listening || (multi && !revealWords) ? `Writing pad. ${title}${multi ? `, word ${k + 1}` : ''}` : `Writing pad. ${title} ${current}`) +
    (offers ? ', or press Done' : '');

  return (
    <div className="ex ex-write" ref={root} data-tries={multi ? `${t.n} ${t.phase}` : undefined}>
      <div className={`ex-body write-body ${multi ? 'has-words has-flow' : ''} ${result ? 'is-result' : ''}`}>
        <div className="write-head">
          <div>
            {retried && !multi && <RetryBanner focus />}
            <h2 className="ex-title">{title}</h2>
            <p className="ex-sub">{ex.prompt}</p>
            {ex.hint && hintOpen && (
              // The first word of the model answer and its length (40A-15): help the prompt does not give.
              <p className="hint-line" id={hintId} aria-live="polite">
                <span className="hint-label">One answer:</span>
                <bdi lang="ar" className="ar-inline">
                  {hint.say ?? hint.word}
                </bdi>
                <SpeakButton text={hint.word} vocalized={hint.say} label={hint.tr ? `Hear ${hint.tr}` : 'Hear it'} />
                {`${hint.tr ? ` (${hint.tr})` : ''}${hintMore(hint.more)}.`}
              </p>
            )}
          </div>
          <div className="write-head-side">
            {listening ? (
              <div className="listen-btns">
                <button type="button" className="btn btn-secondary listen-play" onClick={() => play()}>
                  {Icon.speaker()} Play
                </button>
                <button type="button" className="btn btn-quiet listen-slow" onClick={() => play(true)}>
                  Slow
                </button>
                {ex.hint && (
                  <button
                    type="button"
                    className="btn btn-quiet hint-btn"
                    aria-expanded={hintOpen}
                    aria-controls={hintId}
                    onClick={() => setHintOpen((o) => !o)}
                  >
                    {hintOpen ? 'Hide hint' : 'Hint'}
                  </button>
                )}
              </div>
            ) : (
              <SpeakButton text={ex.text} vocalized={ex.say} label="Hear it" />
            )}
            {ex.mode === 'copy' && !multi && (
              <div className="model-card" lang="ar" dir="rtl" aria-label="Model to copy">
                {ex.text}
              </div>
            )}
          </div>
        </div>

        {multi && (
          <div className="answer" ref={answerBox}>
            <ol className="answer-line" dir="rtl" aria-label="Your answer" style={reserve ? { minHeight: reserve } : undefined}>
              {shown.words.map((w, i) => {
                const done = setWords[i];
                // After Show answer the missed word fills its slot (40C-22).
                const showing = !done && i === k && sState;
                const state = done ? (done.skipped ? 'skipped' : done.firstTry ? 'set' : 'fixed') : i === k ? 'current' : 'todo';
                const say = done ? done.say : showing ? attempt.target.say : shown.says[i];
                const word = done ? done.word : showing ? attempt.target.text : w;
                const visible = !!done || revealWords || showing;
                const label = `Word ${i + 1}${
                  state === 'set' || state === 'fixed'
                    ? ''
                    : state === 'skipped'
                      ? ', filled in'
                      : state === 'current'
                        ? ', write this one next'
                        : ''
                }`;
                return (
                  <li key={i} className={`aword is-${state} ${showing ? 'is-shown' : ''} ${i === fresh && done ? 'is-new' : ''}`}>
                    {visible ? (
                      <button type="button" className="aword-btn" onClick={() => sayNow(word, say)} aria-label={`${label}: hear it`}>
                        <bdi lang="ar">{word}</bdi>
                      </button>
                    ) : (
                      <span className="aword-blank" aria-label={label} />
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="sr-only" role="status">
              {withArabic(status)}
            </p>
          </div>
        )}

        <InkPad
          ref={pad}
          className={multi ? 'pad is-flow' : 'pad'}
          style={multi ? { ['--flow-h' as string]: `${padH}px` } : undefined}
          drawBackground={drawBackground}
          onChange={onInk}
          onResize={onPadResize}
          onStrokeStart={
            multi
              ? onFlowStrokeStart
              : () => {
                  pauseWrote();
                  // At the first miss a pen-down on the pad is Try again: the stroke starts the retry.
                  if (w1) tryAgain();
                  // Writing clears whatever Show me drew.
                  if (demoStop.current) stopDemo();
                  pad.current?.clearOverlay();
                }
          }
          onStrokeEnd={multi ? onFlowStrokeEnd : undefined}
          onStrokeCancel={multi ? onFlowStrokeCancel : undefined}
          onEraseEnd={
            multi
              ? () => {
                  setPenIsDown(false);
                  resumeWrote();
                }
              : undefined
          }
          onHover={
            multi
              ? (h) => {
                  hover.current = h;
                }
              : undefined
          }
          underlay={
            multi && padW > 0 ? (
              <FlowLayer
                L={L}
                script={script}
                words={typed}
                cue={cue}
                here={here}
                fades={fades}
                inkStyle={inkStyle}
                nextRightX={nextRightX}
                floor={
                  L.w && view.targets.length
                    ? boundaryPolicy().minWidthShare * Math.min(...shapesFor(view.targets, L).map((x) => x.centreEm)) * L.F
                    : null
                }
              />
            ) : undefined
          }
          tool={tool}
          locked={locked}
          unlockPen={w1}
          label={padLabel}
        />

        <div className="pad-tools" role="toolbar" aria-label="Pen tools">
          <button
            type="button"
            className="tool"
            onClick={() => {
              interrupt();
              pad.current?.undo();
            }}
            disabled={locked}
          >
            {Icon.undo()} Undo
          </button>
          <button
            type="button"
            className={`tool ${tool === 'erase' ? 'is-on' : ''}`}
            aria-pressed={tool === 'erase'}
            onClick={() => setTool(tool === 'erase' ? 'ink' : 'erase')}
            disabled={locked}
          >
            {Icon.eraser()} Eraser
          </button>
          <button
            type="button"
            className="tool"
            onClick={() => {
              interrupt();
              pad.current?.clear();
            }}
            disabled={locked || !(multi ? unchecked : inkIds).length}
          >
            {Icon.clear()} Clear
          </button>
          <span className="tool-sep" />
          <div className="seg" role="radiogroup" aria-label="Pen style">
            {(['pen', 'qalam'] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={settings.penStyle === s}
                className={settings.penStyle === s ? 'is-on' : ''}
                onClick={() => updateSettings({ penStyle: s })}
              >
                {s === 'pen' ? 'Pen' : 'Qalam nib'}
              </button>
            ))}
          </div>
          <span className="tool-grow" />
          <button type="button" className="tool" onClick={showMe} disabled={locked || demoing}>
            {Icon.play()} {multi ? 'Show me this word' : 'Show me'}
          </button>
        </div>
        {pop && reward && <XpPop reward={reward} at={pop} onGone={() => setPop(null)} />}
      </div>

      <CheckBar {...bar} />
    </div>
  );
}
