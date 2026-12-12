# MER-02 design spec v1.1: path, New words card, choose exercise

Seat 04 DESIGN. Program PATH. Supersedes v1 (round 1 IV&V FAIL fixed in v1.1; see reports/TO-04-report.md, "Fix round 1").

Purpose. One spec two engineers build from: the Course tab path, the New words intro card, and the choose exercise, inside Qalam's existing look.
Scope. Rulings R-02 (Qalam keeps its look), R-04 (module = book, unit = chapter, node = part, no locking), R-08 (New words nodes hold at most 8 words, so a unit has a variable number of nodes). Tokens come from `src/styles.css`; the only new token is none (v1's `#b8861a` is removed).
Limits. Segoe UI Variable is not installed on the build host, so label widths were measured in the fallback face. Row heights and fits in sections 1.3 and 1.10 were measured by injecting this spec's row CSS into the built app with real titles, not in Edge on the Surface. LessonOverview.tsx was read but is unchanged by this spec. No screen reader was run; the ARIA model follows the ARIA Authoring Practices toolbar and radio group patterns. The built app already overflows the page at 360px wide (document 419px, before this work); that is outside this spec.

Screenshots of the current build: `img/home-1440.png`, `img/home-390.png`, `img/lesson-overview-1440.png`, `img/lesson-part-1440.png`.

## 0. Requirements for ENGINEERING (behaviour that does not exist today)

These are requirements, not descriptions of current code. Each cites the file that must change.

- E1 Intro cards are not answers. `src/exercises/types.ts` gains `kind: 'intro'` and `kind: 'choose'`. `Runner` (Runner.tsx) must leave every `kind: 'intro'` exercise out of the first-try count and the total passed to `onFinish`/`recordPart` and `onResult`. The progress bar and the "3/24" counter still count every exercise (intro cards included) so the bar fills evenly. The summary "N of M right on the first try" counts graded exercises only. Intro cards write nothing to review.
- E2 No Back button on intro cards. Runner moves forward only and that stays.
- E3 `itemKey` (review.ts) gets a `choose` case: `choose|{variant}|{key}` where `{variant}` is `ar-en`, `en-ar` or `audio-ar` and `{key}` is the `VOCAB` key of the correct word. A first-try miss is recorded to review under that key.
- E4 A `choose` exercise stores the correct vocab key and three distractor vocab keys, fixed when the course is built (distractors prefer the same lesson, then the same module, similar length, never the same consonant skeleton as the answer). The Choose component shuffles the four options at render with a shuffle seeded from the exercise key, so the order is stable across re-renders and review replays.
- E5 No-voice fallback lives in the Choose component at render, not in the builder (voices arrive after the course loads, `useVoices`). If `variant` is `audio-ar` and no Arabic voice is available, render it as `ar-en` for the same key. The itemKey stays `choose|audio-ar|{key}`.
- E6 `CheckBar` (ui.tsx:191): add `.choose-opt` to the selector list in which a focused element makes the global Enter handler do nothing. No other CheckBar change: intro cards use the existing idle state with `canCheck` true, `checkLabel`, and no `onSkip` (the skip button only renders when `onSkip` is given).
- E7 Course data: `CourseModule` gains `unitLabel: string` ("Unit", "Lesson", "Chapter") and `short: string` (chip text). `CourseLesson.number` must equal the unit number printed in `titleAr` (a unit test compares the ordinal word to the number). Today `ab-u2` has `number: 1`; TO-09 adds Alif Baa unit 1 and renumbers, and the path must not ship before it.
- E8 `partsOf(lesson)` (course/index.ts:32) is the only source of nodes. A unit test asserts every lesson has at most 9 nodes (the largest row this layout supports).
- E9 Focus return uses `sessionStorage` key `qalam.path.focus`, value `{lessonId}:{partId}`, written by the path when a node is activated and read then removed by the Course tab on mount (section 1.7).
- E10 Intro autoplay goes through `src/audio/speech.ts`: `sayNow(written(key), entry(key).voc)` after the same 350 ms delay listen items use (WritingExercise.tsx:137). No new setting.

## 1. Course tab path

### 1.1 Structure and defaults

Inside `.sheet`, top to bottom:
1. Next callout card (replaces `.continue`, 1.5).
2. Review card (existing `ReviewCard`, unchanged).
3. Module jump chips.
4. One `section.path-module` per module, each with a banner and a list of units.

Default open: the module holding the next node. All others closed. A fully done module is closed. Open state is stored in `localStorage` key `qalam.path.open` (array of module ids); when the key is absent the default applies.

Unit label per module (from `CourseModule.unitLabel`): Alif Baa "Unit", First conversations "Lesson", Al-Kitaab Part One "Chapter", Part Two and Part Three "Lesson". The label and `lesson.number` form the unit name everywhere ("Chapter 4"): header, top card, node names.

### 1.2 Wireframe, 1440x960 (sheet content 818px wide)

```
+----------------------------------------------------------------------------+
| Pick up where you left off                                                 |
| Chapter 4, Food and drink: New words 2                  [Show on path] [Continue] |
+----------------------------------------------------------------------------+

 ( Letters )  ( Conversations )  ( Part One )  ( Part Two )  ( Part Three )

 v Module 3: Al-Kitaab Part One                              9 of 91 parts
   Follows Al-Kitaab Part One, chapters 1 to 13
   [=====------------------------------------------------]
 ----------------------------------------------------------------------------
   Chapter 4  Food and drink                                  الفصل الرابع
   34 words, 3 of 7 parts
   (v)----(v)----(*)----( )----( )----( )----( )
   New     New     New    Write   Drag   Listen  All
   words 1 words 2 words 3        and    and     together
                           ^                     
                        [Up next]
 ----------------------------------------------------------------------------
   Chapter 5  Daily life                                       الفصل الخامس
   ...
 > Module 4: Al-Kitaab Part Two                                0 of 56 parts
```

Track slots are fixed at 88px, left aligned, so node i sits at the same x in every row. A row of 9 nodes is 792px and fits 818px. Rows with fewer nodes leave empty space on the right. The longest supported row is 9 nodes (E8).

### 1.3 Unit row: one DOM tree, one grid

```
li.path-unit                          (class is-done when every node is done; grid none, block)
  header.path-unit-head               (grid)
    h3.path-unit-title                (grid area title)
      button.path-unit-title-btn      (the h3's only child; the h3 name is the button text)
        span.path-unit-label          "Chapter 4"
        span.path-unit-name           English title via <Mixed>
    span.path-unit-ar  lang="ar" aria-hidden="true"   (grid area ar)
    p.path-unit-meta                  (grid area meta) text "34 words, 3 of 7 parts"
  ol.path-track role="toolbar" aria-label="Chapter 4 parts"
    li.path-node-item (+ is-done, + is-next)
      button.path-node
      span.path-node-label
      span.path-next-tag              (next node only, aria-hidden)
```

Activating `path-unit-title-btn` opens the lesson overview, `course/{lessonId}`. Nodes open `course/{lessonId}/{partId}`.

CSS, 1440 (all values measured in the built app, see Limits):
- `.path-units {list-style:none; margin:0; padding:0}`
- `.path-unit {border-top:1px solid var(--rule); padding:16px 4px}`
- `.path-unit-head {display:grid; grid-template-columns:1fr 180px; grid-template-areas:"title ar" "meta ar"; column-gap:16px; align-items:center; min-height:56px}`
- `.path-unit-title {grid-area:title; margin:0; font:600 20px/1.4 var(--display)}` (20px matches `.set-title`)
- `.path-unit-title-btn {all:unset; cursor:pointer; display:flex; gap:10px; align-items:baseline; flex-wrap:wrap}` plus `.path-unit-title-btn:focus-visible {outline:3px solid var(--saffron); outline-offset:2px}`
- `.path-unit-label {font:600 14px/1.4 var(--ui); color:var(--ink-2)}`
- `.path-unit-ar {grid-area:ar; font:26px/1.35 var(--ar); text-align:right}`. The Arabic column is fixed at 180px: the longest current title, الدرس الحادي عشر, measures 177px at 26px.
- `.path-unit-meta {grid-area:meta; margin:0; font:14px/1.4 var(--ui); color:var(--ink-2)}`
- Row height measured at 1440: 191px (plus about 30px under the next node for the tag). One open module of 10 units is about 1900px, two screens. 45 units all open would be about 8600px, which is why other modules default closed.

Meta text: "{n} words, {done} of {total} parts" where `total = partsOf(lesson).length`; when `done == total`: "{n} words, all {total} parts done" in `--green`, weight 600 (4.90:1 on sheet).

### 1.4 Nodes and states

Track CSS: `.path-track {display:flex; list-style:none; margin:12px 0 0; padding:0}`; `.path-node-item {flex:none; width:88px; position:relative; display:flex; flex-direction:column; align-items:center}`. Connector: `.path-node-item + .path-node-item::before {content:''; position:absolute; top:23px; right:50%; width:100%; height:2px; background:var(--rule-strong)}` and `.path-node-item.is-done + .path-node-item.is-done::before {background:var(--green)}` (`is-done` sits on the `li`, not the button).

Node base: `.path-node {position:relative; z-index:1; width:48px; height:48px; padding:0; border-radius:50%; border:2px solid var(--ink-3); background:#fff; color:var(--ink-2); display:grid; place-items:center; cursor:pointer}`. Icon size: `.path-node svg {width:22px; height:22px}` (same override pattern as `.part-mark svg`, styles.css:1803).
Label: `.path-node-label {margin-top:6px; padding:0 4px; min-height:calc(2 * 1.3em); font:14px/1.3 var(--ui); color:var(--ink-2); text-align:center}`. Two lines are reserved, since "Drag and drop" and "Listen and write" wrap at 88px.

Part icons: New words = book, Write = `Icon.pen`, Drag and drop = grip, Listen and write = `Icon.speaker`, All together = star. Done shows `Icon.check` at 22px.

| State | Node | Label | Contrast |
|---|---|---|---|
| Not started | base: white fill, 2px `--ink-3` border, `--ink-2` icon | `--ink-2` | border 3.52:1 on sheet (needs 3:1); icon 7.34:1 on white |
| Next | `background:var(--saffron); border-color:var(--ink); color:var(--ink); box-shadow:0 4px 0 var(--ink), 0 0 0 3px var(--sheet), 0 0 0 5px var(--saffron)` | `--ink`, weight 600 | icon on saffron 6.89:1; border 14.67:1. The outer saffron ring is decoration only (2.13:1); the node is identified by ink border, tag and `aria-current`. |
| Done | `background:var(--green); border-color:var(--green); color:#fff` | `--green`, weight 600 | white on green 5.05:1; label 4.90:1 on sheet |
| Hover (not next, not done) | `background:#f6faf8` | unchanged | |
| Focus (all nodes) | `.path-node:focus-visible {outline:3px solid var(--ink); outline-offset:2px}`; next node `outline-offset:8px` to clear the ring | | ink on sheet 14.67:1 |
| Pressed | `transform:translateY(2px)` on every node; next node also `box-shadow:0 2px 0 var(--ink), 0 0 0 3px var(--sheet), 0 0 0 5px var(--saffron)` | | |

Never locked: every node is enabled. A done node reopens its part. Only one node in the whole course is next.

### 1.5 Next callout

1. Top card `.path-next`: same rules as `.continue` (padding 16px 20px, radius 14px, `--saffron-bg`, 1px `#ecd59a`; add `.path-next` to the `.continue` selectors). Label "Start here" (no progress at all) or "Pick up where you left off". Title: "{Chapter 4}, {title}: {part label}", for example "Unit 4, Hamza, numbers, د ذ ر ز: Write" (uses `<Mixed>`; the number rule is E7). Buttons: `.btn-quiet` "Show on path" and `.btn-primary` "Continue" (or "Start" when there is no progress). "Show on path" opens the module if closed, scrolls the node to center and focuses it. Label colour `#7a5a10` on saffron-bg is the existing `.continue-label` (5.3:1, kept).
   When `nextUp` returns nothing (every part done): label "Course complete", text "Every part is done.", one button "Go to practice" to `practice`; no "Show on path".
2. In-path tag `.path-next-tag`, one in the document, under the next node's label: `position:relative; margin-top:10px; background:var(--ink); color:#fff; border-radius:8px; padding:4px 10px; font:600 13px/1.3 var(--ui); white-space:nowrap`; `::before {content:''; position:absolute; top:-8px; left:50%; margin-left:-8px; border:8px solid transparent; border-top:0; border-bottom-color:var(--ink)}`. Text "Start here" when there is no progress anywhere, else "Up next". White on ink 15.10:1. `aria-hidden`, since the node name carries it.

### 1.6 Module banner, chips, collapse

Banner: `h2.path-module-title > button.path-module-toggle` (`aria-expanded`, `aria-controls="mod-{id}-units"`), full width, `display:flex; align-items:center; gap:10px; padding:14px 4px; background:none; border:0; text-align:left; cursor:pointer`. Contents: chevron (20px, rotates 90deg when open), "Module 3: Al-Kitaab Part One" (`font:700 22px/1.3 var(--display)`, the h2 default bold as today), then `.path-module-count` pushed right: `margin-left:auto; font:14px/1.4 var(--ui); color:var(--ink-2)` with text "{done} of {total} parts" or "All {total} parts done" (`--green`, 600). Complete module: a 24px green check before the title.
Below the banner, only when open: `.module-follows` (existing; change its colour to `--ink-2` so it meets 4.5:1) and `.module-summary`, then the progress bar `.path-bar {height:8px; border-radius:4px; background:var(--slot); margin:8px 0 4px}` with `.path-bar-fill {height:100%; border-radius:4px; background:var(--green); transform-origin:left; transform:scaleX(done/total)}`, `role="img" aria-label="{done} of {total} parts done"`. The units list is `ol.path-units#mod-{id}-units`, hidden when closed.

Chips: `div.path-jump role="group" aria-label="Jump to module"; display:flex; gap:8px; flex-wrap:wrap; margin:16px 0 4px`, existing `.chip` per module with `CourseModule.short`: "Letters", "Conversations", "Part One", "Part Two", "Part Three". Activating a chip opens the module, scrolls its banner to the top of the view and focuses the banner button. The chip of the module holding the next node gets `.path-chip-dot` (8px circle, `--saffron`, border 1px `--ink`, margin-right 6px).

### 1.7 Keyboard model and focus

- Tab order: tablist, next card buttons, review card, chips, then for each module its banner button; inside an open module, each unit contributes two stops: the title button, then its track (one stop per track, roving tabindex).
- Each track is a composite `role="toolbar"` (ARIA Authoring Practices toolbar pattern) with `aria-label="{Chapter 4} parts"`. Inside it: Left and Right Arrow move between nodes (no wrap), Home and End go to first and last node. Up, Down, Page Up and Page Down are not captured, so scrolling and screen-reader navigation keep their keys. Tab leaves the track.
- Roving tabindex: the node with `tabindex=0` is the last node focused in that row (in memory), else the next node if it is in this row, else the first node. All other nodes `tabindex=-1`.
- Enter or Space on a node opens it. Enter or Space on the unit title opens the overview. Enter or Space on a banner toggles it.
- Focus return (E9): when a node or title is activated the path writes `qalam.path.focus`. Course tab mount reads and removes the key, opens that module, and focuses the node (or the unit title button when the value has no part). The part runner exits to the lesson overview (App.tsx:93, unchanged); from there "Course" returns to the Course tab, where focus is restored. If no key exists, focus is not moved.
- Escape does nothing here.

### 1.8 ARIA and names

- `section.path-module aria-labelledby="mod-{id}"`.
- Unit heading: `h3` with the button; its accessible name is the visible text, for example "Chapter 4 Food and drink". The Arabic title is `aria-hidden`. The meta paragraph is read after the heading in DOM order.
- Node name, one pattern: `aria-label="{Chapter 4}, {part name}, {state}"`. Part name is "New words" when the unit has one New words node, else "New words {i} of {k}" ("New words 2 of 3"); other parts use their `PARTS` label ("Write", "Drag and drop", "Listen and write", "All together"). State is "not started", "done" or "up next". Examples: "Chapter 4, New words 2 of 3, up next"; "Chapter 4, Write, not started". The next node also has `aria-current="step"`.
- Visible labels follow the same rule shortened: "New words" when single, "New words 1", "New words 2" when several.
- Contrast: every new text is 4.5:1 or better on its background (recomputed with the WCAG formula): `--ink` on sheet 14.67; `--ink-2` on sheet 7.13, on paper 6.54, on saffron-bg 6.47, on white 7.34; `--green` on sheet 4.90; white on green 5.05; white on ink 15.10; ink on saffron 6.89. `--ink-3` is used only for non-text borders (3.52:1, above the 3:1 rule), never for text.
- No live region on open and close; state is on the button.

### 1.9 Motion

The chevron turn (150 ms) and the smooth scroll are the only motion. The global rule at styles.css:1118 already removes transitions and animations under `prefers-reduced-motion`; add `@media (prefers-reduced-motion: reduce) {.path-node:active, .choose-opt:active {transform:none}}` because the press translate is a transform the global rule does not stop. Scroll uses `behavior:'auto'` when `matchMedia('(prefers-reduced-motion: reduce)').matches`, else `'smooth'`. No pulsing.

### 1.10 Narrow (max-width 760px, matching the existing breakpoint at styles.css:1089)

- `.home` padding stays at the existing 24px 18px; `.sheet {padding:18px 14px}`.
- `.path-unit-head {grid-template-columns:1fr auto; grid-template-areas:"title ar" "meta meta"}`; `.path-unit-ar {font-size:22px}`.
- `.path-track {flex-wrap:wrap; row-gap:12px}`; `.path-node-item {width:70px}`; connectors hidden (`::before {display:none}`). Nodes stay 48px (at 360px wide the 70px slot leaves 22px spare).
- Measured: at 720px wide a 9-node row stays on one line (track 646px, 9 x 70 = 630); at 360px a 7-node row takes 2 lines (4 + 3) and a 9-node row 3 lines (4 + 4 + 1), row heights 343 to 473px.
- `.path-next` stacks (`flex-direction:column; align-items:stretch`), buttons full width. Chips: `flex-wrap:nowrap; overflow-x:auto`. Minimum supported width 360px.

## 2. New words intro card

Runs in the existing Runner (`runner-main`, `.ex`, `.ex-body`). A New words node is one lesson of at most 8 words: for each word an intro card, then graded `choose` checks (E1). Cards come first, in word order.

### 2.1 Wireframe, 1440x960 (column 620px, centred)

```
 [x]  [==========------------------------------------]   3/24

        New word 3 of 8

                    +--------------------------------+
                    |              كتاب               |   88px
                    |             كِتَابٌ              |   40px
                    |   [speaker]   kitābun           |
                    |           a book                |   28px
                    +--------------------------------+

                    | Example                           [speaker]
                    | هَذَا كِتَابٌ جَدِيدٌ.
                    | This is a new book.

 ------------------------------------------------------------
                                                    [ Next ]
```

Heading counts within the node: "New word {i} of {k}", where k is the number of intro cards in this node (at most 8).

### 2.2 Layout and CSS

- `.ex-intro .ex-body {max-width:620px; display:flex; flex-direction:column; gap:20px}`.
- Heading: existing `h2.ex-title` (26px, 700).
- `.intro-card {background:#fff; border:2px solid var(--tile-edge); border-bottom-width:4px; border-radius:18px; padding:28px 32px 24px; display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center}`.
- `.intro-ar {font:700 88px/1.35 var(--ar); color:var(--ink)}`, `lang="ar"`, `dir="rtl"`: the written form.
- `.intro-voc {font:400 40px/1.5 var(--ar); color:var(--ink-2)}`: the vowelled form; omitted when identical to the written form.
- `.intro-say {display:flex; align-items:center; gap:14px}`: the existing `SpeakButton` (`.icon-btn.speak`, 44px), then `.intro-tr {font:italic 20px/1.4 var(--ui); color:var(--ink-2)}` showing `tr` exactly as stored (lower case).
- `.intro-en {font:600 28px/1.3 var(--display); color:var(--ink); margin-top:6px}`.
- `.intro-eg` (only when the word has an example; otherwise the block is not rendered): `border-left:4px solid var(--saffron); background:var(--saffron-bg); border-radius:0 12px 12px 0; padding:14px 18px; display:grid; grid-template-columns:1fr auto; gap:4px 12px`. Label `.intro-eg-label` "Example": `font:600 14px/1.4 var(--ui); color:var(--ink-2)` (6.47:1 on saffron-bg). Arabic `font:32px/1.5 var(--ar)`, `dir="rtl"`; English `font:16px var(--ui); color:var(--ink-2)`; a second `SpeakButton` in the right column, label "Play the example sentence". The data field is `eg`/`egEn` on a vocab entry; it does not exist today (open point 1).
- Autoplay: E10. The card speaks the word 350 ms after it appears; replay is the speaker. No setting.
- No Arabic voice: `SpeakButton` keeps its current disabled state and title.

### 2.3 Footer

`CheckBar` idle, `canCheck` true, `checkLabel="Next"`, no `onSkip` (E6). On the last intro card of the node the label is "Start the check". Enter triggers it (the handler ignores Enter while focus is on `.icon-btn`). No Back (E2).

### 2.4 Accessibility

- `.intro-card role="group" aria-labelledby="intro-h"`; `h2#intro-h` is "New word 3 of 8".
- DOM and reading order: heading, Arabic (`lang="ar"`), vowelled form (`lang="ar"`), speaker ("Play audio"), transliteration (`lang="ar-Latn"`), English, example (Arabic `lang="ar"`, its speaker, English).
- On each card change focus moves to the heading (`tabIndex=-1`), so the change is announced.

### 2.5 Narrow

Card padding 20px 16px; `.intro-ar` 64px; `.intro-voc` 32px; `.intro-en` 24px; example becomes one column with its speaker beside the label.

## 3. Choose exercise

Fields: `variant: 'ar-en' | 'en-ar' | 'audio-ar'`, `answer` key and three distractor keys (E4). Order shuffled at render (E4). Four options.

### 3.1 Layout (1440x960)

```
 [x]  [==========------------------------------------]   9/24

        What does this word mean?                       <- h2.ex-title

                    +--------------+
                    |    كِتَابٌ     |   prompt card
                    |  [speaker]   |
                    +--------------+

              +---------------+  +---------------+
              | 1  a book     |  | 2  a pen      |
              +---------------+  +---------------+
              +---------------+  +---------------+
              | 3  a door     |  | 4  a school   |
              +---------------+  +---------------+

 ------------------------------------------------------------
 [Skip]                                             [ Check ]
```

CSS (all new rules; `.prompt-bubble` is not reused, it only sets flex and gap):
- `.ex-choose .ex-body {max-width:620px}`.
- `.choose-prompt {background:#fff; border:2px solid var(--tile-edge); border-bottom-width:4px; border-radius:16px; padding:20px 32px; margin:8px auto 24px; min-width:260px; display:flex; flex-direction:column; align-items:center; gap:8px}`. Arabic `.choose-prompt-ar {font:700 56px/1.4 var(--ar)}` (vowelled form); English `.choose-prompt-en {font:600 30px/1.3 var(--display)}`. Audio variant shows only `.icon-btn.speak.is-big {width:72px; height:72px; border-radius:20px}` with the speaker icon at 32px.
- `.choose-grid {display:grid; grid-template-columns:1fr 1fr; gap:14px}`.
- `.choose-opt {min-height:76px; padding:12px 18px; background:#fff; border:2px solid var(--tile-edge); border-bottom-width:4px; border-radius:14px; display:flex; align-items:center; justify-content:center; gap:12px; font:18px/1.4 var(--ui); color:var(--ink); cursor:pointer; text-align:center; transition:background-color .15s, border-color .15s, transform .06s}`; Arabic options `.is-ar {font:32px/1.4 var(--ar)}`, `dir="rtl"`.
- Keycaps `.choose-key {font:14px/1 var(--ui); color:var(--ink-2); border:1px solid var(--tile-edge); border-radius:6px; padding:3px 6px}` (7.34:1 on white), shown only when `.runner.has-keys` is set by the first keydown; never at 760px and under.

States:
| State | Values |
|---|---|
| Idle | as above; hover `background:#f6faf8` |
| Selected, before Check | `border-color:var(--ink); box-shadow:inset 0 0 0 2px var(--ink)`, no fill change |
| Correct, after Check | chosen option `background:var(--green-bg); border-color:var(--green); color:#1c5737` (7.10:1), check icon 20px (override as in 1.4) before the text |
| Wrong, after Check | chosen option `background:var(--red-bg); border-color:var(--red); color:#8a2a1f` (7.01:1), cross icon; the right option also gets the correct style; the other options `opacity:.55` |
| Graded | all options `aria-disabled="true"`, `pointer-events:none`; the `disabled` attribute is not used, so the focused option keeps focus |
| Focus | `outline:3px solid var(--saffron); outline-offset:2px` (existing) |
| Pressed | `transform:translateY(2px); border-bottom-width:2px` |

### 3.2 Variants

| Variant | Title (`h2.ex-title`) | Prompt card | Options |
|---|---|---|---|
| ar-en | "What does this word mean?" | vowelled Arabic and speaker | English glosses |
| en-ar | "Which word means '{English}'?" | English gloss, no speaker | Arabic, vowelled |
| audio-ar | "Which word did you hear?" | large speaker only, plays on mount (E10) | Arabic, vowelled |

Transliteration is never shown in options (the check tests reading). Fallback when no voice: E5.

### 3.3 Feedback through CheckBar

- Idle: `canCheck={selected !== null}`, `checkLabel="Check"`, `onSkip` ("Skip").
- Correct: `state="correct"`, `title="Correct"`, `detail` = "{Arabic} means {English}." with a `SpeakButton`.
- Wrong: `state="wrong"`, `title="Not quite"`, `detail` = "The answer is {correct option}. {Arabic} means {English}.", `wrongPrimary="continue"`, no `onRetry` (the answer is shown, retry would be guessing). A first-try miss records `choose|{variant}|{key}` (E3) and Runner re-queues it once with the existing note "Another try at one you missed."
- `CheckBar` already provides `role="status" aria-live="polite"` for the result.

### 3.4 Keyboard and ARIA, one rule set

- Container `role="radiogroup"`, `aria-labelledby` the visible title (`h2#choose-q`). This is the only group name; there is no separate label string.
- Options `role="radio"` with `aria-checked`; roving tabindex (selected option, else first, has 0). On mount focus the first option (not the speaker).
- Before Check: Arrow keys (Left, Up previous; Right, Down next; wrap) move and select; keys 1 to 4 select; Space selects; Enter selects the focused option if none is selected, and runs Check if an option is already selected.
- After Check: Enter on any option runs Continue (`onContinue`). Space does nothing. Choose's own `onKeyDown` handles all of this, which is why `.choose-opt` is in CheckBar's ignore list (E6). Continue is also reachable by Tab.
- After Check: the right option's `aria-label` is "{text}, correct answer"; a wrong chosen option's is "{text}, your answer, not correct". Set only after Check.
- Arabic options carry `lang="ar"`. The audio variant card contains visually hidden text "Audio question".

### 3.5 Reduced motion

Colour and icon only on a wrong answer, no shake. The global reduced-motion rule removes the transitions; the press translate is cancelled by the rule in 1.9.

### 3.6 Narrow (max-width 760px)

`.choose-grid` one column, gap 10px; `.choose-opt {min-height:64px}`; prompt Arabic 44px; audio speaker 64px. Footer is the existing CheckBar.

## 4. Copy list (every string)

Path: "Pick up where you left off", "Start here", "Continue", "Start", "Show on path", "Up next", "Course complete", "Every part is done.", "Go to practice", "Jump to module", "Module {n}: {title}", chips "Letters", "Conversations", "Part One", "Part Two", "Part Three", "{n} words", "{done} of {total} parts", "All {total} parts done", node states "not started", "done", "up next".
Part names: "New words" (or "New words 1", "New words 2" for several), "Write", "Drag and drop", "Listen and write", "All together" (the last four are `PARTS` in types.ts).
Unit labels: "Unit", "Lesson", "Chapter" from `CourseModule.unitLabel`.
Intro: "New word {i} of {k}", "Example", "Play audio", "Play the example sentence", "Next", "Start the check".
Choose: "What does this word mean?", "Which word means '{English}'?", "Which word did you hear?", "Check", "Skip", "Correct", "Not quite", "{Arabic} means {English}.", "The answer is {correct}. {Arabic} means {English}.", "{text}, correct answer", "{text}, your answer, not correct", "Another try at one you missed." (existing).
Part counts always use "of", never a slash. No em dashes.

## 5. Class names and code to add

Path: `path-next`, `path-jump`, `path-chip-dot`, `path-module`, `path-module-title`, `path-module-toggle`, `path-chevron`, `path-module-count`, `path-bar`, `path-bar-fill`, `path-units`, `path-unit` (+ `is-done`), `path-unit-head`, `path-unit-title`, `path-unit-title-btn`, `path-unit-label`, `path-unit-name`, `path-unit-ar`, `path-unit-meta`, `path-track`, `path-node-item` (+ `is-done`, `is-next`), `path-node`, `path-node-label`, `path-next-tag`.
Intro: `ex-intro`, `intro-card`, `intro-ar`, `intro-voc`, `intro-say`, `intro-tr`, `intro-en`, `intro-eg`, `intro-eg-label`.
Choose: `ex-choose`, `choose-prompt`, `choose-prompt-ar`, `choose-prompt-en`, `choose-grid`, `choose-opt` (+ `is-ar`, `is-selected`, `is-correct`, `is-wrong`, `is-dim`), `choose-key`, `icon-btn.speak.is-big`, `runner.has-keys`.
Reused unchanged: `sheet`, `tabs`, `tab`, `continue` (selector extended to `path-next`), `module-follows` (colour to `--ink-2`), `module-summary`, `chip`, `btn*`, `icon-btn`, `speak`, `runner`, `ex`, `ex-body`, `ex-title` (26px, 700), `ex-sub`, `checkbar*`, `retry-note`.
Retire from Home once the path ships: `lesson-row`, `lesson-num`, `lesson-progress` (used only in Home.tsx:121-131).

New icons in the `Icon` object (ui.tsx), 24 by 24 viewBox, `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`, width and height set by CSS:
- `book`: `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M6.5 17a2.5 2.5 0 0 0 0 5H20v-5"/>`
- `grip`: six circles, `r="1.3"` `fill="currentColor"` `stroke="none"`, at (9,6) (15,6) (9,12) (15,12) (9,18) (15,18)
- `star`: `<polygon points="12 3 14.8 9 21.3 9.8 16.5 14.2 17.8 20.7 12 17.4 6.2 20.7 7.5 14.2 2.7 9.8 9.2 9"/>`
- `chevron`: `<path d="M9 6l6 6-6 6"/>`
`Icon.check` is fixed at 26px (ui.tsx:85); size overrides come from `.path-node svg` (22px) and `.choose-opt svg` (20px).

## 6. Acceptance mapping and fit

1. States and callout: 1.4, 1.5.
2. Keyboard and screen reader: 1.7, 1.8, 2.4, 3.4.
3. Copy: section 4.
4. Fit: at 1440 the sheet content is 818px (`.home` max-width 940px, sheet padding 28px and 1px border); a 9-node row is 792px; 7- and 9-node rows measured with no overflow. Stacks at 760px and under (1.10, 2.5, 3.6); measured at 720 and 360.

## 7. Open points

1. The vocab entries have no example field; CONTENT seats decide whether to add `eg` and `egEn`. The block is omitted without it.
2. Distractor quality (E4) needs a unit test that no option shares the answer's consonant skeleton.
