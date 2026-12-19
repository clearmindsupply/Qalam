# Council review 1: Course path and New words flow

Blind review for program PATH. Build under review: `/home/claude/wt/REVIEW/dist/index.html` (detached at d20027d, "Merge branch 'wt/INT' into feat/full-course"). Opened in headless Chrome (system Chrome, Playwright) at 1440x960 and 390x844, plus 720x960 to stand in for the Surface snapped to half screen. Speech was faked with an Arabic voice so the hearing checks ran as on the Surface. Screenshots are in `img/council-1/`.

Severity scale: Critical blocks release or breaks the owner's stated priority. High does real harm to learning or use and should be fixed before acceptance. Medium is noticeable and should be fixed soon. Low is polish.

## Verdicts

| Artifact | Verdict | Critical | High | Medium | Low |
| --- | --- | --- | --- | --- | --- |
| A. Course tab path | Accept with fixes | 0 | 0 | 2 | 6 |
| B. New words flow | Accept with fixes; B1 gates release | 1 | 0 | 3 | 4 |
| Total | | 1 | 0 | 5 | 10 |

## A. Course tab path

### What works

- The hierarchy reads at a glance on the Surface: the saffron next card, then module chips, then module, chapter, and part nodes. The next node is the only saffron node on the page, has an ink edge and an "Up next" tag, and "Show on path" scrolls to it and focuses it (A-wide-05).
- It fits the app's look. It uses sheet and paper, ink text, saffron for "you are here", green for done, and the same 3D button language as the rest of Qalam. The Arabic chapter labels (R-25) give each row an anchor.
- Nothing is locked (R-04). Modules collapse, the open state is saved, and focus comes back to the node you left.
- Accessibility is solid. Each row is a toolbar with a roving tab stop and arrow, Home and End keys. Node names read "Part One, Chapter 2, Listen and write, up next". Focus rings are ink at 3px, and node borders are 3.5:1 against the sheet. Reduced motion is respected.
- Copy is plain, sentence case, and has no em dashes ("Pick up where you left off", "12 of 91 parts", "All 55 parts done").
- A fresh learner's first node is Write (A-wide-01), so the course opens with the pen.

### Improvements, ranked

**A1. Medium. Pen work is invisible on the path.** In every Al-Kitaab chapter the row reads book, book, book, pen, grip, speaker, star (A-wide-05). Only Write shows a pen. Listen and write is mostly pen work but shows a speaker, and All together shows a star. On the screen the owner uses most, the course looks like it is mostly tapping and reading.
Fix: give every node whose part contains a `write` exercise a small pen badge (16px, ink on saffron, bottom-right of the 48px node). Work it out from the part's exercises, not from the part id, so New words nodes pick it up automatically once B1 lands. Add "with writing" to `nodeAriaLabel` for those nodes.

**A2. Medium. The chapter page (the conversation) has no visible way in from the path.** The only control is the unit title, a text button 29px tall (`.path-unit-title-btn`, `all: unset`) that shows an underline on hover only. With a pen or a finger there is no hover, so nothing says it can be tapped (A-wide-08 shows what it opens). Learners do land on that page when they close a part, so it is not lost, but from the path the chapter's core text is hidden.
Fix: add a visible secondary control to each `path-unit-head`, such as a 44px quiet button labelled "Conversation" with a book-open icon, that goes to `course/<lesson>`. Keep the title button too.

**A3. Low. "New words 1" breaks with the numeral alone on the second line** in 88px slots (A-wide-04, A-wide-05). Every chapter row in Parts One to Three shows it.
Fix: set `white-space: nowrap` on `.path-node-label` and drop it to 13px with no side padding. "New words 4", the longest New words label, fits in 88px.

**A4. Low. In letters units, the word count does not match the parts.** Unit 1 says "12 words, 0 of 4 parts" but has no New words node, because R-30 filters every word out. The count comes from `l.words.length`, not from what is drilled.
Fix: in `PathUnit`, count `lessonWords(lesson, module)`, and leave out the words clause when it is zero.

