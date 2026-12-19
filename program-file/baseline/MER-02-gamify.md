# MER-02 gamify spec v1: Keep writing, XP and streak, badges, celebrations, visual refresh

Seat 04 DESIGN. Program PATH. Task order TO-20. Rulings R-02 (amended by R-35), R-31 to R-35.

Purpose. One spec two engineers build from (TO-21): the Keep writing mode, XP with a daily goal and streak, a badge set with unlock celebrations, an Achievements screen, and a Duolingo-style refresh of the existing controls, in Qalam's own palette and motifs.

Inputs read. DECISIONS.md (R-02, R-31 to R-35), the test build `/home/claude/wt/REVIEW/dist/index.html` (d20027d) and its source (`styles.css`, `CoursePath.tsx`, `ui.tsx` CheckBar, `Runner.tsx`, `Home.tsx`, `progress.ts`, `review.ts`), `baseline/MER-02-design.md`, `cross-review/council-1.md` and `council-2.md`. In-flight work this spec builds on, read in the worktrees and not yet merged: TO-17 (`wt/TO-17` 9ebcf05: `introOf`, `copyOf`, `recallOf`, `lessonWords`, `writable`, `taughtLetters` in `words.ts`, 6 words a node), TO-18 (`wt/TO-18`, uncommitted: `today.ts` with `dayKey`, `drills.ts` with `studiedLessons`, `writablesOf`, `asMode`, the `compose` part and `Compose.tsx`), TO-19 (`wt/TO-19`: `src/core/stored.ts` validated loaders).

Limits. Content counts in this spec (48 units, 364 parts, 901 New words keys with 891 distinct written forms, 885 sentence items, 2761 pen items) were counted from the TO-17 worktree with `vite-node`, which also confirmed that the letters module yields exactly the 8 letter groups of section 4.3 covering all 28 letters, that each of those units has a Write part, and that `wordsParts` words match the intro cards of every New words part; TO-18's compose parts (one per conversation lesson, 38) are added by estimate. Segoe UI Variable is not on the build host, so body text in the prototype screenshots falls back to the Linux system face; the rounded face and the Naskh face are the real bundled files. No screen reader was run. Time per part is an estimate (pen item 12 s plus 6 s a word, tap item 8 s), not a measurement.

Prototype and screenshots: `baseline/img/TO-20/prototype.html` (self-contained, open from disk) and `baseline/img/TO-20/01` to `14-*.png` (list in section 12).

## 0. Decisions

| Topic | Decision | Why |
|---|---|---|
| XP | In. Pen work earns more than taps: 1 XP a tap item, 1 + words written (max 6) a pen item. | Duolingo rebalanced XP so rewards are "proportionate to effort and learning outcomes"; in Qalam the effort is the pen (R-32, R-33). |
| Daily goal | In. Four choices: 30, 60, 90, 120 XP, default 60. | Duolingo offers 10 to 50 XP tiers; Qalam parts average 31 XP, so the scale is Qalam's own and labelled in minutes. |
| Streak | In. A day counts at 10 XP, separate from the goal. Local date. | Duolingo found one lesson extends the streak better than tying it to the goal. 10 XP is about one short part. |
| Streak freeze | In, as rest days: earned, never bought. One per 7 counted days, hold at most 2, used automatically. | Duolingo: two freezes raised daily learners; slack motivates more than rigid rules. Cal drills one weekend a month. |
| Leagues | Out. | One learner, no server, no one to rank against. Personal records on the Achievements screen take their place. |
| Hearts, gems, shop | Out. | Qalam never locks or charges for practice (R-04). |
| Achievement tiers | In: one-off badges and tiered badges (3 to 5 levels). | Duolingo awards have levels and personal records. |
| Lesson complete screen | In, with three stat tiles (XP earned, first try, time) and the daily goal bar. | Duolingo's end-of-lesson stat cards. |
| Button depth | In: every pressable thing has a darker lip that meets 3:1; pressing moves it down by the lip. | Duolingo's 3D buttons, made a contrast rule. |
| Sound | No new sounds and no audio files. The existing synthesized `sfx('good' / 'bad' / 'pop')` cues stay as they are; celebrations are silent. | R-35: no Duolingo sounds. |
| Haptics | Out. | Edge on Windows has no useful `navigator.vibrate`. |
| Rounded type | Nunito 800 and 900, Latin subset, bundled as "Qalam Rounded" (OFL, `@fontsource/nunito`, 16.5 KB a weight). Headings, numbers, buttons only. Body stays Segoe UI Variable; Arabic stays Naskh. | R-35 asks for bold rounded type. Fredoka was rejected as too close to Duolingo's own face; Baloo 2 reads young for an adult learner. Nunito has tabular figures (measured: "1111" and "0000" both 96 px at 40 px). |
| Achievements | A route, `#/achievements`, reached from the stats bar on every screen and from every badge unlock. Not a third tab. | A third notebook tab does not fit "Achievements" at 390 px (86 px of label room, the word needs about 105 px). |
| Motion setting | In: Settings, Motion, Full or Reduced. Reduced applies the same rules as the OS reduced-motion setting. | Cal can calm the app without changing Windows. |

## 1. Design plan and review

Frontend-design method: plan, review against the brief, build, critique.

Plan.
- Color: Qalam's own palette, unchanged: paper `#eef3ef`, sheet `#fbfcf9`, ink `#1c2541`, saffron `#e0a526`, green `#2e7d4f`, red pen `#c0392b`. New values are only darker lips for depth and brighter right and wrong fills (section 7.1).
- Type: Qalam Rounded (Nunito 800, 900) for headings, numbers and buttons; Segoe UI Variable for body; Qalam Naskh for every Arabic run.
- Layout: celebrations happen on a fresh notebook page: ruled lines every 40 px and a red-pen margin line on the right, as in an Arabic exercise book. One centred column; the reward is a teacher's stamp pressed onto the page.
- Principles: (1) the pen is the hero: pen work weighs more in XP, and the praise word writes itself in from right to left; (2) every reward is a stamp from the teacher, in ink colours, with Arabic on its face; (3) if it has a dark lip, you can press it, and nothing else has one; (4) one big moment per screen; (5) motion answers the learner and never loops on ordinary screens.

Review against the default. The default "Duolingo-like" build is a lime green button set, a flame streak, shield or hexagon badges in bronze, silver and gold, gems, a league table, generic rectangle confetti, and a Feather-like face everywhere. What changed and why:
- Streak flame became an ink drop (ink is Qalam's material; the flame is Duolingo's mark).
- Medal metals and shields became a scalloped teacher's stamp whose tiers are Qalam inks (green, slate, ink, saffron, illuminated). Letter badges carry the letters themselves; other badges carry an Arabic word (كلمات, جمل, ممتاز), so every badge is also reading practice.
- Rectangle confetti became qalam marks: rhombus dots (a nuqta written with a reed pen is a rhombus), short haraka strokes, and small round dots.
- The trophy room became a ruled page with its margin on the right.
- The rounded face is limited to headings, numbers and buttons, so body text keeps Qalam's voice.
- Leagues are out. The SaaS card kit risk (identical cards for every badge) is avoided by showing the nine letter badges as a row of bare stamps and only the tiered badges as cards with progress.

## 2. Requirements for ENGINEERING

Behaviour that does not exist today. Each names the file that must change or be added.

- G1 Stats store. New `src/course/stats.ts`: XP, days, level, streak, rest days, Keep writing counters, storage key `qalam.stats.v1`, loader validated per key in the TO-19 `stored.ts` style (section 3.6).
- G2 XP grants. `App.tsx` wraps every Runner's `onResult` and `onFinish` so first-try answers and finishes grant XP (section 3.1). Compose (TO-18) grants on Done. Keep writing grants per item.
- G3 Badges. New `src/course/badges.ts`: the badge table, pure `badgeStates(ctx)`, `syncBadges()` that records new tiers in `qalam.badges.v1` and queues celebrations (section 4).
- G4 Celebrations. New `src/screens/Celebrate.tsx` (overlay host rendered once at the App root, queue, the four overlays) and `src/screens/confetti.ts` (canvas, section 5.6).
- G5 Complete screen. New `src/exercises/CompleteScreen.tsx`, used by Runner's summary, Compose's Done, and Keep writing's summary (section 5.1). Runner tracks start time and XP earned.
- G6 Stats bar. New `src/screens/StatsBar.tsx`, placed on Home, Lesson overview, Settings, Pen check, Achievements (full) and in Runner, Keep writing and Compose top bars (compact) (section 3.7).
- G7 Keep writing. New `src/course/keep.ts` (pure picker, seeded) and `src/exercises/KeepRunner.tsx` (endless session reusing the exercise components and CheckBar). Routes `#/keep` and `#/keep/<lessonId>` (section 6).
- G8 Achievements. New `src/screens/Achievements.tsx`, route `#/achievements` (section 8).
- G9 Seal. New `src/screens/Seal.tsx`: the badge stamp SVG drawn in code (section 4.4).
- G10 Settings. `src/core/settings.ts` gains `dailyGoal: 30 | 60 | 90 | 120` (default 60) and `motion: 'full' | 'reduced'` (default 'full'); `backup.ts` SETTING_RULES gain both. `Settings.tsx` gains a "Goals and motion" section (section 9).
- G11 Backup v2. `BACKUP_VERSION = 2` adds `stats` and `badges`, both validated; a v1 file leaves this device's stats and badges as they are (section 3.6).
- G12 Path. `CoursePath.tsx`: node done animation on return (section 5.5), a closing Keep writing row after the last module, and the Course complete card offers Keep writing (section 6.1).
- G13 Visual refresh. `styles.css` tokens and rules in section 7; `core/fonts.ts` loads Qalam Rounded; Runner progress fill switches from `scaleX` to `width`.
- G14 Reduced motion. One helper `reducedMotion()` in `src/core/motion.ts`: true when `matchMedia('(prefers-reduced-motion: reduce)')` matches or `settings.motion === 'reduced'`. The root element gets class `reduce-motion` when the setting is Reduced; CSS treats it exactly like the media query (section 5.7). Every JS animation (count-ups, confetti, odometer) checks the helper.
- G15 Tests. Unit: XP table, level formula, streak and rest days (gaps, two rest days, a third missed day, today pending), each badge value, catch-up, keep picker (due first, cooldown, retry gap, a new word every 8th slot, never empty), stats loader with hostile values, backup v2 round trip. E2E: a part ends on the complete screen with the right XP; a badge unlock dialog opens, takes focus, and closes on Escape; Keep writing runs 20 items and summarizes; reduced motion shows final states at once; Achievements at 1440 and 390 with no sideways scroll.

## 3. XP, level, daily goal, streak, stats bar

### 3.1 XP rules

`itemXp(ex)`: `intro` and `compose` 0; `write` `min(6, 1 + wordCount(ex.text))` where `wordCount` splits on whitespace; every other kind (`choose`, `match`, `wordbank`, `build`) 1.

