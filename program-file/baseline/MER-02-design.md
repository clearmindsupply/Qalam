# MER-02 Design spec: path, New words card, choose exercise

Seat 04 DESIGN. Program PATH. Ruling R-02 (Qalam keeps its look) and R-04 (module = book, unit = chapter, node = part, no locking) apply.
Screenshots of the current build: `img/home-1440.png`, `img/home-390.png`, `img/lesson-overview-1440.png`, `img/lesson-part-1440.png`.

## 0. Plan and review

Plan. Colour: paper `#eef3ef`, sheet `#fbfcf9`, ink `#1c2541`, saffron `#e0a526` (the one accent, already means "this is where you are": tab edge, continue card), green `#2e7d4f` for done, red `#c0392b` for wrong only. Type: Segoe UI Variable for interface, Qalam Naskh for every Arabic string. Layout: a left-aligned vertical spine inside the existing 860px sheet, with each unit as a short row of five nodes, not a zigzag. Principle: the page is a notebook table of contents, so structure is ruled lines and a margin, not floating bubbles.

Review against the brief. First draft was a Duolingo zigzag of large round circles. That reads as a copy of another product, wastes vertical space (45 units x 5 nodes would be about 9000px), and fights the notebook look. Revised: each unit is one horizontal row (header on the left, five nodes in a line), so 45 units are about 45 rows. The memorable element is the "next node": one saffron-filled node with a ring and a callout tag, the only saturated thing on the page. Everything else stays paper, ink and rule green. Also dropped: numbered markers on nodes (parts are named, not ordered by digit; the unit number stays because units are a sequence), all-caps labels, gradients, shadows beyond the existing 3px button edge.

## 1. Course tab path

### 1.1 Structure

Top to bottom inside `.sheet`:
1. Next-node callout card (replaces `.continue`, same position, same saffron styling, see 1.5).
2. Review card (unchanged `ReviewCard`).
3. Module jump bar: a row of five chips, one per module, anchors to module sections.
4. One `section.module` per module. Each has a banner, a collapse toggle, and a list of units.

Default collapse: the module containing the next node is open; all others are closed. State is kept in `localStorage` key `qalam.path.open` (array of module ids), falling back to the rule above. A module with every part done shows "Done" in its banner and starts closed.

### 1.2 Wireframe, 1440x960 (sheet 860px wide, content 804px)

```
+--------------------------------------------------------------+
| [saffron] Pick up where you left off                          |
|           Chapter 3, Hamza and numbers: Write      [Continue] |
+--------------------------------------------------------------+
 ( Letters and sounds ) ( First conversations ) ( Part One ) ( Part Two ) ( Part Three )   <- chips

 v  Module 1: Letters and sounds                     9 of 45 parts
    Follows the letter order of Alif Baa, units 2 to 10
    [=====-----------------------------]  progress bar
 ------------------------------------------------------------
  Unit 2        Long vowels and ب ت ث          الوحدة الثانية
  18 words      (v)---(v)---(v)---(v)---(v)
                New   Write Drag  Listen All
 ------------------------------------------------------------
  Unit 3        ج ح خ                         الوحدة الثالثة
  18 words      (v)---(v)---(*)---( )---( )
                                 ^ [Next: Drag and drop]
 ------------------------------------------------------------
 >  Module 2: First conversations                    0 of 25 parts
 >  Module 3: Al-Kitaab Part One                     0 of 65 parts
```

Unit row is a two-column grid: 220px text column, then the node track. Node labels sit under nodes (14px) so no hover is needed on a pen.

### 1.3 Unit header

Content, in order: "Unit N" (sequence number, 14px, 600, `--ink-3`), English title (`.set-title`, 18px, 600, may contain Arabic via `Mixed`), Arabic title (`--ar`, 26px, right edge of row, `aria-hidden`), "18 words" (14px `--ink-3`), progress as text "3 of 5 parts" (14px; turns `--green` 600 when 5 of 5). The word "Unit" is used for every module in the UI. For Al-Kitaab modules the unit title may add "Chapter N" in module `follows`; the unit number and label stay the same so the path vocabulary is uniform.

Row CSS: `.path-unit {display:grid; grid-template-columns:220px 1fr auto; align-items:center; gap:16px; padding:16px 4px; border-top:1px solid var(--rule);}`. Arabic title in third column, `font:26px/1.35 var(--ar)`, `min-width:140px`, right aligned.

### 1.4 Nodes and states

