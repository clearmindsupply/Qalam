# TO-04 report

STATUS: DONE
FILES: /home/claude/qalam/program-file/baseline/MER-02-design.md; /home/claude/qalam/program-file/baseline/img/{home-1440,home-390,lesson-overview-1440,lesson-part-1440}.png
EVIDENCE: Read styles.css tokens, Home.tsx, ui.tsx CheckBar/SpeakButton, MatchPairs, Runner; Playwright screenshots of the built app at 1440x960 and 390x844; skill plan-then-review recorded in spec section 0.
SOURCES: src/styles.css, src/screens/Home.tsx, src/exercises/ui.tsx, src/exercises/MatchPairs.tsx, src/exercises/Runner.tsx, src/course/types.ts, CHARTER.md, DECISIONS.md.
LIMITS: Spec not rendered as a prototype; node widths and the 220px text column are computed, not tested in a browser. LessonOverview.tsx was only skimmed. The PARTS labels in types.ts were not read; copy list assumes them. home-390 and lesson-overview screenshots were captured but not viewed.
NOT DONE: No source edits (by order). No example-sentence field exists in vocab data; flagged as open point.

## Fix round 1

Spec is now MER-02 v1.1 (baseline/MER-02-design.md). Prototype CSS for the new unit row was injected into the built app and measured (1440: 191px rows, 7 and 9 nodes one line, no overflow; 720: 9 nodes one line; 360: 7 nodes 2 lines, 9 nodes 3 lines).

| Finding | Fix location |
|---|---|
| F1 variable nodes | 1.2 wireframe, 1.3 meta text, 1.4 fixed 88px slots, 1.8 name pattern "New words i of k", 1.10 narrow wrap with measured fits, 2.1 "New word i of k", E8 (max 9 nodes) |
| F2 row structure | 1.3 single DOM tree and grid areas, wireframe redrawn in 1.2 |
| F3 unit label and number | 1.1 labels per module, E7 (`unitLabel`, number equals Arabic ordinal), 1.5 top card example |
| F4 keyboard model | 3.4 (Enter after Check continues, one group name), 1.7 and E9 (sessionStorage focus return), 1.7 toolbar role with Left/Right/Home/End only |
| F5 contrast | 1.8 recomputed figures; all new 14px text in `--ink-2`; non-text borders use `--ink-3` (3.52:1) |
| F6 engine behaviour | Section 0 E1 to E6, E10; Back removed (E2); voice fallback in component (E5); itemKey format (E3) |
| F7 source values | 1.2 and 6 (940px, 818px content), 3.1 (`.choose-prompt` is a new rule), 1.3 (20px title), 2.2 (`.ex-title` 26px/700), 1.6 (bold), 1.3 (191px rows) |
| F8 colours | 1.4 next node uses `--ink` edge; 3.1 uses `#1c5737` and `#8a2a1f`; no new token |
| F9 CSS fixes | 1.4 box-shadow pair, ink focus outline, `is-done` on `li`, press rule per node; 1.5 tag triangle |
| F10 alignment | 1.4 fixed 88px slots, 1.3 fixed 180px Arabic column, two reserved label lines |
| F11 600 to 759px | 1.10 stack at 760px, measured at 720 |
| F12 icons | Section 5 new icon path data, size override |
| F13 setting and chips | E10 (no setting, via speech.ts), E7 (`short` field) |
| F14 copy | 3.3 and 3.4 decisions only, 1.6 and section 4 one finished string, 2.2 transliteration as stored, 2.4 DOM order, 1.5 course complete string, 1.3 meta for no progress |
| F15 reduced motion | 1.9 and 3.5 |
| F16 house standard | Title with version, Purpose, Scope, Limits at top |

Limits: not run in Edge or with a screen reader; Segoe UI metrics not measured. The built app overflows at 360px wide before this work.
