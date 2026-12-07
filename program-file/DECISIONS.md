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

R-12 (revised, 19:40) | IV&V (TO-01 finding 4) showed the published table of contents prints a culture heading per chapter: chapter 4 Arabic food, chapter 6 hobbies plus who a teaching assistant is, chapter 7 the general secondary exam, chapter 11 friendships and relationships. Chapters 4, 6, and 11 are on theme and keep their titles. Chapter 7 adds secondary school and exams; chapters 10 (family home) and 12 (a hard decision) align their vocabulary. TO-08 was corrected mid-run by message; TO-09 is amended before dispatch. Cost of the original error: possible rework in TO-08, checked at its IV&V.

R-15 | Installer output. PM override of baseline IN-16 (no success dialog): the exe shows one short success message naming where Qalam went and that shortcuts were made, because Cal is testing and needs to see that the install ran; `--quiet` and `--no-ui` both suppress it. IN-11 deviation accepted: if Edge is missing, the exe writes the file, opens it with the default browser, skips shortcuts, and exits 3. Flagged in the Brief.

R-16 | Edge profile. With no --profile-directory, Edge opens the last-used profile (IV&V TO-02, tested in Chromium), so the shortcut could open a profile without Cal's progress. The installer pins `--profile-directory=Default` on the shortcuts and the launch, which is predictable; the README says how to change it if Cal keeps Qalam in another profile, and Save my progress (R-10) is the backstop. Overrides the baseline line that banned the flag. Cost if wrong: Cal edits one shortcut.

R-16 (revised, 20:10) | IV&V (TO-02 round 2) showed that pinning `Default` can open a profile without Cal's progress, and that running the pinned shortcut also moves Edge's last-used profile. The installer now reads `profile.last_used` from `%LOCALAPPDATA%\Microsoft\Edge\User Data\Local State` (read only, JSON, nothing written) at install time and pins that folder with `--profile-directory=<folder>`; if the file or key is missing or the value is not a plain folder name (Default or "Profile N"), it pins Default. Run the installer right after using Qalam in the normal Edge window so last_used is that profile. Surface test plan: before installing, open edge://version in the Edge window that holds Qalam progress and note the last folder of "Profile path"; after installing, the shortcut's Target shows the same folder. Cost if wrong: Cal edits one shortcut.

R-17 | Part Two and Part Three characters (MER-02-security v2, P4 table). Tier A names never appear as speakers or as named characters: مها، خالد، نسرين، طارق، غسان، and the family names أبو العلا and النوري. Tier B: Qalam's own Mona may stay, but is never paired with an Ibrahim or a Ghassan and is never written into an engagement story. Content seats were told mid-run.

R-18 | TO-02 hit the three-round cap with one MAJOR (R3-1: the profile folder must be quoted, since "Profile 1" has a space) and two MINORs (R3-2: which profile is last used at install time; R3-3: Ctrl+O is not file open). The failures came from rulings revised mid-program, not from the seat's method, so the baseline is accepted with these limits and parked. R3-1 is carried into the installer requirements (TO-06 fix round: the profile argument is passed as one quoted argument in both the shortcut and the launch). R3-2 and R3-3 are carried into the Surface test plan that ships with the release docs (final DOCS task). Cost if wrong: the test plan needs one more pass on the Surface.

R-19 | TO-03 passed round 3 (4 MINOR). Its high-stakes second check is met by the fresh-agent second IV&V of the installer (TO-06), which tests every TO-03 control as built. A paper-only second review of the threat model adds less than that test. Cost if wrong: a gap in the model that the installer test does not exercise.

R-20 | Installer: `syscall.NewLazyDLL("kernel32.dll")` is accepted (IN-14 wording waived for kernel32 only). Go loads it from System32 because it is on Go's system DLL list, and it is a KnownDLL; the standard library has no way to make that first load by full path. Showing the previously installed version is dropped: the installer writes only Qalam.html and keeps no state, so it would need a version file or HTML parsing for little gain. The success message shows the new version. Cost if wrong: none material.