Node = button, 48x48 (touch target, above the 44 floor), `border-radius:50%`, `border:2px solid`, `font-family:var(--display)`, icon 22px inside. Track: `.path-track {display:flex; gap:0; list-style:none; margin:0; padding:0}`; each `li` is `flex:1; display:flex; flex-direction:column; align-items:center; position:relative; min-width:0`. A connector, `li + li::before`, is `position:absolute; top:24px; right:50%; width:100%; height:2px; background:var(--rule-strong); z-index:0`, nodes get `position:relative; z-index:1`. Connector between two done nodes is `var(--green)`; every other connector stays `--rule-strong`.

Part icons (inline SVG via `Icon`, stroke 2, currentColor): New words = book/cards, Write = pen (`Icon.pen`), Drag and drop = grip, Listen and write = speaker (`Icon.speaker`), All together = star. Done replaces the icon with `Icon.check`.

| State | When | Background | Border | Icon colour | Extra |
|---|---|---|---|---|---|
| Not started | no progress, not next | `#fff` | `2px solid var(--rule-strong)` | `var(--ink-2)` | none |
| Next | first undone part in course order, one per course | `var(--saffron)` | `2px solid #b8861a` | `var(--ink)` | `box-shadow:0 0 0 6px var(--saffron-bg)`, `box-shadow` bottom edge `0 4px 0 #b8861a` (matches button depth); label bold |
| Done | part in `progress` | `var(--green)` | `2px solid var(--green)` | `#fff` | label `--green` |
| Hover (all) | pointer | add `background:#f6faf8` (not on next or done) | | | no transform |
| Focus | keyboard | existing `:focus-visible` 3px saffron outline, offset 2px; on the next node use offset 9px to clear the ring | | | |
| Pressed | | `transform:translateY(2px)`, drop the 4px edge to 2px | | | same as `.btn-primary:active` |

Labels under nodes: `font:14px/1.3 var(--ui); color:var(--ink-2); margin-top:6px; text-align:center`. Next label `color:var(--ink); font-weight:600`.
Never locked: every node is enabled and opens `course/<lessonId>/<part>`. Opening the unit title row (not a node) goes to the existing lesson overview `course/<lessonId>`.

### 1.5 Next-node callout

Two places, both for the same node.
1. Top card `.path-next`: reuse the `.continue` rules exactly (padding 16px 20px, radius 14px, `--saffron-bg`, 1px `#ecd59a`). Label "Pick up where you left off" or "Start here" (existing copy). Title line: "Unit 3, ج ح خ: Drag and drop". Button "Continue" or "Start" jumps straight into the exercise. A second quiet button "Show on path" (`.btn-quiet`) opens the module if collapsed, scrolls the node into view (`scrollIntoView({block:'center'})`, `behavior:'auto'` under reduced motion else `'smooth'`) and focuses it.
2. In-path tag `.path-next-tag`, under the next node's label, only one in the document: `background:var(--ink); color:#fff; border-radius:8px; padding:4px 10px; font:600 13px/1.3 var(--ui); margin-top:6px; white-space:nowrap`, with a 8px CSS triangle on top (`::before`, border-bottom `8px solid var(--ink)`). Text: "Start here" if no progress at all, else "Up next". The tag is `aria-hidden`; the node's accessible name carries the information.

### 1.6 Module banner and collapse

Banner is a `h2` containing a full-width `button` (`aria-expanded`, `aria-controls="mod-<id>-units"`). Visual: row, `padding:14px 4px`, chevron 20px (`Icon` chevron, rotates 90deg when open, `transition:transform .15s`), "Module 3: Al-Kitaab Part One" at 22px display 600 (existing `.module-head h2`), right side "9 of 65 parts" 14px `--ink-3`. Under it, `.module-follows` and `.module-summary` stay as today (shown only when open). Progress bar: `.path-bar {height:8px; border-radius:4px; background:var(--slot); margin:8px 0 4px}` with `.path-bar-fill {height:100%; border-radius:4px; background:var(--green); transform-origin:left; transform:scaleX(n)}`; `role="img" aria-label="9 of 65 parts done"`. Closed module shows the banner only (60px), so the 5 modules collapsed fit in 400px.
Complete module: counter reads "All 65 parts done" in `--green` 600, with a 24px green check before the title.

Module jump chips: existing `.chip`, in a `role="group" aria-label="Jump to module"` row, `display:flex; gap:8px; flex-wrap:wrap; margin:16px 0 4px`. Chip text is the short title ("Letters", "Conversations", "Part One", "Part Two", "Part Three"). Activating opens the module, scrolls to its banner and focuses the banner button. Chip with the next node carries a saffron dot: `::before` 8px circle `var(--saffron)`, margin-right 6px.

