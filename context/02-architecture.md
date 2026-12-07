# 02 Architecture

As of 2026-12-06, `origin/main` at b2bc183. Unmerged changes are marked as in progress.

## Stack

- React 18, TypeScript, Vite 5 (package.json).
- `vite-plugin-singlefile` inlines code and fonts into one HTML file; `base: './'` lets it open from disk (vite.config.ts).
- Noto Naskh Arabic, bundled from `@fontsource/noto-naskh-arabic`, is both the display face and the handwriting reference (package.json; src/core/fonts.ts).
- `perfect-freehand` for ink strokes (package.json).
- Vitest with jsdom for unit tests, Playwright for browser tests, ESLint and Prettier (package.json).
- Node 20 or newer; `.nvmrc` pins 22 (package.json `engines`; .nvmrc).
- No back end. The only network call in the app is free write to the Claude Messages API (src/ai/claude.ts).

## Single-file build

`npm run build` runs `tsc --noEmit` then `vite build` and writes `dist/index.html` (package.json). The file is committed so the app runs from a fresh clone without Node, and CI fails if it differs from a fresh build (CONTRIBUTING.md, "The built app"; .github/workflows/ci.yml).

Routing uses the URL hash so it works from a `file://` page (src/App.tsx). Routes: `#/` Course tab, `#/practice[/<module>]`, `#/drill/<drill>/<scope>/<round>`, `#/review/<round>`, `#/course/<lesson>` (lesson page), `#/course/<lesson>/<part>`, `#/run/<set>`, `#/free`, `#/pen`, `#/settings`.

## Directory map

| Path                                            | What it does                                                                                                     |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| src/main.tsx                                    | Loads fonts, installs debug hooks, renders `App`                                                                 |
| src/App.tsx                                     | Hash router; wires the Runner to progress and review                                                             |
| src/ink/InkPad.tsx                              | Pen input: pressure ink, palm rejection, eraser end and barrel button, undo and redo, low-latency ink            |
| src/ink/render.ts                               | Draws strokes with the round pen or the angled qalam nib                                                         |
| src/writing/scorer.ts                           | Handwriting scorer: font model against ink on an 80 by 80 grid; precision, recall, dots, look-alikes, direction  |
| src/writing/layout.ts                           | Guide-line metrics measured from the font; where a line of text sits on the pad                                  |
| src/writing/guides.ts                           | Notebook guides, the faint model, and the green and red feedback overlay                                         |
| src/writing/sentence.ts                         | `splitWords`: the words of a sentence, written one at a time                                                     |
| src/writing/raster.ts                           | Bitmap helpers: connected components, thinning, distance transform                                               |
| src/writing/demo.ts                             | Show me animation, part by part in writing order                                                                 |
| src/script/                                     | `ScriptConfig` type; `arabic.ts` is the only script (font, metrics, look-alike groups, direction, margin, dots)  |
| src/course/types.ts                             | `CourseLesson`, `CourseModule`, `DialogueLine`, `PARTS`                                                          |
| src/course/index.ts                             | `MODULES`, `ALL_LESSONS`, `findLesson`, `isPart`, `partsOf`, `partSet`, `nextAfter`                              |
| src/course/vocab.ts                             | `VOCAB`: written key to vowelled form, transliteration, meaning; `written`, `entry`                              |
| src/course/build.ts                             | `S()` sentences and the exercise builders                                                                        |
| src/course/letters.ts                           | Letter and numeral exercises for the alphabet module                                                             |
| src/course/alifbaa.ts, module1.ts, alkitaab1.ts | The three modules on main                                                                                        |
| src/course/drills.ts                            | Practice drills drawn from the course                                                                            |
| src/course/review.ts                            | Spaced review queue and `itemKey`                                                                                |
| src/course/progress.ts                          | Per-part course progress                                                                                         |
| src/exercises/                                  | `WritingExercise`, `WordBank`, `MatchPairs`, `LetterBuilder`, `Runner`, shared UI such as `CheckBar`             |
| src/dnd/                                        | Pointer-event drag engine and FLIP animation hook                                                                |
| src/audio/speech.ts                             | Decides what is said: letter names, vowelled Arabic, English in an English voice, no transliteration             |
| src/audio/tts.ts                                | Browser speech; prefers a Saudi Arabic natural voice; picks a man's and a woman's voice for conversations        |
| src/audio/sfx.ts                                | Synthesized sound cues                                                                                           |
| src/content/sample.ts                           | Sample sets per exercise type; `findSet` (also loads the free write practice set)                                |
| src/content/vocalized.ts                        | Vowelled forms for speech, with course `VOCAB` merged in                                                         |
| src/ai/                                         | Free write: API client, ink image, resize rule, audit prompt and parser, writing profile, practice sets          |
| src/screens/                                    | `Home` (Course and Practice tabs), `LessonOverview`, `FreeWrite`, `PenLab` (Pen check), `Settings`               |
| src/core/                                       | Settings store, font loading, geometry                                                                           |
| src/debug.ts                                    | `window.__qalam` hooks (`scoreWriting`, `layoutLine`, `getRefInfo`, `skeletonStrokes`) for tests and the console |
| tests/e2e/                                      | Playwright specs that open the built file from disk                                                              |

