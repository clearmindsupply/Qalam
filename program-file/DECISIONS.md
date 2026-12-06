# Decisions: QALAM-PATH

R-01 | Class HARDEN, profile PERSONAL. Qalam is an existing app; this extends it. Cost if wrong: none material.

R-02 | Qalam keeps its own established look (sheet, ink, saffron, red pen), not the MERIDIAN house look. The house look applies "unless Cal names another"; Cal approved Qalam's look across PRs #7 to #12. Cost if wrong: a restyle later.

R-03 | Content is original. Al-Kitaab sets topic, sequence, grammar focus, and level only. Cost if wrong: copyright exposure, so IV&V checks it (AC-8).

R-04 | Duolingo mapping: module = book, unit = chapter, Duolingo lesson = one part of a chapter (New words, Write, Drag and drop, Listen and write, All together). No locked nodes: Cal studies out of order. Cost if wrong: add locking later behind a setting.

R-05 | Release path: repo is private, so an app or exe cannot fetch releases without a token, and no token ships. The exe carries the HTML inside it; updating means downloading the newer exe from the release page in Edge (signed in to GitHub) and running it. The new build stays on `feat/full-course` with a pre-release until Cal tests it. PR #12 (demo approved, "push changes") merges now. Cost if wrong: a manual download per update.

R-06 | PRODUCT seat folded into the Charter: requirements and acceptance criteria are written there. Seat count stays within six.

R-07 | Part Three is in scope ("all lessons") but runs after Part Two passes IV&V, so lessons learned from Part Two review feed it.

R-08 | New words nodes hold at most 8 words each (ids `words-1`, `words-2`, ...), so a chapter of 24 words gets three short New words lessons before Write, as Duolingo keeps lessons to a few minutes. Cost if wrong: regroup by changing one constant.

R-09 | AC-9 amended. CI rebuilds dist/index.html and fails if it differs from the committed file, so the page cannot carry its own commit hash or a build timestamp. Settings shows the package version and a short fingerprint of the source files, both reproducible. Release notes map version to commit. Cost if wrong: none; a commit lookup takes one step.

R-10 | Scope adds progress export and import in Settings (USER finding F2). If Edge does not carry localStorage across file paths on the Surface, this is how Cal keeps his progress through an update. Cost if wrong: one small Settings feature.

R-11 | Accepted risks from MER-02-security section 06: AR-1 accept (personal use; README tells Cal the key is readable by other local pages in the same Edge profile and how to turn off Remember). AR-2, AR-4 (defer CSP), AR-6, AR-7 (with IV&V checks M1 to M4), AR-8 accept. AR-3 overridden: the Surface may be ARM64, so the installer ships for both x64 and ARM64 (Go cross-compiles both); only x64 can be smoke-tested under Wine. AR-5 confirmed: unsigned, and Qalam.html always ships as the fallback for Smart App Control. AR-9 goes to Cal: confirm GitHub two-factor is on.

R-12 | Part One stays original but follows the published themes. Chapters whose theme matches keep their titles. Chapters 4, 6, 10 (mismatch) and 7, 11, 12 (partial) take vocabulary from the published theme and may be retitled with original wording; dialogue and exercises are rewritten where the theme changes. Hobbies vocabulary moves toward chapter 8, per the syllabus evidence. Cost if wrong: retitling again.

R-13 | Content IP rule P1 to P8 and the line test in MER-02-security section 05 bind every content seat; IV&V applies checks M1 to M5 per module. Every `words` key must appear in its own lesson's text (P2).

R-14 | Seat waves (six at most at once). Wave 2: TO-05 ENGINEERING, TO-06 INFRA, TO-07 PATH UI, TO-08 Part One chapters 6 to 13, TO-10 Part Two lessons 1 to 5, TO-11 Part Two lessons 6 to 10. Wave 3: TO-09 Alif Baa unit 1 and Part One chapters 1 to 5, TO-12 and TO-13 Part Three. Baseline IV&V runs alongside wave 2; a baseline FAIL triggers a re-check of the build TOs that depend on it.
