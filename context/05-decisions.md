# 05 Decisions

As of test build 4. Program rulings R-01 to R-64 are in program-file/DECISIONS.md. This is a digest of the rulings that still bind, grouped by topic, each with its R number; where a ruling was revised, amended or replaced, the later one is what counts. The last section lists the rulings that are spent or superseded. When in doubt, read the ruling itself. Rulings from R-65 on (after build 4, and phases FLOW, TIDY and REACH) are not digested here yet; read them in DECISIONS.md, and `06-status.md` for where those phases stand.

## Program and scope

- **R-01** Class HARDEN, profile PERSONAL: Qalam is an existing app and PATH extends it.
- **R-06** The PRODUCT seat is folded into the Charter, which holds the requirements and acceptance criteria.
- **R-35** Scope adds Keep writing (endless, adaptive pen practice), XP, a daily goal and streak, badges with unlock celebrations, and an Achievements screen, at Cal's request.
- **R-43** Also in scope: the Daily goal badge, the Write about it badge, and Settings, Motion (Full or Reduced). TO-20's findings F1 to F13 were build requirements for TO-21.
- **R-51** Cal's request, into test build 4: a wrong answer is explained and can be retried without earning points; a progress bar pops out when scoring points; more effects for streaks and other accomplishments.
- **R-64** TO-21 closed and shipped as test build 4. Its remaining minors and the open items go to TO-25, a polish order after Cal's test pass (see `06-status.md`).

## Look and feel