Scale: 45 units x about 96px = 4300px if all open. With only one module open (about 10 units, 960px) the page is about 2 screens. This is the reason for the default collapse.

### 1.7 Keyboard model

- Tab order: tablist, next card buttons, review, chips, then module banner buttons; inside an open module, the track is a single tab stop per unit row (roving tabindex): Tab enters the first row's track on the next node if in this unit, else on the first undone node, else first node.
- Within a track: Left and Right Arrow move between nodes (Left/Right swap in RTL is not needed, the track is LTR). Home and End go to first and last node of the unit. Up and Down Arrow move to the same position in the previous or next unit (skips collapsed modules, crosses open module borders). Enter or Space opens the node. Page Up and Page Down jump 5 units.
- Module banner button: Enter or Space toggles. Arrow Up and Down are not captured there, Tab moves on.
- Unit title is a separate button, a normal tab stop, opens the overview.
- On return from an exercise to the Course tab, focus goes to the node just left (route state `focus=<lessonId>:<part>`), falling back to the next node.
- Escape does nothing here.

### 1.8 ARIA

- Module section: `<section aria-labelledby="mod-<id>">`; banner button `aria-expanded`, `aria-controls`.
- Units: `<ol class="path-units" aria-label="Units in module 3">`; each `<li class="path-unit">` contains a `<h3>` unit heading ("Unit 3, ج ح خ, 18 words, 3 of 5 parts done") and `<ol class="path-track" aria-label="Unit 3 parts">`.
- Node: `<button aria-label="Unit 3, Drag and drop, up next">`. State words, exactly: "not started", "done", "up next". Pattern `aria-label="Unit {n}, {part label}, {state}"`. Use `aria-current="step"` on the next node.
- Arabic title and decorative glyph: `lang="ar"`, `aria-hidden="true"` (as today); the English title carries the name.
- Progress bar `role="img"` with label. Counters are text, so they are read in the banner button.
- Live region: none needed; on module open or close no announcement (state is on the button).
- Contrast: ink on saffron 8.4:1; white on green 5.3:1; `--ink-3` text only at 14px on sheet at 3.9:1 (existing use; raise to `--ink-2` for the "N words" text to stay at 7:1).

### 1.9 Reduced motion and motion

Only motion: chevron rotate (150ms), scroll to next node, button press translate. Add `@media (prefers-reduced-motion: reduce){ .path-chevron{transition:none} .path-node{transition:none} }` and use `behavior:'auto'` when `matchMedia('(prefers-reduced-motion: reduce)').matches`. No pulsing on the next node.

### 1.10 Narrow (under 600px)

`.home` padding 20px 14px; sheet padding 18px 14px. Unit row becomes a stack: `grid-template-columns:1fr auto` for title and Arabic title on line one, words and progress on line two, then the track full width on line three. Nodes shrink to 44px, `li` keeps `flex:1`, labels drop to 12px and may wrap to two lines ("Drag and drop", "Listen and write" wrap at 360px). Chips scroll horizontally: `flex-wrap:nowrap; overflow-x:auto`. The `.path-next` card stacks (`flex-direction:column; align-items:stretch`), button full width. Minimum supported width 360px.

## 2. New words intro card

Runs inside the existing Runner (`runner-main`, `.ex`, `.ex-body`). One card per word, a progress bar counting cards plus checks as today. Part id `words`, label "New words", Arabic title for the node tooltip none. Continue is the card's Next.

### 2.1 Wireframe, 1440x960 (content column 620px, centred like `.ex-body`)

```
 [x]  [==========------------------------------------]   3/24

        New word 3 of 18

                    +--------------------------------+
                    |                                |
                    |              كتاب               |   Arabic, 88px
                    |             كِتَابٌ              |   vowelled, 40px
                    |                                |
                    |   [speaker]   kitāb            |
                    |                                |
                    |           a book               |   English, 28px
                    +--------------------------------+

                    Example
                    هَذَا كِتَابٌ جَدِيدٌ.     [speaker]
                    This is a new book.

 ------------------------------------------------------------
 (left empty)                                       [ Next ]
```

### 2.2 Layout and CSS

