# MER-05 council 3, seat 04: design review

Build: `/home/claude/review3`, a clean export at commit d6b97e6, `dist/index.html` opened from disk in the system Chrome (Chrome for Testing 159) through Playwright.
Sizes: 1368x912 (Surface Pro landscape), 912x1368 (portrait), 390x844 (phone).
Lens: what the learner sees and hears. Criteria: `/home/claude/review3-brief/acceptance.md`, AF-1 to AF-5 for Artifact A and AF-6 to AF-9 for Artifact B.
Items used: m1-l4 Listen and write ("أنا من مصر") and Listen and answer ("Answer that you are from America."), m1-l2 Listen and answer ("Answer as a man, yes: you are a student."), ak1-c8 All together (the 7-word sentence), m1-l4 New words practice (Write from memory: Egypt, Cairo, America), Settings.

## Severity scale

- Critical: blocks release or breaks the owner's stated priority.
- High: does real harm to learning or use; fix before acceptance.
- Medium: noticeable; fix soon.
- Low: polish.

## Verdicts

| Artifact | Verdict | Summary |
| --- | --- | --- |
| A, the sentence line (AF-1 to AF-5) | Accept after fixes (2 High) | The right-word loop is excellent at all three sizes: ink turns to print in place, is spoken, fills its slot, and the learner writes on. Two gaps hit the learner exactly when the word is wrong: adding a missing dot after the pause erases the word and spends the retry (F-1), and a wrong word narrower than the one asked for is never checked and nothing on screen says so (F-2). |
| B, answers and grading (AF-6 to AF-9) | Accept with fixes (no High) | Prompts say plainly what to answer, the Hint is useful and never repeats the prompt, Done is clear, misses name the course word written, and Show me draws the word the learner is on. Layout breaks on the Surface at a three-row slip (F-8), the slip is cut at 390 (F-9), and a missing hamza passes without a word (F-10). |

Count: 0 Critical, 2 High, 5 Medium, 9 Low (16 findings).

## Findings

### F-1. Adding the dot a miss asks for erases the word and spends the retry

- Artifact: A. Severity: High. Sizes: all three (shown at 1368x912). Pause: Short, Normal and Long.
- Steps: m1-l4 Listen and write, "أنا من مصر". Write أنا and let it set. Write the body of من, then rest the pen a little longer than the pause before adding the dot (1.0 s on Short, 2.5 s on Normal, 3.2 s on Long). The pause checks the body and shows "Check the dots", with "Why: This word has 1 dot. Your ink has no dots. Dots: ن 1 above." Tap the dot above the ن, whether 0.3 s or 1.3 s after the slip appears.
- Seen: the tap is taken as Try again. The body of من disappears, a lone dot is left on the line, the bar says "Try again. No XP for this one.", and the first try is lost (trace on Short: pen-up 941 ms, slip 1725 ms, dot down 2016 ms, retry note 2023 ms).
- Learner needs: the slip tells the learner to check the dots, so adding the dot is the obvious next move. Doing exactly what the slip says should not wipe the word. A learner who looks at the word before dotting it, which many people do, meets this on every setting, and it reads as the app eating ink.
- Screenshots: `img/council-3-design/a1-miss-slip-1368.png` (the slip), `img/council-3-design/a2-late-dot-after-1368.png` (after the tap: the lone dot and the retry note).
- Fix: when the miss is about dots or hamza and the next stroke is a mark (a tap or short stroke) over the missed word's box, add it to that word and check it again as the retry, keeping the body. Failing that, say before the pen comes down what it will do ("Write the whole word again"), and keep the missed ink faint under the retry.

### F-2. A wrong word narrower than the one asked for is never checked, and nothing says so

- Artifact: A (and Listen and answer in B). Severity: High. Size: 1368x912 (the rule is size-free). Pause: Short and Normal tried.
- Steps: (a) m1-l4 Listen and answer, "Answer that you are from America." Write من and let it set; then write أين as word 2 (أمريكا is asked). (b) ak1-c8 All together: write درست, let it set, then write في or من where التجارة is asked.
- Seen: for 10 s after the pen lifts nothing changes: no wait line, no cue on Check word, no note in the bar. The word sits as ink. Pressing Check word then gives the right miss ("Different word ... You wrote أَيْن"). With the next word started, the miss comes at that stroke; on an item's last word (case a) nothing came in the 10 s watched without Check word.
- Learner needs: with "Check words as I write" on, the learner has learned to rest and wait. A wrong answer is when feedback matters most, and here the app goes quiet with no sign of why. The README's known limit covers the next word being taken into the miss, not this silence.
- Screenshot: `img/council-3-design/a3-narrow-wrong-word-no-check-1368.png` (10 s after أين: Check word plain, no cue).
- Fix: when the pause runs out on ink held back by the size floor, cue Check word (the R-91 ring) and put a line in the bar such as "Is that the whole word? Press Check word." Better, check it anyway once the ink is a whole word's worth of strokes for some course word, since the recognizer can already tell.