- **R-02 as amended by R-35** Qalam keeps its own palette and motifs (sheet, ink, saffron, red pen) and adopts Duolingo-style interaction patterns: chunky pressable buttons, bold rounded type, bright right and wrong states, celebration screens, animated progress. No Duolingo brand assets, mascot, wordmark, sounds or copied artwork. All motion respects reduced motion.
- **R-36** Nunito (`@fontsource/nunito`, SIL Open Font License, bundled, no network) is the rounded display type.
- **R-27** The path shows done, next and not started; no "started" state, because progress records only finished parts.
- **R-39** One path row per unit, up to 10 nodes; no wrapping; each node's hit area at least 56 px for the pen.
- **R-57** Path nodes stay 56 px (R-39 over the spec's 52 px); Achievements sections use `#/achievements/<section>`; Keep writing's intro heading is "New word". Other TO-21 departures accepted as listed.
- **R-56** The drawer-check burst sits in the top bar; the unit-complete row at 760 px and under (24 px nodes, 6 px gaps) is accepted.
- **R-61** Phone widths are a stated limit, not a blocker: Cal's device is a Surface Pro in landscape. Its listed TO-21 departures are accepted.
- **R-63** Accepted polish concerns: the goal drawer's face is empty from 180 to 300 ms; the Keep writing drawer drops its label when capped; after the last overlay, focus goes where the next screen puts it.
- **R-40** One top-level error boundary: "Something went wrong. Your progress is saved." with a Back to home button.

## Learning design

- **R-04** Module = book, unit = chapter, Duolingo lesson = one part. No locked nodes: Cal studies out of order.
- **R-32** Writing stays the core of every unit; New words ends by writing every word from memory, checked word by word.
- **R-33** New words is pen-first, at most 6 words a node (amending R-08's 8): each card is followed at once by a copy item, then one check per word, the match, and recall of every word.
- **R-30** In letters modules a New words part drills only words written in letters taught so far; a letters lesson with no readable words gets no New words part.
- **R-44** Two words with the same English never share a New words node; a New words progress record whose total no longer matches is dropped on load, and an old check's review key moves to the word's current check; when a part's total changes, the old best is discarded.
- **R-51, R-52** Explanations come from course data, never the Claude API. One immediate retry per appearance for every kind, pen included, then Show answer; a retry earns no XP and is never a first-try right; the item still returns later and in review. XP is granted at Check.
- **R-55** Match is the exception: it goes on after a mistake, the first mistake makes it a miss, and Show answer is offered from the second. A word-by-word item is decided at sentence level when its last word is set; a word's own retry never grants XP.

## Course content

- **R-03** Content is original; Al-Kitaab sets topic, sequence, grammar focus and level only.
- **R-13** The content IP rule P1 to P8 binds every content seat; IV&V applies M1 to M5; every `words` key appears in its own lesson's text.
- **R-12 (revised)** Part One follows the published chapter themes: chapters 4, 6 and 11 keep their titles, chapter 7 adds secondary school and exams, chapters 10 and 12 align their vocabulary.
- **R-17** The books' Tier A names never appear; Mona is never paired with an Ibrahim or a Ghassan or written into an engagement story.
- **R-21** Part Two keeps two casts, lessons 1 to 5 and 6 to 10; Part Three keeps one cast across each half.
- **R-25** Every Part One chapter keeps the lesson-number label as `titleAr`.
- **R-28** Alif Baa unit 1 writes ا و ي, a deliberate difference from the book's unit 1.
- **R-45, R-50** Before the definite article a sentence takes the joining vowel (مِنَ ال، عَنِ ال، -تِ ال), from the `joinArticle` rule. Part Two lesson 9 has a fifth New words part.

## Progress and saved data

- **R-09** Settings shows the package version and a short source fingerprint, never a commit hash or build date, so the committed build stays reproducible.
- **R-10** Save my progress and Load progress in Settings keep progress through an update.
- **R-36** Backup format version 2 (adds XP, streak days and badges); update every copy before moving progress between them. **R-62** A version 1 file leaves this device's daily goal and Motion as they are.
- **R-42** Do not reinstall test builds 1 or 2 after build 3.

## The Claude key and security

- **R-54** The key moves to memory only. Qalam never reads or writes it in localStorage or sessionStorage, and on load deletes `qalam.claude.key` from both and any key field in `qalam.claude.v1`. Docs make only these claims: the key is kept in memory for the open Qalam window only; Qalam does not save it in Edge's storage or in a progress file; paste it again each time you open or reload Qalam; it is sent only to api.anthropic.com, when you tap Check or Test connection. The field keeps autocomplete off.
- **R-59** Try again sends the key too. Recorded limit: Chromium commits Web Storage changes about 30 to 45 s after they are made, so an old key that Qalam deleted can come back on disk if Edge stops unexpectedly or Windows ends the session inside that window, until Qalam next opens. If Cal pasted a real key into an earlier version, he deletes it in the Console and creates a new one.
- **R-60** A Workspace ID that contains an API key anywhere is refused and nothing of it is stored.
- **R-34** Any HTML file opened from disk in the same Edge profile shares Qalam's storage. Every storage loader validates and falls back per key; Free write history keeps no page text; CI checkout does not persist credentials.
- **R-11** Accepted risks AR-2, AR-4 (CSP deferred), AR-6, AR-7, AR-8; AR-1 is replaced by R-34 and R-54. Cal is to confirm GitHub two-factor (AR-9).
- **R-38** The shipped page has no advisories; the dev-tool major updates are deferred, with the risk accepted for dev use only.

## Installer, release and the Surface

- **R-05** The repo is private and no token ships, so nothing auto-updates. The installer carries the HTML; a new build stays on `feat/full-course` until Cal tests it.
- **R-31** Each cleared chunk becomes a numbered test build (v0.2.0-test.N) sent to Cal in chat with `Qalam.html` and both installers. Nothing merges to `main` until Cal has tested. UI first.
- **R-26** When the Surface is connected through the Claude desktop app, sync `dist/index.html` and changed files to Cal's project folder as changes land, never `.github/`; otherwise he installs from the GitHub release once one exists.
- **R-11** Installers for x64 and ARM64; unsigned, with `Qalam.html` as the fallback for Smart App Control.
- **R-15** One short success message, suppressed by `--quiet` or `--no-ui`; with no Edge, open the default browser and exit 3.
- **R-16 (revised), R-18** Pin Edge's last-used profile from `Local State`, else `Default`, passed as one quoted argument. R3-2 and R3-3 go into the Surface test plan in the release docs.
- **R-20** Loading `kernel32.dll` by name is accepted; the previously installed version is not shown.
- **R-24** The manifest resources come from the Go generator `tools/windows/genrsrc`.
- **R-41** Edge lookup: HKLM App Paths, then HKCU, then the default install folders; Local State read by exact key names.
- **R-22** Browser-test timeouts on the loaded 2-core host are not failures if the test passes alone or in CI.

## Spent or superseded

R-07 (Part Three after Part Two; both done, the early start recorded as R-23), R-08 (amended by R-33), the original R-12 and R-16 (revised), R-14 (seat waves), R-19 (TO-03's second check), R-23, R-29 (content polish round), R-37 (build 2 contents), R-46, R-47 and R-49 (key wording, replaced by R-54), R-48 (its kept statements are in R-54; its context step is this refresh), R-53 (TO-22 findings), R-58 (TO-23 close; its open items moved to TO-25 by R-64), and R-62's fix list (all fifteen fixed).

## Before PATH (still true)

One self-contained HTML file so it opens from disk with no install; hash routes for `file://`; `dist/index.html` committed and checked by CI; writing-system details in a `ScriptConfig`; the scorer compares ink with the bundled font's rendering, with a separate dot check where each dot must sit near a model dot; drag and drop on pointer events; letters spoken by name and Arabic from vowelled text; sentences built from VOCAB keys with `S()`; an item counts as right only if its first check passed; Free write calls the API from the browser with the learner's own key, fine for a personal tool (README.md; docs/features.md; CHANGELOG.md; src/).