**A5. Low. Module chips.** They are 40px tall, below the 44px floor the app's own quiet buttons use. The saffron dot that marks the current module is `aria-hidden` and has no text equivalent.
Fix: set `min-height: 44px` on `.path-jump .chip`, and add `aria-current="true"` plus a visually hidden "current" to the chip with the dot.

**A6. Low. The next card's text is a chain of commas.** "Unit 1, Sounds, script, ا و ي: Write" is hard to parse, and the Arabic run splits across lines on the phone (A-phone-01).
Fix: use two lines. The part name ("Write") goes in the large line and "Unit 1: Sounds, script, ا و ي" goes in the small label line. The Arabic stays in its own `bdi`, which `Mixed` already does.

**A7. Low. At 720px the connector line disappears even though the row still fits** (A-snap720-09). The media query hides connectors at 921px and below, whether or not the track wraps. 720px is the Surface snapped beside a textbook PDF, which is a likely study setup.
Fix: make `.path-units` a size container and switch on container width instead of viewport width. Use 88px slots with connectors from 704px (8 x 88), 70px slots with connectors from 560px, and wrap without connectors below that.

**A8. Low. Phone layout (390x844).** No node is above the fold, because the first node sits at y=874 and the next card is 237px tall with "Show on path" stacked above Start. The unit header also wraps the Arabic letter list mid-run ("ا و" then "ي" on its own line, A-phone-01).
Fix: below 760px, put the two next-card buttons side by side, with Start first and full width. Let the Arabic chapter label drop under the title instead of sharing the row.

## B. New words flow

### What works

- The intro card has a strong hierarchy. The unvowelled word is 88px bold, the vowelled form sits under it, then the transliteration beside a speaker button, then the meaning at 28px, then a saffron example strip with the lesson's own sentence and its own speaker button (B-wide-01). The word is spoken as the card opens.
- The rhythm suits an adult learner: two cards, a check on each, a final round, and a match. Seven words take 22 items, a few minutes. The three check types (meaning, Arabic, heard) exercise reading and listening, and every result speaks the word.
- It is consistent with the rest of Qalam. It uses white tiles with the 4px tile edge, the ink selection ring, green for correct, the red pen for wrong (B-wide-03-choose-wrong), and the أحسنت finish screen.
- Accessibility is good. Options are a radiogroup with arrow and number keys, and the number hints appear only after keyboard use. The result panel is a live status. A hearing item with no Arabic voice falls back to a meaning item, so it never becomes unanswerable. Arabic runs carry `lang` and `dir`.
- The generator is deterministic and seeded, so review keys stay stable.

### Improvements, ranked