| Event | XP | Granted by |
|---|---|---|
| Graded item right on the first try | `itemXp(ex)` | Runner `onResult(ex, true)` (first-try answers only, as today) |
| Item wrong, skipped, or right only on its retry | 0 | |
| Intro card | 0 | |
| Course part finished | +5 | Runner `onFinish` |
| Course part finished with `firstTry === total` and `total > 0` | +5 more (perfect) | Runner `onFinish` |
| Drill round, review round, Today session finished | +5 | Runner `onFinish` |
| Write about it finished | +5, plus 3 per sentence marked "I wrote this" or accepted by Claude | Compose Done |
| Keep writing pen item right on the first try | `itemXp(ex)` | KeepRunner |
| Keep writing run reaches a multiple of 5 in a row | +2 each time | KeepRunner |

Practice again on a part earns XP again, perfect bonus included. Calibration (TO-17 content, this table): a part earns 9 to 52 XP, median 31, middle half 26 to 36; the whole course about 11,000 XP plus about 600 for Write about it.

### 3.2 Level

`xpForLevel(n) = 25 * (n - 1) * (n + 2)`; `levelOf(total)` is the largest `n` with `xpForLevel(n) <= total`. No cap.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 15 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| XP | 0 | 100 | 250 | 450 | 700 | 1000 | 1350 | 1750 | 2200 | 2700 | 5950 | 10450 |

Finishing the whole course lands near level 20. `total = backfill + sum(days[*].xp)`.

### 3.3 Daily goal

Setting `dailyGoal`, choices and labels (radio group, Settings and Achievements):

| Value | Label | Note shown |
|---|---|---|
| 30 | 30 XP a day | About 5 minutes |
| 60 | 60 XP a day | About 10 minutes (default) |
| 90 | 90 XP a day | About 15 minutes |
| 120 | 120 XP a day | About 20 minutes |

Today's XP is `days[dayKey(now)].xp` (`dayKey` from TO-18's `today.ts`: local `YYYY-MM-DD`). Each grant also writes `days[day].goal = settings.dailyGoal`, so a day remembers the goal in force when it was last earned. A day "met the goal" when `xp >= goal`. Meeting it shows on the complete screen (goal bar fills, check pops, section 5.1); it is not its own overlay.

### 3.4 Streak and rest days

Constants: `STREAK_MIN_XP = 10`, `REST_EVERY = 7`, `REST_MAX = 2`. A day counts when `days[d].xp >= 10`.

```ts
export interface StreakState { current: number; longest: number; todayCounted: boolean; held: number; rest: string[]; earnedRestToday: boolean }

/** Pure: walk every local day from the first day with an entry up to yesterday, then today. */
export function streakOf(days: Record<string, DayStat>, today: string): StreakState {
  let run = 0, longest = 0, held = 0, since = 0; const rest: string[] = [];
  const first = Object.keys(days).sort()[0];
  for (let d = first; d && d < today; d = nextDay(d)) {          // nextDay adds one calendar day
    if ((days[d]?.xp ?? 0) >= STREAK_MIN_XP) {
      run++; since++;
      if (since === REST_EVERY) { if (held < REST_MAX) held++; since = 0; }
    } else if (run > 0 && held > 0) { held--; rest.push(d); }   // a rest day keeps the run; it does not add to it
    else { run = 0; since = 0; }
    longest = Math.max(longest, run);
  }
  const todayCounted = (days[today]?.xp ?? 0) >= STREAK_MIN_XP;
  let earnedRestToday = false;
  if (todayCounted) { run++; since++; if (since === REST_EVERY && held < REST_MAX) { held++; earnedRestToday = true; } }
  return { current: run, longest: Math.max(longest, run), todayCounted, held, rest, earnedRestToday };
}
```

`current` stays alive through today when today has not counted yet (the drop shows as an outline until it does). A day with no entry is a missed day. Held rest days survive a broken streak. Nothing about streaks is stored; it is recomputed from `days`.

### 3.5 Where XP is granted

`grantXp(xp, { items, pen }, now)` in `stats.ts` adds to `days[dayKey(now)]` (`xp += xp`, `items += items`, `pen += pen`, `goal = settings.dailyGoal`), saves, dispatches `qalam:stats`, then:
- if `dayXp` before `< 10` and after `>= 10`, and `stats.streakShown !== today`: queue `{ kind: 'streak' }`, set `streakShown = today`;
- if `levelOf(after) > stats.levelShown`: queue `{ kind: 'level', from, to }`, set `levelShown`;
- call `syncBadges(now)` (section 4.6).
It returns `{ totalBefore, totalAfter, dayBefore, dayAfter, goalMet: dayBefore < goal && dayAfter >= goal }` for the complete screen.

Grants from App: `onResult(ex, ok)` grants `ok ? itemXp(ex) : 0` with `items: 1`, `pen: ok && ex.kind === 'write' ? 1 : 0`, then calls `recordResult` as today. `onFinish(firstTry, total)` grants the finish bonus (and perfect bonus for course parts) after `recordPart`.

### 3.6 Storage, validation, first run, backup

```ts
export const STATS_KEY = 'qalam.stats.v1';
export interface DayStat { xp: number; items: number; pen: number; goal: 30 | 60 | 90 | 120 }
export interface KeepStats { items: number; right: number; words: number; sentences: number; sessions: number; bestCombo: number; seen: string[] }
export interface Stats { v: 1; days: Record<string, DayStat>; keep: KeepStats; backfill: number; streakShown: string; levelShown: number }

export const BADGES_KEY = 'qalam.badges.v1';
export interface BadgeStore { v: 1; earned: Record<string, { tier: number; at: string[] }>; seen: string }  // at[i]: ISO time tier i+1 was reached; seen: ISO time Achievements was last opened
```

Validation (`cleanStats`, `cleanBadges`, per key, drop what fails, never throw): day keys match `/^\d{4}-\d{2}-\d{2}$/` and parse; at most 4000 days (keep the newest); `xp`, `items`, `pen` integers 0 to 100000; `goal` one of the four values else 60; keep counters integers 0 to 10,000,000; `seen` strings that are VOCAB keys, at most 3000, deduped; `backfill` integer 0 to 1,000,000; `streakShown` a day key or ''; `levelShown` integer 1 to 1000. Badges: ids in BADGES, `tier` 1 to that badge's tier count, `at` ISO dates (`isDate`), `seen` ISO or ''.

First run of the build that ships this (no `qalam.stats.v1`):
- `backfill = sum over every finished part of (round(maxXp(part) * best / total) + 5 + (best === total && total > 0 ? 5 : 0))`, where `maxXp(part)` is the sum of `itemXp` over the part's graded items. Backfill counts toward level and total XP, never toward a day or the streak.
- `levelShown = levelOf(backfill)`, so no level-up plays for old progress.
- No `qalam.badges.v1`: compute every badge, store the current tiers with `at` set to now, queue nothing, and leave `seen = ''` so the badges pill shows its new-badge dot until Achievements is opened.

Backup: `BACKUP_VERSION = 2`; `makeBackup` adds `stats` and `badges`; `parseBackup` accepts versions 1 and 2, runs both cleaners, and a v1 file keeps this device's stats and badges. `applyBackup` replaces stats and badges when the file has them, then runs `syncBadges` silently (no celebrations for a loaded file). Settings rules gain `dailyGoal` (one of the four values) and `motion` ('full' or 'reduced').

### 3.7 Stats bar (every screen)

Four pills in a `nav` named "Your progress". Every pill is a button that opens `#/achievements` (scrolled to its section: `#streak`, `#goal`, `#level`, `#badges`).

| Pill | Contents | Accessible name |
|---|---|---|
| Streak | ink drop 22 px, then the number `current` | "Streak: 12 days. Today counts." / "Streak: 12 days. Earn 10 XP today to keep it." / "No streak yet. Earn 10 XP today to start one." |
| Goal | ring 22 px (track `#e1e9e4`, fill green, stroke 4, r 9, `stroke-dasharray 56.55`, offset `56.55 * (1 - min(1, xp/goal))`), text "40 of 60 XP"; when met the ring is full and a 10 px saffron disc with an ink check sits in its centre | "Daily goal: 40 of 60 XP today" / "Daily goal met: 72 of 60 XP today" |
| Level | text "Level 4" | "Level 4, 180 XP to level 5" |
| Badges | mini seal 22 px (saffron look, no glyph), then the count of badges with tier at least 1; new-badge dot when any `at` is later than `seen` | "Badges: 9 earned" plus ", new" with the dot |

Drop icon (viewBox 0 0 24 24): path `M12 2.5c3.6 4.6 6.5 8.3 6.5 12a6.5 6.5 0 0 1-13 0c0-3.7 2.9-7.4 6.5-12z`, stroke-width 2, join round. Today counted: fill `--saffron`, stroke `--ink`, plus a highlight stroke `M9.2 15.2a3 3 0 0 0 2.4 2.6` white 1.8 at 80%. Not yet today: fill none, stroke `--ink-3` (3.63:1 on white).

CSS:
- `.stats-bar {display:flex; align-items:center; gap:8px}`
- `.stat-pill {display:inline-flex; align-items:center; gap:6px; height:40px; padding:0 12px 0 8px; border-radius:999px; background:#fff; border:2px solid var(--tile-edge); box-shadow:0 3px 0 var(--tile-lip); font:800 16px/1 var(--round); color:var(--ink); font-variant-numeric:tabular-nums; white-space:nowrap; cursor:pointer; transition:transform 80ms, box-shadow 80ms}`
- `.stat-pill:active {transform:translateY(3px); box-shadow:0 0 0 var(--tile-lip)}`; `.stat-pill svg {width:22px; height:22px; flex:none}`
- New-badge dot `.stat-pill .new-dot {position:absolute; top:-3px; right:-3px; width:12px; height:12px; border-radius:50%; background:var(--saffron); border:2px solid var(--ink)}` (pill gets `position:relative`).
- Compact (`.stats-bar.is-compact`): streak and goal pills only, height 36 px, font 15 px.

Placement:
- Home at 761 px and up: in the tab row, `.tabs` gets `align-items:flex-end`, the bar `margin-left:auto; align-self:center; padding-bottom:6px`. Width at 1440: tabs 292 px, bar about 370 px, in an 876 px row.
- Home at 760 px and under: its own row between the header and the tabs, `justify-content:space-between; margin:14px 0 0`; goal pill text becomes "40 of 60" (no "XP"). Measured budget at 390: about 314 px of pills in 354 px.
- Runner, Keep writing, Compose: compact bar after `.runner-count`, at every width; at 760 px and under the goal pill shows the ring only (its name keeps the numbers).
- Lesson overview, Settings, Pen check, Achievements: full bar at the right end of their top bar at 761 px and up; compact at 760 px and under.

Wireframes:

