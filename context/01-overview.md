# 01 Overview

As of 2026-12-06. `origin/main` at b2bc183, `feat/full-course` at 69518f4.

## What Qalam is

Qalam is a pen-first language learning app, starting with Arabic (README.md). Lessons are built around short conversations. Each lesson is practiced four ways: writing the words by hand on a scored pad, arranging them with drag and drop, hearing Arabic and writing what was said or an answer to it, and a mixed round with earlier lessons (README.md, opening paragraph).

It is a React, TypeScript, and Vite app built into one self-contained file, `dist/index.html`, that opens from disk in Edge with no install and no internet (CLAUDE.md; vite.config.ts; README.md, "Open it on the Surface").

## Who it is for

- Cal, the owner, on a Surface Pro, in Microsoft Edge, writing with the Surface Pen (CLAUDE.md; README.md).
- Arabic first, in Modern Standard Arabic. Spoken dialects are not covered yet (README.md, Known limits).
- Other writing systems later. Adding Korean or Devanagari means adding a `ScriptConfig`; the pad, scorer, and drag engine do not change (README.md, Layout; src/script/types.ts).

## Goals

- Handwriting at the center: the learner writes Arabic by hand and the app scores it on the device (README.md, Handwriting scoring).
- A complete Duolingo-style course that follows the topic and sequence of the Al-Kitaab series (Alif Baa, Part One, Part Two, Part Three), with a vocabulary introduction in every lesson, and a test build Cal can install and update on his Surface Pro (program-file/CHARTER.md, section 1).
- Works offline. Only free write with Claude needs a connection; the natural Arabic voices also need one (README.md, Known limits).

## Principles

- Pen first. Pressure ink, palm rejection, the eraser end, and Edge low-latency ink. Drag and drop runs on pointer events so pen, finger, mouse, and keyboard all work (README.md, Writing pad and Drag and drop).
- Full sentences, written one word at a time. Each word is checked alone, spoken, and set in print in an answer line (CHANGELOG.md, Unreleased, Changed; commit b2bc183).
- Original content. Al-Kitaab sets topic, sequence, grammar focus, and level only. Conversations, characters, sentences, and exercises are written for Qalam (README.md, Course; program-file/DECISIONS.md R-03).
- Spoken correctly. Single letters are read by name; Arabic words and sentences are read from vowelled text (CLAUDE.md, Conventions; src/audio/speech.ts).
- Local data. Settings, progress, and the review queue stay in the browser on the device (src/core/settings.ts; src/course/progress.ts; src/course/review.ts).
- Plain user-facing text: direct, sentence case, no em dashes (CLAUDE.md).
- No locked lessons: Cal studies out of order (DECISIONS.md R-04).

## Version

- `package.json` says 0.1.0. CHANGELOG.md dates 0.1.0 to 2026-11-23 and lists everything since under Unreleased. A local annotated tag `v0.1.0` points at commit 0038e84; it was never pushed, and no GitHub release exists (`git ls-remote --tags origin` is empty).
- Program PATH plans version 0.2.0 (set by TO-05, unmerged) and a GitHub pre-release `v0.2.0-test.1` on `feat/full-course` (CHARTER.md, D8). Neither exists yet. Today Cal opens `dist/index.html` from his project folder on the Surface, kept in sync when the Surface is connected (`04-workflow.md`).

## On main (b2bc183, PR #12)

- Three modules (src/course/index.ts, `MODULES`):
  - Letters and sounds, Alif Baa units 2 to 10, 9 lessons (src/course/alifbaa.ts).
  - First conversations, 5 lessons (src/course/module1.ts).
  - Al-Kitaab Part One, chapters 1 to 13, 13 lessons (src/course/alkitaab1.ts).
- Four parts per lesson: Write, Drag and drop, Listen and write, All together (src/course/types.ts, `PARTS`).
- Lesson page with the conversation in a man's and a woman's voice and the new words (src/screens/LessonOverview.tsx).
- Writing pad with trace, copy, and write from memory, Show me, and scoring with dot and look-alike checks (README.md).
- Spaced review of missed items, due again after 1, 3, 7, 14, and 30 days (src/course/review.ts).
- Home with Course and Practice tabs. Practice has eight drills drawn from the course plus Free write with Claude (src/course/drills.ts; src/screens/Home.tsx).
- Free write: Claude reads a page of handwriting and marks mistakes on it, with the learner's own API key (src/ai/; README.md, "Set up Claude for free write").
- Pen check and Settings screens (src/screens/PenLab.tsx, src/screens/Settings.tsx).

## On feat/full-course, not on main

- `partsOf(lesson)`, so screens list a lesson's parts without hard-coding `PARTS` (src/course/index.ts; commit ee120e1).
- Empty shells for `MODULE_AK2` (Part Two) and `MODULE_AK3` (Part Three). They are not in `MODULES` yet; they join when their lessons land (commit a873105).
- The PATH program file in `program-file/` (commits ee120e1 to 69518f4).

## In progress (program PATH, unmerged)

Program PATH turns Qalam into the full course (program-file/CHARTER.md). Each Task Order works in its own git worktree under `/home/claude/wt/` (program-file/LEDGER.md, 19:21). None of this is merged. Scope per order is in `06-status.md`; live state is in program-file/LEDGER.md.

- New words parts with intro cards and choose exercises, a Word quiz drill, a version stamp in Settings, and progress backup (TO-05).
- Windows installer for x64 and ARM64 (TO-06), for the planned pre-release.
- The Course tab as a Duolingo-style path (TO-07).
- Part One chapters raised to 18 or more words each, and Alif Baa unit 1 (TO-08, TO-09).
- Al-Kitaab Part Two (TO-10, TO-11) and Part Three (TO-12, TO-13).
- The per-word scorer spec split into one test per lesson so it scales with the course (TO-15).

Out of scope for PATH: audio from the books, accounts or sync between devices, in-app auto-update, and code signing (CHARTER.md, section 3).