R-21 | Part Two keeps two casts: lessons 1 to 5 (TO-10's pair) and lessons 6 to 10 (Yusuf and Nadia, TO-11). Each half is a self-contained story; renaming across dozens of vowelled lines risks new errors for no learning gain. Part Three seats keep one cast across each half. Cost if wrong: a rename pass later.

R-22 | The build machine has 2 cores and is loaded by parallel seats, so browser-test timeouts during the program are not counted as failures when the same test passes alone or in CI. Final acceptance (AC-1, AC-5) is judged on a quiet machine and in CI.

R-23 | Recorded deviation from R-07: Part Three (TO-12, TO-13) started at 21:05, after TO-10's language review came back clean (no critical or major language errors) but before TO-10 and TO-11 passed their gates. The open findings were grammar coverage, and that lesson was written into the Part Three orders (one cited line per grammar point). Waiting would have idled two seats for an hour. Cost if wrong: Part Three repeats a Part Two mistake and takes a fix round.

R-24 | Installer resources: tools/windows/genrsrc (a small Go generator for the manifest .syso files) is accepted in place of windres and llvm-rc. IV&V verified its output is byte-identical on regeneration and correct in both exes, and it builds ARM64 where windres cannot. IN-01 wording waived for this. Cost if wrong: switch to llvm-rc later.

R-25 | `titleAr` stays the lesson-number label (الدرس العاشر and so on) on every Part One chapter, as chapters 1 to 9 already do, even where the English title changed. Consistent headers in the path view matter more than an Arabic subtitle. Cost if wrong: add Arabic subtitles later.

R-26 | Working rule from Cal (stated in this conversation: "update on device version as you make changes"): when the Surface is connected through the Claude desktop app, sync dist/index.html and changed files to his project folder as changes land (never `.github/`). When it is not connected, he installs from the GitHub release once one exists. This goes into CLAUDE.md at integration.

R-27 | Path view: the "started" node state is dropped. Progress records only finished parts, so there is no data for a part started and left; the path shows done, next, and not started. Cost if wrong: add partial progress later.

R-28 | Alif Baa unit 1 writes ا و ي. Qalam is pen-first and every lesson has writing parts; the long vowels are the book's own first sounds and the natural first letters to write. Accepted as a deliberate difference from the book's unit 1, which teaches no letters. Untaught letters in unit 1 reading items get removed in the polish round. Cost if wrong: move ا و ي back to unit 2.

R-29 | Content orders that passed with MINOR findings (TO-09, TO-12, TO-13) get one polish round, because their minors are learner-visible (mistranslations, misleading glosses, a wrong verb choice). The seat fixes from the IV&V record's text, and a scoped IV&V re-check follows. TO-10 and TO-11 minors were already fixed in their rounds.

R-30 | Letters modules: a New words part drills only words whose letters have all been taught by that lesson (cumulative, the same rule the letters test applies to writing). Greetings with untaught letters stay in the dialogue, heard and not read. A letters lesson with no readable words gets no New words part; AC-2 is amended to allow that. Raised by IV&V (TO-09 round 2, N1). Cost if wrong: early units have fewer word drills.

R-31 | Cal (20:54): "Everytime u finish a chapter push to next update and send download for that v of finish. First priority is UI." Release cadence changes: each time a cleared chunk lands on the integration branch, the PM cuts a numbered test pre-release (v0.2.0-test.N) on feat/full-course and sends Cal Qalam.html and both installers in chat. Nothing merges to main until Cal has tested. The first build goes out as soon as the integration branch is green, carrying the UI (path, New words, Word quiz) with whatever content has been cleared. Remaining minors (TO-05 R2-1 to R2-3, TO-07 r2 minor) ship in later builds.

R-32 | Cal (21:01): "make sure to still prioritize written lessons as seen in the book." Writing stays the core of every unit: Write, Listen and write, and All together are mostly pen work. Test build 2 adds a writing step to every New words node: after the checks, the learner writes the node's new words from memory (recall with the English cue and audio), checked word by word, so New words is pen-first too. Every generated writing item stays under the per-word scorer test. Letters modules follow R-30 (taught letters only).

R-33 | Blind council 2 (a learner and teacher lens) measured about 22 percent pen items in a Part Two lesson, with 60 recognition taps before the first stroke. Cal's priority is writing. New words nodes become pen-first: at most 6 words a node (R-08 amended from 8), and each word gets its intro card followed at once by a copy item (write it while it is shown); then one check per word, the match, and recall of every word at the end. TO-17 is amended mid-run. Next build after that: a connected writing task closing every unit, a daily "Today" session weighted to writing, and Practice scope defaults (TO-18).

R-34 | Red team RT-01 (MAJOR): any HTML file opened from disk in the same Edge profile shares Qalam's file:// storage, so it can turn Remember the key back on and read the key later. Turning Remember off is not a control. AR-1 is no longer accepted as written: the Claude key is never written to localStorage. It lives in sessionStorage for the open window only, and the Remember option is removed; any key already stored is deleted on first run of the new build. README states the remaining limit plainly (a hostile page open in the same window session could still read it). RT-02 to RT-08 (MINOR) are fixed in the same order where cheap: storage loaders validate and fall back per key, Free write history drops page text, CI checkout uses persist-credentials false, the installer reads HKLM before HKCU, and the Local State decode matches Chromium's strictness. Cost if wrong: Cal pastes his key once per session.

R-35 | Cal (21:46): endless writing practice, badges for the alphabet, intros, and other accomplishments with strong visual effects, and "really lean into the Duolingo design". Scope adds: a Keep writing mode that never runs out (adaptive: due review, then studied words and sentences, then the next lesson's words), XP, a daily goal and streak, a badge set with unlock celebrations, and an achievements screen. R-02 is amended: Qalam adopts Duolingo-style interaction patterns (chunky pressable buttons, bold rounded type, bright right and wrong states, celebration screens, animated progress) in its own palette and motifs. No Duolingo brand assets, mascot, wordmark, sounds, or copied artwork. All motion respects reduced motion. Builds after test build 3: design spec TO-20, then build TO-21.

R-36 | Font: `@fontsource/nunito` (SIL Open Font License, bundled into the single file, no network) is approved for the rounded display type the Duolingo-style refresh calls for, subject to IV&V confirming licence and size. Backup format version 2 is accepted; README tells Cal to update every copy before moving progress between them.

R-37 | Test build 2 ships TO-17 (pen-first New words) once its IV&V passes. Known effect, stated in the build's read-me: progress saved by test build 1 is keyed by part id, and with 6 words a node, New words 1 to 3 may show as done while holding different words; Write, Drag and drop, Listen and write, and All together progress is unaffected.

R-38 | RT-06 dev-tool advisories. The shipped page has 0 advisories, and Cal never runs npm on the Surface. The cross-spawn minor bump is approved and goes into the build 3 integration order (TO-22). The major updates (vitest, vite, esbuild, tinypool) are deferred to a later chore order after Cal's test pass, with the risk accepted for dev use only. Cost if wrong: a compromised dev dependency could run on the build host; CI and this workspace are the only places it runs.

R-39 | Path row with 10 nodes (TO-17 New words split plus TO-18 Write about it). Keep one row; narrow the node slot so 10 fit in the home column at 1440 px, keep each node's hit area at least 56 px for the pen, and raise the "at most 9" checks to 10. Wrapping is rejected: a second row breaks the left-to-right reading of the path. TO-22 does it.

R-40 | RT-02 error boundary. Add one top-level error boundary in App with a plain "Something went wrong. Your progress is saved." screen and a Back to home button. TO-22 does it.

R-41 | RT-07 and RT-08 wording. MER-02-security IN-04 and IN-21 rule 2 are updated by the PM to match the shipped installer: HKLM App Paths, then HKCU, then the default install folders; Local State read by exact key names. The extra msedge.exe folder check from the red team is not required for this program.

R-42 | Builds 1 and 2 save the key in localStorage. Build 3 deletes it at startup. The build 3 read-me tells Cal not to reinstall builds 1 or 2 after installing build 3.

R-43 | TO-20 F10 scope. Accepted: the Daily goal badge and the Write about it badge (Cal asked for badges for "other accomplishments"), and the Settings Motion option (Full or Reduced), which gives reduced motion a switch inside the app as well as the OS. All three go into TO-21. The thirteen TO-20 findings F1 to F13 are build requirements for TO-21, taking each finding's fix as written; where a fix offers a choice, TO-21 takes the first option, except F3, which takes the second (count only write items outside New words parts, top tier 700) and F9, which takes one 6 s ease-out sweep of 90 degrees. R-36's licence and size condition is met (OFL-1.1, 44.3 kB base64).

R-44 | TO-17 findings. Test build 2 ships TO-17 as verified, and its read-me tells Cal plainly that New words progress from build 1 no longer lines up and that he should redo New words nodes (R-37). The six findings are fixed in TO-22 so they land in build 3, and TO-22's IV&V re-checks them:
F6 option (a): on load, drop any `words-*` progress record whose stored total differs from the part's current graded count, and map a review key `choose|<v>|<key>` that no longer exists to the word's current check for that key, keeping its schedule.
F5: when a part's stored total differs from the current total, the old best is discarded, not clamped.
F1: two words with the same English gloss never share a New words node; the generator moves the later one to the next node.
F2: content correction authorized for vocab-ak3a.ts lines 241-242 only: يقلق "(he, it) worries (someone)" and تقلق "(she, it) worries (someone)".
F3: `asMode` keeps `answers`; the CHANGELOG states that Trace, Copy, Recall and Listen and write now include New words words (657 to 1483 items) and that Word quiz uses one item per word.
F4: WORDS_NOTE becomes short sentences in the house voice: "Meet each new word and copy it. Then check what it means. Last, write each word from memory."