```
Home, 1440 x 960 (column 876 px)
 قلم  Qalam                                              [pen] Pen check  [gear] Settings
 +----------+ +----------+                (o 12) (◔ 40 of 60 XP) (Level 4) (✪ 9 •)
 |  الدروس   | |  تمرين    |
 |  Course   | |  Practice |
 +----------+-+----------+------------------------------------------------------------
 | sheet: Today card (TO-18), Pick up where you left off, review, chips, path ...     |

Home, 390 x 844
 قلم Qalam                          [pen] [gear]
 (o 12)  (◔ 40 of 60)  (Level 4)  (✪ 9 •)
 +----------------+ +----------------+
 |  الدروس  Course | |  تمرين Practice |
 +----------------+-+----------------+---
 | sheet ...

Runner, 1440: [x] [=========== progress ===========] 5/22  (o 12) (◔ 40 of 60 XP)
Runner, 390:  [x] [==== progress ====] 5/22 (o 12) (◔)
```

`o` is the drop, `◔` the goal ring, `✪` the mini seal, `•` the new-badge dot.

## 4. Badges

### 4.1 Rules of the set

- Every value is computed from stored progress (`qalam.course.v1`) and stats (`qalam.stats.v1`) by pure functions in `badges.ts`; nothing about a badge is stored except which tiers have been reached and when.
- One-off badges have one tier and a fixed look. Tiered badges have 3 to 5 tiers; tier `t` of `n` uses look `LOOKS_ORDER[round((t - 1) / (n - 1) * 4)]` with `LOOKS_ORDER = ['green', 'slate', 'ink', 'saffron', 'illuminated']` (so 5 tiers use all five, 4 tiers use green, slate, saffron, illuminated, 3 tiers use green, ink, illuminated).
- Letter groups come from the course, not a hand list: every lesson of the letters module (`focus === 'letters'`, first module) whose `letters` contain any of the 28 base letters is one group, and its group letters are `lesson.letters` filtered to `ALPHABET_28 = 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي'`, in lesson order. Today that is units 1 to 8. A unit test asserts the union of the groups is all 28.

### 4.2 Values (`BadgeCtx = { progress, stats, streak }`)

- `done(l, p)`: `!!progress[l.id]?.[p]` and `p` is in `partsOf(l)`.
- `wordsLearned`: the size of the union of `stats.keep.seen` and, for every done New words part, that part's word keys (`wordsParts(lesson, module)` from TO-17 gives `words` per part; memoize a map `lessonId|partId -> keys`).
- `sentencesWritten`: for every done part, the count of its `write` items with `wordCount(text) >= 2`, summed, plus `stats.keep.sentences`.
- `unitsComplete`: lessons with every `partsOf` id done.
- `perfectParts`: `(lesson, part)` entries with `total > 0 && best >= total`.
- `composeDone`: lessons with `compose` done.
- `moduleDone(m)`: every lesson of `m` complete (1 or 0).
- `streakLongest`: `streak.longest`.
- `goalDays`: days with `xp >= goal`.
- `keepItems`: `stats.keep.items` (pen items answered in Keep writing); `bestCombo`: `stats.keep.bestCombo`.

### 4.3 The badge table (24 badges)

Glyph sizes are SVG font sizes in the 120 x 128 seal viewBox, measured so the glyph fits the 62-unit inner width (section 4.4). "Two lines" puts letters 1 and 2 on the upper line and 3 and 4 on the lower.

| id | Group | Name | Tiers (thresholds) | Look | Glyph | Rule sentence (card and dialog) | Unlock sentence |
|---|---|---|---|---|---|---|---|
| `letters-ab-u1` | Letters | Letters ا و ي | 1 (Write done in unit 1) | ink | ا و ي, 32 | Finish Write in Unit 1. | You wrote every letter in this group. |
| `letters-ab-u2` | Letters | Letters ب ت ث | 1 | ink | ب ت ث, 21 | Finish Write in Unit 2. | same |
| `letters-ab-u3` | Letters | Letters ج ح خ | 1 | ink | ج ح خ, 25 | Finish Write in Unit 3. | same |
| `letters-ab-u4` | Letters | Letters د ذ ر ز | 1 | ink | د ذ ر ز, 26 | Finish Write in Unit 4. | same |
| `letters-ab-u5` | Letters | Letters س ش ص ض | 1 | ink | two lines س ش / ص ض, 24 | Finish Write in Unit 5. | same |
| `letters-ab-u6` | Letters | Letters ط ظ ع غ | 1 | ink | two lines ط ظ / ع غ, 28 | Finish Write in Unit 6. | same |
| `letters-ab-u7` | Letters | Letters ف ق ك ل | 1 | ink | two lines ف ق / ك ل, 28 | Finish Write in Unit 7. | same |
| `letters-ab-u8` | Letters | Letters م ن ه | 1 | ink | م ن ه, 26 | Finish Write in Unit 8. | same |
| `letters-all` | Letters | All 28 letters | 1 (every letter group earned) | illuminated | أ ب ت, 24 | Earn all 8 letter badges. | You can write every letter of the alphabet. |
| `first-words` | Words | First words | 1 (any New words part done) | green | book icon | Finish a New words part. | You met your first new words. |
| `words` | Words | Words learned | 25, 100, 250, 500, 800 | tiered | كلمات, 28 | Learn {n} words. | Level {t} of 5. You have learned {v} words. |
| `sentences` | Words | Sentences written | 10, 50, 150, 400, 800 | tiered | جمل, 32 | Write {n} sentences. | Level {t} of 5. You have written {v} sentences. |
| `compose` | Words | Write about it | 1, 10, 25 | tiered | فقرة, 32 | Finish Write about it in {n} lessons. ("in 1 lesson" at 1) | Level {t} of 3. You have written about {v} lessons. |
| `units` | Path | Units complete | 1, 5, 15, 30 | tiered | درس, 32 | Finish every part of {n} units. ("of a unit" at 1) | Level {t} of 4. You have finished {v} units. |
| `perfect` | Path | Perfect parts | 1, 10, 50, 150 | tiered | ممتاز, 32 | Finish {n} parts with every answer right the first time. | Level {t} of 4. {v} perfect parts. |
| `module-ab` | Path | Letters and sounds | 1 | saffron | الحروف, 20 | Finish every part of every unit in Letters and sounds. | You finished every part of every unit in Letters and sounds. |
| `module-m1` | Path | First conversations | 1 | saffron | محادثة, 22 | Finish every part of every lesson in First conversations. | (module wording, as above) |
| `module-ak1` | Path | Al-Kitaab Part One | 1 | saffron | الجزء ١, 22 | Finish every part of every chapter in Part One. | You finished every part of every chapter in Part One. |
| `module-ak2` | Path | Al-Kitaab Part Two | 1 | illuminated | الجزء ٢, 22 | Finish every part of every lesson in Part Two. | You finished every part of every lesson in Part Two. |
| `module-ak3` | Path | Al-Kitaab Part Three | 1 | illuminated | الجزء ٣, 22 | Finish every part of every lesson in Part Three. | You finished every part of every lesson in Part Three. |
| `streak` | Habits | Streak | 3, 7, 30, 100, 365 days | tiered | drop and the tier's number | Keep a {n} day streak. | Level {t} of 5. A {v} day streak. |
| `goal` | Habits | Daily goal | 1, 7, 30, 100 days | tiered | goal icon | Meet your daily goal on {n} days. ("once" at 1) | Level {t} of 4. You have met your goal on {v} days. |
| `keep` | Habits | Keep writing | 25, 100, 300, 1000, 3000 items | tiered | اكتب, 32 | Write {n} items in Keep writing. | Level {t} of 5. You have written {v} items in Keep writing. |
| `in-a-row` | Habits | In a row | 10, 25, 50 | tiered | the tier's number | Get {n} right in a row in Keep writing. | Level {t} of 3. Your best run is {v}. |

Every unlock sentence for a one-off badge is preceded by "New badge." in the dialog paragraph. Module badges read their names from `MODULES` (`m.title`), so the table follows content. Parts Two and Three are illuminated and add confetti and rays to their unlock (section 5.2), as the order asks.

### 4.4 The seal (drawn in code, no images)

`Seal({ look, glyph, size, title? })` returns an inline SVG, `viewBox="0 0 120 128"`, `width=size`, `height=size*128/120`, `aria-hidden="true"` (names are always in text beside it).

```ts
/** A scalloped teacher's stamp: 16 lobes, 5.5 percent deep, sampled at 160 points. */
export function sealPath(cx: number, cy: number, R: number, lobes = 16, depth = 0.055, steps = 160): string {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = R * (1 + depth * Math.cos(lobes * t));
    d += `${i ? 'L' : 'M'}${(cx + r * Math.sin(t)).toFixed(2)} ${(cy - r * Math.cos(t)).toFixed(2)}`;
  }
  return d + 'Z';
}
```

Layers, in order:
1. Lip: `sealPath(60, 64, 50)` filled with the look's lip.
2. Face: `sealPath(60, 58, 50)` filled with the face.
3. Ring: `circle cx=60 cy=58 r=39`, no fill, stroke the look's ring, width 2.5. Illuminated instead: `r=44` stroke `--ink` width 7, plus 16 rhombi (`M x y-2.6 L x+2.6 y L x y+2.6 L x-2.6 y Z`, fill `--saffron`) on that circle at angles `(i/16)*2π + π/16`.
4. Gloss (not on locked): `path d="M28 40a36 36 0 0 1 20-17"`, stroke white at 28 percent, width 4, round cap.
5. Glyph, colour the look's glyph colour:
   - Arabic text: `text` at x 60, `text-anchor="middle" dominant-baseline="middle" direction="rtl"`, Qalam Naskh 700, size from the table; one line at `y = 58 + 0.12 * size`; two lines at `y = 44 + 0.12 * size` and `72 + 0.12 * size`.
   - Number (streak, in a row): Qalam Rounded 900, size 28 (two digits or fewer) or 22 (three or more), at x 60, y 71; streak adds the drop above it at `translate(60 37) scale(.8) translate(-12 -12)`.
   - Icon (book, goal): the 24-unit icon at `translate(42 40) scale(1.5)`, stroke the glyph colour, width 2.

| Look | Face | Lip | Ring | Glyph | Glyph contrast |
|---|---|---|---|---|---|
| locked | `#e1e9e4` | `#7a8f86` | `#cbd8d1` | `#7c86a2` | decorative (name and "Not yet" are text) |
| green | `#2e7d4f` | `#1c5737` | white 45% | `#ffffff` | 5.05:1 |
| slate | `#4a5578` | `#333b57` | white 45% | `#ffffff` | 7.34:1 |
| ink | `#1c2541` | `#0c1228` | `#e0a526` | `#ffffff` | 15.10:1 |
| saffron | `#e0a526` | `#9a6b12` | ink 55% | `#1c2541` | 6.89:1 |
| illuminated | `#e0a526` | `#9a6b12` | ink band and saffron rhombi | `#1c2541` | 6.89:1 |