- `.ex-intro .ex-body {max-width:620px; display:flex; flex-direction:column; gap:20px}`.
- Heading `h2.ex-title` (existing 24ish) text: "New word 3 of 18". Existing `.ex-title` keeps its size.
- Card `.intro-card`: `background:#fff; border:2px solid var(--tile-edge); border-bottom-width:4px; border-radius:18px; padding:28px 32px 24px; display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center`. Same edge as `.tile`.
- `.intro-ar`: written form without vowels, `font:700 88px/1.35 var(--ar); color:var(--ink)`. Dir rtl, `lang="ar"`.
- `.intro-voc`: vowelled form, `font:400 40px/1.5 var(--ar); color:var(--ink-2)`. Omitted when identical to the written form (letters, loanwords with no marks).
- `.intro-say` row: `display:flex; align-items:center; gap:14px`. Speaker is the existing `SpeakButton` (`.icon-btn.speak`, 44px). Transliteration `.intro-tr`: `font:italic 20px/1.4 var(--ui); color:var(--ink-2)`; sentence case, with the macron letters from the vocab `tr` field.
- `.intro-en`: `font:600 28px/1.3 var(--display); color:var(--ink); margin-top:6px`.
- Divider between Arabic block and English is none, spacing only.
- Example `.intro-eg` (only if the word has a `sentence`/example field; otherwise omitted, no placeholder): `border-left:4px solid var(--saffron); background:var(--saffron-bg); border-radius:0 12px 12px 0; padding:14px 18px; display:grid; grid-template-columns:1fr auto; gap:4px 12px`. Label "Example" 14px 600 `--ink-3` at top (a real label of content, kept). Arabic `font:32px/1.5 var(--ar)`, `dir=rtl`, right-aligned; English `font:16px var(--ui); color:var(--ink-2)`; second speaker button in the right column.
- Autoplay: the word is spoken once when the card appears, only if the learner has pressed any button in this session (browser policy) and the setting "Play audio automatically" is on, default on. Otherwise not. Replay is the speaker.
- Disabled speaker (no Arabic voice): existing `SpeakButton` behaviour and title.

### 2.3 Footer

Use a stripped checkbar: `CheckBar` in state `idle` with `canCheck`, `checkLabel="Next"`, `onCheck=advance`, no Skip. On the last card the label is "Start the check". Enter triggers it (existing behaviour; Enter is ignored while focus is on `.icon-btn`). Back: a quiet "Back" button (`onSkip` slot, label "Back") on cards 2 and later, so the learner can revisit a card. Intro cards are not graded and not written to review.

### 2.4 Accessibility

`.intro-card` is `role="group" aria-labelledby="intro-h"` where `h2#intro-h` is "New word 3 of 18". Reading order: heading, Arabic (`lang="ar"`), vowelled (`lang="ar"`, `aria-label` omitted, screen readers read the marks), transliteration (`lang="en"` is wrong for it, mark `lang="ar-Latn"`), English, speaker, example. Focus moves to the heading (`tabIndex=-1`) on each card change; the heading change is announced because focus moved. Speaker label: "Play audio" (existing); the example speaker "Play the example sentence".

### 2.5 Narrow

Card padding 20px 16px; `.intro-ar` 64px; `.intro-voc` 32px; `.intro-en` 24px; example becomes one column, speaker beside the label.

## 3. Choose exercise

Exercise kind `choose` with a field `variant: 'ar-en' | 'en-ar' | 'audio-ar'`, `options: 4`, `answer` index. Options are four distinct words from the same lesson or module (distractors prefer the same part of speech and similar length); the order is shuffled once per exercise, not on re-render.

### 3.1 Shared layout (1440x960)

