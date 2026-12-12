# 01 Overview

As of test build 4, `feat/full-course` at 83b1301. `origin/main` at b2bc183. Sentence writing and the README and `docs/` citations are as of test build 5 on `wt/FLOW` (TO-39).

## What Qalam is

Qalam is a pen-first language learning app, starting with Arabic (README.md). Lessons are built around short conversations. Every lesson starts with its new words, then is practiced four ways: writing by hand on a scored pad, arranging words with drag and drop, hearing Arabic and writing what was said or an answer to it, and a mixed round with earlier lessons. Conversation lessons end with Write about it, and a Today session each day mixes review with writing (README.md, opening paragraph).

It is a React, TypeScript and Vite app built into one self-contained file, `dist/index.html`, that opens from disk in Edge with no install and no internet (CLAUDE.md; vite.config.ts). Test builds also ship as Windows installers that put that file in `%LOCALAPPDATA%\Qalam` with Edge app-mode shortcuts (README.md, Install on Windows; docs/install-windows.md, What the installer does).

## Who it is for

- Cal, the owner, on a Surface Pro in landscape, in Microsoft Edge, writing with the Surface Pen (CLAUDE.md; R-61).
- Arabic first, in Modern Standard Arabic. Spoken dialects are not covered (README.md, Known limits).
- Other writing systems later. Adding Korean or Devanagari means adding a `ScriptConfig`; the pad, scorer and drag engine do not change (README.md, Layout; src/script/types.ts).

## Goals

- A complete Duolingo-style course that follows the topic and sequence of the Al-Kitaab series (Alif Baa, Part One, Part Two, Part Three), with a vocabulary introduction in every lesson, and a test build Cal can install and update on his Surface Pro (program-file/CHARTER.md, section 1).
- Writing stays the core of every unit (R-32, R-33).
- Endless writing practice, XP, streaks, badges and celebrations in a Duolingo style, in Qalam's own palette and motifs (R-35).
- Works offline. Free write and Claude's check in Write about it need a connection; the natural Arabic voices also need one (README.md, Known limits).

## Principles

- Pen first. Pressure ink, palm rejection, the eraser end, Edge low-latency ink. Drag and drop runs on pointer events so pen, finger, mouse and keyboard all work (docs/features.md, Writing pad and Drag and drop).
- Sentences are written on one line that types itself (from test build 5): each word is checked alone when the pen rests or the next word starts, turns from ink into print in place, is spoken, and joins the answer line, and the learner keeps writing on the same line. Check word stays as a fallback (docs/features.md, Sentence writing; program-file/baseline/MER-02-flow-design.md; CHARTER.md, A-3).
- Original content. Al-Kitaab sets topic, sequence, grammar focus and level only (R-03, R-13).
- Spoken correctly. Single letters are read by name; Arabic is read from vowelled text (CLAUDE.md, Conventions; src/audio/speech.ts).
- Local data. Progress, review, XP and badges stay in Edge on the device; Save my progress writes a file (R-10; src/core/backup.ts).
- No locked lessons: Cal studies out of order (R-04).
- Plain user-facing text: direct, sentence case, no em dashes (CLAUDE.md).
- All motion respects reduced motion, from Windows or from Settings, Motion (R-35, R-43; src/core/motion.ts).

## Version

- `package.json` says 0.2.0; CHANGELOG.md lists 0.2.0 under Unreleased. 0.1.0 is dated 2026-11-23. A local annotated tag `v0.1.0` on 0038e84 was never pushed, and the repository has no GitHub release (`git ls-remote origin` shows no tags).
- Settings shows "Version 0.2.0, source" plus a seven-digit source fingerprint (R-09; vite.config.ts). Test build 4 reads "source 46a7823" (LEDGER.md, BUILD-4).
- Test builds are numbered and go to Cal in chat with `Qalam.html` and both installers, because GitHub release creation is blocked for this session type (R-31; LEDGER.md, 2026-12-07 02:05). See `04-workflow.md` and `06-status.md`.

## What test build 4 contains

All on `feat/full-course` (83b1301), not on `main` (README.md; CHANGELOG.md, Unreleased).

- Five modules: Letters and sounds, First conversations, Al-Kitaab Part One, Part Two and Part Three; 48 units and 403 parts (counts in `03-course.md`).
- The Course tab is a path: a banner per module, one row per unit, one circle per part, done, next ("Up next") and not started, no locking, keyboard reachable (R-04, R-27, R-39; src/screens/CoursePath.tsx).
- New words parts first in every lesson, pen-first: card, copy, one check per word, a match, then every word written from memory (R-32, R-33; src/course/words.ts).
- Write, Drag and drop, Listen and write, All together, and Write about it closing every conversation lesson (src/course/types.ts, `PARTS`; src/course/compose.ts).
- Today, a daily session of about 12 items, at least half pen work (src/course/today.ts).
- Practice: nine drills plus Free write with Claude, scoped to what I have studied, the whole course, a module or a lesson (src/course/drills.ts).
- Spaced review after 1, 3, 7, 14 and 30 days (src/course/review.ts).
- XP, levels, a daily goal of 30, 60, 90 or 120 XP, a streak with rest days, 24 badges, an Achievements page, celebrations, and Keep writing, an endless pen session (src/course/stats.ts, badges.ts, keep.ts; src/screens/Achievements.tsx, Celebrate.tsx).
- A wrong answer explains itself from course data and allows one retry that earns no XP, then Show answer (R-51, R-52, R-55; src/exercises/explain.ts, tries.ts).
- Settings: Save my progress and Load progress (backup format version 2, R-36), the version stamp, Goals and motion, pen, grading and sound options, and the Claude options.
- A top-level error boundary: "Something went wrong. Your progress is saved." (R-40; src/screens/ErrorBoundary.tsx).
- The Claude API key is kept in memory for the open Qalam window only (R-54; see `02-architecture.md`).

## Out of scope for PATH

Audio from the books, accounts or sync between devices, in-app auto-update (the repo is private), and code signing (CHARTER.md, section 3).