Sizes: 200 px in the unlock dialog (168 px at 760 px and under), 160 px in the detail dialog, 80 px in the letters row, 72 px on badge cards, 22 px in the badges pill. Screenshot `14-seals-1440.png` shows every look.

### 4.5 Data model

```ts
export type BadgeLook = 'green' | 'slate' | 'ink' | 'saffron' | 'illuminated';
export type BadgeGroup = 'letters' | 'words' | 'path' | 'habits';
export type Glyph = { ar: string | [string, string]; size: number } | { num: 'tier' } | { icon: 'book' | 'goal' };
export interface BadgeDef {
  id: string;
  group: BadgeGroup;
  name: string;
  glyph: Glyph;
  tiers: number[];          // thresholds, ascending; [1] for one-off badges
  look?: BadgeLook;         // one-off badges only
  unit: [string, string];   // ['word', 'words'], for "120 of 250 words"
  rule: (n: number) => string;
  unlock: (tier: number, value: number) => string;
  value: (ctx: BadgeCtx) => number;
}
export interface BadgeState { def: BadgeDef; value: number; tier: number; next: number | null; at: string[] }
export const BADGES: BadgeDef[];                               // table order, which is also display order
export function badgeStates(ctx: BadgeCtx, store: BadgeStore): BadgeState[];
export const tierOf = (def: BadgeDef, value: number) => def.tiers.filter((t) => value >= t).length;
```

### 4.6 Unlocking

`syncBadges(now, { silent })`: compute states; for each badge whose computed tier is above the stored tier, store the new tier and push `now` into `at` once for each tier reached; unless silent, queue one `{ kind: 'badge', id, tier }` with the highest tier reached (a jump from 1 to 3 shows level 3 once). Called after `grantXp`, after `recordPart`, after Compose Done, and after each Keep writing item. Silent on first run and after loading a backup. Tiers never go down: if content changes and a value drops, the stored tier stays.

## 5. Celebrations

### 5.0 Queue and order

`Celebrate.tsx` keeps a module-level queue and renders one overlay at a time at the App root.

- Order within a flush: streak, then level, then badges (in BADGES order). At most 3 badge overlays per flush; when more are queued, the third overlay's paragraph ends "{k} more new badges are on your Achievements page." and the rest are dropped from the queue (they are already stored).
- After a Runner finishes: the complete screen (5.1) shows at once. Pressing any of its footer buttons calls `flushThen(action)`: queued overlays play in order, and `action` (Next, Keep writing, Practice again, Back) runs after the last Continue.
- In Keep writing: nothing interrupts writing. The streak moment becomes a toast in the top bar (5.4, toast form). Level and badge overlays wait for the summary and flush when the learner presses Keep going or Done.
- On Home, Achievements, Settings: anything queued (for example from Compose) flushes on mount.
- Overlay behaviour: `role="dialog" aria-modal="true" aria-labelledby` its heading; the rest of the app gets `inert`; focus moves to the heading (`tabIndex=-1`, `outline:none` on that heading only); Tab cycles between its buttons; Enter on a focused button activates it; Escape is Continue. Continue is the primary button.

### 5.1 Lesson complete screen (CompleteScreen)

Replaces Runner's `.summary`. Prototype: `01` to `05`.

Layout 1440 x 960: runner top bar stays (progress full, count, compact stats bar). Main area is the notebook page and centres its content vertically:

```
 [x] [=================================== full ======] 22/22 (o 12) (◔ 48 of 60 XP)
                                                                              |  <- red margin line, 72 px from the right
                                 أحسنت                                        |
                          ~~~~~~~~~~~~~~~~~~~ (saffron stroke)                 |
                 Finding a home: New words 1 complete                         |
        +--------------+  +--------------+  +--------------+                 |
        | XP earned    |  | First try    |  | Time         |                 |
        |    +36       |  |    93%       |  |    3:42      |                 |
        +--------------+  +--------------+  +--------------+                 |
        Daily goal  [==============-------]  48 of 60 XP                     |
 -------------------------------------------------------------------------------
  Back to lesson   Practice again                     [Keep writing] [Next: New words 2]
```

Values:
- Page: `.page {background: repeating-linear-gradient(to bottom, transparent 0 39px, rgba(143,185,170,.32) 39px 40px), var(--sheet); position:relative}` and `.page::after {content:''; position:absolute; top:0; bottom:0; right:72px; width:2px; background:rgba(192,57,43,.32)}` (20 px from the right at 760 px and under).
- Praise word: `p.done-word lang="ar" aria-hidden="true"`, `font:700 104px/1.35 var(--ar); color:var(--green)` (80 px at 760 and under). Text: "ممتاز" when every graded item was right on the first try, else "أحسنت".
- Saffron stroke: SVG `viewBox="0 0 320 22" preserveAspectRatio="none"`, absolutely placed under the word (`left:0; right:0; bottom:6px; height:22px`), path `M312 12C230 4 120 20 8 9` (drawn right to left), stroke `--saffron`, width 10, round caps, opacity .85.
- Heading: `h2.done-title tabIndex=-1`, `font:800 28px/1.25 var(--round)` (22 px narrow), `max-width:40ch`, text "{set.title} complete" with Arabic runs through `Mixed`. Focus moves here on mount.
- Tiles: `.done-tiles {display:grid; grid-template-columns:repeat(3, minmax(0,168px)); gap:14px; margin-top:28px}` (narrow: `repeat(3, minmax(0,1fr)); gap:10px; width:100%`). Each `.tile-stat {border:2px solid C; background:C; border-radius:16px; box-shadow:0 4px 0 L; overflow:hidden}` with a label band `font:800 14px/1.3 var(--round); padding:5px 10px 4px` and a white value well `margin:0 2px 2px; padding:10px 8px 12px; border-radius:12px; background:#fff; font:900 34px/1 var(--round); color:var(--ink); font-variant-numeric:tabular-nums` (narrow: label 13 px, value 26 px).

| Tile | C | L | Label colour | Value |
|---|---|---|---|---|
| XP earned | `--saffron` | `--saffron-lip` | `--ink` (6.89:1) | "+{xp}" |
| First try | `--green` | `--green-lip` | white (5.05:1) | "{round(100 * firstTry / graded)}%"; label "Perfect" when 100 |
| Time | `--ink` | `--ink-lip` | white (15.10:1) | `m:ss`, or `h:mm:ss` from an hour |

  For Keep writing the tiles are XP earned, Right first try (percent), Best run (number); for Write about it: XP earned, Sentences (count marked), Time. A tile whose value has no data (no graded items) is left out. Each value is `<span aria-hidden="true">` (animated) plus `<span class="sr-only">` with the final value.
- Goal row: `.done-goal {width:min(520px,100%); margin-top:28px; display:grid; grid-template-columns:auto 1fr auto; gap:12px; align-items:center}`; label "Daily goal" (`800 16px var(--round)`); bar 16 px, track `--track`, fill green with the lip shadow and shine (7.6), `role="img" aria-label="Daily goal: 48 of 60 XP today"`; number "48 of 60 XP". When this session crosses the goal the number reads "Goal met: 72 of 60 XP" and a 26 px saffron disc with an inset 2 px ink ring and an ink check follows it. Narrow: label and number on one row, bar below.
- Footer `.done-foot`: paper, `border-top:2px solid #dbe5e0; padding:14px 24px 18px`; inner max 980 px: quiet "Back to lesson" (or the exit label Runner already has), quiet "Practice again", spacer, secondary "Keep writing" (course parts and Today only; goes to `keep/<lessonId>`, or `keep` from Today), primary next action ("Next: New words 2", "Next lesson", or "Continue" when there is none, which exits). Narrow: a column, primary first and full width, then Keep writing full width, then the two quiet buttons side by side centred. Enter runs the primary (existing CheckBar-style global Enter, ignored while focus is on another button).

Motion (all times from mount):

| Element | Keyframes | Duration, easing, delay |
|---|---|---|
| Praise word "writes itself" right to left | `write-in {from {clip-path:inset(-20% -2% -20% 100%)} to {clip-path:inset(-20% -2% -20% -2%)}}` | 900 ms `cubic-bezier(.45,.05,.35,1)` 100 ms, fill both |
| Saffron stroke | `stroke-dasharray:340; stroke-dashoffset:340` to 0 | 480 ms `cubic-bezier(.3,.7,.3,1)` 860 ms |
| Heading | `fade-up {from {transform:translateY(10px); opacity:0} to {transform:none; opacity:1}}` | 260 ms ease-out 900 ms |
| Tiles | `tile-in {from {transform:translateY(18px) scale(.94); opacity:0} to {transform:none; opacity:1}}` | 340 ms `cubic-bezier(.2,.9,.25,1.25)` at 1000, 1100, 1200 ms |
| Tile numbers | JS count-up from 0, `1 - (1 - k)^3` | 700 ms, starting 150 ms after each tile |
| Goal row | `fade-up` | 260 ms ease-out 1350 ms |
| Goal fill | width from before to after | 600 ms `cubic-bezier(.2,.9,.25,1)` 1500 ms |
| Goal check (only when crossed) | `pop-in {0% {transform:scale(0)} 70% {transform:scale(1.2)} 100% {transform:scale(1)}}` | 320 ms `cubic-bezier(.2,.9,.25,1.4)` 2100 ms |
| Ink-dot confetti | section 5.6, two emitters at 10% and 90% of the word's width, 55% of its height; left fans -80 to -35 degrees, right -145 to -100 | starts 950 ms, lasts 2400 ms |

Footer buttons are live from the first frame. Nothing loops.

### 5.2 Badge unlock overlay

Prototype: `06` to `13`. Full-screen notebook page (5.1 page rules), content centred:

```
                 ( rays, illuminated only )
                      [ SEAL 200 px ]
                    Letters ب ت ث                       (h2, 800 34px rounded; Arabic in Naskh 1.15em)
         New badge. You wrote every letter in this group.   (p, 18px ink-2, max 40ch)
                       ◆ ◆ ◇ ◇ ◇                         (tier rhombi, tiered badges only)
              [See all badges]   [Continue]              (secondary, saffron primary)
```

- Stage `.cel-stage` 300 x 300 (260 x 250 narrow), seal centred, `transform-origin:50% 47%`.
- Tier rhombi: 14 px squares rotated 45 deg, gap 6 px; reached: fill `--saffron`, inset 2 px `--ink`; not yet: fill `--track`, inset 2 px `--tile-lip`; `aria-hidden` (the paragraph says "Level 2 of 5").
- Buttons: "See all badges" (secondary, goes to `#/achievements#badge-{id}` after the queue) and "Continue" (`.btn-saffron`). Narrow: a column, Continue first, both full width (max 360 px).
- Splat colour and dot colour per look: ink look splat `--ink`, dots `--saffron`; slate splat `--slate`, dots `--green`; green splat `--green`, dots `--saffron`; saffron and illuminated splat `--saffron`, dots `--ink`.

