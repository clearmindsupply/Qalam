# MERIDIAN / Charter: QALAM-PATH                                    v1

Codename: PATH | Class: HARDEN | Profile: PERSONAL | Burn: SURGE
Program Manager: main session | Opened: 2026-12-06

## 1 / Objective

Turn Qalam into a complete Duolingo-style course that follows the topic and sequence of the Al-Kitaab series (Alif Baa, Part One, Part Two, Part Three), with a vocabulary introduction in every lesson, and ship a test build Cal can install and update on his Surface Pro.

## 2 / Situation

- Repo: `clearmindsupply/Qalam` (private), local `/home/claude/qalam`. React, TypeScript, Vite; one self-contained `dist/index.html` opened from disk in Edge on a Surface Pro. Read `CLAUDE.md`, `README.md`, `CONTRIBUTING.md` first.
- Course today (`src/course/`): `MODULE_AB` Alif Baa units 2 to 10 (`alifbaa.ts`), `MODULE_1` First conversations (`module1.ts`, 5 lessons), `MODULE_AK1` Al-Kitaab Part One chapters 1 to 13 (`alkitaab1.ts`). One lesson per unit or chapter, each with four parts: `written`, `drag`, `listen`, `together` (`types.ts` PARTS). Vocabulary in `vocab.ts` (about 330 entries, key = written form, `voc`/`tr`/`en`).
- Exercise kinds (`src/exercises/types.ts`): `write` (trace, copy, recall, listen), `wordbank`, `match`, `build`. Builders in `src/course/build.ts` and `letters.ts`.
- Writing: sentences are written one word at a time (PR #12). Every written word must pass the per-word scorer test `tests/e2e/course-writing.spec.ts`.
- Review queue (`src/course/review.ts`) keys exercises with `itemKey`.
- Home (`src/screens/Home.tsx`): Course tab with module cards and lesson rows; Practice tab with drills.

## 3 / Scope

In:
1. A `words` part (New words) first in every lesson: introduction cards for each new word (Arabic, vowelled, transliteration, English, spoken), then graded checks (choose the meaning, choose the Arabic, choose what you heard), built automatically from the lesson's `words` list.
2. More vocabulary: Part One chapters expanded to at least 18 words each, chosen by chapter topic.
3. Al-Kitaab Part Two: every chapter as a lesson, original content.
4. Al-Kitaab Part Three: every chapter as a lesson, original content (wave gated on Part Two passing IV&V).
5. Alif Baa: any unit missing from the module (unit 1 today) if INTEL confirms its content.
6. Course tab as a Duolingo path: module banner, unit (chapter) headers, one node per part, states done / next / not started, keyboard and screen-reader accessible. No locking.
7. Build version shown in Settings (version, commit, build date).
8. Windows installer `Qalam-Setup.exe` and a GitHub pre-release carrying it and `Qalam.html`.

Out: Al-Kitaab Part Two or Three audio from the books; accounts or sync between devices; in-app auto-update (repo is private, so the app cannot reach releases); code signing.

Boundaries: no textbook text is reproduced. Al-Kitaab guides topic, sequence, grammar focus, and level only. Dialogues, readings, exercises, and sentence content are original. Teaching a common word the book also teaches is fine; copying its word lists, glosses, or texts is not.

## 4 / Deliverables

| ID | Deliverable | Format |
|----|-------------|--------|
| D1 | New words part and exercise kinds `intro`, `choose` | TS source, tests |
| D2 | Expanded vocabulary, Alif Baa and Part One | `src/course/*.ts` |
| D3 | `MODULE_AK2` Al-Kitaab Part Two | `src/course/alkitaab2*.ts`, vocab files |
| D4 | `MODULE_AK3` Al-Kitaab Part Three | `src/course/alkitaab3*.ts`, vocab files |
| D5 | Path UI on the Course tab | `Home.tsx`, `styles.css`, e2e test |
| D6 | Version stamp | `vite.config.ts`, Settings |
| D7 | `Qalam-Setup.exe` and build script | `tools/windows/`, `npm run build:windows` |
| D8 | Pre-release `v0.2.0-test.1` on branch `feat/full-course` | GitHub release |
| D9 | README, CHANGELOG, Build Brief | Markdown, Brief as PDF |

## 5 / Acceptance criteria

1. `CHROME_PATH=/usr/bin/google-chrome npm run check` exits 0. IV&V runs it.
2. Every lesson in every module has a non-empty `words` part generated from its `words` list: one intro card per new word and at least one graded check per word. Unit test.
3. Every Part One, Part Two, and Part Three lesson lists at least 18 words; every key exists in `VOCAB` with `voc`, `tr`, `en`; no key is defined twice across vocab files. Unit test.
4. Part Two and Part Three modules cover every chapter in the INTEL map, in order. Each chapter lesson has a dialogue or reading of at least 6 lines, five non-empty parts, and at least one sentence of five or more words. Unit test.
5. Every word in every writing item passes the per-word scorer test. `tests/e2e/course-writing.spec.ts` covers all modules.
6. The Course tab shows the path: banners, unit headers, one node per part, states, a highlighted next node, all reachable by keyboard. E2e test.
7. Intro cards speak through `src/audio/speech.ts`; choose exercises are graded and recorded to review. E2e test.
8. Original content: IV&V language review finds no reproduced textbook passages, and a spot check of at least 30 sentences per new module finds no CRITICAL grammar, vowelling, or translation error.
9. Settings shows version, commit, and build date.
10. `npm run build:windows` reproducibly builds `Qalam-Setup.exe` that, with no network access, installs `Qalam.html` to `%LOCALAPPDATA%\Qalam`, creates Start menu and desktop shortcuts that open it in Edge app mode, and launches it; re-running replaces the file. IV&V checks by build, static inspection, and a Wine run where available.
11. The pre-release exists with both assets; README has an "Install on Windows" section.
12. CHANGELOG and README updated. User-facing text: plain, sentence case, no em dashes.

## 6 / Target environment

Cal's Surface Pro, Windows, Edge, pen input, offline. Built on Linux; CI on GitHub Actions.

## 7 / Roster

PM, IVV (opus, fresh agent per gate). Baseline: INTEL, USER, SECURITY, DESIGN (sonnet; SECURITY opus). Build: ENGINEERING (opus) for D1 and D6, DESIGN-ENG (opus) for D5, INFRA alternate (sonnet) for D7, CONTENT seats (alternate DATA role, opus) for D2 to D4. PRODUCT folded into this Charter (Ruling R-06).

## 8 / Burn rate and waves

SURGE. Wave 1 baseline (4 seats). Wave 2 build: ENGINEERING, DESIGN-ENG, INFRA. Wave 3 content: Part One vocabulary and Alif Baa, Part Two in two halves. Wave 4: Part Three. Each TO gated by IV&V. Wave 5: language review, blind council, cold run, final audit, release.

## 9 / Risks and open questions

- Arabic accuracy in new content (grammar, vowelling, translation). Mitigation: opus content seats, unit tests, IV&V language review.
- Parallel seats editing shared files (`vocab.ts`, `styles.css`, `index.ts`). Mitigation: worktrees, one vocab file per content seat, PM merges.
- Scorer leniency on short look-alike words (known, PR #12). Not in scope; noted in the Brief.
- Unsigned exe: SmartScreen warning on first run. Stated in README.

## 10 / MER-00 gate

- Real personal data: none. The app stores progress in the learner's browser only.
- Third-party platforms: GitHub (Cal's own repo). No scraping. Al-Kitaab research uses public descriptions (publisher pages, tables of contents); no copyrighted text is copied into the repo.
- Dual use: none.

---

# Amendment A-3 / Phase FLOW                                         v1

Opened 2026-12-10 from Cal's request of 2026-12-10 16:55 ET. Same program, repo, branch (`feat/full-course`, draft PR #14) and rules. Class HARDEN, profile PERSONAL, burn SURGE. Task Orders TO-28 on; rulings R-69 on.

## A3.1 / Objective

Sentences are written the way OneNote's ink to text works: each word is checked as it is written, without a Check press, turns from ink into printed Arabic, is spoken, and the learner keeps writing on the same line. Every listening item makes clear what to write and accepts every natural correct answer.

## A3.2 / Cal's request, as steps

1. Audit every audio item: audio, prompt and accepted answers agree (TO-29).
2. Spike: offline recognition of a written word against course words, and when a word counts as finished (TO-28).
3. Fix the listening items: clear English prompts, all natural answers, a hint, Done for a complete shorter answer, dictation accepts only what it plays (TO-29 data; TO-30 UI).
4. Flow writing: auto-check on pause or next-word gap, ink to print in place, spoken, continuous line, misses inline under R-51, R-52, R-55 (TO-30).
5. "You wrote X": a miss names the course word actually written when the recognizer is confident (TO-31).
6. Settings: check words as I write on or off, pause Short, Normal, Long; Check word stays (TO-30).
7. Integration, pen e2e, cold run at 1368 px, final audit, test build 5 (TO-32 on).

## A3.3 / Scope

In: sentence (multi-word) write items in lessons, drills, Today, Keep writing; single words and letters keep their Check (an auto-check for a single word may be added if TO-28 shows it is safe); listening content in `src/course/`; settings. Out: the scorer's thresholds and `tests/e2e/scorer.spec.ts` (unchanged unless a ruling says otherwise); Free write and Write about it pages; online recognition or Claude reading answers (a later option); new dependencies without a ruling.

## A3.4 / Acceptance criteria

- AF-1 Sentence items need no Check press: a word is checked when the pen has been up for the set pause, or at once when the pen starts the next word to its left. Check word stays as a manual fallback. Check by e2e with synthetic pen input.
- AF-2 A right word turns from ink into printed Naskh in place (animated, instant under reduced motion), is spoken, and joins the answer line; the learner writes the next word on the same line without a clear; a sentence longer than the pad continues (scroll or line feed). Check by e2e and screenshots at 1368x912 and 390x844.
- AF-3 A wrong word is marked in place with the explain slip; one retry with no XP, then Show answer; R-51, R-52, R-55 hold; XP and review results unchanged from build 4 for the same answers. Check by e2e and the tries unit tests.
- AF-4 An automatic check never fires while the pen is down, and never judges ink too small to be the whole word, so dots added after the word body are not cut off. Thresholds per TO-28. Check by e2e with a body-then-dots stroke order.
- AF-5 Settings: "Check words as I write" (on by default) and pause Short, Normal, Long; stored in settings and backup. Check by unit and e2e.
- AF-6 Every Listen and answer item says in English what to answer; accepts every natural answer form the TO-29 audit lists; a Hint shows the English of one accepted answer; when the words set form a complete answer and a longer one is still possible, Done finishes the item. Check by unit tests over the course data and e2e. Amended by R-153 (2026-12-25): the Hint shows the first Arabic word of one accepted answer, with its transliteration and the number of words that follow; the prompt already gives the English.
- AF-7 Dictation, wherever it is made (lessons, drills, Today, Keep writing), accepts only the sentence it plays. Check by unit test.
- AF-8 The TO-29 audit report covers every audio item with a disposition; a unit test fails on a dictation whose audio does not match its text and on a respond item without a hint. Check by IV&V sampling and by breaking a copy.
- AF-9 A miss names the course word written when the recognizer is confident, and says nothing when it is not. Check by unit test on synthetic ink.
- AF-10 `npm run check` green, CI green, `dist/index.html` rebuilt and reproducible, CHANGELOG under Unreleased, scorer.spec thresholds unchanged.

## A3.5 / Roster and waves

Wave 1: TO-28 SPIKE (ENGINEERING with the INTEL lane, opus) and TO-29 CONTENT (opus), parallel, disjoint files. Wave 2: TO-30 ENGINEERING flow UI (opus) and TO-31 ENGINEERING recognizer module (opus), parallel, disjoint files, interface pinned by the TO-28 findings. Wave 3: TO-32 integration and e2e, then cold run (USER), blind review, FINAL IV&V, test build 5. IV&V: a fresh opus agent per gate under program-file/IVV-PROTOCOL.md.

## A3.6 / Risks

- Premature auto-check (a slow writer, dots added last) costs a first try. Mitigation: AF-4, the pause setting, the off switch.
- Template recognition confuses look-alike words. Mitigation: recognition names a written word only above a measured margin (AF-9); acceptance stays the per-target scorer.
- Many accepted answers make the per-word target set larger and looser. Mitigation: TO-28 measures it; TO-29 keeps variants to natural forms.
- Parallel seats on `WritingExercise.tsx`. Mitigation: only TO-30 edits it in wave 2.

## A3.7 / MER-00 gate

No personal data, no third-party platforms, no network use, no dual use. Unchanged from section 10.

---

# Amendment A-4 / Phases TIDY and REACH                              v1

Opened 2026-12-12 from Cal's request of 14:46 ET: "do generic code quality checks and reorganize the distro description to be more readable and understandable. Begin working on compatibility with other scopes too (think Apple and android applications) just the scaffolding for now." Same program, repo and rules. Profile PERSONAL, burn SURGE. Task Orders TO-33 on; rulings R-78 on. Phase FLOW continues in parallel; nothing here edits a file TO-30 or TO-31 owns while they run.

## A4.1 / Objectives

- TIDY (HARDEN): find and fix generic code-quality problems across the codebase, and make the README (the description that ships with every build) short, ordered and easy to follow.
- REACH (SPIKE, then BUILD scaffold): choose how Qalam reaches iPhone, iPad, Mac and Android, and lay the scaffolding for it without changing how the Windows build works.

## A4.2 / Scope

In: an audit of the whole codebase (types, lint beyond the current rules, dead code, duplication, complexity, dependency health and advisories, test gaps, bundle size, accessibility basics); fixes for what the audit finds, in files FLOW is not editing now and, after FLOW merges, in the rest; README.md and the docs it links to; a platform options study; a scaffold for the chosen approach (project config, a platform adapter layer with a web implementation, build scripts, docs, CI notes). Out: shipping to any app store, signing, accounts or paid developer programs, building an iOS app (needs macOS and Xcode), changing how any feature behaves, new runtime dependencies in the web app without a ruling, editing the GitHub repository settings.

## A4.3 / Acceptance criteria

- AT-1 An audit report ranks findings by severity, each with file and line, the tool or check that found it, and a fix; every CRITICAL and MAJOR finding is fixed or ruled on; tools and commands reproducible. Check: IV&V re-runs the tools.
- AT-2 Fixes change no behaviour: every existing unit and browser test stays green, and dist is rebuilt and reproducible. Check: `npm run check`.
- AT-3 README: a reader learns what Qalam is, how to open or install it on Windows, and where to find more, from the first screen; long detail moves to linked docs without losing any fact; plain, sentence case, no em dashes. Check: IV&V diff of facts before and after, and a cold read.
- AR-1 A platform study answers, with graded sources: PWA, Capacitor, Tauri 2 and a native rewrite for iPhone, iPad, Mac and Android; Apple Pencil and Android stylus through Pointer Events in each WebView; Arabic speech; storage and backup; fonts offline; what builds on Linux and what needs macOS; store rules that matter; and a recommendation. Check: IV&V source audit.
- AR-2 The scaffold for the recommended approach builds what can be built on Linux, adds a platform adapter interface with a web implementation the app can adopt later, keeps `npm run build`, `build:windows` and `dist/index.html` unchanged in behaviour, and documents the remaining steps per platform. Check: IV&V runs the build scripts and `npm run check`.

## A4.4 / Waves

Wave 1, parallel: TO-33 QA audit (read-only), TO-34 DOCS README, TO-35 INTEL platform study. Wave 2: TO-36 QA fixes in files FLOW does not own; TO-37 INFRA scaffold after a ruling on TO-35. Wave 3 (after FLOW merges): fixes in FLOW's files, then the FLOW and TIDY/REACH final audits.

## A4.5 / MER-00 gate

No personal data, no third-party platform automation, no dual use. App store accounts and signing are out of scope.