In progress, not merged: TO-05 adds `src/course/words.ts` (New words parts), `src/exercises/IntroCard.tsx`, `ChooseExercise.tsx`, `src/core/backup.ts`, and `src/version.ts`. TO-07 adds `src/screens/CoursePath.tsx` and `src/screens/path.ts`. TO-06 adds `tools/windows/` and `tools/build-windows.mjs`.

## Data kept in the browser

| Key                       | Where          | Holds                                                                                         | File                   |
| ------------------------- | -------------- | --------------------------------------------------------------------------------------------- | ---------------------- |
| `qalam.settings.v1`       | localStorage   | Pen style, nib size and angle, pen only, low latency, sounds, spoken tiles, voice, pass score | src/core/settings.ts   |
| `qalam.course.v1`         | localStorage   | Per lesson and part: best first-try count, total, date finished                               | src/course/progress.ts |
| `qalam.review.v1`         | localStorage   | Review queue by item key: step, due time, misses                                              | src/course/review.ts   |
| `qalam.claude.v1`         | localStorage   | Free write settings: model, effort, workspace, and the key when "Remember the key" is on      | src/ai/claude.ts       |
| `qalam.claude.key`        | sessionStorage | The key when "Remember the key" is off                                                        | src/ai/claude.ts       |
| `qalam.writingProfile.v1` | localStorage   | Tally of recurring free write mistakes and a short history                                    | src/ai/profile.ts      |
| `qalam.practice.v1`       | localStorage   | The last practice set built from free write                                                   | src/ai/practice.ts     |

The default pass score is 60 (src/core/settings.ts). In progress: TO-07 adds `qalam.path.open` and `qalam.path.focus` for the path view (program-file/reports/TO-07-report.md). Losing these on an update is rated the most likely real harm (program-file/baseline/MER-02-security.md, section 01, asset A1), and the installer never touches browser data (same file, T-16).

## Main data flows

**A lesson part.** `#/course/<lesson>/<part>` makes `partSet(lesson, part)` and renders `Runner` (src/App.tsx). The Runner shows one exercise at a time; a miss comes back once at the end (src/exercises/Runner.tsx). Each first-try answer goes to `onResult`, which is `recordResult` in review.ts; retries are not reported. When the set ends, `onFinish(firstTry, total)` calls `recordPart` in progress.ts. Both stores fire a window event (`qalam:progress`, `qalam:review`) so `useProgress` and `useReview` refresh the screens.

**A writing check.** `WritingExercise` splits the item's text with `splitWords` and asks for one word at a time. Check word calls `scoreWriting` with the Arabic `ScriptConfig`, the mode (trace, copy, recall), the strokes from `InkPad`, the word, and its layout from `layoutLine`. The score is compared with the pass score from settings. The word is spoken with `sayNow` and its vowelled `say` text, and the guides draw the model in green and missed parts in red (src/exercises/WritingExercise.tsx; src/writing/).

**Speech.** Everything spoken goes through `speechFor` in src/audio/speech.ts: a single letter becomes its name; otherwise the supplied vowelled form, then the `VOCALIZED` table (which merges `VOCAB`), then the text itself. src/audio/tts.ts then picks the voice.

**Drills and review.** `#/drill/...` draws a round with `drillSet` (src/course/drills.ts). `#/review/<round>` builds up to ten due items with `reviewSet`, looked up by `itemKey` in an index of every course and drill exercise (src/course/review.ts). Both report answers to `recordResult`.

**Free write.** `FreeWrite` renders the ink to a PNG sized by `resizedSize`, so Claude's boxes map one to one onto it (src/ai/inkImage.ts; src/ai/resize.ts). `auditWriting` sends the image, the optional "meant to write" text, and the top recurring patterns through `callClaude` to `https://api.anthropic.com/v1/messages` with JSON-schema output (src/ai/audit.ts; src/ai/claude.ts). The reply goes through `sanitizeAudit`, `recordAudit` updates the profile, and "Practice these" saves a set with `makePracticeSet` and opens `#/run/practice` (src/screens/FreeWrite.tsx).