| Element | Keyframes | Duration, easing, delay |
|---|---|---|
| Page | opacity 0 to 1 | 200 ms ease-out 0 |
| Seal stamps down | `seal-stamp {0% {transform:translateY(-48px) scale(1.7) rotate(-16deg); opacity:0} 40% {opacity:1} 58% {transform:translateY(0) scale(.9) rotate(3deg)} 74% {transform:scale(1.05) rotate(-1.5deg)} 88% {transform:scale(.99) rotate(.5deg)} 100% {transform:none; opacity:1}}` | 620 ms `cubic-bezier(.3,.7,.4,1)` 120 ms; impact at 480 ms |
| Splat ring | 216 px circle, 6 px border: `splat {from {transform:scale(.6); opacity:.7} to {transform:scale(1.5); opacity:0}}` | 480 ms `cubic-bezier(.1,.7,.3,1)` 480 ms |
| 12 ink dots | 10 px squares at `rotate(i*30deg)`, each `rotate(a) translateY(-70px) rotate(45deg)` to `rotate(a) translateY(-142px) rotate(45deg) scale(.6)`, opacity 1 until 60% then 0 | 520 ms `cubic-bezier(.15,.8,.3,1)` 480 ms |
| Shine across the seal | a 40%-wide `linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent)` band, skewX(-12deg), clipped to a 200 px circle over the seal, moving left -60% to 130% | 700 ms ease-in-out 900 ms |
| Heading, paragraph, rhombi, buttons | `fade-up` with 12 px | 280 ms ease-out at 620, 700, 740, 780 ms |
| Rays (illuminated only) | 420 px circle, `repeating-conic-gradient(rgba(224,165,38,.30) 0 7.5deg, transparent 7.5deg 15deg)`, masked `radial-gradient(circle, #000 30%, transparent 70%)`; opacity 0 to 1, then `rotate(360deg)` | in 400 ms ease-out 400 ms; turn 24 s linear infinite (stops when the overlay closes) |
| Confetti (illuminated only) | 5.6, emitters 30 px inside the stage's left and right edges at half height; left -85 to -30, right -150 to -95 | starts 480 ms |

### 5.3 Level up overlay

Same page and buttons (Continue only). Stage: a level plate 160 x 160, `border-radius:36px; background:var(--saffron); box-shadow:0 8px 0 var(--saffron-lip)`, number `font:900 88px/1 var(--round); color:var(--ink)` clipped by the plate (`overflow:hidden`). Heading "Level 5"; paragraph "You have 700 XP. Level 6 is at 1,000 XP."

| Element | Motion |
|---|---|
| Plate | `seal-stamp`, as 5.2 |
| Number odometer | old number shown first; at 560 ms it moves `translateY(0)` to `translateY(-110%)` while the new one moves `translateY(110%)` to 0, 300 ms `cubic-bezier(.2,.9,.25,1.3)` |
| Splat and 12 dots | as 5.2, saffron splat, ink dots |
| Text and button | `fade-up` at 700 and 780 ms |

At 760 px and under: plate 132 px, radius 30 px, number 72 px; streak overlay (5.4) drop 96 px, number 52 px, week circles 32 px with 6 px gaps (7 x 32 + 6 x 6 = 260 px).

### 5.4 Streak extended overlay

Same page. Stage: drop at 120 px (the 3.7 path), filled from the bottom: a `clipPath` rect from `y=24, height=0` to `y=0, height=24` over 700 ms ease-out at 150 ms (fill saffron, ink outline drawn on top throughout). Then the number under the drop (`900 64px var(--round)`) rolls from `current - 1` to `current` (odometer as 5.3) at 850 ms.

Week strip under it: 7 circles 36 px, gap 8 px, the last 7 local days ending today, each with a narrow weekday letter above (`toLocaleDateString('en', {weekday:'narrow'})`, 13 px ink-2, `aria-hidden`):
- counted: green face, white check 16 px;
- rest day used: saffron-bg face, 2 px `--saffron-lip` border, two vertical ink bars 3 x 12 px (a pause sign);
- missed: `--slot` face, 2 px `--tile-lip` border;
- today (counted, as this overlay only shows then): green with `pop-in` 320 ms at 900 ms.
The strip has `role="img"` and a name such as "Last 7 days: 5 counted, 1 rest day, 1 missed".

Heading "{n} day streak"; paragraph "Come back tomorrow to make it {n+1}." Then, when `earnedRestToday`: "You earned a rest day. It keeps your streak if you miss a day."; else when `held > 0`: "Rest days saved: {held} of 2." Button: Continue. On a streak tier day (3, 7, 30, 100, 365) add confetti at 900 ms; the Streak badge overlay follows in the queue.

Keep writing toast form: a chip under the top bar, `position:absolute; top:72px; left:50%; transform:translateX(-50%)`, white, 2 px tile-edge, lip 3 px, `800 15px var(--round)`, drop 20 px and "12 day streak". Slides `translateY(-8px)` to 0 with opacity over 200 ms, stays 2600 ms, fades 200 ms; `role="status"`.

### 5.5 Path node done

When a course part finishes, App writes `sessionStorage['qalam.path.justDone'] = "{lessonId}:{partId}"`. CoursePath reads and removes it on mount; that node's `li` gets `is-just-done` for one render.

| Element | Motion |
|---|---|
| Node | `node-done {0% {transform:scale(1); background:#fff; border-color:var(--ink-3)} 40% {transform:scale(1.18)} 100% {transform:scale(1); background:var(--green); border-color:var(--green)}}`, 420 ms `cubic-bezier(.2,.9,.25,1.3)`, delay 150 ms, fill both |
| Check icon | `stroke-dasharray:24; stroke-dashoffset:24` to 0, 300 ms ease-out, 400 ms |
| 8 ink dots | 6 px rhombi in `--green`, from the node centre out to 40 px, the 5.2 dot keyframes scaled, 420 ms, 300 ms |
| Connector to the following node | only when that node is also done: `::before` `transform-origin:left; transform:scaleX(0)` to `scaleX(1)`, green, 360 ms ease-out, 500 ms |
| "Up next" tag on the new next node | `translateY(-6px)` and opacity 0 to none and 1, 240 ms ease-out, 700 ms |

Focus return (existing E9) is unchanged.

### 5.6 Ink-dot confetti (canvas)

`confetti(origins: { x; y; from; to }[])` in `src/screens/confetti.ts`. Returns at once when `reducedMotion()`.
- A `canvas.confetti` fixed `inset:0; z-index:60; pointer-events:none; aria-hidden`, sized to the viewport times `devicePixelRatio`, removed when done.
- 110 pieces, split evenly across the origins. Each: angle uniform in `[from, to]` degrees (0 is right, negative is up), speed uniform 10 to 17 px a frame at 60 fps; gravity 0.32 px a frame squared; drag 0.985 a frame; sideways wobble `x += sin(age/180 + phase) * 0.6`; rotation speed uniform -0.2 to 0.2 rad a frame; a flip `scaleY(cos(age * flip / 16.67 + phase))` with `flip` 0.05 to 0.15. Frame steps are time-scaled: `dt = min(2.5, elapsed / 16.67)`.
- Shapes: 50% nuqta (rhombus, half-diagonal 5 px), 30% haraka (rounded rect 14 x 3.5, radius 1.75), 20% dot (circle r 3).
- Colours: saffron 40%, green 25%, ink 25%, red 10%.
- Life 2400 ms: full opacity until 1800 ms, then linear to 0.
- `Math.random` is fine; tests run with reduced motion.

### 5.7 Reduced motion

`@media (prefers-reduced-motion: reduce)` and `.reduce-motion` (root class from Settings) both apply:

```css
*, *::before, *::after { animation: none !important; transition: none !important; }
.done-underline path { stroke-dashoffset: 0; }
.goal-fill { width: var(--to); }
.cel-rays { opacity: 1; }                 /* rays shown, still */
.btn:active, .stat-pill:active, .path-node:active, .choose-opt:active, .tile:active, .chip:active, .badge-card:active { transform: none; }
```

| Moment | Full motion | Reduced |
|---|---|---|
| Lesson complete | word writes in, stroke draws, tiles pop, numbers count, goal fills, confetti | everything in its final state at first paint; numbers final; no confetti |
| Badge unlock | stamp, splat, dots, shine, rays turn, confetti | seal in place; rays (illuminated) visible and still; no splat, dots, shine or confetti |
| Level up | stamp and odometer | the new number in place |
| Streak extended | drop fills, number rolls, today pops | drop full, new number, today green |
| Path node done | pop, check draws, dots, connector fills | node already green with its check |
| Keep writing | combo bump, XP float, toasts slide | values change in place; toasts appear and disappear without movement |
| Pressables | press down by the lip | colour change only |
| Right and wrong | option pop, wrong shake | colour and icon only |

Focus, text and timing of what is said do not change.

## 6. Keep writing

### 6.1 Entry points

1. Practice tab: a card directly under TO-18's Today card. `.keep-card`: white, 2 px tile-edge, radius 18 px, padding 16 px 20px, flex row: glyph "اكتب" (`700 40px var(--ar)`, `aria-hidden`), text block (label "Keep writing" `800 20px var(--round)`; note "Write from memory for as long as you like. Mistakes come back, and a new word joins every 8 items." 15 px ink-2), button `.btn-primary` "Keep writing" to `#/keep`.
2. End of a lesson part or Today: the complete screen's secondary "Keep writing" (5.1) to `#/keep/<lessonId>` (Today: `#/keep`).
3. Path end: the Course complete card's buttons become primary "Keep writing" (`#/keep`) and secondary "Go to practice". And after the last module on the Course tab, always, one closing row `.path-keep`: a 52 px saffron node with an ink pen icon (the next-node style without the halo), its label "Keep writing", and the line "The path ends here. Writing does not." (`aria-label` on the node: "Keep writing, practice everything you have studied").

### 6.2 Item selection (`src/course/keep.ts`, pure)