```
 [x]  [==========------------------------------------]   9/24

        What does this word mean?                       <- ex-title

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

Numbers 1 to 4 on options are a keyboard shortcut hint and are the one place numbers are used (they name keys, so they are information). Show them as small 14px `--ink-3` keycaps only when a physical keyboard has been used (class `.has-keys` on `.runner`, set on first keydown); hidden for touch and pen.

CSS.
- `.ex-choose .ex-body {max-width:620px}`.
- `.choose-prompt`: reuse `.prompt-bubble` look: `background:#fff; border:2px solid var(--tile-edge); border-bottom-width:4px; border-radius:16px; padding:20px 32px; margin:8px auto 24px; min-width:260px; display:flex; flex-direction:column; align-items:center; gap:8px`. Arabic text `font:700 56px/1.4 var(--ar)` (the vowelled form, since `say` uses it); English prompt text `font:600 30px/1.3 var(--display)`; audio variant shows only a 72px speaker button (`.icon-btn.speak.is-big`, 72x72, radius 20px, icon 32px).
- `.choose-grid`: `display:grid; grid-template-columns:1fr 1fr; gap:14px`.
- `.choose-opt` (radio button): `min-height:76px; padding:12px 18px; background:#fff; border:2px solid var(--tile-edge); border-bottom-width:4px; border-radius:14px; display:flex; align-items:center; justify-content:center; gap:12px; font:18px/1.4 var(--ui); color:var(--ink); cursor:pointer; text-align:center`. Arabic options: `.choose-opt.is-ar` with `font:32px/1.4 var(--ar); dir=rtl`, same box.
- States:
  - Idle: as above. Hover `background:#f6faf8`.
  - Selected (before Check): `border-color:var(--ink); background:#fff; box-shadow:0 0 0 2px var(--ink) inset`; no colour change, so selection is not confused with right or wrong.
  - Correct (after Check): chosen option `background:var(--green-bg); border-color:var(--green); color:#14532d`, check icon 20px at start.
  - Wrong (after Check): chosen option `background:var(--red-bg); border-color:var(--red); color:#7a1d12`, cross icon; and the right option gets the correct style so the learner sees the answer. Other options `opacity:.55`.
  - Locked after Check: all options `disabled`-like (`aria-disabled`, `pointer-events:none`); not `disabled` attribute, so the focused option keeps focus and reads.
  - Focus: existing saffron outline, offset 2px.
- Pressed: `translateY(2px); border-bottom-width:2px`.

### 3.2 Variant copy

| Variant | Prompt title (`ex-title`) | Prompt card | Options | Aria group label |
|---|---|---|---|---|
| ar-en | "What does this word mean?" | vowelled Arabic plus speaker | English glosses | "Meaning of {arabic}" is avoided (it reads the answer language); use "Choose the meaning" |
| en-ar | "Which word means '{English}'?" | English gloss, no speaker | Arabic (vowelled) | "Choose the Arabic word" |
| audio-ar | "Which word did you hear?" | big speaker, no text | Arabic (vowelled) | "Choose the word you heard" |

Audio variant plays the word on mount (same autoplay rule as 2.2) and on the speaker; replay is unlimited. If no Arabic voice is installed the audio variant must not be generated at runtime: the builder drops it and uses ar-en instead (the speaker is disabled today in that case). Option transliteration is not shown, by design (tests reading, not romanisation); en-ar options show the vowelled form only.

### 3.3 Feedback through CheckBar

