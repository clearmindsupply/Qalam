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