### F-3. The green model the slip points to is hard to see on the sentence line

- Artifact: A (and Listen and answer). Severity: Medium. Sizes: 390x844 (worst), 1368x912.
- Steps: m1-l4 Listen and write. Write أنا, then أين for من. The slip says "Different word ... Why: That is a different word. Compare it with the green model and try again."
- Seen: the pale green model of من is drawn at the model's size over the learner's ink and runs into the printed أنا beside it, with red miss marks on top. At 1368 it can be made out with effort; at 390 (line size 56 px) the ink, the green model, the red marks and the printed word merge into one blot.
- Learner needs: a model they can actually compare with, apart from their own ink and from the word before.
- Screenshot: `img/council-3-design/a4-green-model-390.png`.
- Fix: on the sentence line, draw the model in the next slot or just above the line, clear of the ink and the printed words, or show it in the slip next to the Answer row. At small line sizes say "Compare it with the answer above" instead of pointing at a model on the line.

### F-4. The answer is shown at the first miss, hidden at the second, but still spoken

- Artifact: A and B (the same rule on single-word pads). Severity: Medium. Sizes: all.
- Steps: sentence line: write من without its dot and let the pause check it; the slip shows "Answer: Word 2 is مِنْ (min), "from"" and speaks مِنْ. Press Try again and miss again. Single-word pad (Write from memory: Egypt): write من, Check, Try again, write أين, Check.
- Seen: at the second miss the Answer row is gone and Show answer brings back the same row, but the answer word (مِنْ, مِصْر) is spoken aloud at the second miss on both kinds of item.
- Learner needs: one rule. The voice gives away what the screen is hiding, and Show answer then reveals a word the learner saw at the first miss and has just heard.
- Fix: at the second miss, speak nothing (or the learner's own word, as "You wrote"), and speak the answer when Show answer is pressed. Keep the R-51/R-52 order otherwise.

### F-5. On the sentence line a word without its hamza is set as right and printed with the hamza

- Artifact: A (and B on single-word pads). Severity: Medium (High if the owner counts the hamza as spelling, as the course models do). Size: 1368x912.
- Steps: (a) m1-l4 Listen and write: write أنا with its body and dot but no hamza. (b) Write from memory: America: write أمريكا without its hamza and press Check.
- Seen: (a) the word is set right and printed as أنا with the hamza the learner did not write; the ink is gone, so the omission leaves no trace. (b) "Excellent", 99, "+2 XP", with three tiny red dots where the hamza belongs and "Red marks parts you missed."
- Learner needs: to learn أ against ا. The print silently corrects the learner, and "Excellent" with a 99 tells them the hamza does not matter.
- Screenshots: `img/council-3-design/a5-no-hamza-printed-1368.png`, `img/council-3-design/b3-no-hamza-excellent-1368.png`.
- Fix: treat a missing hamza like a missing dot ("Check the hamza: this word has a hamza on the alif"), or at least, when the word passes without it, keep a small amber mark on the print and say "Add the hamza next time" in the bar.

### F-6. At 390 the next word's start mark sits almost on the word before it

- Artifact: A. Severity: Low. Size: 390x844 (the line size F is 56 px there).
- Steps: write أنا and let it set; look at the diamond that marks where the next word starts.
- Seen: the diamond is a few pixels left of the printed alif. Ink started at the diamond touches the print, so the line reads as one run (أنامن) until the next word is set.
- Fix: keep the gap to at least the gap the line uses between printed words, with a floor in px at small F.

### F-7. At 390 a long sentence lifts after almost every word

- Artifact: A. Severity: Low. Size: 390x844. (At 1368x912 the 7-word sentence lifts once, after word 4, which reads well.)
- Steps: ak1-c8 All together, "درست التجارة في جامعة القاهرة السنة الماضية", written word by word.
- Seen: the line clears after words 1, 3, 4 and 6, so most words vanish into the answer line as soon as they are typed. The +6 XP pop also lands on top of في in the answer line for a moment.
- Fix: at narrow widths, scale the line size F down so two words fit, or scroll the line instead of lifting it. Place the XP pop clear of the answer line.

### F-8. On the Surface, a three-row slip pushes the pad over its own toolbar

- Artifact: B. Severity: Medium. Size: 1368x912 (not seen at 912x1368; at 390 the toolbar is hidden in this state by design).
- Steps: m1-l4 New words practice, Write from memory: Egypt. Write من and press Check. The slip has three rows (Answer, You wrote, Why on two lines).
- Seen: the bar grows to 253 px, the pad shrinks to 147..616 and the toolbar sits at 591..635, so 25 px of the toolbar is under the pad. The Pen and Qalam nib toggle is covered (a tap there lands on the pad), and the learner's ink is redrawn smaller as the pad shrinks. At the retry the pad grows back and moves 31 px down for the banner.
- Learner needs: a stable page; the pad should not jump in size at each state, and nothing should cover a control.
- Screenshot: `img/council-3-design/b1-pad-over-tools-1368.png`.
- Fix: reserve the bar's largest height for the pad's layout, or let the slip overlay the empty area below the toolbar rather than shrink the pad. If the pad must shrink, lay the toolbar out after it.

### F-9. At 390 the slip on a single-word pad is cut off, hiding the instruction

- Artifact: B. Severity: Medium. Size: 390x844.
- Steps: as F-8, at 390x844.
- Seen: the slip is capped at 186 px with its own scroll; its content is 240 px. The Why row shows "That is a different word." and the rest ("Compare it with the green model and try again.") is below the fold of the slip, with no scroll sign. The red margin line inside the slip sits where a scrollbar would be. (The sentence line's slip at 390 is not capped and shows in full.)
- Screenshot: `img/council-3-design/b2-slip-cut-390.png`.
- Fix: drop the cap and let the bar grow as it does on the sentence line, or show a fade and a "More" cue at the slip's bottom edge.

### F-10. "Write from memory" says the answer aloud as it opens

- Artifact: B. Severity: Low. Sizes: all.
- Steps: m1-l4 New words practice, any Write from memory item (America, Egypt, Cairo, Alexandria).
- Seen: the Arabic word (أَمْرِيكا, مِصْر ...) is spoken as the item opens, and Play says it again. The screen asks to write the word for "Egypt" from memory.
- Fix: on Write from memory, do not play the word on open; keep Play for a learner who wants it, or rename the item "Write what you hear" when it plays.

### F-11. On Listen and answer, the slip says "Word 1 is أَنا" when another first word is also right

- Artifact: B. Severity: Low. Sizes: all.
- Steps: m1-l4 Listen and answer, "Answer that you are from America." (accepts أنا من أمريكا and من أمريكا). Write أين as word 1.
- Seen: "Answer: Word 1 is أَنا (anā), "I"." The answer line also shows three slots before the learner starts, which points to the long answer only.
- Fix: on items with more than one answer, write "Word 1 can be أَنا" and "One answer:" as the Hint does. Show the slot count only once the Hint is open or the first word is set.

### F-12. A stray hamza is reported as dots

- Artifact: B. Severity: Low. Size: 1368x912.
- Steps: Write from memory: Egypt (مصر, no dots). Write أصر (a hamza on an alif, no dots) and press Check.
- Seen: "Check the dots. This word has 0 dots. Your ink has 2 dots." The learner wrote no dots, only a hamza. (When the model has a hamza, as in أمريكا, the hamza is not counted.)
- Fix: count hamza marks apart from dots and name them ("Your ink has a hamza; this word has none").

### F-13. Result lines put the Arabic answer small, unvowelled and without a speaker button

- Artifact: B. Severity: Low. Sizes: all; hardest to read at 390.
- Steps: skip a Listen and answer item (m1-l2, "Answer as Layla: your name is Layla."), or finish one with Done.
- Seen: "Skipped: ما اسْمُكِ؟ What's your name? (to a woman) One answer: اسمي ليلى" runs as one mixed line: the question is vowelled, the answer is not, and there is no button to hear the answer. The Arabic there is 20 to 22 px, against 24 to 28 px in the slips; the Hint's Arabic word is 20 px beside a 44 px speaker button.
- Fix: put the answer on its own line in the slip's Arabic size (24 to 28 px), vowelled, with the same speaker button the slip rows use; bring the Hint's word up to the slip size.

### F-14. The screen reader line names a button that is not there

- Artifact: A. Severity: Low. Sizes: all.
- Steps: any first miss on the sentence line.
- Seen: the live region reads "... Retries earn no XP. Try again, or continue." The buttons are Skip word and Try again; there is no Continue (single-word pads do have Continue, so the line is right there).
- Fix: on the sentence line, "Try again, or skip the word."

### F-15. In portrait the pad stays 250 px tall with most of the screen empty

- Artifact: A and B (Listen and answer). Severity: Low. Size: 912x1368.
- Seen: the sentence pad and its tools end at about y 550; the bar starts at about y 1150. About 600 px of the screen is blank while the learner writes on a 250 px strip.
- Fix: in portrait, let the sentence pad grow (a taller line, or two lines) so the learner writes larger, as a pen hand wants on a Surface held upright.

### F-16. Settings give no times for the pause, and Done looks secondary

- Artifact: A and B. Severity: Low. Sizes: all.
- Seen: Pause before checking offers Short, Normal and Long with "How long the pen rests before a word is checked." The learner cannot tell that Short is 0.7 s or that dots and hamza must come within it (see F-1). On a full shorter answer, Done is a white secondary button beside a greyed Check word, though it is the one action left.
- Fix: label the choices "Short (0.7 s)", "Normal (1.2 s)", "Long (2 s)" and add "Add dots and hamza before the pause runs out; Long gives you more time." Make Done the primary button when it is offered.

## Note for IV&V (not a design defect)

AF-6 says "a Hint shows the English of one accepted answer". The build's Hint shows the first Arabic word of one answer, its transliteration and how many words follow ("One answer: أَنا (anā) and 2 more words."), and never repeats the prompt in English. From the learner's side the build's choice is the better one, since the prompt already gives the English. The criterion's wording and the build disagree; IV&V should record which governs.

## What works well

- Artifact A's core loop reads well at all three sizes: a right word turns into Naskh print exactly where it was written, on the baseline, is spoken from its vowelled form, and fills its slot in the answer line, which then highlights the next slot. No button is needed and nothing clears. At the end the whole sentence is spoken and the bar gives its meaning.
- Miss marks sit in the right place: a red line under the missed word and a small red mark where the missing dot belongs, with the slip naming the letter and the dot ("Dots: ن 1 above").
- Show answer fills the word into its slot and onto the line in red, Next word says what it does, and Skip word does the same in one tap. The end bar says "One word was filled in for you" and "2 of 3 words right on the first try."
- Check word sets a word in about 150 ms with the switch on. With the switch off nothing is checked by itself, and one press checks two words written on as two words. The amber wait line under the word is a quiet, readable "about to check" cue. The settings for both are plain and hide the pause when the switch is off.
- The 7-word sentence at 1368x912 lifts once, cleanly, and the answer line keeps every word.
- Artifact B: Listen and answer prompts say in plain English what to answer. The Hint gives the first Arabic word with a speaker and the word count, not the prompt again. "That is a full answer. Keep writing, or press Done." is clear at 1368 and 390. Show me this word draws the word the learner is on, including the short answer's second word after من. "You wrote" names the course word written (مِنْ, أَيْن) with its meaning and a speaker, and says nothing when unsure.
- All learner text seen is plain and in sentence case; the built file contains no em dash.

## Limits

- Ink is synthetic: the font's skeleton taken at 208 px (larger than the pad) and scaled to the line, bodies first and then dots and hamzas (parts under 0.18 of the font size, or a single point), as a hand writes. On single-word pads the skeleton was taken at pad size with the same order. Real Surface pen ink is messier and slower, so timings near the pause (F-1, F-2) will differ in detail.
- Chrome for Testing 159 on Linux, not Edge on Windows; fonts, ink and layout can differ slightly.
- Speech is faked with a recorder offering Arabic voices (ar-EG, ar-SA); I judged what would be spoken and when, not how it sounds.
- No Claude key was entered; nothing called the Claude API.
- Reduced motion was not re-checked by eye; the build's own e2e covers it.
- Screenshots were taken with Playwright at device scale 1 and reduced to about half size.
