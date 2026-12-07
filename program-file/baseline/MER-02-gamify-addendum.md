# MER-02 gamify addendum v1: wrong-answer explanation and retry, XP pop and goal bar, more celebrations

Seat DESIGN. Program PATH. Task order TO-23. Rulings R-51 (Cal's request, verbatim there), R-35 (IP rule), R-43 (TO-20 findings are build requirements).

Purpose. Extends `baseline/MER-02-gamify.md` (not edited) so TO-21 can build three things Cal asked for without guessing: (a) when an answer is wrong, an explanation built from course data and one retry that earns nothing; (b) a "+N XP" pop at the right answer and a daily goal bar that slides out of the stats bar, fills and tucks back; (c) more celebrations for streaks and other accomplishments. Where this addendum and MER-02 differ, this addendum wins for the items listed in section 0.2; everything else in MER-02 stands.

Inputs read. MER-02-gamify.md (all sections), its IV&V record `verification/TO-20-ivv.md` (F1 to F13), DECISIONS.md (R-35, R-36, R-43, R-51), CLAUDE.md, the TO-20 prototype, and the TO-21 worktree source (read only; at 29bbfb6 when this order started, then at 70d8cc6 with step 4 in its working tree, for the names TO-21 has already given `grantXp`, `rewardAnswer`, `GrantResult`, `StatsBar` and the celebration queue): `exercises/Runner.tsx`, `run.ts`, `ui.tsx` (CheckBar), `ChooseExercise.tsx`, `WritingExercise.tsx`, `WordBank.tsx`, `MatchPairs.tsx`, `LetterBuilder.tsx`, `IntroCard.tsx`, `types.ts`; `writing/scorer.ts` (ScoreResult, hints, `verdictFor`); `script/arabic.ts`, `arabicNames.ts`, `types.ts`; `course/build.ts`, `words.ts` (`chooseOf`, `distractors`, `copyOf`, `recallOf`), `letters.ts` (`LETTER_SOUNDS`, `describe`), `drills.ts` (`asMode`), `review.ts`, `vocab.ts`, `index.ts` (`partsOf`), `types.ts` (PARTS). The live app (dist at 29bbfb6) was screenshotted at 1440 and 390 px in a choose and a pen wrong state to measure today's layout.

Limits. The scorer has no per-letter or join location inside a word: it flags a look-alike letter only for single letters (`confusedWith`), and for words it reports the dot count, dot placement, stroke direction, stroke order and missing or wandering shape, plus red marks on the pad. TO-21 may not change the scorer (its order, section 4), so a pen explanation names letters only through those flags and through a dot map built from ScriptConfig data (3.6). The prototype mocks pen ink with the Naskh face, not a real stroke recording. Segoe UI Variable is not on the build host (body text falls back to the Linux face; Nunito and Naskh are the real bundled files). No screen reader was run. Timings are design values, not user-tested.

Prototype and screenshots: `baseline/img/TO-23/prototype.html` (a copy of the TO-20 prototype, extended; the TO-20 file is left as IV&V checked it) and `baseline/img/TO-23/*.png` (list in section 10).

## 0. Decisions

### 0.1 Decision table

| Topic | Decision | Why |
|---|---|---|
| Explanation source | Built only from course data: VOCAB (`voc`, `tr`, `en`), ScriptConfig letter data, `LETTER_SOUNDS`, the item's own fields, and the scorer's `ScoreResult`. Never the Claude API. | R-51. |
| Where it shows | Inside the CheckBar's wrong state, as a "correction slip": a white corner of the exercise book with its red margin on the right. | One place for every kind; the bar already owns right and wrong; the slip keeps Qalam's notebook motif. |
| Immediate retries | One per appearance of an item (`RETRY_LIMIT = 1`). After it is used and missed: Show answer and Continue. | TO-23 3a. |
| What a retry earns | Nothing: no XP, no combo, never first-try right. The item's first answer is what Runner, review and XP see, exactly as today. | R-51. |
| Retry order | A choose item's four options come back rotated by one place, so the right answer moves. Tiles and letters reshuffle. The pen pad clears. | The retry asks the learner to find the answer again, not to tap the same spot. |
| XP timing | XP is granted at the first answer's check (new `onAnswer`), not at Continue. | The pop and the goal bar must show the grant at the moment of the right answer. |
| XP pop | The Keep writing float pill (MER-02 6.3) reused at the right answer, with the combo chip beside it. | One XP language across the app. |
| Goal bar | The goal pill itself grows over the lesson bar, fills, and tucks back. No new toast. | The learner learns where the goal lives. |
| Combo in lessons | Visual only, from 3 in a row; no new XP. A burst on multiples of 5. | MER-02 keeps combo XP for Keep writing; this adds no XP rule. |
| New overlay | One: Unit complete. Every other new moment reuses a MER-02 overlay or screen and adds a layer. | Fewer moving parts for TO-21. |
| Sound | Silent. No new sounds; the existing `sfx('good' / 'bad')` still plays on every check, the retry included. | MER-02 decision, R-35. |
| Match scoring | A match item is first-try right only with no mistakes. | R-51: in match every mistake is followed by a retry, and a retry cannot count as first-try right. |

### 0.2 Changes to MER-02 (this addendum wins)

1. 3.5 Grants: App grants XP in the new Runner callback `onAnswer(ex, ok)` (section 4.1), not in `onResult`. `onResult` keeps recording review only. Totals are unchanged: the same first appearances, the same first answers. In the TO-21 worktree (read at 70d8cc6 and its working tree) this is App's `answered` calling `rewardAnswer` (course/rewards.ts) from `onResult`; it moves to `onAnswer`.
2. 5.0 Queue order becomes streak, unit, level, badges (section 5.0).
3. 5.2 Module badges with the saffron look (Letters and sounds, First conversations, Part One) also get rays (F9 form) and confetti.
4. 5.4 Streak extended gains a milestone form on 3, 7, 14, 30, 100, 365 days and every 365 after (section 5.2).
5. 5.1 Complete screen: the goal check gains a nuqta burst; a perfect course part gains the teacher's mark (sections 5.5, 5.6).
6. 4.3 Unlock sentences use the singular at a value of 1 (section 7, copy fixes).
7. 7.3 CheckBar gains the explain variant and the Show answer action (section 3.9). Its live region changes (section 3.10).
8. 6.3 Keep writing's combo chip gains the burst (section 4.3) and its stats bar the goal drawer at 761 px and up.
9. Today's sentence restart (WritingExercise `restart`, the Try again on a finished sentence with filled-in words) is removed: each word has its own retry (section 3.7).

## 1. Design plan and review

Frontend-design method: plan, review against the brief, build, critique.

Plan.
- Colour: MER-02's palette and tokens only. One new use, no new hue: the slip's margin is `--margin-line` (red pen at 32 percent), as on the notebook page. Markers are nuqta rhombi in green (the answer), red (your answer) and an ink-2 outline (why).
- Type: Qalam Rounded 800 for slip labels, titles, pill and drawer numbers; Segoe UI Variable for slip sentences; Qalam Naskh 700 for every Arabic run, larger for the answer than for your answer.
- Layout: the explanation is a slip tucked into the bottom bar, three labelled rows at most (Answer, You chose or You built, Why), actions to its right at 1440 and under it at 390. Scoring feedback stays out of the work area: the XP pop sits on the corner of the right answer (or above the pad), and the goal bar lives in the top bar.
- Principles: (1) correct like a teacher: say what it is, say what yours is, never mark the learner; (2) the retry is a fresh look, not a replay; (3) nothing covers the pad or the bar; (4) every new effect is a Qalam material: nuqta, ink drop, saffron brush, stamped seal, Arabic letters.

Review against the default. The default build is a red bottom sheet reading "Correct solution:" with a single button, a gold "+10" floating to a counter, a toast with a progress bar, and trophy or flame animations. What changed and why:
- The correction is a slip of the exercise book with the red margin, and it explains both sides (the answer and what your answer actually is), so a mistake teaches a second word.
- Your answer is never struck through (a red strike reads as marking the learner); it gets a small red nuqta, the answer a green one.
- The goal bar is the goal pill growing in place, not a new floating toast; it tucks back into the pill it came from.
- Milestones are drawn from Qalam's own marks: a ring of saffron nuqta stamped round the ink drop, the unit's Arabic title writing itself in over its row of finished parts, a saffron brush circle round ١٠٠٪ as a teacher grades a perfect page, and the alphabet set round the all-letters seal. No trophies, flames, medals or mascots.
- One element per moment carries the boldness; the rest reuses MER-02 timing and keyframes.

## 2. Requirements for ENGINEERING

Behaviour that does not exist today. Each names the file that changes or is added. TO-21 builds these at its steps 4 and 5.

- H1 Tries. New `src/exercises/tries.ts`: the pure per-appearance state machine of section 3.3. Every graded exercise component uses it.
- H2 Explanations. New `src/exercises/explain.ts` (pure: `explain(ex, given, script)` returns the rows of section 3.5; `tileDiff`, `letterDiff`, `firstLetterDiff`, `dotMap`, `ordinal`) and `src/exercises/ExplainSlip.tsx` (renders the rows, section 3.9).
- H3 Course data on items. `types.ts` and the builders gain VOCAB keys (section 3.4): `ChooseExercise.options[i].key` (`words.ts chooseOf`), `WordBankExercise.tiles[i].key` (`build.ts toArabic`), `BuildExercise.key` and `tr` (`build.ts buildWord`), `WriteExercise.keys` and `answers[i].keys` (`build.ts` trace, copy, recall, dictate, respond; `words.ts copyOf`, `recallOf`); `drills.ts asMode` carries `keys` and `answers[i].keys` in its `base`. `itemKey` (review) is unchanged, so stored review entries still match.
- H4 Letter data. `ScriptConfig` gains `letterDots: Record<string, [number, 'above' | 'below']>` (section 3.6), set in `script/arabic.ts`. `script/arabicNames.ts` gains names for ة ى ء أ إ آ ؤ ئ (section 3.6). The scorer is not changed.
- H5 CheckBar. `ui.tsx` CheckBar gains `explain?: ReactNode`, `onShowAnswer?: () => void`, `liveText: string` and the action layouts of section 3.7; the class `is-explain`; the live region of section 3.10; Enter on a focused non-primary bar button activates that button.
- H6 Exercise components. `ChooseExercise.tsx`, `WordBank.tsx`, `MatchPairs.tsx`, `LetterBuilder.tsx`, `WritingExercise.tsx` adopt H1 and H2, the retry banner, Show answer, focus rules and the XP pop. Two fixes ride along: LetterBuilder today reports its last result (a build fixed by Try again counts as first-try right and gets review credit); it must report the first. MatchPairs today reports right whatever the mistakes; it reports `mistakes === 0`.
- H7 Runner. `Runner.tsx` gains the `onAnswer` prop, the combo count, the reward hand-down to the exercise, and opens the goal drawer (section 4). `run.ts` is unchanged.
- H8 XP pop. New `src/exercises/XpPop.tsx` (section 4.2).
- H9 Goal drawer. `StatsBar.tsx` (MER-02 G6) takes `drawer?: { before: number; after: number; goal: number; at: number }` (`at` is the grant's time, so a second grant re-opens or extends it) and its compact goal pill renders the drawer (section 4.4). Runner and KeepRunner set it from the grant.
- H10 App. `App.tsx` moves the XP grant to `onAnswer` (0.2 item 1); `course/rewards.ts rewardAnswer` returns `{ xp, grant: GrantResult }` as `rewardCompose` already does. After `recordPart`, App queues the unit moment (section 5.3) through `course/celebrations.ts` as `{ kind: 'moment', id: 'unit:' + lessonId }`, the addendum slot TO-21 already ranks between streak and level.
- H11 Celebrations. `Celebrate.tsx` gains the unit overlay, the streak milestone form, the module rays and confetti, the alphabet wreath; `CompleteScreen.tsx` gains the goal-check burst and the perfect mark; `KeepRunner.tsx` gains the combo burst and the drawer (section 5).
- H12 Copy. Every string in section 7, exactly.
- H13 Tests. Section 8.

## 3. Wrong answer: explanation and retry

### 3.1 States of one appearance

An appearance is one time an item is on screen: its first time in a set, or its later re-queue ("Another try at one you missed."), or one Keep writing slot.

| State | Name | What the learner sees |
|---|---|---|
| A | Answering | The item as today. |
| W1 | First miss | CheckBar wrong, the slip with Answer, You chose or You built, and Why rows; the note "Retries earn no XP."; actions Continue and Try again (primary). |
| R | Retry | The same item at once, fresh: options rotated, tiles reshuffled, or the pad cleared; the banner "Try again. No XP for this one." above the title. |
| RR | Right on the retry | CheckBar correct, title "Right on the retry", the kind's usual right detail plus "Retries earn no XP."; Continue only. No XP pop, no goal drawer, combo unchanged. |
| W2 | Retry missed | CheckBar wrong, the slip with You chose or You built and Why (no Answer row yet); actions Show answer and Continue (primary). |
| S | Shown | W2 after Show answer: the answer is put in place in the item, the Answer row appears, Show answer goes away; Continue only. |
| RF | Right first | CheckBar correct as today, plus the XP pop and the goal drawer (section 4). |

A Skip before any answer moves on as today (reported as a miss, re-queued); it shows no slip.

### 3.2 Retry rules (R-51), each a unit-testable statement

| Id | Statement | How to test |
|---|---|---|
| RT-1 | One immediate retry per appearance: after the first answer is wrong, `canRetry` is true; after the retry's answer is wrong, `canRetry` is false and `retry()` returns the state unchanged. | `tries.test.ts` |
| RT-2 | A retry earns no XP: `xpFor(t, n)` is `n` only when the first answer was right and was the only answer; after any retry it is 0. | `tries.test.ts` |
| RT-3 | A retry never counts as first-try right: `reported(t)` is the first answer's result, so a miss then a right retry reports false. | `tries.test.ts` |
| RT-4 | The later re-queue is unchanged: for a set [a, b], `advance(startRun([a, b]), reported(missThenRightRetry))` deep-equals `advance(startRun([a, b]), false)`: queue [a, b, a (retry)], `report` true. `run.ts` has no new code. | `run.test.ts` |
| RT-5 | Review is unchanged: `recordResult(ex, reported(missThenRightRetry))` writes the same entry as `recordResult(ex, false)` (misses + 1, step 1, due now). | `review.test.ts` |
| RT-6 | `onAnswer` fires exactly once per first appearance of a graded item, with the first answer; never for the retry and never for a re-queued appearance. If an item ends (Skip, Continue) without a check, Runner calls `onAnswer(ex, false)` before `onResult`. | Runner component test or e2e spy |
| RT-7 | A re-queued appearance also gets one immediate retry, and earns nothing either way (MER-02: first try only). | e2e |
| RT-8 | Show answer is offered only after the retry is used and missed (`canShowAnswer`), once. | `tries.test.ts` |
| RT-9 | On Try again a choose item's options are rotated by one place: the option at place i moves to place (i + 1) mod 4; the right answer's place always changes. | `rotate()` unit test |
| RT-10 | LetterBuilder reports its first answer, and MatchPairs reports `mistakes === 0`. | component or e2e |
| RT-11 | Keep writing: an item missed then right on its immediate retry still comes back after `RETRY_GAP` items (MER-02 6.2 step 1 keys on the first answer), and its run (combo) was reset by the miss. | `keep.test.ts` |
| RT-12 | The XP of a session equals the sum of `itemXp` over first appearances whose first answer was right, whatever retries happen. | e2e: read `qalam.stats.v1` |

### 3.3 `src/exercises/tries.ts`

```ts
/** One appearance of a graded item: the learner answers, may try once more at once, and may then see the answer. */
export const RETRY_LIMIT = 1;
export type Phase = 'answering' | 'right' | 'wrong';
export interface Tries {
  /** Answers checked in this appearance: 0, 1 or 2 */
  n: number;
  /** The first answer's result; null until the first check */
  first: boolean | null;
  phase: Phase;
  /** Show answer was pressed (only possible after the retry is used and missed) */
  shown: boolean;
}
export const startTries = (): Tries => ({ n: 0, first: null, phase: 'answering', shown: false });
export function answer(t: Tries, ok: boolean): Tries {
  if (t.phase !== 'answering') return t;
  return { n: t.n + 1, first: t.first ?? ok, phase: ok ? 'right' : 'wrong', shown: t.shown };
}
export const canRetry = (t: Tries) => t.phase === 'wrong' && t.n <= RETRY_LIMIT;
export const retry = (t: Tries): Tries => (canRetry(t) ? { ...t, phase: 'answering' } : t);
export const canShowAnswer = (t: Tries) => t.phase === 'wrong' && !canRetry(t) && !t.shown;
export const showAnswer = (t: Tries): Tries => (canShowAnswer(t) ? { ...t, shown: true } : t);
/** What the appearance reports to Runner (onDone) and so to review: right only when the first answer was right. */
export const reported = (t: Tries) => t.first === true;
/** XP this appearance may earn: itemXp only for a first answer that was right. A retry never earns. */
export const xpFor = (t: Tries, xp: number) => (t.first === true && t.n === 1 ? xp : 0);
/** The Answer row shows at the first miss, and after Show answer. */
export const showsAnswerRow = (t: Tries) => t.phase === 'wrong' && (canRetry(t) || t.shown);
/** Rotate options by one place: the option at place i moves to place (i + 1) mod n. */
export const rotate = <T,>(xs: T[]): T[] => xs.map((_, i) => xs[(i + xs.length - 1) % xs.length]);
```

Each component calls `onAnswer` (section 4.1) when `t.n` goes from 0 to 1, and `onDone(reported(t))` on Continue. Runner's `advance` sees exactly what it sees today.

### 3.4 Data each explanation needs

| Field (new, optional) | Set by | Holds | Used for |
|---|---|---|---|
| `ChooseExercise.options[i].key` | `words.ts chooseOf` | the option's VOCAB key | your pick's `voc`, `tr`, `en` |
| `WordBankExercise.tiles[i].key` | `build.ts toArabic` (Arabic tiles) | VOCAB key | a stray tile's meaning; the answer's transliteration |
| `BuildExercise.key`, `BuildExercise.tr` | `build.ts buildWord` | VOCAB key, `entry(key).tr` | the Answer row |
| `WriteExercise.keys`, `answers[i].keys` | every builder that starts from keys: `trace`, `copy`, `recall`, `dictate`, `respond` (from `Sentence.keys`), `copyOf`, `recallOf` (`[key]`), `recallOf` others; `asMode` copies both | VOCAB keys, one per word of `text` in order | `tr` of the whole item (`keys.map(tr).join(' ')`) and of one word (`entry(keys[k])`), `en` of one word |

When a key is missing or `keys.length` differs from the word count, the explanation leaves out what it needed (no transliteration, no word meaning); it never guesses. Letter and numeral items need no keys: they use `ex.en` (`describe(ch)`), `ARABIC_LETTER_NAMES`, `LETTER_SOUNDS` and `letterDots`.

`explain.ts` types:

```ts
/** A piece of an explanation line: plain text, an Arabic run (vowelled, with its speak text), or a transliteration. */
export type Bit = string | { ar: string; say?: string; speak?: boolean } | { tr: string };
export interface ExplainRow { mark: 'answer' | 'yours' | 'why'; label: 'Answer' | 'You chose' | 'You built' | 'Why'; bits: Bit[] }
export type Given =
  | { kind: 'choose'; picked: number }                                     // index into ex.options
  | { kind: 'match'; a: number; b: number }                                // pair index of the Arabic card and of the English card tried
  | { kind: 'wordbank'; tiles: string[] }                                  // tile texts in the answer line, in order
  | { kind: 'build'; letters: (string | null)[] }                          // slot letters in reading order
  | { kind: 'write'; result: ScoreResult; target: { text: string; say?: string; keys?: string[] }; word?: number }; // word: index for a sentence word
export function explain(ex: Exercise, given: Given, script: ScriptConfig): ExplainRow[];
/** Plain text of the rows for the live region (Arabic runs kept, speak buttons dropped). */
export function explainText(rows: ExplainRow[]): string;
```

### 3.5 Templates per kind

Placeholders: `A` the item's answer, `P` your pick or your tiles, `voc` the vowelled form, `tr` transliteration, `en` meaning. Arabic runs render in Naskh with a speak button after the first Arabic run of a row (speech through `src/audio/speech.ts`: letters by name, words from vowelled text). Quotes are curly, as in the writing prompts. Kinds map to code as named; `intro` and `compose` are never graded and have no wrong state.

| Kind (code) | Row | Text | Data |
|---|---|---|---|
| Choose meaning (`choose`, `meaning`) | Answer | `{A.voc} [speak] {A.tr} means “{A.en}”.` | `ex.ask`, `entry(ex.key).tr`, `ex.en` |
| | You chose | `“{P.en}” is {P.voc} [speak] ({P.tr}).` | `entry(options[picked].key)` |
| Choose Arabic (`choose`, `arabic`; also `heard` asked as `arabic` when no Arabic voice) | Answer | `“{A.en}” is {A.voc} [speak] ({A.tr}).` | `ex.ask` (English), `ex.answer`, `entry(ex.key).tr` |
| | You chose | `{P.voc} [speak] ({P.tr}) means “{P.en}”.` | `entry(options[picked].key)` |
| Heard (`choose`, `heard`) | Answer | `You heard {A.voc} [speak] ({A.tr}), “{A.en}”.` | `ex.ask`, `entry(ex.key)` |
| | You chose | `{P.voc} [speak] ({P.tr}), “{P.en}”.` | `entry(options[picked].key)` |
| | Why | `Listen for the {ordinal} letter: {a} ({name a}), not {b} ({name b}).` Only when both letters have names. | `firstLetterDiff(written(ex.key), written(pick.key), script)`: first index where `script.normalize` of the two differs, in reading order; `ARABIC_LETTER_NAMES` |
| Match (`match`) | Note (inline, per mistake, not a slip) | `Not a pair. {a1} is “{b1}”. “{b2}” is {a2}.` | the Arabic card tried (`pairs[a].say ?? pairs[a].a`) and its partner `pairs[a].b`; the English card tried `pairs[b].b` and its partner `pairs[b].say ?? pairs[b].a`. Letters: `b` is the sound (`LETTER_SOUNDS`), numerals the value. |
| Word bank (`wordbank`, `answerLang 'ar'`) | Answer | `{answers[0] joined} [speak] ({tr}) means “{ex.prompt}”.` | `ex.answerSay` for speech; `tr` from the answer words' tile keys, left out if any is missing |
| | You built | `{your tiles joined}` | the answer line |
| | Why | one of, in this order: `{t} is not in this sentence. It means “{en}”.` (second sentence only with a key) / `{t} is missing.` / `The words are right. Word {i} is {expected}, not {got}.` | `tileDiff(tiles, ex.answers)` (below), tile keys |
| Drag and drop (`wordbank`, `answerLang 'en'`) | Answer | `{ex.prompt} [speak] means “{answers[0] joined}”.` | `ex.prompt` (vowelled Arabic), `ex.promptSay` |
| | You built | `“{your tiles joined}”` | the answer line |
| | Why | `“{t}” is not in this sentence.` / `“{t}” is missing.` / `The words are right. Word {i} is “{expected}”, not “{got}”.` | `tileDiff` |
| Letter builder (`build`) | Answer | `{ex.say} [speak] ({ex.tr}) means “{ex.gloss}”.` | `ex.say`, `ex.tr` |
| | You built | `{your joined preview}` | the slots, joined as the build line shows them |
| | Why | `Letter {i} is {a} ({name a}), not {b} ({name b}).` or `{b} ({name b}) is not in this word.` | `letterDiff(slots, ex.word)`: first slot in reading order that differs; "not in this word" when the letter is an extra tile |
| Copy (`write`, `copy` or `trace`, no `audio`) | Answer | word or sentence: `{say} [speak] ({tr}) means “{en}”.`; letter or numeral: `{ch} [speak] is {ex.en}. {dots}` | `target.say`, `tr` from `keys`, `ex.en`; `{dots}` from `letterDots` (3.6) |
| | Why | the scorer flags (3.6) | `ScoreResult` |
| Recall (`write`, `recall`, no `audio`) | Answer | word or sentence: `“{en}” is {say} [speak] ({tr}).`; letter: `{ch} [speak] is {ex.en}. {dots}` | as copy |
| | Why | the scorer flags (3.6) | `ScoreResult` |
| Dictation (`write` with `audio`) | Answer | Listen and write (`audio === say`): `You heard {reveal.ar} [speak] [Slow], “{reveal.en}”.`; a letter adds ` It is written {ch}.`; Listen and answer (`audio !== say`): `You heard {reveal.ar} [speak], “{reveal.en}”. One answer is {say} ({tr}), “{en}”.` | `ex.reveal`, `target.say`, `keys`, `ex.en`; Slow plays at rate 0.6 as the item's own Slow button |
| | Why | the scorer flags (3.6) | `ScoreResult` |
| Sentence word (a word of a multi-word `write`, any mode) | Answer | `Word {k} is {say_k} [speak] ({tr_k}), “{en_k}”.` | `candidate.says[k]`, `entry(keys[k])` |
| | Why | the scorer flags for that word (3.6) | the word's `ScoreResult` |

`tileDiff(got, answers)`: tiles compared with the WordBank `norm` (lowercase, punctuation removed). Target is the accepted answer with the longest common prefix with `got` (the first on a tie). Then, first match wins: (1) the first tile of `got`, in order, not in the target counted as a multiset: extra; (2) the first tile of the target not in `got`: missing; (3) the first position where they differ: order. Word numbers count from 1 in reading order.

`ordinal(i)`: first, second, third, fourth, fifth, sixth, seventh, eighth, ninth, tenth; from 11 the line reads `Listen for letter {n}: ...`.

### 3.6 Pen items: the Why row from the scorer, and letter data

Title stays `titleFor(result, pass)` ("Different letter", "Check the dots", or the verdict). The Why row lists, in this order, what applies:

| Scorer flag | Why row text | Data |
|---|---|---|
| `confusedWith` (single letters only) | `Yours looks more like {c} ({name c}, {sound c}), with {dots c}.` It replaces the scorer's own look-alike hint. | `ARABIC_LETTER_NAMES`, `LETTER_SOUNDS`, `letterDots` |
| `dots` not ok, word, count wrong | the scorer's hint (`This word has {e} dots. You wrote {g}.`), then `Dots: {letter} {n} {side}, ...` for every letter of the target that has dots, in reading order, isolated forms | `letterDots`, the target text |
| `dots` not ok, other cases | the scorer's hint as it is (`Add the dot below.`, `The dot goes below, not above.`, `Some dots are not where the model has them. Compare with the green model.`, ...) | `ScoreResult.hints` |
| direction, order, missing part, wandering | the scorer's hint as it is | `ScoreResult.hints` |
| none of the above, score under pass | W1: `Compare with the green model and try again.` (existing); W2: `Compare with the green model.` | `feedbackFor` |

The pad keeps today's feedback: the green model under the ink and red marks on missed parts. `{dots}` phrases: `It has 1 dot below.`, `It has 2 dots above.`, `It has no dots.`; in the confused line: `1 dot above`, `3 dots above`, `no dots`.

`letterDots` (ScriptConfig, writing-system data): ب [1, below], ت [2, above], ث [3, above], ج [1, below], خ [1, above], ذ [1, above], ز [1, above], ش [3, above], ض [1, above], ظ [1, above], غ [1, above], ف [1, above], ق [2, above], ن [1, above], ي [2, below], ة [2, above]. Any other letter has no dots. Names added to `ARABIC_LETTER_NAMES` for display only: ة tāʾ marbūṭa, ى alif maqṣūra, ء hamza, أ alif with hamza, إ alif with hamza below, آ alif madda, ؤ wāw with hamza, ئ yāʾ with hamza.

Worked example (recall بيت, three dots written): title "Check the dots"; Answer `“house” is بَيْت [speak] (bayt).`; Why `This word has 5 dots. You wrote 3.` / `Dots: ب 1 below, ي 2 below, ت 2 above.` Screenshots 05, 06.

### 3.7 Actions and what shows, per kind and state

Buttons: primary is the lipped `.btn-primary` (red in the wrong state, green in the correct state, MER-02 7.2); secondary is `.btn-secondary`; quiet is `.btn-quiet`.

| Kind | W1 actions (left to right) | R (fresh state) | RR | W2 actions | Show answer puts in place |
|---|---|---|---|---|---|
| Choose (all variants) | Continue (secondary), Try again (primary) | options rotated by one (RT-9), none selected, focus on the first option | right option marked, the usual right detail | Show answer (secondary), Continue (primary) | marks the right option (`is-shown`: right-bg, 2 px dashed green border) and speaks it |
| Word bank, drag and drop | Continue, Try again | answer line emptied, bank reshuffled | as today's right state | Show answer, Continue | the right tiles move into the answer line in order (FLIP as today, `is-shown`), your tiles return to the bank, the sentence is spoken |
| Letter builder | Continue, Try again | slots emptied, letters reshuffled | the word and its meaning, as today | Show answer, Continue | slots filled with the word's letters (`is-shown`), the build line shows the joined word, spoken |
| Match | no W1 bar: each mistake shows the note in the bar's left area; matching goes on (that is the retry) | n/a | n/a | from the second mistake the left area also shows Show answer (secondary) | the remaining pairs are matched for you (`is-shown`); the bar turns to its done state |
| Copy, recall, dictation (single letter, word or sentence item as a whole) | Continue, Try again | pad cleared, overlay cleared (recall and dictation hide the model again; copy keeps the model card) | ScoreRing, title "Right on the retry" | Show answer, Continue | plays the model on the pad stroke by stroke (`playDemo`, as Show me) and speaks it |
| Sentence word | Skip word (quiet, as today), Try again | pad cleared for the same word | the word is set in the answer line as today ("Right: {word}."), the sentence goes on | Show answer, Continue | plays that word (`playDemo`, as Show me this word); Continue then fills the word in, as Skip word does today |

In W1 each kind keeps today's in-place marks: choose marks the right option green and your pick red, word bank and letter builder keep your tiles in place, the pad shows the green model and red marks. In W2 only your answer is marked until Show answer. The note "Retries earn no XP." closes the slip in W1 only. Match with mistakes ends on its done state with the detail `{n} mistakes along the way. Retries earn no XP.` (`1 mistake along the way. ...` at one) and reports false. A sentence whose words were filled in ends as today (title "One word was filled in for you" or "{n} words were filled in for you") with Continue only: the whole-sentence restart is removed (0.2 item 9); the sentence comes back later and in review because its first answer was not all right.

The banner `Try again. No XP for this one.` uses the existing `.retry-note` look and sits at the top of the exercise body from Try again until the item closes. The Runner's own note for a re-queued item ("Another try at one you missed.") is unchanged; an immediate retry of a re-queued item shows both.

### 3.8 The XP rule seen from the screen

The XP pop, goal drawer and combo chip appear only in RF (section 4). RR shows none of them. A re-queued appearance shows none of them either way.

### 3.9 The correction slip: layout, CSS, motion

Structure inside the CheckBar (wrong state):

```
.checkbar.is-explain[data-state=wrong] > .checkbar-inner
  .checkbar-result                     (icon or ScoreRing, then .checkbar-text)
    .checkbar-text
      strong.result-title              "Not quite" (pen: titleFor)
      div.slip                         (ExplainSlip)
        div.slip-row.is-answer   > i.slip-mark  span.slip-label "Answer"     span.slip-body
        div.slip-row.is-yours    > i.slip-mark  span.slip-label "You chose"  span.slip-body
        div.slip-row.is-why      > i.slip-mark  span.slip-label "Why"        span.slip-body
        p.slip-note                    "Retries earn no XP."   (W1 only)
  .checkbar-actions                    (section 3.7)
  p.sr-only[role=status]               (section 3.10)
```

```css
.checkbar.is-explain .checkbar-inner { align-items: flex-end; }
.checkbar.is-explain .checkbar-result { align-items: flex-start; flex: 1; }
.checkbar-text { min-width: 0; flex: 1; }
.slip { position: relative; margin-top: 10px; background: #fff; border: 2px solid var(--wrong-edge); border-radius: 14px;
  padding: 10px 40px 10px 14px; display: grid; grid-template-columns: 10px 86px minmax(0, 1fr);
  column-gap: 10px; row-gap: 6px; align-items: baseline; }
.slip::after { content: ''; position: absolute; top: 0; bottom: 0; right: 18px; width: 2px;
  background: rgba(192, 57, 43, .32); pointer-events: none; }               /* the notebook margin, as .page::after */
.slip-row { display: contents; }
.slip-mark { width: 10px; height: 10px; transform: translateY(-2px) rotate(45deg); background: var(--green); align-self: center; }
.slip-row.is-yours .slip-mark { background: var(--red); }
.slip-row.is-why .slip-mark { background: #fff; box-shadow: inset 0 0 0 2px var(--ink-2); }
.slip-label { font: 800 14px/1.3 var(--round); color: var(--ink-2); }
.slip-body { font: 15px/1.55 var(--ui); color: var(--ink); animation: fade-up 240ms ease-out both; }
.slip-row:nth-child(2) .slip-body { animation-delay: 60ms; }
.slip-row:nth-child(3) .slip-body { animation-delay: 120ms; }
.slip-body bdi[lang='ar'] { font: 700 24px/1.2 var(--ar); }
.slip-row.is-answer .slip-body bdi[lang='ar'] { font-size: 28px; }
.slip-row.is-answer .slip-body bdi[lang='ar']:first-of-type { display: inline-block;
  animation: write-in 520ms cubic-bezier(.45, .05, .35, 1) 120ms both; }  /* MER-02 5.1 keyframes: the answer is written in, right to left */
.slip-body .dot-map bdi[lang='ar'] { font-size: 22px; }
.slip .tr { font-style: italic; color: var(--ink-2); }
.slip .icon-btn.speak { width: 36px; height: 36px; vertical-align: middle; margin: 0 4px; }
.slip-note { grid-column: 2 / -1; margin: 0; font-size: 13px; color: var(--ink-2); }
.choose-opt.is-shown, .tile.is-shown, .match-card.is-shown { background: var(--right-bg); border: 2px dashed var(--green);
  color: var(--right-ink); box-shadow: 0 4px 0 var(--green-lip); }
.match-note { margin: 0; font-size: 15px; color: var(--ink); }
.match-note::before { content: ''; display: inline-block; width: 9px; height: 9px; margin-right: 8px; background: var(--red); transform: rotate(45deg); }

@media (max-width: 760px) {
  .checkbar { padding: 12px 16px 14px; }
  .checkbar-inner { flex-wrap: wrap; gap: 12px; }
  .checkbar-result { flex-basis: 100%; }
  .checkbar-actions { flex: 1; }
  .checkbar-actions .btn { flex: 1; }
  .result-icon { width: 44px; height: 44px; }
  .result-title { font-size: 21px; }
  .slip { grid-template-columns: 10px minmax(0, 1fr); padding: 8px 30px 10px 12px; row-gap: 2px; }
  .slip::after { right: 12px; }
  .slip-label, .slip-body, .slip-note { grid-column: 2; }
  .slip-body { margin-bottom: 6px; }
  .slip-row.is-answer .slip-body bdi[lang='ar'] { font-size: 26px; }
  .is-result .pad-tools { display: none; }   /* every tool is disabled while a result shows; the pad takes the room */
}
```

`.is-result` is set on `.write-body` while the CheckBar shows any result. The pad's existing resize path repaints the feedback.

In W1 and S, the item's right answer is scrolled into view inside the exercise body (`scrollIntoView({ block: 'nearest' })`, `behavior: 'instant'` when `reducedMotion()`), so at 390 px the green option is not left under the bar.

Wireframes (measured in the prototype; boxes are left, top, right, bottom in CSS px):

```
Choose, W1, 1440 x 960                                    (01-wrong-choose-1440.png)
 [x] [=========== lesson ===========] 6/17 (o 12) (◔ 41 of 60 XP)
                     What does this word mean?
                       +---------------------+
                       |   السَّلامُ عَلَيْكُم   |
                       |        [spk]        |
                       +---------------------+
              [x thank God          ] [ thanks               ]
              [v hello (peace be..) ] [ how are you? (woman) ]
 ------------------------------------------------------------------------------ bar 0,737,1440,960
   (x)  Not quite
        +--------------------------------------------------+|
        | ◆ Answer     السَّلامُ عَلَيْكُم [spk] as-salāmu ʿalaykum ||
        |              means “hello (peace be upon you)”.   ||  [Continue] [Try again]
        | ◆ You chose  “thank God” is الحَمْدُ لِلّه [spk] (...)  ||
        |   Retries earn no XP.                              ||
        +--------------------------------------------------+|

Choose, W1, 390 x 844                                     (02-wrong-choose-390.png)
 [x] [== lesson ==] 6/17 (o 12) (◔)
 What does this word mean?  (prompt card, options; body scrolls)
 ---------------------------------- bar 0,475,390,844
 (x) Not quite
     +---------------------------+|
     | ◆ Answer                  ||
     |   السَّلامُ عَلَيْكُم [spk] as- ||
     |   salāmu ʿalaykum means … ||
     | ◆ You chose               ||
     |   “thank God” is …        ||
     |   Retries earn no XP.     ||
     +---------------------------+|
 [   Continue   ] [  Try again  ]

Pen, W1, 1440: pad 148,147,1292,666 above, bar 0,746,1440,960 below; no overlap.   (05)
Pen, W1, 390:  pad 16,143,374,449 (306 px tall, above the 240 px minimum), tools hidden, bar 0,481,390,844.   (06)
```

### 3.10 Keyboard, pen, focus, screen reader

Keyboard.
- Enter runs the CheckBar primary in every state: Try again in W1, Continue in RR, W2 and S. The choose grid's own Enter handler, when a result shows, calls that same function (today it calls `finish`, ChooseExercise.tsx:81 to 85).
- Enter on a focused non-primary bar button (Continue in W1, Show answer in W2) activates that button; the global Enter handler ignores Enter when focus is on a `button` that is not the bar's primary.
- Number keys 1 to 4 and the arrows work in the retry as in the first try.

Pen.
- Every action is a 52 px button reachable by pen tap.
- W1 on pen items: a pen-down on the pad (pointerType `pen` only) acts as Try again: the overlay clears and the stroke becomes the retry's first stroke. Mouse and touch must press the button. InkPad gains `unlockPen?: boolean`: when set, `locked` blocks every pointer except a pen, and `onStrokeStart` runs `tryAgain()` first. W2, RR and S keep the pad locked.

Focus.
- W1, W2, RR: focus moves to the bar's primary button (`preventScroll: true`) once the result renders. This also fixes today's loss of focus when Check unmounts.
- R: choose to the first option in the new order (roving tabindex 0); word bank to the first bank tile; letter builder to the first letter tile; pen to the retry banner (`tabIndex=-1`, no outline).
- Show answer: focus moves to Continue.
- Match: focus stays on the card used (today).

Screen reader.
- The CheckBar's live region in result states is one visually hidden paragraph, `p.sr-only[role=status][aria-live=polite]`, rendered once per state change, holding: the title, then `explainText(rows)` with each row prefixed by its label (`Answer: `, `You chose: `, `You built: `, `Why: `), Arabic runs in `<span lang="ar">`, then `Retries earn no XP. Try again, or continue.` (W1) or `Show answer, or continue.` (W2). Speak buttons are not in it. The visible title and slip are ordinary content (navigable, speak buttons labelled `Hear {tr}` or `Hear it`).
- RR: `Right on the retry. {usual right detail} Retries earn no XP.`
- The banner is `role="status"` when it mounts: `Try again. No XP for this one.` It is not re-created while the item stays.
- Shown options: `{text}, correct answer, shown`. Today's option labels (`, correct answer`, `, your answer, not correct`) stay.
- The match note is `role="status"`.

Reduced motion (OS or Settings Motion Reduced): the slip has no fade or write-in; R re-renders without animation; Show answer on pen items calls `playDemo` with `reduced: reducedMotion()` (draws at once; TO-21 has already switched this call to `reducedMotion()` per F8).

### 3.11 Where this applies

Runner (course parts, Today, Review, every drill) and KeepRunner (MER-02 6), through the components. Not in IntroCard, Compose (Write about it), Free write or Pen check: nothing there is graded.

## 4. Scoring feedback inside a lesson

### 4.1 Events and data

- Runner prop `onAnswer?: (ex: Exercise, ok: boolean) => { xp: number; grant: GrantResult } | null`, where `GrantResult` is `course/stats.ts` (`totalBefore`, `totalAfter`, `dayBefore`, `dayAfter`, `goal`, `goalMet`, as MER-02 3.5). Runner calls it only for a first appearance (`!queue[pos].retry`) of a graded item, once (RT-6). App implements it with `rewardAnswer(ex, ok)`: `ok ? itemXp(ex) : 0` XP, `{ items: 1, pen: ok && ex.kind === 'write' ? 1 : 0 }`, then badge sync, as today.
- Exercise prop `onAnswer?: (ok: boolean) => Reward | null`, `Reward = { xp: number; combo: number }`, called when `tries.n` goes 0 to 1. Runner answers it from the grant and its combo count, and opens the goal drawer when `grant.dayAfter > grant.dayBefore`.
- Combo (Runner state, per set run, reset by Practice again): first appearances only; +1 on a first answer right; back to 0 on a first answer wrong or on an item ended without an answer; intro cards, immediate retries and re-queued appearances leave it as it is.

### 4.2 XP pop (`XpPop.tsx`)

Shown in RF only, when `reward.xp > 0`. Contents, left to right: the combo chip when `combo >= 3`, then the pill `+{xp} XP`. In Keep writing the component's `onAnswer` returns null: the session counter's float (MER-02 6.3) is the pop there, and KeepRunner opens the goal drawer (4.4) from its own grant.

| Kind | Anchor | Placement |
|---|---|---|
| Choose | the right option | pop bottom at the option's top + 10 px; centre x at the option's right - 70 px |
| Match | the last matched card of the right column | as choose |
| Word bank, drag and drop | the answer line | as choose |
| Letter builder | the build line (joined preview) | as choose |
| Pen, single item | the pad | centre x at the centre of the ink's bounding box; pop bottom 6 px above the pad's top |
| Pen, sentence | the last word set in the answer line (`.aword`) | centre x on the word; pop bottom 4 px above the word's top |

The pop is absolutely positioned in `.ex-body` (which gets `position: relative`), from the anchor's offset box and the pop's untransformed size (`offsetWidth`, `offsetHeight`), then clamped to the body's content box (padding excluded). It is removed after its animation or when the item closes, whichever is first. `aria-hidden="true"`.

```css
.xp-pop { position: absolute; z-index: 5; display: inline-flex; align-items: center; gap: 6px; pointer-events: none;
  white-space: nowrap; animation: xp-pop 1300ms cubic-bezier(.2, .9, .25, 1) both; }
@keyframes xp-pop {
  0%   { transform: translateY(6px) scale(.6); opacity: 0; }
  14%  { transform: translateY(0) scale(1.08); opacity: 1; }
  22%  { transform: none; opacity: 1; }
  70%  { transform: none; opacity: 1; }
  100% { transform: translateY(-18px); opacity: 0; }
}
.xp-float { display: inline-flex; align-items: center; height: 30px; padding: 0 12px; border-radius: 999px;
  background: var(--right-bg); color: var(--right-ink); border: 2px solid var(--right-edge);
  font: 800 16px/1 var(--round); font-variant-numeric: tabular-nums; }      /* MER-02 6.3 float, at 16 px */
.xp-pop .combo { height: 30px; }                                             /* MER-02 6.3 chip at 30 px */
```

Timeline: in by 180 ms, settled by 290 ms, held to 910 ms, risen and gone by 1300 ms. Reduced: shown in place, no movement, removed at 900 ms.

### 4.3 Combo chip and bursts

The chip is MER-02 6.3 `.combo` (white with a 2 px tile edge at 3 and 4; saffron with the saffron lip from 5), text `{n} in a row`. On every multiple of 5 it bursts; on every multiple of 10 it bursts twice. Same in Keep writing on its top-bar chip (6.3), at the same multiples.

```css
.combo { position: relative; }                                                /* anchors the burst */
.chip-ring { position: absolute; inset: -2px; border-radius: 999px; border: 2px solid var(--saffron-lip); opacity: 0;
  animation: chip-ring 420ms cubic-bezier(.1, .7, .3, 1) 120ms both; }
.chip-ring.is-second { animation-delay: 260ms; }                              /* multiples of 10 */
@keyframes chip-ring { from { transform: scale(1); opacity: .9; } to { transform: scale(1.25, 1.9); opacity: 0; } }
.chip-dot { position: absolute; top: 50%; width: 7px; height: 7px; margin-top: -3.5px; background: var(--ink); opacity: 0;
  animation: chip-dot 420ms cubic-bezier(.15, .8, .3, 1) 120ms both; }
.chip-dot.l { left: -3.5px; }   /* three at --a 160, 180, 200 deg */
.chip-dot.r { right: -3.5px; }  /* three at --a -20, 0, 20 deg */
@keyframes chip-dot {
  0%   { opacity: 1; transform: rotate(var(--a)) translateX(6px) rotate(calc(45deg - var(--a))); }
  60%  { opacity: 1; }
  100% { opacity: 0; transform: rotate(var(--a)) translateX(26px) rotate(calc(45deg - var(--a))) scale(.6); }
}
```

The nuqta fly off the chip's two ends so they never cross its text. Reduced: the chip shows; no ring, no nuqta.

### 4.4 Goal drawer: the goal pill grows, fills, and tucks back

Where: the compact goal pill (MER-02 3.7) in the Runner top bar at every width, and in the KeepRunner top bar at 761 px and up (at 760 px and under Keep writing has no stats bar, MER-02 6.3). Opens when the `drawer` prop (H9) arrives with `after > before`.

Geometry, measured when it opens (and again on resize while open): T the top bar's box, G the goal pill's box, B the lesson progress bar's box. The drawer is `position: absolute` in the top bar (which gets `position: relative`): `right: T.right - G.right`, `top: G.top - T.top`, `width: min(380px, G.right - B.left)`, `--pill-w: G.width`. It covers the right end of the lesson bar, the count and the streak pill while open; never the exercise.

Contents, left to right: `Daily goal` (`800 15px var(--round)`; hidden at 760 px and under), the bar (12 px, `--track`, green fill with the 7.7 shine), the number (`{n} of {goal} XP`; `{n} of {goal}` at 760 px and under; tabular), and when this answer crossed the goal the 22 px saffron disc with a 2 px ink ring and an ink check.

```css
.goal-drawer { position: absolute; z-index: 6; height: 39px; border-radius: 999px; background: var(--tile-lip);   /* 3 px lip below a 36 px face */
  pointer-events: none; clip-path: inset(0 0 0 calc(100% - var(--pill-w)) round 999px);
  animation: drawer-open 280ms cubic-bezier(.2, .9, .25, 1.2) 180ms both,
             drawer-close 240ms cubic-bezier(.4, 0, 1, 1) var(--close-at) forwards; }
@keyframes drawer-open  { from { clip-path: inset(0 0 0 calc(100% - var(--pill-w)) round 999px); } to { clip-path: inset(0 0 0 0 round 999px); } }
@keyframes drawer-close { from { clip-path: inset(0 0 0 0 round 999px); opacity: 1; } to { clip-path: inset(0 0 0 calc(100% - var(--pill-w)) round 999px); opacity: 0; } }
.goal-drawer-face { height: 36px; border-radius: 999px; background: #fff; border: 2px solid var(--tile-edge); display: flex; align-items: center;
  gap: 10px; padding: 0 12px; font: 800 15px/1 var(--round); color: var(--ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
.goal-drawer-face > * { animation: fade 160ms ease-out 300ms both; }
.goal-drawer .goal-fill { width: var(--from); animation: goal-fill 600ms cubic-bezier(.2, .9, .25, 1) 420ms forwards; }   /* MER-02 5.1 keyframes */
.drawer-check { animation: pop-in 320ms cubic-bezier(.2, .9, .25, 1.4) 1020ms both; }                                   /* plus 8 nuqta, 5.5 */
```

| Time from the check | What happens |
|---|---|
| 0 | XP pop starts at the answer; the pill's own value and accessible name update at once (hidden under the drawer) |
| 180 | the drawer opens out of the pill, leftward, 280 ms |
| 300 | its contents fade in, 160 ms |
| 420 | fill from `dayBefore / goal` to `min(1, dayAfter / goal)`, 600 ms; the number counts up over the same 600 ms (`1 - (1 - k)^3`) |
| 1020 | only when the goal was crossed: the check disc pops in, 320 ms; its 8 nuqta burst at 1100 ms |
| 1920 (2620 when crossed) | the drawer tucks back into the pill, 240 ms, and is removed |

A right answer while the drawer is open keeps it open: fill and number animate from the values shown to the new ones, and the close time becomes now + 1740 ms (now + 2440 ms when crossing). Reduced: the drawer appears at its final values without the clip or the fill moving, stays 1600 ms (2400 ms when crossed), and disappears without movement. `aria-hidden="true"`; the CheckBar live text carries the numbers (4.6).

### 4.5 Layout at 1440 and 390 (measured)

```
Pen, right first try, 1440 x 960, 560 ms                 (08-xp-pen-1440-pop.png)
 [x] [============ lesson ======][Daily goal [==========] 60 of 60 XP]      drawer 936,16,1316,55
 Write from memory           (3 in a row)(+2 XP)            [spk]           pop    630,111,808,141
 +---------------------------------------------------------------+          pad    148,147,1292,786
 |                          pad                                  |
 +---------------------------------------------------------------+
 --------------------------------------------------------------------------- bar 0,866,1440,960
  (86) Nice work                                               [Continue]

Pen, 390 x 844, 700 ms                                    (10-xp-pen-390.png)
 [x] [[==========] 60 of 60]                                                drawer 66,14,378,53
 Write from memory                    [spk]
 Write the w(3 in a row)(+2 XP)                                             pop    105,106,283,136
 +--------------------------+                                               pad    16,143,374,650
 |           pad            |
 +--------------------------+
 ---------------------------- bar 0,682,390,844

Choose, right first try, 1440, 300 ms                     (11-xp-choose-1440.png)
 drawer 936,16,1316,55; pop 554,405,732,435 on the corner of "hello ..."; bar 0,866,1440,960
Choose, 390, 700 ms                                       (12-xp-choose-390.png)
 drawer 66,14,378,53; pop 196,414,374,444 (clamped to the body's content box); bar 0,681,390,844
```

In every measured frame the pop and the drawer do not intersect the pad or the CheckBar, and `scrollWidth === clientWidth` (no sideways scroll). At 390 px the pen pop may pass over the end of the prompt line for its 1.3 s; it never covers the pad, the tools or the bar.

### 4.6 Screen reader and reduced forms

- The RF live text (CheckBar) appends, in this order: `+{xp} XP.`, `{n} in a row.` (from 3), `Daily goal met.` (only when crossed). The pop and drawer are `aria-hidden`.
- Reduced forms: pop in place 900 ms; chip without burst; drawer without movement (4.4). Nothing in 4 is required to read the values: the stats pill carries them (MER-02 3.7).

## 5. More celebrations

### 5.0 Queue (amends MER-02 5.0)

Order within a flush: streak (including its milestone form), unit, level, badges in BADGES order (at most 3, MER-02 rule kept). In TO-21's `celebrations.ts` the unit is a `moment` item, whose rank (1) already sits between streak (0) and level (2). The unit item is dropped from a flush that also holds a `units` or any `module-*` badge item (the badge carries the moment). Nothing else in 5.0 changes: overlays play after the complete screen's footer action, wait for the summary in Keep writing, flush on mount on Home, Achievements and Settings. All silent.

### 5.1 Moments

| # | Moment | Trigger (data) | Reuses or adds | Where, queue | Reduced |
|---|---|---|---|---|---|
| C1 | Streak milestones 3, 7, 14, 30, 100, 365, then every 365 | the streak item MER-02 3.5 queues, when `streak.current` is in `[3, 7, 14, 30, 100, 365]` or `current > 365 && current % 365 === 0` | Reuses 5.4; adds the milestone form (5.2): nuqta ring, splat and dots, confetti, the milestone line; rays at 100 and up | Overlay, slot 1. The Streak badge overlay still follows on 3, 7, 30, 100, 365 | drop full, number final, ring shown, rays still at 100 and up; no splat, dots or confetti |
| C2 | Unit complete | after `recordPart`: the lesson was not complete before this part and is now (every `partsOf(lesson)` id done) | New overlay, queued as `{ kind: 'moment', id: 'unit:' + lessonId }` (5.3) | Overlay, slot 2; dropped with a units or module badge | final at first paint |
| C3 | Module complete | a `module-*` badge (MER-02 4.3) | Reuses 5.2; the saffron module looks get rays (F9 sweep) and confetti like the illuminated ones | Overlay, badges slot | as MER-02 5.7 |
| C4 | Daily goal met | `grantXp` returns `goalMet` | In lessons: the drawer's crossing form (4.4). Complete screen: MER-02 5.1 goal check plus 8 nuqta (5.5) | Not queued | drawer at final values; complete screen final |
| C5 | Perfect part | a course part finished with `firstTry === total && total > 0` (MER-02 5.1 shows ممتاز and "Perfect") | Reuses 5.1; adds the teacher's mark (5.6) | Complete screen, not queued. The Perfect parts badge follows when a tier is reached | mark drawn at first paint |
| C6 | Combo of 5 and 10 | Runner combo (4.1), Keep writing run (MER-02 6.3) | New chip burst on the existing chip (4.3) | In place | chip without burst |
| C7 | First Write about it | `compose` badge tier 1 (MER-02 4.3, green look) | Reuses 5.2 unchanged; copy fix "You have written about 1 lesson." (section 7) | Overlay, badges slot | as MER-02 5.7 |
| C8 | All 28 letters | `letters-all` badge | Reuses 5.2 illuminated; adds the alphabet wreath (5.7) | Overlay, badges slot | wreath shown still |
| C9 | Level up | MER-02 5.3 | unchanged | Overlay, slot 3 | as MER-02 |
| C10 | Streak extended, other days | MER-02 5.4 | unchanged | Overlay, slot 1 | as MER-02 |
| C11 | Path node done | MER-02 5.5 | unchanged | Course tab on return | as MER-02 |
| C12 | Keep writing 10, 25, 50, 100 written | MER-02 6.3 toasts | unchanged | toast | as MER-02 |

### 5.2 Streak milestone form (C1)

Stage (MER-02 5.4 page and stage): 300 x 300 (260 x 250 at 760 px and under). Drop 120 px at left 90, top 52 (96 px at 82, 36), so its centre is (150, 112) ((130, 84)); outline stroke 1.5 in the 24-unit viewBox (7.5 px at 120 px). Number box top 214, height 72 (172, 60). Week strip, heading, then the milestone line `p.cel-ms` (`800 20px var(--round)`, 18 px narrow, ink), then the 5.4 paragraph.

| Element | Keyframes | Duration, easing, delay |
|---|---|---|
| Drop fill, number roll, week strip, today pop | MER-02 5.4 | unchanged (150, 850, 900 ms) |
| Nuqta ring | 16 squares 12 px (10 px), saffron with a 2 px ink inset, at `rotate(a) translateY(-88px) rotate(45deg - a)` (70 px narrow), `a = i * 22.5deg`; `ms-pop { from { translateY(-70px) ... scale(0) } to { translateY(-88px) ... scale(1) } }` (56 to 70 px narrow) | 240 ms `cubic-bezier(.2,.9,.25,1.4)` at 900 + i * 30 ms |
| Splat ring | MER-02 5.2 `splat`, saffron, centred on the drop | 480 ms `cubic-bezier(.1,.7,.3,1)` 900 ms |
| 12 ink dots | MER-02 5.2 `dot-out`, from the drop centre | 520 ms 900 ms |
| Confetti | MER-02 5.6, emitters 30 px inside the stage's sides at 40 percent height | starts 900 ms (5.4 already had it on tier days; now every milestone) |
| Rays (100, 365 and up) | MER-02 5.2 rays centred on the drop (left -60, top -98 in the stage), then the F9 sweep: rotate 0 to 90 deg | in 400 ms ease-out 400 ms; sweep 6 s ease-out once |
| Milestone line | `fade-up` | 280 ms ease-out 680 ms |

Screenshots 14, 15, 16, 25.

### 5.3 Unit complete overlay (C2, new)

Page and buttons as MER-02 5.3 (Continue only, `.btn-saffron`). Content, centred:

```
                 بيت في مدينة جديدة                 (lesson.titleAr, Naskh 700 56 px, 38 px narrow, ink, aria-hidden)
           ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~          (MER-02 5.1 saffron stroke, 14 px below the line box)
        (v)-(v)-(v)-(v)-(v)-(v)-(v)-(v)-(v)-(v)       (one node per partsOf(lesson), aria-hidden)
                Finding a home complete               (h2.cel-h, tabIndex -1, focus on mount)
   You finished every part of this lesson. 1 of 10 lessons done in Al-Kitaab Part Two.
                       [Continue]
```

- Title: `font: 700 56px/1.45 var(--ar)`, `text-wrap: balance`, at most 2 lines; 38 px at 760 px and under.
- Row: `ol.unit-row`, nodes 44 px (26 px narrow), gap 14 px (7 px), connectors 4 px (3 px) green; each node is the MER-02 7.5 done node (green, white check, green lip). Ten nodes, the widest lesson (R-39), take 566 px at 1440 and 323 px at 390 (342 px of content): measured, no sideways scroll.
- Words: `unitWord(module)`: Letters and sounds `unit`, First conversations `lesson`, Part One `chapter`, Parts Two and Three `lesson` (as the MER-02 module badge sentences). Counts: `k` complete lessons of the module after this one, `n` its lessons.

| Element | Keyframes | Duration, easing, delay |
|---|---|---|
| Page | opacity 0 to 1 | 200 ms ease-out 0 |
| Arabic title writes itself in, right to left | MER-02 5.1 `write-in` | 900 ms `cubic-bezier(.45,.05,.35,1)` 100 ms |
| Saffron stroke | MER-02 5.1 | 480 ms `cubic-bezier(.3,.7,.3,1)` 860 ms |
| Node i | MER-02 5.5 `node-done` | 420 ms `cubic-bezier(.2,.9,.25,1.3)` at 1000 + i * 80 ms |
| Check of node i | stroke-dashoffset 24 to 0 | 300 ms ease-out at 1250 + i * 80 ms |
| Connector before node i | scaleX 0 to 1 from the left | 200 ms ease-out at 1000 + i * 80 ms |
| Heading, paragraph, button | `fade-up` 12 px | 280 ms ease-out at 1000, 1080, 1160 ms |
| Confetti | MER-02 5.6, emitters at the row's two ends: left -100 to -40 deg, right -140 to -80 deg | starts 1000 + n * 80 + 200 ms |

Dialog behaviour as MER-02 5.0. Screenshots 17 to 20.

### 5.4 Module complete (C3)

MER-02 5.2 for `module-ab`, `module-m1`, `module-ak1` (saffron look) adds the layers the illuminated `module-ak2`, `module-ak3` have: `.cel-rays` (`rays-in` 400 ms ease-out at 400 ms, then `rays-turn` 0 to 90 deg, 6 s ease-out, once, per F9) and confetti (MER-02 5.6, emitters 30 px inside the stage's sides at half height, left -85 to -30 deg, right -150 to -95 deg, from 480 ms). Seal, splat, dots, shine and text keep their 5.2 timing. Reduced: rays shown still, no confetti (MER-02 5.7).

### 5.5 Daily goal met (C4)

- In a lesson: the drawer's crossing form (4.4).
- Complete screen (MER-02 5.1): after the goal check's `pop-in` at 2100 ms, 8 nuqta (8 px squares, saffron with a 1.5 px ink inset) burst from the check's centre: `burst-out { 0% { rotate(a) translateY(-16px) rotate(45deg - a) } 60% { opacity: 1 } 100% { rotate(a) translateY(-34px) rotate(45deg - a) scale(.6); opacity: 0 } }`, `a = i * 45deg`, 420 ms `cubic-bezier(.15,.8,.3,1)` at 2180 ms. The drawer check uses the same burst at 1100 ms.
- Reduced: no burst.

### 5.6 Perfect part: the teacher's mark (C5)

A teacher marks a perfect page with a grade circled in the margin. On the complete screen of a perfect course part, `.perfect-mark` (`aria-hidden`; the First try tile already reads Perfect) is placed on `.done-word-wrap`:

- Box 112 x 84 at `right: -112px; top: 4px`, `rotate(-8deg)`; 80 x 60 at `right: -30px; top: -26px` at 760 px and under. Measured clear of the margin line: right edge 949 against the line at 1368 (1440 px), 317 against 370 (390 px).
- Ring: SVG `viewBox="0 0 112 84"`, path `M88 14C70 2 30 4 14 24C2 40 10 66 40 74C70 82 104 68 104 44C104 28 92 18 74 14`, stroke `--saffron` 6, round caps, opacity .9, `stroke-dasharray: 300` drawn from 300 to 0.
- Text `١٠٠٪` (Arabic-Indic digits and the Arabic percent sign, mirroring the tile's "100%"), `700 30px var(--ar)` (22 px narrow), ink.

| Element | Motion |
|---|---|
| Ring draws | 420 ms `cubic-bezier(.3,.7,.3,1)` at 1400 ms |
| Digits | `pop-in` 320 ms `cubic-bezier(.2,.9,.25,1.4)` at 1560 ms |
| 8 nuqta | 5.5 burst with radius 50 to 72 px, at 1700 ms |

Only course parts (MER-02 3.1 perfect bonus rule); not Keep writing or Write about it. Reduced: drawn at first paint. Screenshots 21, 22.

### 5.7 All 28 letters: the alphabet wreath (C8)

MER-02 5.2 illuminated `letters-all` overlay with one more layer, `.wreath` (`lang="ar"`, `aria-hidden`), above the seal:
- The 28 letters of `ALPHABET_28` in order, `700 22px var(--ar)` (18 px narrow), ink, each upright on a circle of radius 136 px (118 px) centred on the seal face (stage grown to 340 x 340, 300 x 300 narrow, for this badge only; centre at 47 percent of its height).
- Letter i at angle `-i * 360 / 28` deg from the top, counter-clockwise, so the alphabet runs right to left across the top.
- `wreath-in { from { opacity: 0; translate inward 16 px; scale(.6) } to { opacity: 1 } }`, 260 ms `cubic-bezier(.2,.9,.25,1.3)` at 560 + i * 40 ms (the last at 1640 ms, done by 1900 ms).
- Reduced: all letters shown still. Screenshots 23, 24.

### 5.8 Keyframe names added

`xp-pop`, `chip-ring`, `chip-dot`, `drawer-open`, `drawer-close`, `burst-out`, `ms-pop`, `drop-fill`, `odo-out`, `odo-in`, `grow-x`, `wreath-in`. Reused from MER-02: `write-in`, `draw-line`, `fade-up`, `fade`, `pop-in`, `splat`, `dot-out`, `node-done`, `goal-fill`, `rays-in`, `rays-turn` (F9 form), `result-in`, `shake`, `pop`.

## 6. Contrast (WCAG 2 formula, `scripts/contrast.py` in the TO-23 report)

Text, 4.5:1 needed (3:1 large):

| Pair | Ratio | Where |
|---|---|---|
| ink `#1c2541` on white | 15.10 | slip text and Arabic, drawer numbers |
| ink on paper `#eef3ef` | 13.45 | match note |
| ink-2 `#4a5578` on white | 7.34 | slip labels, transliteration, slip note |
| ink-2 on saffron-bg `#fbf0d3` | 6.47 | retry banner (existing `.retry-note` look) |
| right-ink `#1c5737` on right-bg `#cdeed8` | 6.81 | XP pill, shown options and tiles |
| ink on saffron `#e0a526` | 6.89 | combo chip from 5, drawer check |
| ink on sheet `#fbfcf9` | 14.67 | unit title, wreath letters, perfect mark digits |
| ink on a ruled line (`#d8e7e0`, the rule blended on sheet) | 11.81 | unit title or mark crossing a rule |
| ink on the ray band (`#f3e2ba`, saffron 30 percent on sheet) | 11.79 | wreath letters over rays |
| ink-2 on sheet | 7.13 | overlay paragraphs |
| ink-2 on a ruled line | 5.74 | paragraph crossing a rule |
| wrong-ink on wrong-bg | 6.56 | bar title (existing) |
| white on green `#2e7d4f` | 5.05 | unit row checks |

Non-text, 3:1 needed:

| Pair | Ratio | Where |
|---|---|---|
| green rhombus on white | 5.05 | Answer marker |
| red rhombus on white | 5.44 | You chose marker |
| ink-2 outline on white | 7.34 | Why marker |
| red on paper | 4.84 | match note marker |
| green on right-bg (2 px dashed border) | 4.04 | shown state edge |
| green fill on track `#d9e4de` | 3.87 | drawer bar fill |
| tile-lip on paper | 3.07 | drawer lip (the pill's own lip) |
| saffron-lip on paper | 4.17 | combo chip from 5, chip ring |

Not required and noted: the slip's border on wrong-bg 1.36 and its white face on wrong-bg 1.32 (the slip is not a control; its text carries the content), the slip margin line 1.64 on white, the XP pill border on paper 1.44, saffron rhombi and brush on sheet 2.13 (decorative; the ring of nuqta and the brush are decoration, values are in text), track on paper (MER-02 noted).

## 7. Copy list (every new string)

Sentence case, no em dashes, no exclamation marks, counts with "of".

Wrong answer: "Answer", "You chose", "You built", "Why", "Retries earn no XP.", "Try again", "Continue", "Show answer", "Try again. No XP for this one.", "Right on the retry", "Not a pair.", "Compare with the green model.", "{n} mistakes along the way. Retries earn no XP.", "1 mistake along the way. Retries earn no XP.".
Templates (section 3.5, 3.6): "{voc} {tr} means “{en}”.", "“{en}” is {voc} ({tr}).", "{voc} ({tr}) means “{en}”.", "You heard {voc} ({tr}), “{en}”.", "{voc} ({tr}), “{en}”.", "Listen for the {ordinal} letter: {a} ({name}), not {b} ({name}).", "Listen for letter {n}: {a} ({name}), not {b} ({name}).", "{a} is “{b}”.", "“{b}” is {a}.", "{t} is not in this sentence.", "It means “{en}”.", "{t} is missing.", "“{t}” is not in this sentence.", "“{t}” is missing.", "The words are right. Word {i} is {expected}, not {got}.", "The words are right. Word {i} is “{expected}”, not “{got}”.", "{sentence} ({tr}) means “{en}”.", "{prompt} means “{answer}”.", "Letter {i} is {a} ({name}), not {b} ({name}).", "{b} ({name}) is not in this word.", "{ch} is {en}.", "It has 1 dot above.", "It has 1 dot below.", "It has {n} dots above.", "It has {n} dots below.", "It has no dots.", "Yours looks more like {c} ({name}, {sound}), with {dots}.", "1 dot above", "1 dot below", "{n} dots above", "{n} dots below", "no dots", "Dots: {letter} {n} {side}, ...", "above", "below", "You heard {ar}, “{en}”.", "It is written {ch}.", "One answer is {voc} ({tr}), “{en}”.", "Word {k} is {voc} ({tr}), “{en}”.", "Slow" (existing), "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth".
Screen reader: "Answer: ", "You chose: ", "You built: ", "Why: ", "Try again, or continue.", "Show answer, or continue.", "{text}, correct answer, shown", "Hear {tr}", "Hear it" (existing).
Letter names (display data): "tāʾ marbūṭa", "alif maqṣūra", "hamza", "alif with hamza", "alif with hamza below", "alif madda", "wāw with hamza", "yāʾ with hamza".
Scoring: "+{n} XP" (MER-02), "{n} in a row" (MER-02), "Daily goal" (MER-02), "{xp} of {goal} XP", "{xp} of {goal}" (MER-02), screen reader "+{n} XP.", "{n} in a row.", "Daily goal met.".
Celebrations: "Three days of writing in a row.", "A full week of writing.", "Two full weeks of writing.", "A full month of writing.", "A hundred days of writing.", "A full year of writing.", "{y} full years of writing.", "{lesson title} complete", "You finished every part of this unit.", "You finished every part of this lesson.", "You finished every part of this chapter.", "{k} of {n} units done in {module}.", "{k} of {n} lessons done in {module}.", "{k} of {n} chapters done in {module}.", "١٠٠٪" (decorative), "Continue" (MER-02).
Copy fixes to MER-02 4.3 unlock sentences at a value of 1: "Level 1 of 4. You have finished 1 unit.", "Level 1 of 4. 1 perfect part.", "Level 1 of 3. You have written about 1 lesson.", "Level 1 of 4. You have met your goal on 1 day." (from 2 the plural stands).

## 8. Tests

Unit (vitest):
- `tries.test.ts`: RT-1, RT-2, RT-3, RT-8, `rotate` (RT-9), `showsAnswerRow` in W1, W2, S.
- `run.test.ts`: RT-4 (deep equality with a plain miss).
- `review.test.ts`: RT-5.
- `explain.test.ts`: one fixture per row of the 3.5 table from real VOCAB keys (for example `السلام عليكم` picked as `الحمد لله`; `بيت` recall with `dots = { expected: 5, got: 3 }`; a confused `ب` read as `ث`), `tileDiff` (extra, missing, order, two accepted answers), `letterDiff`, `firstLetterDiff` (كتاب against كلب gives the second letter, ت against ل), `dotMap('بيت')` is `ب 1 below, ي 2 below, ت 2 above`, missing keys leave the transliteration out, no output contains U+2014 or "!".
- `keep.test.ts`: RT-11.
- `stats` or Runner: combo rules (4.1), unit trigger only on the not complete to complete transition, unit item dropped beside a units or module badge.

E2E (Playwright, system Chrome):
- Choose item: answer wrong, the slip shows Answer and You chose rows with the right words, the day's XP is unchanged; Try again rotates the options and shows the banner; answer right, "Right on the retry", XP still unchanged; Continue; the item comes back at the end with "Another try at one you missed."; `qalam.review.v1` has its key with misses 1.
- Pen item: a wrong scribble shows the Why row; Try again clears the pad; a second wrong check shows Show answer and Continue and no Try again; Show answer plays the model; XP unchanged.
- Right first try: the XP pop and the goal drawer appear and are gone by 2.5 s (3 s when crossing); at 1440 and 390 their boxes do not intersect `.pad` or `.checkbar`; no sideways scroll.
- Reduced motion (OS and the Motion setting): at 100 ms after a right answer and on the unit overlay, `document.getAnimations()` has nothing running.
- Unit overlay: finishing the last part of a unit opens it after the complete screen's footer action, takes focus on its heading, closes on Escape.

## 9. Files and classes

New files: `src/exercises/tries.ts`, `src/exercises/explain.ts`, `src/exercises/ExplainSlip.tsx`, `src/exercises/XpPop.tsx`. Changed: `src/exercises/types.ts`, `ui.tsx`, `Runner.tsx`, `ChooseExercise.tsx`, `WordBank.tsx`, `MatchPairs.tsx`, `LetterBuilder.tsx`, `WritingExercise.tsx`, `src/ink/InkPad.tsx` (`unlockPen`), `src/script/types.ts`, `arabic.ts`, `arabicNames.ts`, `src/course/build.ts`, `words.ts`, `drills.ts` (`asMode`), `src/screens/StatsBar.tsx`, `Celebrate.tsx`, `src/exercises/CompleteScreen.tsx`, `KeepRunner.tsx`, `App.tsx`, `styles.css`. Not changed: `run.ts`, `review.ts` scheduling, `writing/scorer.ts`.

New classes: `is-explain`, `slip`, `slip-row`, `is-answer`, `is-yours`, `is-why`, `slip-mark`, `slip-label`, `slip-body`, `slip-note`, `dot-map`, `tr`, `is-shown`, `match-note`, `is-result`, `xp-pop`, `xp-float`, `chip-ring`, `is-second`, `chip-dot`, `goal-drawer`, `goal-drawer-face`, `drawer-label`, `drawer-num`, `drawer-check`, `combo-burst`, `ms-ring`, `streak-num`, `cel-ms`, `unit-stage`, `unit-ar-wrap`, `unit-ar`, `unit-row`, `perfect-mark`, `wreath`, `has-wreath`.

## 10. Prototype and screenshots

`baseline/img/TO-23/prototype.html` opens from disk with no network requests: the TO-20 prototype (fonts embedded, OFL) with F9 (one 6 s ease-out 90 deg ray sweep) and the F11 nits applied, plus these hashes: `#wrong-choose`, `#choose`, `#xp-choose`, `#wrong-pen`, `#pen`, `#xp`, `#streak-14`, `#streak-100`, `#unit` (`?parts=n` sets the node count), `#perfect`, `#letters-all`; the TO-20 hashes still work. `?retry=wrong` makes a pen retry miss so W2 can be reached; `?shot=1` hides the bar; `?rm=1` sets the Motion setting class. The choose item is fully clickable (W1, R, RR, W2, S); the pen item takes mouse or pen ink on its pad, and its checks are scripted (first wrong, retry right unless `?retry=wrong`). Screenshots, headless system Chrome (Playwright), no console errors or warnings in any of them:

| File | What |
|---|---|
| `01-wrong-choose-1440.png` | choose W1: slip with Answer and You chose, Try again focused |
| `02-wrong-choose-390.png` | the same at 390, actions under the slip |
| `03-wrong-choose-retry-1440.png` | R after Enter: options rotated, banner, first option focused |
| `04-wrong-choose-w2-1440.png` | W2: You chose only, Show answer and Continue |
| `04b-wrong-choose-w2-shown-1440.png` | S: the right option shown dashed, Answer row back |
| `04c-wrong-choose-retry-right-390.png` | RR at 390: "Right on the retry", no pop, goal pill unchanged |
| `05-wrong-pen-1440.png` | pen W1 (recall بيت): Check the dots, Answer, Why with the dot map |
| `06-wrong-pen-390.png` | the same at 390, tools hidden, pad 306 px |
| `07a-wrong-pen-retry-1440.png` | pen R: pad cleared, banner focused |
| `07-wrong-pen-retry-right-1440.png` | pen RR |
| `07b-wrong-pen-w2-390.png` | pen W2 at 390 |
| `07c-wrong-pen-w2-shown-390.png` | pen S: the model drawn in, Answer row |
| `08-xp-pen-1440-pop.png` | 560 ms: pop above the pad, drawer open and filling |
| `09-xp-pen-1440-goal-met.png` | 1420 ms: goal crossed, check in the drawer |
| `10-xp-pen-390.png` | 700 ms at 390 |
| `11-xp-choose-1440.png` | 300 ms: pop on the right option, "5 in a row" bursting |
| `12-xp-choose-390.png` | 700 ms at 390, pop clamped to the content box |
| `13-xp-pen-1440-reduced-100ms.png` | OS reduced motion at 100 ms: final values, nothing running |
| `13b-xp-choose-390-motion-setting-100ms.png` | the Motion setting class at 100 ms |
| `14-streak-14-1440-impact.png` | 1080 ms: nuqta ring stamping, splat, confetti |
| `15-streak-14-1440-final.png` | final |
| `16-streak-14-390-final.png` | 390 final |
| `25-streak-100-1440-final.png` | 100 days: rays after the sweep |
| `17-unit-1440-sweep.png` | 1450 ms: title written, nodes filling |
| `18-unit-1440-final.png` | final, 10 nodes |
| `19-unit-390-final.png` | 390 final, 10 nodes in 323 px |
| `20-unit-1440-reduced-100ms.png` | reduced at 100 ms: final |
| `20b-streak-14-390-reduced-100ms.png` | reduced at 100 ms: final |
| `21-perfect-1440-final.png` | the teacher's mark beside ممتاز |
| `22-perfect-390-final.png` | 390 |
| `23-letters-all-1440-final.png` | the alphabet wreath |
| `24-letters-all-390-final.png` | 390 |

## 11. Open points

1. Pen retries go from unlimited (today's Try again on a pen item) to one per appearance, as the order sets. A missed pen item still returns later in the session, in review and in Keep writing. If Cal wants more pen tries, `RETRY_LIMIT` is one constant; RT-1 and RT-8 then change with it.
2. The whole-sentence restart is removed (0.2 item 9) because a restart is an unbounded retry; per-word retries replace it.
3. Match now reports a mistake as a miss (0 XP, back once at the end, into review). Today a match with mistakes counts as right.
4. XP is granted at the check, so a learner who answers right and then closes the lesson before Continue keeps that XP; MER-02 granted at Continue.
5. "Drag and drop" in TO-23's list is read as the word bank with English tiles (Arabic prompt), and "word bank" as the one with Arabic tiles; the Drag and drop part's match and letter builder items have their own rows. If the PM meant something else, the template table gains a row; nothing else moves.
6. The scorer cannot say which letter or join of a word went wrong; the Why row is limited to what `ScoreResult` reports plus the dot map. A per-letter location would need a scorer change, which TO-21 may not make.
