# 02 Architecture

As of test build 4, `feat/full-course` at 83b1301. The sentence line, the recognizer, the platform scaffold and the `docs/` citations are as of test build 5 on `wt/FLOW` (TO-39).

## Stack

- React 18, TypeScript, Vite 5 (package.json). No back end.
- `vite-plugin-singlefile` inlines code and fonts into one HTML file; `base: './'` lets it open from disk (vite.config.ts).
- Two bundled fonts under the SIL Open Font License: Noto Naskh Arabic (display face and handwriting reference) and Nunito, used as "Qalam Rounded" for headings, numbers and buttons (R-36; src/core/fonts.ts; README.md, Fonts).
- `perfect-freehand` for ink strokes.
- Vitest with jsdom for unit tests, Playwright for browser tests, ESLint and Prettier. Node 20 or newer; `.nvmrc` pins 22.
- The Windows installer is a Go 1.24.7 program, standard library only, in tools/windows/ (tools/windows/README.md; tools/build-windows.mjs).
- native/ is a Capacitor 8.7.1 project for iPhone, iPad and Android with its own package.json; the web app gains no runtime dependency from it, and no screen uses the platform adapter in src/platform/ yet (R-80; docs/platforms.md).
- The app's only network calls go to the Claude Messages API, `https://api.anthropic.com/v1/messages`, from Free write, Write about it, and Test connection in Settings (src/ai/claude.ts). Speech uses Edge's voices; the natural Arabic voices need a connection of their own (README.md, Known limits).

## Single-file build

`npm run build` runs `tsc --noEmit` then `vite build` and writes `dist/index.html`, which is committed; CI fails if it differs from a fresh build (CONTRIBUTING.md; .github/workflows/ci.yml). The build defines `__APP_VERSION__` from package.json and `__APP_SOURCE__`, the first 7 hex digits of a SHA-256 over `src/` and `package.json`, so the same source always builds the same file (R-09; vite.config.ts; src/version.ts).

Routing uses the URL hash so it works from a `file://` page (src/App.tsx): `#/` Course tab, `#/practice[/<scope>]`, `#/drill/<drill>/<scope>/<round>`, `#/review/<round>`, `#/today`, `#/course/<lesson>` (lesson page), `#/course/<lesson>/<part>`, `#/keep[/<lesson>]`, `#/achievements[/<section>]`, `#/run/<set>`, `#/free`, `#/pen`, `#/settings`. A scope is `all`, `studied`, a module id, or a lesson id.

`App` wraps every screen in one `ErrorBoundary` and renders `CelebrateHost` over it (R-40; src/App.tsx).

## Directory map