- Idle: `CheckBar state="idle" canCheck={selected!==null} checkLabel="Check"`, `onSkip` shown ("Skip"), `onCheck` grades.
- Correct: `state="correct"`, `title="Correct"`, `detail` shows the pair: Arabic and English, e.g. "كِتَابٌ means a book." (`Mixed`). Continue.
- Wrong: `state="wrong"`, `title="Not quite"`, `detail` "The answer is {correct option}. {Arabic} means {English}." `wrongPrimary="continue"`, `onRetry` omitted (the right answer is already shown; a retry would be guessing among three). The item is recorded to review via `itemKey` on a first-try miss, exactly as other kinds (and re-queued once per Runner's `retry` rule with the note "Another try at one you missed.").
- Speak the correct Arabic word after grading (`SpeakButton` inside `detail`, label "Play audio").
- `CheckBar` already provides `role="status" aria-live="polite"` for the result; no extra live region.
- Enter: with an option focused, Enter or Space selects (button semantics; CheckBar ignores Enter on `.icon-btn, .tile`, so add `.choose-opt` to its ignore selector, listed in the class table). With no selection, Enter does nothing. After a selection, pressing Enter again while focus is on the option would re-select; so Check is reached by Tab or by the global Enter only when focus is not on an option: therefore on selection, move focus nowhere (stay), and offer the `Check` shortcut as Ctrl+Enter is unnecessary. Decision: Enter on a focused option selects it and, if already selected, triggers Check (handled in `Choose`'s own `onKeyDown`).

### 3.4 Keyboard and ARIA

- Container `role="radiogroup" aria-labelledby="choose-q"` (the `h2.ex-title`). Options `role="radio" aria-checked`. Roving tabindex: the selected option, else the first, is `tabIndex=0`.
- Arrow keys (Left/Up previous, Right/Down next, wrapping) move focus and select (native radio behaviour). Keys 1 to 4 select that option. Space selects. Enter selects, or checks if already selected.
- After grading, options are `aria-disabled="true"`; the correct one has `aria-label` "{text}, correct answer" and the chosen wrong one "{text}, your answer, not correct". This text is set only after Check.
- Arabic options carry `lang="ar"`; English options none.
- Audio variant speaker: `aria-label="Play audio"`; the card has a visually hidden text "Audio question" so the group is named.
- Focus on mount: the first option (not the speaker), so keyboard users start choosing at once; heading is read via `aria-labelledby`.

### 3.5 Reduced motion

Only `transition: background-color .15s, border-color .15s, transform .06s` as for `.tile` and `.btn`. In reduced motion set `transition:none` and no pressed translate. No shake on wrong answers, colour and icon only.

### 3.6 Narrow (under 600px)

`.choose-grid` one column, gap 10px; `.choose-opt {min-height:64px}`; prompt Arabic 44px; audio speaker 64px. The CheckBar is the existing sticky footer. Keycaps never shown at this width.

## 4. Copy list

Path: "Pick up where you left off", "Start here", "Continue", "Start", "Show on path", "Up next", "Jump to module", "Unit 3", "18 words", "3 of 5 parts", "All 5 parts done", "9 of 65 parts", "All 65 parts done", part labels "New words", "Write", "Drag and drop", "Listen and write", "All together", node states "not started", "done", "up next". Existing `PARTS` labels for the last four stay as in `types.ts`; if they differ, the code wins and this list is updated.
Module chips: "Letters", "Conversations", "Part One", "Part Two", "Part Three".
Intro: "New word 3 of 18", "Example", "Play audio", "Play the example sentence", "Next", "Start the check", "Back".
Choose: "What does this word mean?", "Which word means '{English}'?", "Which word did you hear?", "Choose the meaning", "Choose the Arabic word", "Choose the word you heard", "Check", "Skip", "Correct", "Not quite", "{ar} means {en}.", "The answer is {correct}. {ar} means {en}.", "Another try at one you missed." (existing).
Part progress text uses "of", never a slash. No em dashes anywhere.

## 5. Class names to add

Path: `path-next`, `path-next-actions`, `path-jump`, `path-chip-dot`, `path-module`, `path-module-toggle`, `path-chevron`, `path-module-count`, `path-bar`, `path-bar-fill`, `path-units`, `path-unit`, `path-unit-text`, `path-unit-num`, `path-unit-words`, `path-unit-progress`, `path-unit-title-btn`, `path-track`, `path-node` (modifiers `is-next`, `is-done`), `path-node-label`, `path-next-tag`.
Intro: `ex-intro`, `intro-card`, `intro-ar`, `intro-voc`, `intro-say`, `intro-tr`, `intro-en`, `intro-eg`, `intro-eg-label`.
Choose: `ex-choose`, `choose-prompt`, `choose-prompt-ar`, `choose-prompt-en`, `choose-grid`, `choose-opt` (modifiers `is-ar`, `is-selected`, `is-correct`, `is-wrong`, `is-dim`), `choose-key`, `icon-btn.speak.is-big`, `runner.has-keys`.
Reused unchanged: `sheet`, `tabs`, `tab`, `continue` (rules copied to `path-next`, or add `path-next` to the `.continue` selector), `module`, `module-follows`, `module-summary`, `chip`, `btn*`, `icon-btn`, `speak`, `runner`, `ex`, `ex-body`, `ex-title`, `ex-sub`, `prompt-bubble`, `checkbar*`, `retry-note`.
Retire after the path ships: `lesson-row`, `lesson-num`, `lesson-progress` on Home (still used by nothing else; confirm by grep).
CheckBar change: add `.choose-opt` to the Enter-ignore selector in `src/exercises/ui.tsx`.

## 6. Acceptance mapping

1. Node states (4 plus hover, focus, pressed) and the callout (top card and tag): 1.4, 1.5.
2. Keyboard and screen reader: 1.7, 1.8, 2.4, 3.4.
3. Copy: section 4.
4. 1440x960: unit rows fit 804px (220 + 5 x 64 nodes + 16 gaps + 140 Arabic); under 600px: 1.10, 2.5, 3.6.

## 7. Open points for engineers

- Intro card example sentence needs a data field; the vocab entries (`voc`, `tr`, `en`) have none today. Show the block only when present; the CONTENT seats decide whether to add `eg` and `egEn`.
- Distractor choice for `choose` should avoid near-homographs (same consonants) in `en-ar` and `audio-ar`, otherwise the check is unfair.
