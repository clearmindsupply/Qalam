# TO-20 report

STATUS: DONE
FILES: /home/claude/qalam/program-file/baseline/MER-02-gamify.md; /home/claude/qalam/program-file/baseline/img/TO-20/prototype.html; /home/claude/qalam/program-file/baseline/img/TO-20/01-complete-1440-writing.png to 14-seals-1440.png (14 screenshots)
EVIDENCE: Read DECISIONS (R-02, R-31 to R-35), the REVIEW build source (styles.css, CoursePath.tsx, ui.tsx CheckBar, Runner.tsx, Home.tsx, progress.ts, review.ts, run.ts, types, sfx.ts, settings.ts, backup.ts, drills.ts, path.ts), MER-02-design.md, council-1 and council-2, and the in-flight TO-17, TO-18 and TO-19 worktrees the build will sit on. Counted content with vite-node in the TO-17 worktree (48 units, 364 parts, 901 New words keys, 885 sentence items, 2761 pen items; part XP median 31 under the spec's rules; course end at level 20) and verified the badge rules against course data (8 letter groups from the letters module cover all 28 letters, each has a Write part, wordsParts words match the intro cards). Computed every new colour pair with the WCAG formula (script). Built the prototype with the real bundled fonts (Nunito 800 and 900 Latin, Noto Naskh Arabic 700) and captured it with Playwright and system Chrome at 1440x960 and 390x844, mid-animation, final, and with reduced motion emulated; no console errors; no sideways scroll at 390 (measured); Nunito tabular figures confirmed (1111 and 0000 both 96 px). Loaded the frontend-design skill; its plan and review are spec section 1.
SOURCES: Duolingo public pages, structure only: blog.duolingo.com/improving-the-streak, /how-duolingo-streak-builds-habit, /streak-milestone-design-animation, /achievement-badges, /duolingo-leagues-leaderboards, /time-spent-learning-well, /shape-language-duolingos-art-style; duolingo.fandom.com/wiki/XP; lingoly.io/change-duolingo-daily-goals.
LIMITS: Segoe UI Variable is not on the build host, so prototype body text uses a fallback face. Time per part is estimated, not measured. Mid-animation screenshots are timing-approximate (the 06 impact frame caught the splat ring late in its fade). Level up, streak extended, Keep writing, Achievements and path node done are specified with values and wireframes but not prototyped (the order asked for the two hardest visuals). No screen reader run.
NOT DONE: No source edits (by order).

## Acceptance

| AC | Where |
|---|---|
| 1. a) to f) buildable without guessing | a) Keep writing: section 6 (entry points 6.1, picker with constants, weights and pseudo-steps 6.2, screen, top bar, narrow budget 6.3, summary 6.4). b) XP table 3.1, level formula 3.2, goal choices 3.3, streak and rest-day algorithm 3.4, grants 3.5, storage and backup 3.6, stats bar on every screen 3.7. c) 24 badges 4.3, seal geometry 4.4, data model 4.5, unlocking 4.6. d) 5.0 to 5.6 with keyframes, durations, delays, easing. e) tokens and CSS 7.1 to 7.7. f) wireframes 3.7 and 8 at both sizes. Engineering requirements G1 to G15 (section 2) name every file. |
| 2. Badge list complete, computable from stored progress | 4.2 values use only `qalam.course.v1` and `qalam.stats.v1`; checked against course data (EVIDENCE). |
| 3. Motion and reduced motion | Each moment's table in 5.1 to 5.5 and the side-by-side table in 5.7; Settings Motion option (G14, section 9). |
| 4. Contrast for new pairs | Section 10 (text and non-text). One existing value changes as a result: the global focus ring goes from saffron (2.13:1) to ink (14.67:1). |
| 5. Prototype screenshots | Section 12 table; files in baseline/img/TO-20/. |

## Key decisions (spec section 0)

Pen items earn 1 + words written (max 6), taps 1; goal 30/60/90/120 XP (default 60); streak day at 10 XP, separate from the goal; rest days earned one per 7 days, hold 2; leagues, hearts, gems out; no new sounds or haptics; Nunito 800/900 bundled as Qalam Rounded for headings, numbers, buttons only; Achievements is a route reached from the stats bar, not a third tab (does not fit at 390). Motifs: ink-drop streak, teacher's scalloped stamp badges in Qalam ink tiers with Arabic on their faces, qalam-dot confetti, celebrations on a ruled notebook page with the margin on the right, praise word that writes itself right to left.

## Concerns

1. New runtime dependency `@fontsource/nunito` (about 44 KB in the single-file build) needs PM approval for TO-21; fallback named in spec 14.1.
2. Backup format goes to v2; older builds refuse v2 files. Cal should update every copy before moving progress.
3. The spec depends on TO-17 and TO-18 helpers not yet merged (introOf, copyOf, recallOf, lessonWords, writable, taughtLetters, dayKey, studiedLessons, writablesOf, asMode, Compose.tsx).
4. Global focus ring changes from saffron to ink for 3:1; this touches R-02's look and every screen's focus state, so e2e screenshots that include focus will shift.
5. Practice again re-earns XP; acceptable for one learner, noted with a one-line fix if it matters.