| Path                     | What it holds                                                                                                                                                                             |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| src/main.tsx, App.tsx    | Font loading, debug hooks, the hash router; wires answers to XP and review, and finished parts to progress, XP and celebrations                                                           |
| src/ink/                 | `InkPad`: pressure ink, palm rejection, eraser end and barrel button, undo and redo, low-latency ink; `render.ts` draws pen or qalam nib                                                  |
| src/writing/             | `scorer.ts` (font model against ink on an 80 by 80 grid), `layout.ts`, `guides.ts`, `sentence.ts` (`splitWords`, `offersDone`), `raster.ts`, `demo.ts`                                    |
| src/writing/ (sentences) | `flowLine.ts` (the sentence line's geometry), `boundary.ts` (when a written word is finished: pause or next word)                                                                         |
| src/writing/ (You wrote) | `recognize.ts` (names the course word written after a miss), `recognizeRun.ts` (runs it in idle steps), `wordModel.ts` (word models built in idle time)                                   |
| src/script/              | `ScriptConfig`; `arabic.ts` is the only script; `arabicNames.ts` gives letter names for feedback                                                                                          |
| src/course/ (content)    | `types.ts`, `index.ts` (`MODULES`, `partsOf`, `partSet`, `nextAfter`), `build.ts`, `letters.ts`, `vocab.ts` plus six `vocab-*.ts`, the modules                                            |
| src/course/ (generated)  | `words.ts` (New words parts), `compose.ts` (Write about it), `drills.ts` (Practice and scopes), `today.ts`, `keep.ts` (Keep writing)                                                      |
| src/course/ (state)      | `progress.ts`, `review.ts`, `stats.ts` (XP, level, streak), `badges.ts`, `rewards.ts` (every XP grant), `celebrations.ts` (overlay queue)                                                 |
| src/exercises/           | `Runner`, `run.ts` (queue rules), `tries.ts` (one retry, Show answer), `explain.ts` and `ExplainSlip`, `XpPop`, `CompleteScreen`, `KeepRunner`                                            |
| src/exercises/ (flow)    | `FlowLayer` (typed words, the wait and verdict line, the nuqta on the sentence line)                                                                                                      |
| src/exercises/ (kinds)   | `WritingExercise`, `WordBank`, `MatchPairs`, `LetterBuilder`, `IntroCard`, `ChooseExercise`; shared `ui.tsx` (`CheckBar`, `ScoreRing`)                                                    |
| src/screens/             | `Home`, `CoursePath` and `path.ts`, `LessonOverview`, `Compose`, `FreeWrite` and `writingPage.tsx`, `Achievements`, `Celebrate`, `StatsBar`                                               |
| src/screens/ (more)      | `Seal` (badge stamps drawn in code), `confetti.ts`, `ErrorBoundary`, `PenLab` (Pen check), `Settings`                                                                                     |
| src/core/                | `settings.ts`, `stored.ts` (checks every value read back), `backup.ts` (Save and Load progress), `motion.ts`, fonts, geometry                                                             |
| src/audio/               | `speech.ts` decides what is said; `tts.ts` picks Edge voices; `sfx.ts` synthesized cues                                                                                                   |
| src/ai/                  | Claude client, ink image, resize rule, audit prompt and parser, writing profile, practice sets                                                                                            |
| src/content/             | `sample.ts` (sample sets, opened by `#/run/<set>`), `vocalized.ts` (vowelled forms, with `VOCAB` merged in)                                                                               |
| src/debug.ts             | `window.__qalam` hooks for tests and the console: `scoreWriting`, `layoutLine`, `getRefInfo`, `skeletonStrokes`, and the recognizer's (`recognize`, `scopeFor`, `recognizeMiss` and more) |
| src/platform/            | The platform adapter for native apps: interface, web implementation, Capacitor bridge types, Arabic voice genders, the storage mirror rule                                                |
| tests/e2e/               | Playwright specs that open the built file from disk                                                                                                                                       |
| tools/                   | `build-windows.mjs` and `windows/`, the Go installer for x64 and ARM64                                                                                                                    |
| native/                  | The Capacitor project: `capacitor.config.ts`, `android/`, `ios/`, `scripts/sync.mjs`                                                                                                      |
| docs/                    | `install-windows.md`, `features.md`, `data-and-privacy.md`, `platforms.md`, linked from README.md                                                                                         |

## Data kept in the browser

Every key Qalam names in its source (non-test files under src/). Every loader checks values one key at a time and drops or defaults what fails, so one bad value cannot blank a screen (src/core/stored.ts; red team RT-02).

| Key                       | Store          | Holds                                                                                                                                                                                             | File                   |
| ------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `qalam.settings.v1`       | localStorage   | Pen style, nib size and angle, pen only, low latency, sounds, spoken tiles, voice, pass score (default 60), daily goal, Motion, Check words as I write (`autoCheck`) and its pause (`checkPause`) | src/core/settings.ts   |
| `qalam.course.v1`         | localStorage   | Per lesson and part: best first-try count, total, date finished                                                                                                                                   | src/course/progress.ts |
| `qalam.review.v1`         | localStorage   | Review queue by item key: step, due time, misses                                                                                                                                                  | src/course/review.ts   |
| `qalam.stats.v1`          | localStorage   | XP, items and pen items per day with that day's goal; Keep writing counts and the VOCAB keys it has introduced; overlay marks                                                                     | src/course/stats.ts    |
| `qalam.badges.v1`         | localStorage   | The tier each badge has reached and when; when Achievements was last opened                                                                                                                       | src/course/badges.ts   |
| `qalam.claude.v1`         | localStorage   | Claude options only: model, effort, Workspace ID                                                                                                                                                  | src/ai/claude.ts       |
| `qalam.writingProfile.v1` | localStorage   | Recurring free write mistakes, pages checked, and the time and mistake count of the last 30 pages; no page text                                                                                   | src/ai/profile.ts      |
| `qalam.practice.v1`       | localStorage   | The last practice set built from free write: letters and words to copy and recall                                                                                                                 | src/ai/practice.ts     |
| `qalam.path.open`         | localStorage   | Which modules are open on the path                                                                                                                                                                | src/screens/path.ts    |
| `qalam.path.focus`        | sessionStorage | The node or unit title to focus when the Course tab comes back; read once and cleared                                                                                                             | src/screens/path.ts    |
| `qalam.path.justDone`     | sessionStorage | The part just finished, so the path animates that node once; read once and cleared                                                                                                                | src/screens/path.ts    |
| `qalam.claude.key`        | both           | Nothing: never read or written. Qalam deletes it from localStorage and sessionStorage on load (R-54)                                                                                              | src/ai/claude.ts       |

Streaks and levels are not stored; they are worked out from the days in `qalam.stats.v1` (src/course/stats.ts). On first run of build 4, parts already finished are credited as backfill XP and badges already earned are stored silently (stats.ts `loadStats`; badges.ts `loadBadges`).

Any HTML file opened from disk in the same Edge profile shares this storage and can read and change it (R-34; docs/data-and-privacy.md, Other files you open in Edge). Save my progress writes `qalam-progress-YYYY-MM-DD.json`: format `qalam-progress`, version 2, with progress, review, settings, Claude options, stats and badges. Older copies refuse a version 2 file; a version 1 file still loads and leaves XP, badges, daily goal and Motion as they are, and a file without `autoCheck` or `checkPause` leaves those as they are (R-36, R-62; src/core/backup.ts).

## The Claude key

In R-54's words: the key is kept in memory for the open Qalam window only; Qalam does not save it in Edge's storage or in a progress file; paste it again each time you open or reload Qalam; it is sent only to api.anthropic.com, when you tap Check or Test connection. In the code it is the `apiKey` field of the config in src/ai/claude.ts. R-59 adds that Try again after a check that did not go through sends it too. On load Qalam deletes `qalam.claude.key` from both stores and any key field in `qalam.claude.v1` (R-54), and drops a Workspace ID that holds an API key (R-60). The key field keeps autocomplete off (R-54; src/screens/Settings.tsx). The "Remember the key" option is gone (R-34).

## Main data flows

**A lesson part.** `#/course/<lesson>/<part>` renders `Runner` with `partSet(lesson, part)`. At each first Check, `onAnswer` calls `rewardAnswer`, which grants the item's XP when right (1 for a tap, 1 plus its words up to 6 for a pen item) and syncs badges. A wrong answer shows the explanation slip and allows one retry (`RETRY_LIMIT` 1), which earns nothing, then Show answer; a word-by-word item is decided once, when its last word is set; a match goes on after a mistake (R-52, R-55; src/exercises/tries.ts). When the item is done, `onResult` sends the first answer to `recordResult` in review.ts; a miss returns once at the end. At the end, `recordPart` saves progress, a finished unit queues its moment, `markJustDone` marks the node, and `rewardFinish` grants 5 XP, 5 more for a perfect part (src/App.tsx; src/course/rewards.ts).

**Rewards and celebrations.** `grantXp` adds XP to today and queues the streak overlay when today first reaches 10 XP and a level-up when the total passes a level; `syncBadges` stores new tiers and queues badge overlays (src/course/stats.ts, badges.ts). `CompleteScreen` plays queued celebrations before its footer acts, and `CelebrateHost` shows them one at a time (src/course/celebrations.ts; src/screens/Celebrate.tsx). Stores fire window events (`qalam:progress`, `qalam:review`, `qalam:stats`, `qalam:badges`) so screens refresh.

**Writing check.** A letter or a single word is written on the pad and checked with Check: `scoreWriting` with the Arabic `ScriptConfig`, the mode, the strokes, and the layout from `layoutLine`; the score is compared with the pass score. An item with more than one word goes on the sentence line (from test build 5): `boundary.ts` decides from the pen events when the unchecked ink is a finished word, at the pause or when the next word starts, and that word is scored the same way at its slot on the line. A right word is typed in place by `FlowLayer` and spoken from its vowelled `say` text; on a miss guides draw the model in green and misses in red, and the recognizer may add a "You wrote" row, offline (src/exercises/WritingExercise.tsx; src/writing/; MER-02-flow-design.md; TO-31 report).

**Speech.** Everything spoken goes through `speechFor` in src/audio/speech.ts: a single letter becomes its name; otherwise the supplied vowelled form, then the `VOCALIZED` table, then the text. src/audio/tts.ts picks the voice.

**Generated parts and sessions.** `MODULES` assembles each module: New words parts from `words` (words.ts) and, in conversation modules, a Write about it part (compose.ts). Drills, Today and Keep writing draw from the assembled course and the review queue (drills.ts, today.ts, keep.ts). Review keys come from `itemKey` (review.ts).

**Free write and Write about it.** Both use the ruled page in src/screens/writingPage.tsx. The ink becomes a PNG sized by Claude's resize rule; `auditWriting` sends it, the optional meant-to-write text (in Write about it, the task and cues), and the top recurring patterns, with JSON-schema output; `sanitizeAudit` checks the reply and `recordAudit` updates the profile (src/ai/).