Constants: `NEW_EVERY = 8` (every 8th slot is a new word, so 7 practice items between), `COOLDOWN = 8` (a text does not come back within 8 items), `RETRY_GAP = 3` (a missed item returns after 3 other items, once), `RECALL_GAP = 4` (a new word's recall comes 4 items after its copy), `MAX_DUE = 10` (due review items asked per session).

Pools, built once at session start:
- Due: `dueKeys(review)` mapped to their exercises, kept only when `kind === 'write'`, soonest first, at most `MAX_DUE`. Other due kinds stay for Review and Today.
- Studied: `writablesOf(scopeLessons)` (TO-18) deduped by text, where `scopeLessons = studiedLessons(progress)`; when that is empty, the lesson holding `nextNode(progress)`. Each entry remembers its lesson id (first lesson that has the text).
- New words: starting at the lesson holding `nextNode(progress)` and moving forward through the course, `lessonWords(lesson, module)` (TO-17) in order, skipping keys in `stats.keep.seen` or in any done New words part, and keys not `writable(key, taughtLetters(lesson, module))`.

Weight of a studied item (`x` with text `t`, from lesson `L`):

```
w(x) = 1
     + misses(t)                      // review entries whose key is a write key ending in "|" + t:
                                      //   step <= 2 (recently missed): 2 * min(3, misses); else min(3, misses)
     + (missedThisSession(t) ? 4 : 0)
     + recency(L)                     // 3, 2, 1 for the 3 lessons with the latest finished part (max progress `at`), else 0
     + (focus === L ? 3 : 0)          // session started from the end of lesson L
```

`next(state)` returns the next exercise:
1. A retry whose gap has passed (a missed item comes back after `RETRY_GAP` other items, once, in the same mode).
2. A scheduled new-word recall whose gap has passed.
3. If `sinceNew === NEW_EVERY - 1` and a new word is left: its intro card (`introOf`), and the copy item (`copyOf`) right after it; schedule `recallOf` for `RECALL_GAP` items later; add the key to `stats.keep.seen`; `sinceNew = 0`. The intro and copy count as one slot.
4. The next due item, if any.
5. A weighted pick (seeded `seeded('keep|' + dayKey + '|' + stats.keep.sessions)`) from studied items whose text is not among the last `COOLDOWN` texts; if every item is cooling down (pool of 8 or fewer), the least recently asked.

Mode of a studied pick: alternate recall and dictation (`asMode(ex, 'recall')`, `asMode(ex, 'dictation')`, TO-18), starting with recall. Single letters and items without `say` are always recall. With no Arabic voice installed, dictation falls back to recall.

It never runs out: the studied pool is never empty (the current unit always has writing), cooldown falls back to least recent, and new words add more until the course has none left (then step 3 is skipped and the meter hides).

### 6.3 Session screen

Route `#/keep[/<lessonId>]`. `KeepRunner` reuses `WritingExercise`, `IntroCard` and `CheckBar` exactly as Runner renders them; only the top bar and the endless queue differ.

```
Keep writing, 1440 x 960
 Finish    ◆◆◆◆◇◇◇  New word in 3                 (5 in a row)   +84 XP   (o 12) (◔ 48 of 60 XP)

            Write the word for: a house                                    [speaker]
            +--------------------------------------------------------------------+
            |                       writing pad (WritingExercise)                |
            +--------------------------------------------------------------------+
 ----------------------------------------------------------------------------------------
 [Skip]                                                                         [Check]

Keep writing, 390 x 844
 Finish  ◆◆◆◇◇◇◇   (5 in a row)  +84
 (pad and CheckBar as in lessons)
```

Narrow budget (390 px, 366 px inside the bar's padding): Finish 73, meter 94 (rhombi 10 px, gap 4 px), combo up to 99, session XP about 40 ("+84"; the word "XP" is in a visually hidden span at 760 px and under), three 10 px gaps: 336 px.

Top bar `.keep-top` (the `.runner-top` box):
- "Finish" `.btn-quiet` on the left (opens the summary; it is the pause).
- New-word meter `.keep-meter`: 7 rhombi 12 px (rotated squares), gap 6 px; filled (`--saffron` with inset 2 px `--ink`) for each practice item since the last new word, empty (`--track`, inset 2 px `--tile-lip`) otherwise; text "New word in {7 - filled}" or "New word next" (`700 14px var(--ui)`, ink-2; visually hidden at 760 px and under). The meter is `role="img"` with the text as its name. Hidden when no new words are left.
- Combo chip `.combo` (only from 3 in a row): `height:36px; padding:0 12px; border-radius:999px; font:800 15px/1 var(--round)`; 3 or 4: white, 2 px tile-edge, ink text; 5 and up: `--saffron` face, `0 3px 0 var(--saffron-lip)`, ink text. Text "{n} in a row". On each increase `bump {0% {transform:scale(1)} 40% {transform:scale(1.15)} 100% {transform:scale(1)}}` 220 ms; on a miss it fades out 200 ms.
- Session XP `.keep-xp`: `900 20px var(--round)`, ink, tabular, "+{xp} XP". On a gain a float "+{n}" (`800 14px var(--round)`, `--green-lip` text on `--right-bg` pill, 6.81:1) rises from it `translateY(0)` to `translateY(-18px)`, opacity 1 to 0, 700 ms ease-out.
- Compact stats bar at the right (at 760 px and under it is hidden in this screen; the session XP stands in).

Answering: CheckBar works as in lessons. On a first-try right answer the CheckBar detail line adds " +{n} XP" (and " 5 in a row, 2 bonus XP" on a multiple of 5), so it is announced with the result. Counters: every graded pen item adds to `stats.keep.items`; right first try adds to `right`; a right sentence (2 or more words) adds to `sentences`; a right new-word recall adds to `words`; `bestCombo = max(bestCombo, run)`; `sessions` adds 1 when the first item of a session is answered. Every answer also goes through `recordResult` (review) as in lessons.

Milestone toasts (the 5.4 toast style) at 10, 25, 50 and 100 items in a session: "{n} written".

### 6.4 Summary (Finish)

CompleteScreen (5.1) with the same praise word rule (ممتاز when every item was right on the first try, else أحسنت), heading "Keep writing: {n} written", tiles XP earned, Right first try, Best run. Below the goal row, when any item was missed: "To practice again" (`800 18px var(--round)`) and up to 8 rows: the Arabic (`lang="ar"`, 28 px Naskh), its English (15 px ink-2), and a `SpeakButton`. Footer: secondary "Done" (back to where the session started: the lesson overview, Practice, or the Course tab) and primary "Keep going" (closes the summary and continues the same session state). Queued overlays flush before either action.

## 7. Visual refresh

### 7.1 Tokens (add to `:root`)

```css
--round: 'Qalam Rounded', 'Segoe UI Variable Display', 'Segoe UI', system-ui, sans-serif;
--tile-lip: #7a8f86;      /* the pressable lip: 3.07:1 on paper, 3.34:1 on sheet, 3.44:1 on white */
--ink-lip: #0c1228;
--green-lip: #1c5737;
--red-lip: #8a2a1f;
--saffron-lip: #9a6b12;   /* 4.17:1 on paper, 4.55:1 on sheet */
--slate: #4a5578;         /* = --ink-2, named for the badge tier */
--slate-lip: #333b57;
--track: #d9e4de;
--right-bg: #cdeed8;      /* brighter than --green-bg */
--right-ink: #1c5737;     /* 6.81:1 on --right-bg */
--right-edge: #9fd8b3;
--wrong-bg: #fbd9d2;      /* brighter than --red-bg */
--wrong-ink: #8a2a1f;     /* 6.56:1 on --wrong-bg */
--wrong-edge: #f2b2a6;
```

Rounded face: `core/fonts.ts` adds two `FontFace('Qalam Rounded', url(nunito-latin-800-normal.woff2), {weight:'800', unicodeRange: LATIN})` and the 900 file, from a new dependency `@fontsource/nunito` (^5.3), the same pattern as the Naskh faces. `LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'`. Cost: 33 KB of font, about 44 KB in the single-file build.

Where the rounded face goes (weight 800 unless noted): `h1, h2, .ex-title, .set-title, .continue-what, .path-module-name, .path-unit-title, .drill-label, .result-title, .done-title, .cel-h, .ach h2, .badge-name`; all `.btn` labels; numbers at 800 with `font-variant-numeric:tabular-nums`: `.runner-count, .path-module-count, .drill-count, .stat-pill, .combo`; numbers at 900: `.tile-stat-value, .keep-xp, .level-plate`. Body, notes, labels under nodes, and inputs stay `--ui`. Arabic never uses it.

Focus: `:focus-visible {outline:3px solid var(--ink); outline-offset:2px}` replaces the saffron outline (saffron is 2.13:1 on sheet, below 3:1; ink is 14.67:1). The next path node keeps `outline-offset:8px`. Headings that receive focus by script (`tabIndex=-1`) get `outline:none`.

### 7.2 Buttons

```css
.btn { min-height:52px; padding:14px 28px; border:0; border-radius:16px; font:800 17px/1.2 var(--round); letter-spacing:.01em;
       transition: transform 80ms ease-out, box-shadow 80ms ease-out, filter 120ms; }
.btn:active:not(:disabled) { transform: translateY(4px); box-shadow: 0 0 0 transparent; }
.btn-primary { background:var(--ink); color:#fff; box-shadow:0 4px 0 var(--ink-lip); }
.btn-primary:hover:not(:disabled) { filter: brightness(1.18); }
.btn-primary:disabled { background:#c5cfca; color:#fff; box-shadow:0 4px 0 #adb9b3; }   /* disabled: exempt from contrast */
.btn-secondary { background:#fff; color:var(--ink); border:2px solid var(--tile-edge); box-shadow:0 4px 0 var(--tile-lip); }
.btn-secondary:hover { background:#f6faf8; }
.btn-saffron { background:var(--saffron); color:var(--ink); box-shadow:0 4px 0 var(--saffron-lip); }
.btn-saffron:hover { filter: brightness(1.06); }
.btn-quiet { font:700 16px/1.2 var(--ui); min-height:44px; padding:10px 14px; }   /* unchanged look, no lip */
[data-state='correct'] .btn-primary { background:var(--green); box-shadow:0 4px 0 var(--green-lip); }
[data-state='wrong'] .btn-primary { background:var(--red); box-shadow:0 4px 0 var(--red-lip); }
```

Rows that hold lipped buttons keep 4 px of space under them (the checkbar's padding already does).

### 7.3 CheckBar (`ui.tsx`, CSS only plus one class)

```css
.checkbar[data-state='correct'] { background:var(--right-bg); border-top-color:var(--right-edge); }
.checkbar[data-state='wrong']   { background:var(--wrong-bg); border-top-color:var(--wrong-edge); }
[data-state='correct'] .result-title { color:var(--right-ink); }
[data-state='wrong']   .result-title { color:var(--wrong-ink); }
.result-title { font:800 24px/1.2 var(--round); }
.result-icon  { width:52px; height:52px; border:3px solid currentColor; animation: pop-in 280ms cubic-bezier(.2,.9,.25,1.4) both; }
.checkbar-result { animation: result-in 200ms ease-out both; }
@keyframes result-in { from { transform: translateY(8px); opacity: 0; } to { transform: none; opacity: 1; } }
```

The icon colour stays green (5.05:1 on white) and red (5.44:1). Detail text stays ink (12.10:1 on right-bg, 11.48:1 on wrong-bg).

### 7.4 Options, tiles, cards: one depth rule

Pressable surfaces (`.choose-opt, .tile, .match-card, .drill, .badge-card, .chip, .keep-card .btn`): `border:2px solid var(--tile-edge); box-shadow:0 4px 0 var(--tile-lip)` (chips and pills 3 px); pressed `transform:translateY(4px); box-shadow:0 0 0 var(--tile-lip)`. This replaces the 4 px bottom border on `.choose-opt` and `.tile` (no layout shift on press). Static surfaces (`.intro-card, .choose-prompt, .model-card`) keep their thicker `border-bottom:4px solid var(--tile-edge)` and get no lip: a dark lip always means it can be pressed.

States of `.choose-opt` (and `.match-card` matched or missed):

| State | Values |
|---|---|
| Selected | `border-color:var(--ink); box-shadow:inset 0 0 0 2px var(--ink), 0 4px 0 var(--ink-lip)` |
| Right | `background:var(--right-bg); border-color:var(--green); color:var(--right-ink); box-shadow:0 4px 0 var(--green-lip)`, `pop {40% {transform:scale(1.06)}}` 260 ms |
| Wrong | `background:var(--wrong-bg); border-color:var(--red); color:var(--wrong-ink); box-shadow:0 4px 0 var(--red-lip)`, existing `shake` 320 ms |

Chips (`.chip`): `min-height:44px` (council A5), `font:800 15px/1.2 var(--round)`, lip 3 px; `.chip.is-on {background:var(--ink); color:#fff; border-color:var(--ink); box-shadow:0 3px 0 var(--ink-lip)}`.

Cards: `.drill, .badge-card, .keep-card, .path-next, .review-card, .today-card` take `border-radius:18px`. Only `.drill` and `.badge-card` are pressable and get the lip.

### 7.5 Path nodes

```css
.path-node { width:52px; height:52px; border:2px solid var(--ink-3); background:#fff; box-shadow:0 5px 0 var(--tile-lip);
             transition: transform 80ms, box-shadow 80ms; }
.path-node:active { transform:translateY(5px); box-shadow:0 0 0 var(--tile-lip); }
.path-node svg { width:24px; height:24px; }
.path-node-item.is-done .path-node { background:var(--green); border-color:var(--green); color:#fff; box-shadow:0 5px 0 var(--green-lip); }
.path-node-item.is-next .path-node { background:var(--saffron); border-color:var(--ink); color:var(--ink);
             box-shadow:0 5px 0 var(--ink), 0 0 0 3px var(--sheet), 0 0 0 5px var(--saffron); }
.path-node-item.is-next .path-node:active { box-shadow:0 0 0 var(--ink), 0 0 0 3px var(--sheet), 0 0 0 5px var(--saffron); }
.path-node-item + .path-node-item::before { top:25px; }
.path-node-label { margin-top:14px; }
```

Slots stay 88 px (70 px narrow): a 9-node row is still 792 px. No bobbing or pulsing on the next node.

### 7.6 Tabs

`.tab-en {font:800 15px/1.2 var(--round)}`; `.tab.is-on {box-shadow:inset 0 4px 0 var(--saffron)}` (was 3 px); `.tab:active {transform:translateY(1px)}`. Shape and colours otherwise unchanged (notebook tabs, not buttons).

### 7.7 Progress bars

- Runner `.progress {height:16px; background:var(--track)}`; `.progress-fill {width: calc(p * 100%); transform:none; transition: width 400ms cubic-bezier(.2,.9,.25,1); position:relative}` (Runner sets `style={{width}}` instead of `scaleX`, so the rounded end and the shine do not stretch).
- Shine on every fill (`.progress-fill, .path-bar-fill, .goal-fill, .ach-bar-fill`): `::after {content:''; position:absolute; left:10px; right:10px; top:3px; height:4px; border-radius:2px; background:rgba(255,255,255,.32)}` (path bar: top 2 px, height 3 px).
- `.path-bar` grows to 10 px and uses the same width approach.
- Fill green on track is 3.87:1.

## 8. Achievements screen

Route `#/achievements`, with `#streak`, `#goal`, `#level`, `#badges`, `#badge-{id}` anchors. Opening it sets `badges.seen = now`.

Structure: `.runner-top`-style bar: back `icon-btn` ("Back", returns to the previous route or Home), `h1` "Achievements" (`800 26px var(--round)`), spacer, full stats bar (compact at 760 px and under). Then `.ach` column, `max-width:940px; margin:0 auto; padding:8px 32px 64px` (narrow `8px 16px 48px`), on the notebook page background:

1. Summary row `.ach-sum`: 3 columns at 761 px and up (`grid-template-columns:repeat(3,1fr); gap:14px`), one column under. Static cards: white, 2 px tile-edge, radius 18, padding 16 px 18 px.
   - Level (`#level`): level plate 56 px (5.3 plate scaled, number 32 px), "Level 4" (`800 20px var(--round)`), "520 XP in all" (14 px ink-2), a 10 px bar to the next level, "180 XP to level 5".
   - Streak (`#streak`): drop 40 px, "12 day streak" (`800 20px`), "Longest: 21 days", "Rest days saved: 2 of 2" with two 12 px rhombi (saffron with ink inset when held, track with tile-lip inset when not). No streak: "No streak yet" and "Earn 10 XP today to start one."
   - Daily goal (`#goal`): "Daily goal: 60 XP" (`800 20px`) and a quiet "Change" button that opens the four choices inline as a radio group of chips (3.3); a 7-day bar chart: 7 bars 18 px wide, gap 12 px, max height 64 px, height `min(xp, 2 * goal) / (2 * goal) * 64`, bar green when that day met its goal and `--ink-3` when not (3.63:1 on white), today's bar label bold; a dashed 1 px ink-3 line at the goal height with the label "60" at its right; weekday letters under the bars; each bar's XP as a small number above it (12 px ink-2). The chart is `role="img"` named "XP in the last 7 days: Monday 40, Tuesday 72, ...".
2. Letters (`#badges`): `h2` "Letters" with "{k} of 9 earned" at its right (14 px ink-2). A row of 9 seals 80 px with `gap:12px` (9 x 80 + 8 x 12 = 816 px in the 876 px column); under each its letters (`700 20px var(--ar)`) and, for the last, "All 28 letters" (13 px). Narrow: a 3 x 3 grid, seals 88 px. Each seal is a button (lip-less; focus ring) opening the detail dialog; name "Letters ب ت ث, earned 3 Dec 2026" or "..., not yet".
3. Words and writing, Path, Habits: each an `h2` with "{k} of {n} earned", then `.badge-grid {display:grid; grid-template-columns:1fr 1fr; gap:14px}` (one column at 760 px and under). `.badge-card` (button): `display:grid; grid-template-columns:72px 1fr; gap:14px; align-items:center; padding:14px 16px; background:#fff; border-radius:18px` plus the 7.4 lip. Inside: seal 72 px; name (`800 18px var(--round)`); state line (14 px ink-2): "Level 2 of 5" or "Earned 3 Dec 2026" or "Not yet"; for tiered badges with a next tier a 10 px bar (green on track) and "120 of 250 words"; for locked one-off badges the rule sentence instead of a bar.
4. Personal records: `h2` "Personal records", then a 4-column grid (2 x 2 narrow) of small static tiles: "Best day" "{max day xp} XP", "Longest streak" "{n} days", "Best run" "{bestCombo} in a row", "Total XP" "{total}". Value `900 26px var(--round)`, label 14 px ink-2. This takes the place of leagues.

Detail dialog (from any seal or card): `role="dialog" aria-modal="true"`, centred card 420 px wide (full width minus 32 px narrow), seal 160 px, name `h2`, the rule sentence for the next tier (or "You have every level of this badge."), then a list of tiers: "Level {t}: {rule(n)}" with "Earned {date}" or "{n - value} to go"; one "Close" button (secondary); Escape closes; focus returns to the opener.

Wireframes:

```
Achievements, 1440 x 960
 [<]  Achievements                                   (o 12) (◔ 48 of 60 XP) (Level 4) (✪ 9)
      +--------------------------+ +--------------------------+ +---------------------------+
      | [4]  Level 4             | | (o)  12 day streak       | | Daily goal: 60 XP  Change |
      |      520 XP in all       | |      Longest: 21 days    | |  40 72 61 12 66 80 48     |
      |      [=======----]       | |      Rest days saved:    | |  ▆  █  ▇  ▂  █  █  ▆  -60 |
      |      180 XP to level 5   | |      ◆ ◆  2 of 2         | |  M  T  W  T  F  S  S      |
      +--------------------------+ +--------------------------+ +---------------------------+
      Letters                                                                  5 of 9 earned
      (ا و ي) (ب ت ث) (ج ح خ) (د ذ ر ز) (س ش ص ض) (ط ظ ع غ) (ف ق ك ل) (م ن ه) (أ ب ت)
       ا و ي   ب ت ث   ج ح خ   د ذ ر ز   س ش ص ض   ...                     All 28 letters
      Words and writing                                                        2 of 4 earned
      +-------------------------------------+ +-------------------------------------+
      | (seal) First words                  | | (seal) Words learned                |
      |        Earned 2 Dec 2026            | |        Level 2 of 5                 |
      |                                     | |        [=====-------] 120 of 250 words|
      +-------------------------------------+ +-------------------------------------+
      | (seal) Sentences written  ...       | | (seal) Write about it  Not yet ...  |
      Path ...  Habits ...  Personal records [Best day][Longest streak][Best run][Total XP]

Achievements, 390 x 844
 [<] Achievements                    (o 12) (◔)
 +----------------------------------+
 | [4] Level 4   520 XP in all       |
 | [=======----] 180 XP to level 5   |
 +----------------------------------+
 | (o) 12 day streak ...             |
 +----------------------------------+
 | Daily goal: 60 XP        Change   |
 | chart                             |
 +----------------------------------+
 Letters                5 of 9 earned
 (seal) (seal) (seal)
 (seal) (seal) (seal)
 (seal) (seal) (seal)
 Words and writing      2 of 4 earned
 +----------------------------------+
 | (seal) Words learned  Level 2 of 5|
 |        [=====----] 120 of 250     |
 +----------------------------------+
 ...
```

No sideways scroll at 390 px (e2e).

## 9. Settings additions

Section "Goals and motion" in `Settings.tsx`:
- "Daily goal": radio group (the four 3.3 choices as `.seg-block` buttons, each with its minutes note under it).
- "Motion": radio group "Full" and "Reduced", note "Reduced turns off confetti and moving celebrations. Your Windows setting for reduced motion also does this."

## 10. Contrast (WCAG formula, computed for every new pair)

Text, 4.5:1 needed (large text 3:1):

| Pair | Ratio | Where |
|---|---|---|
| ink `#1c2541` on sheet / paper / white | 14.67 / 13.45 / 15.10 | headings, numbers, pills |
| ink-2 `#4a5578` on sheet / paper / white | 7.13 / 6.54 / 7.34 | notes, quiet buttons, state lines |
| right-ink `#1c5737` on right-bg `#cdeed8` | 6.81 | CheckBar title, right option text, XP float |
| ink on right-bg | 12.10 | CheckBar detail |
| ink-2 on right-bg | 5.88 | (if a note sits there) |
| wrong-ink `#8a2a1f` on wrong-bg `#fbd9d2` | 6.56 | CheckBar title, wrong option text |
| ink on wrong-bg | 11.48 | CheckBar detail |
| ink on saffron `#e0a526` | 6.89 | saffron button, XP tile label, saffron seal glyph, combo chip, goal check |
| white on green `#2e7d4f` | 5.05 | First try tile label, green seal glyph, done node icon |
| white on ink | 15.10 | Time tile label, ink seal glyph |
| white on slate `#4a5578` | 7.34 | slate seal glyph |
| green on sheet | 4.90 | praise word (104 px) |
| `#7a5a10` on saffron-bg | 5.61 | existing card label |
| ink on saffron-bg | 13.31 | Today card text |

Non-text, 3:1 needed (focus, control edges, state indicators):

| Pair | Ratio | Where |
|---|---|---|
| focus ink on sheet / paper / white | 14.67 / 13.45 / 15.10 | every focus ring |
| tile-lip `#7a8f86` on paper / sheet / white | 3.07 / 3.34 / 3.44 | lip of every pressable white surface |
| saffron-lip `#9a6b12` on paper / sheet | 4.17 / 4.55 | saffron buttons, tiles, combo chip (the saffron face itself is 1.95 / 2.13, so the lip carries the edge) |
| ink-lip on paper | 16.51 | primary buttons |
| green-lip on right-bg; red-lip on wrong-bg | 6.81; 6.56 | right and wrong option edges |
| green on right-bg; red on wrong-bg (2 px borders) | 4.04; 4.13 | right and wrong option borders |
| green fill on track `#d9e4de` | 3.87 | every progress fill |
| green ring on white | 5.05 | goal ring |
| ink-3 drop outline on white | 3.63 | streak not yet today |
| ink-3 node border on sheet | 3.52 | not-started path node (existing) |
| ink-3 bars on white | 3.63 | days below goal in the 7-day chart |
| tier rhombus off: tile-lip inset on sheet | 3.34 | rhombi and rest-day marks |
| locked seal lip on sheet | 3.34 | locked seal edge (decorative; state is in text) |

Not required and noted: saffron rays and confetti (decorative), track `#d9e4de` on paper 1.16 (the fill, not the track, carries the value), disabled buttons (exempt).

## 11. Copy list (every new string)

Stats bar: "Your progress", "Streak: {n} days. Today counts.", "Streak: {n} days. Earn 10 XP today to keep it.", "No streak yet. Earn 10 XP today to start one.", "{xp} of {goal} XP", "{xp} of {goal}", "Daily goal: {xp} of {goal} XP today", "Daily goal met: {xp} of {goal} XP today", "Level {n}", "Level {n}, {k} XP to level {n+1}", "Badges: {n} earned", ", new".
Complete screen: "ممتاز", "أحسنت", "{title} complete", "XP earned", "First try", "Perfect", "Time", "Right first try", "Best run", "Sentences", "Daily goal", "{xp} of {goal} XP", "Goal met: {xp} of {goal} XP", "Back to lesson", "Practice again", "Keep writing", "Next: {part}", "Next lesson", "Continue", "Keep writing: {n} written", "To practice again", "Done", "Keep going".
Overlays: "New badge.", badge names and sentences (4.3), "See all badges", "Continue", "{k} more new badges are on your Achievements page.", "Level {n}", "You have {total} XP. Level {n+1} is at {xp}.", "{n} day streak", "Come back tomorrow to make it {n+1}.", "You earned a rest day. It keeps your streak if you miss a day.", "Rest days saved: {held} of 2.", "Last 7 days: {a} counted, {b} rest days, {c} missed".
Keep writing: "Keep writing", "Write from memory for as long as you like. Mistakes come back, and a new word joins every 8 items.", "Finish", "New word in {n}", "New word next", "{n} in a row", "+{n} XP", " {n} in a row, 2 bonus XP", "{n} written", "{n} day streak", "The path ends here. Writing does not.", "Keep writing, practice everything you have studied", "Go to practice".
Achievements: "Achievements", "Back", "Level {n}", "{total} XP in all", "{k} XP to level {n+1}", "{n} day streak", "Longest: {n} days", "Rest days saved: {held} of 2", "No streak yet", "Earn 10 XP today to start one.", "Daily goal: {goal} XP", "Change", "XP in the last 7 days: {list}", "Letters", "Words and writing", "Path", "Habits", "{k} of {n} earned", "All 28 letters", "Level {t} of {n}", "Earned {date}", "Not yet", "{v} of {n} {unit}", "Personal records", "Best day", "Longest streak", "Best run", "Total XP", "You have every level of this badge.", "{k} to go", "Close".
Settings: "Goals and motion", "Daily goal", "30 XP a day", "60 XP a day", "90 XP a day", "120 XP a day", "About 5 minutes", "About 10 minutes", "About 15 minutes", "About 20 minutes", "Motion", "Full", "Reduced", "Reduced turns off confetti and moving celebrations. Your Windows setting for reduced motion also does this."
Sentence case everywhere, counts with "of", no em dashes.

## 12. Files, classes, prototype

New files: `src/core/motion.ts`, `src/course/stats.ts`, `src/course/badges.ts`, `src/course/keep.ts`, `src/exercises/CompleteScreen.tsx`, `src/exercises/KeepRunner.tsx`, `src/screens/StatsBar.tsx`, `src/screens/Seal.tsx`, `src/screens/Celebrate.tsx`, `src/screens/confetti.ts`, `src/screens/Achievements.tsx`. Changed: `App.tsx` (routes `keep`, `achievements`; XP grants; overlay host; `justDone`), `Runner.tsx` (CompleteScreen, timer, width-based progress), `ui.tsx` (CheckBar classes only), `CoursePath.tsx`, `Home.tsx`, `LessonOverview.tsx`, `Settings.tsx`, `PenLab.tsx`, TO-18 `Compose.tsx`, `core/settings.ts`, `core/backup.ts`, `core/fonts.ts`, `styles.css`, `package.json` (`@fontsource/nunito`).

New classes: `stats-bar`, `is-compact`, `stat-pill`, `new-dot`, `page`, `done`, `done-word`, `done-underline`, `done-title`, `done-tiles`, `tile-stat`, `tile-stat-label`, `tile-stat-value`, `done-goal`, `goal-bar`, `goal-fill`, `goal-check`, `done-foot`, `celebrate`, `cel-stage`, `cel-splat`, `cel-dots`, `cel-shine`, `cel-rays`, `cel-h`, `cel-p`, `cel-tier`, `cel-actions`, `level-plate`, `week-strip`, `toast`, `confetti`, `seal`, `btn-saffron`, `keep-top`, `keep-meter`, `combo`, `keep-xp`, `keep-card`, `path-keep`, `is-just-done`, `ach`, `ach-sum`, `ach-bar`, `ach-bar-fill`, `badge-grid`, `badge-card`, `badge-name`, `letters-row`, `records`.

Prototype `baseline/img/TO-20/prototype.html` (opens from disk; hash `#complete`, `#badge`, `#badge-tier`, `#badge-part`, `#seals`; a Replay and a Reduced motion button at the bottom left; `?shot=1` hides them). Fonts embedded: Nunito 800 and 900 Latin, Noto Naskh Arabic 700. Screenshots (headless system Chrome, Playwright):

| File | What |
|---|---|
| `01-complete-1440-writing.png` | 520 ms: the praise word half written, right to left |
| `02-complete-1440-confetti.png` | 1450 ms: ink-dot confetti, tiles counting |
| `03-complete-1440-final.png` | final state |
| `04-complete-390-final.png` | phone, final; footer stacked, no sideways scroll (measured) |
| `05-complete-1440-reduced-100ms.png` | reduced motion at 100 ms: already final |
| `06-badge-letters-1440-impact.png` | 560 ms: stamp impact, splat ring and dots |
| `07-badge-letters-1440-final.png` | letter badge final |
| `08-badge-letters-390-final.png` | phone |
| `09-badge-tier-1440-final.png` | tiered badge (slate, level 2 of 5) with tier rhombi |
| `10-badge-part-1440-confetti.png` | Part Two (illuminated): rays and confetti |
| `11-badge-part-1440-final.png` | final |
| `12-badge-part-390-final.png` | phone |
| `13-badge-part-1440-reduced-100ms.png` | reduced motion: still rays, no confetti |
| `14-seals-1440.png` | every look and glyph type |

## 13. Research notes (structure only, no assets)

- Streak: one completed lesson extends it; separating the daily goal from the streak raised retention (blog.duolingo.com/improving-the-streak). Up to two freezes held; allowing two raised daily learners; an animation after extending and a bigger one on milestone days (blog.duolingo.com/how-duolingo-streak-builds-habit; blog.duolingo.com/streak-milestone-design-animation).
- XP: a lesson 20 XP plus a combo bonus of up to 5; practice 10 (duolingo.fandom.com/wiki/XP). XP was rebalanced to be proportionate to effort, and XP-only goals invite gaming (blog.duolingo.com/time-spent-learning-well).
- Daily goal tiers 1, 10, 20, 30, 50 XP (lingoly.io/change-duolingo-daily-goals).
- Achievements: awards with difficulty levels, plus personal records such as most XP in a day and longest streak (blog.duolingo.com/achievement-badges).
- Leagues: weekly, 10 tiers, optional (blog.duolingo.com/duolingo-leagues-leaderboards). Out for Qalam.
- Shape language: rounded buttons, "bold, bouncy, and bright" (blog.duolingo.com/shape-language-duolingos-art-style). Taken as structure; no Duolingo colours, characters, names, sounds or artwork are used.

## 14. Open points

1. `@fontsource/nunito` is a new runtime dependency (about 44 KB in the build). TO-18 and TO-19 forbid new dependencies for their own orders; TO-21 needs it approved. Fallback if refused: `--round` falls back to Segoe UI Variable Display at 700, and every size in this spec still fits (Segoe is narrower).
2. Backup v2: a file saved by this build is refused by older builds ("saved by a newer version"). Cal should update every copy before moving progress.
3. Words learned tier 5 (800) assumes the current 901 New words keys; if content shrinks below 800 the badge cannot reach level 5. A unit test should assert the top tier of `words` and `sentences` is at most 90% of the course's count.
4. This spec builds on TO-17 and TO-18 helpers that are not merged yet (`introOf`, `copyOf`, `recallOf`, `lessonWords`, `writable`, `taughtLetters`, `dayKey`, `studiedLessons`, `writablesOf`, `asMode`, `Compose.tsx`). If names change at integration, the behaviour here stands.
5. XP repeats on Practice again. Acceptable for one learner; if it ever matters, grant the finish bonus once per part per day.