**B1. Critical. A New words node has no pen work at all.** In `course/ak2-l1/words-1` the learner taps through 7 intro cards, 14 choose checks, and a match, and never writes a stroke. A chapter in Parts One to Three opens with two to four of these nodes before its first Write node, so its first 45 to 90 items pass without the pen. R-32 already orders a writing step in every New words node, but it is not in this build: `wordsParts` in `src/course/words.ts` emits only `intro`, `choose`, and `match`.
Fix: in `wordsParts`, replace the final shuffled choose round with one recall writing item per word in the group (`kind: 'write'`, `mode: 'recall'`, English cue plus audio, scored word by word through the existing `WritingExercise`). Keep the per-pair checks and the closing match. That holds the node at about the same length (R-08's "a few minutes") and makes the pen the last thing the learner does with each word. In letters modules it follows R-30 automatically, because only readable words reach the group. Add every generated item to the per-word scorer test.

**B2. Medium. The first checks use words the learner has not met yet, so the answer is the only familiar option.** On the first check for انتقلت (after two cards), the options are "I moved", "(to) rent (I)", "marriage", and "comfortable (feminine)" (B-wide-03-choose-meaning-idle). Three of them are unseen, so the right one is guessable by familiarity alone. The cause is that `distractorTiers` puts the lesson's own words first, including those not yet introduced.
Fix: for the per-pair checks, draw distractors from the words already introduced in this node, then from earlier lessons in course order across modules (not only the current module, which is empty for the first chapter of a book). Use unseen own-lesson words only as a last tier.

**B3. Medium. Wrong-answer feedback repeats itself.** On a meaning check it reads "The answer is I moved. اِنْتَقَلْتُ means I moved." (B-wide-03-choose-wrong). On Arabic and hearing checks it names the Arabic twice. This is the sentence a learner reads most closely.
Fix: use one sentence per variant in `ChooseExercise`. For a meaning check: "اِنْتَقَلْتُ means “I moved”." For an Arabic or hearing check: "The answer is أَسْتَأْجِر, “I rent”." Keep the speaker button.

**B4. Medium. The finish screen does not show what was learned.** It says "Finding a home: New words 1 complete" and gives a score, but it never lists the seven words (B-wide-24-summary).
Fix: give `Runner` an optional recap for New words parts. List each word in Arabic (vowelled), with its English and a speaker button, and mark any word missed on the first try in red pen. Once B1 lands, show the learner's own handwritten attempt next to each word.

**B5. Low. Quote style is inconsistent.** The prompt reads `Which word means 'Boston'?` with straight single quotes, while course prompts elsewhere use curly double quotes ("Copy “...”", "Write ...: “...”").
Fix: use `Which word means “${e.en}”?` in `chooseOf` and in the no-voice fallback title in `ChooseExercise`.

**B6. Low. The closing match changes layout and drops the vowels.** The intro cards and checks are top-aligned in a 620px column. The match is vertically centred in a 780px body (`.ex-match .ex-body { justify-content: safe center }`), so the title jumps from y=91 to y=273 (B-wide-22-match). Its cards also show unvowelled text after 14 vowelled checks.
Fix: top-align `.ex-match .ex-body` like the intro and choose screens. Keep the unvowelled cards, since that is the large form on the intro card, and say so in the subtitle: "Tap a card on each side. No vowels this time."

**B7. Low. Check types bunch up in the final round.** In words-1 the final round runs heard, Arabic, Arabic, Arabic, Arabic, heard, heard. The formula `(first + 1 + j % 2) % 3` clusters them. This goes away if B1 replaces the final round. If it does not, rotate the variants strictly and avoid more than two of the same type in a row.

**B8. Low. Verb glosses read as notation.** "(to) rent (I)" appears at 28px on the intro card, in options, in feedback, and in the match. This comes from the vocabulary data (`vocab-ak2a.ts` and its siblings use the "(to) X (I)" pattern), but this flow is where the learner sees it.
Fix: gloss the form taught ("I rent", "I go out", "we send"). If the dictionary sense matters, put it on the intro card's transliteration line as a small note.

## Outside both artifacts (not counted)

- At 390px the Home header's "Pen check" and "Settings" overflow the viewport by 29px (`.home-nav`), and the whole page scrolls sideways (A-phone-01, cut off at "Settin").
- The Home screen has no `h1`. The first heading is a module `h2`.

## Screenshots

All are in `img/council-1/`.

- Path: A-wide-01-fresh, A-wide-02-fresh-full, A-wide-03-all-open, A-wide-04-midcourse, A-wide-05-show-on-path, A-wide-06-keyboard-arrow, A-wide-07-midcourse-full, A-wide-08-unit-title-opens-overview, A-snap720-09-part-one, and the same A-phone-01 to 07 set at 390x844.
- New words: B-wide-01 and 02 (intro), 03 (meaning check idle and wrong), 04 (Arabic check idle and selected), 07 (hearing check idle and correct), 22 (match and match done), 24 (summary), and the same B-phone set.
