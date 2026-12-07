# 05 Decisions

As of 2026-12-06. One line each: the decision, then the reason, then where it is recorded. Program rulings R-01 to R-25 are in program-file/DECISIONS.md; when a ruling was revised, the revision is what counts.

## From the build history (on main)

- One self-contained HTML file, fonts and code inlined. So it opens from disk on the Surface with no install and no local server (vite.config.ts; README.md).
- Hash routes. So routing works from a `file://` page (src/App.tsx).
- `dist/index.html` is committed and CI checks it. So the app runs from a fresh clone on a machine without Node (CONTRIBUTING.md; .github/workflows/ci.yml).
- Writing-system details live in a `ScriptConfig`. So another script is a new config, not new engine code (src/script/types.ts; CLAUDE.md).
- The scorer compares ink with the bundled font's own rendering on an 80 by 80 grid. So no per-letter data has to be authored; precision, recall, and an economy check stop scribbling from scoring well (src/writing/scorer.ts; README.md).
- Dots get their own check, and in a word each dot must sit near a model dot. In Arabic dots make a different letter, and a different word with the same dot count must fail (commit c8b1b91; README.md).
- A wide dot-sized piece of the model counts as two dots, a much larger one as three. The font draws some dot pairs touching (commit 1957b9b).
- Copy and recall search scale and position; trace keeps position. Size and placement should not matter when copying (README.md, Handwriting scoring).
- Drag and drop runs on pointer events, not HTML5 drag and drop. HTML5 drag and drop does not fire for pen or touch (README.md; src/dnd/).
- Letters are spoken by name and Arabic from vowelled text. A bare letter is not a word, and unvowelled Arabic is ambiguous for a voice (src/audio/speech.ts; CLAUDE.md).
- VOCAB keys are the written form, and sentences are built from keys with `S()`. So written and vowelled forms always match word for word (src/course/vocab.ts; src/course/build.ts).
- Content is original and follows the Al-Kitaab sequence. The books are the publisher's copyrighted material; following the sequence lines the app up with a class that uses them (README.md, Course).
- Sentences are written one word at a time, and the sentence scorer was removed. Scoring single words lifted the earlier four-word cap that kept a sentence on one pad line (commits b2bc183 and be6ba7f).
- Writing items are at most 8 words. A unit test enforces it (src/course/course.test.ts; b2bc183).
- An item counts as right on the first try only if the first check passed. So the summary and review see the miss (CHANGELOG.md, Unreleased, Changed).
- Review waits 1, 3, 7, 14, then 30 days after each right answer, and a right answer before the item is due does not move it on. Getting it right in a lesson the next morning should not skip a step (src/course/review.ts).
- The home screen leads with the course, and Practice draws from the course instead of sample sets (CHANGELOG.md, Unreleased, Changed).
- Free write calls the Claude API straight from the browser with the learner's own key. Fine for a personal tool; a public release needs a small back end that holds the key (README.md; src/ai/claude.ts).
- The free write image is sized to Claude's own resize rule. So the boxes Claude returns land exactly on the ink (src/ai/resize.ts; README.md).
- Tests never call the real Claude API. No test needs a key or the network (CLAUDE.md; CONTRIBUTING.md).
- CI artifact uploads are best effort. A full artifact quota had failed the checks and skipped the browser tests (commit b2bc183; LEDGER.md, 18:40).

## Program PATH rulings

- R-01 Class HARDEN, profile PERSONAL. Qalam is an existing app; PATH extends it.
- R-02 Qalam keeps its own look (sheet, ink, saffron, red pen). Cal approved it across PRs #7 to #12.
- R-03 Content is original; Al-Kitaab sets topic, sequence, grammar focus, and level only. Copyright exposure, checked by IV&V.
- R-04 Module = book, unit = chapter, node = one part; no locked nodes. Cal studies out of order.
- R-05 Updates ship as an installer that carries the HTML, downloaded from a pre-release; the new build stays on `feat/full-course` until Cal tests it. The repo is private and no token ships, so nothing can auto-update.
- R-06 The PRODUCT seat is folded into the Charter. Keeps the seat count within six.
- R-07 Part Three runs after Part Two passes IV&V. Lessons from the Part Two review feed it.
- R-08 New words nodes hold at most 8 words (`words-1`, `words-2`, ...). Duolingo keeps lessons to a few minutes.
- R-09 Settings shows the package version and a short source fingerprint, not a commit hash or build date. CI requires the committed build to be reproducible.
- R-10 Progress export and import in Settings. Edge may not carry localStorage across file paths, and this keeps progress through an update.
- R-11 Security risks AR-1, AR-2, AR-4, AR-6, AR-7, AR-8 accepted; installers for x64 and ARM64; unsigned, with `Qalam.html` as the fallback; Cal confirms GitHub two-factor. Personal use, and the Surface may be ARM64.
- R-12 (revised) Part One follows the published chapter themes; chapters 4, 6, and 11 keep their titles, chapter 7 adds school and exams, chapters 10 and 12 align their vocabulary. The published table of contents gives a culture heading per chapter.
- R-13 The content IP rule P1 to P8 binds every content seat, and every `words` key appears in its lesson's own text. See `03-course.md`.
- R-14 Seats run in waves of at most six (the roster limit, R-06); baseline IV&V runs alongside wave 2, and a baseline FAIL re-checks the build orders that depend on it.
- R-15 The installer shows one short success message, suppressed by `--quiet` or `--no-ui`; with no Edge it opens the default browser and exits 3. Cal is testing and needs to see that the install ran.
- R-16 (revised) The installer pins Edge's last-used profile from `Local State`, else `Default`. Pinning `Default` alone could open a profile without Cal's progress.
- R-17 The books' Tier A names never appear; Mona is never paired with an Ibrahim or a Ghassan or written into an engagement story. Applies IP rule P4 (baseline/MER-02-security.md, section 05).
- R-18 The TO-02 baseline is accepted with limits after three rounds; the profile argument is quoted; R3-2 and R3-3 go to the release docs. The failures came from rulings revised mid-program.
- R-19 TO-03's second check is met by the installer's second IV&V. Testing every control as built beats a paper-only review.
- R-20 Loading `kernel32.dll` by name is accepted, and the old version is not shown. Go loads it from System32, and the installer keeps no state.
- R-21 Part Two keeps two casts, lessons 1 to 5 and 6 to 10. Renaming across many vowelled lines risks new errors.
- R-22 Browser-test timeouts under load are not failures if the test passes alone or in CI. The build machine has 2 cores.
- R-23 Recorded deviation from R-07: Part Three (TO-12, TO-13) started at 21:05, before Part Two passed its gates, once TO-10's language review came back clean; the open grammar-coverage lesson was written into the Part Three orders. Waiting would have idled two seats for an hour.
- R-24 The installer's manifest resources come from a small Go generator, `tools/windows/genrsrc`, in place of windres or llvm-rc. IV&V found its output byte-identical on regeneration, and it builds ARM64 where windres cannot.
- R-25 Every Part One chapter keeps the lesson-number label as `titleAr` (الدرس العاشر and so on), even where the English title changed. Consistent headers in the path view matter more than an Arabic subtitle.
