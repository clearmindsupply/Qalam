STATUS: {{STATUS}} | TO-57 | wt/TO-57 0ef084e, 10 commits on d6b97e6 | not pushed

Seat 02, ENGINEERING. Every figure below was made in this run; data and tools are in reports/TO-57-data/ (README there).
Host: 2 cores shared with two or three other seats, no synthetic load (R-132); loads are given with each set. The host
restarted at about 04:00 UTC; every cut run was resumed from disk or re-run.

## FILES

Commits on wt/TO-57 (both trailers on every one; dist rebuilt and equal to a fresh build in every commit that touches src/,
6 of 6, specs/distcheck.txt):

- 812f3e2 fix(scorer): take the model's dot count from the letters, not from piece sizes
- eaa6f1b test: pin a word ending in ك accepted at 390x844 on the pad and on the line
- b360a37 fix(scorer): name a missing last letter only when its place is bare
- 57d58a4 test(wordModel): كتاب's model has its letters' 3 dots, even on the fake canvas
- 93aa8e0, bae48e8, 90afb08, 77df5d1 fix(scorer): the last-letter ink measure tightened four times from the B data
- 755c68f, 0ef084e docs: CHANGELOG, docs/features.md, README

Changed: src/script/types.ts (ScriptConfig.dotCount), src/script/arabic.ts (LETTER_DOTS, dotCount), src/script/arabic.test.ts,
src/writing/scorer.ts (settleDots, lastLetterInk, named hint), src/writing/wordModel.test.ts, tests/e2e/writing.spec.ts,
tests/e2e/flow.spec.ts, dist/index.html, CHANGELOG.md, docs/features.md, README.md. scorer.spec.ts unchanged; no .github/
or program-file/ change; no course content changed.

Report and data: reports/TO-57-report.md, reports/TO-57-data/ (A/, B/, C/, specs/, tools/, apps/, probe/, README.md).

## A. Why the 390 model of final ك has an extra dot

Cause: dot detection. getRefInfo calls a rendered piece a dot when its box diagonal is under 0.24 font sizes and it is not
long and thin. The inner mark of a final or lone ك is a separate piece whose diagonal is right on that line:

| pad | word | font px | mark diagonal (font sizes) | read as | model dots / letters' dots |
|---|---|---|---|---|---|
| 1368x912 | حالك, يشارك, الاستهلاك | 330, 330, 280 | 0.246, 0.246, 0.242 | body | 0/0, 5/5, 2/2 |
| 390x844 | حالك, يشارك, الاستهلاك | 138, 115, 76 | 0.240, 0.239, 0.237 | dot | 1/0, 6/5, 3/2 |
| 912x1368 | حالك, يشارك, الاستهلاك | 371, 309, 205 | 0.246, 0.244, 0.242 | body | 0/0, 5/5, 2/2 |

(A/kprobe-base.json.) Measured from 50 to 800 px (A/fsprobe2-base*.json, every 1 to 15 px): the ك mark is 0.229 to 0.258
font sizes across and reads as a dot at 42 sizes up to 158 px; the hamza is 0.226 to 0.262 and reads as a dot at 11 sizes up
to 102 px; a dot alone is 0.125 to 0.202; three dots run together read as body at sizes up to 57 px. The font draws the mark
the same at every size and the skeleton is not involved: the alpha 110 bitmap trims a pixel off the thin mark at small sizes,
which at 76 to 140 px is enough to cross the line. IV&V's ink has no separate mark stroke, so its 0 dots met a model wanting
1 ("This word has 1 dot. You wrote 0."); a mark written as a stroke of its own was counted as that dot, which is why such ink
passed on d6b97e6. On the line (F 56 at 390x844) the same happens at about one slot position in four, since the model is
drawn where the ink ends: for 18 ك words, 137 to 143 of 568 positions held the extra dot. Pictures: A/model-vs-font-390.png
(model against font, d6b97e6 above, head below), A/line-390-ismuk-on-d6b97e6.png (ما اسمك on d6b97e6: "This word has 1 dot.
Your ink has no dots.").

Fix (812f3e2): the ScriptConfig gives the dots a text's letters have (dotCount, from letterDots; null when the text has
harakat or a letter it does not know), the model's dot count comes from there, and pieces in the band where a dot and a mark
overlap (0.205 to 0.34 font sizes, dot-shaped) take whichever side makes the pieces agree with the letters, fewest changes,
nearest the line first. A cost-free path: only text whose size test disagrees with its letters is touched.

Sweep of every course word (1166), each pad and the line at four sub-pixel slot positions (A/settle-*.json,
A/models-*.jsonl): on d6b97e6 19 words had a model with more dots than the font draws, all ending in ك but الأسلوب (hamza):
at the 390 pad حالك, يشارك, الكعك, الاستهلاك, الأسلوب; on the 390 line also ك, اسمك, أترك, أدعوك, بنك, ترك, تلك, ذلك, سأترك,
شك, فضلك, كعك, لك, مبروك. None at 1368x912 or 912x1368, pad or line. On head: 0 at every size and position. Other model
differences from the font at 600 px: شارع (390 pad), and شارع, شرع, نزرع on both lines, where the tail of ر touches ع at 133 px
and under and two body pieces render as one. That is one piece fewer, not a part the font does not draw, and no refusal was
found from it; listed, not fixed.

## B. When a miss names the last letter

Rule (b360a37, refined in 93aa8e0, bae48e8, 90afb08, 77df5d1): the last-letter check is unchanged and still refuses the same
ink; its hint names the letter only when little ink lies over the letter's place, and otherwise the miss gets the plain hint
any other miss gets ("Compare with the green model and try again."). The place is the part of the word, on the scorer's grid,
that the word without its last letter (joined as in the word, start on start) does not draw. Ink is measured stroke by stroke
with the ink lined up with the whole word. A stroke counts when (1) most of it lies over the place and it fits the word there
better than it fits the shorter word in that word's own fit, by 0.05 in mean precision credit; or, only when the shorter word
fits the ink under 0.99, (2) it is a whole letter long, lies three quarters over the place and does not sit closer to the
shorter word than to the word by more than 0.2 (tight credit), or (3) it is three quarters of a letter long and the shorter
word places under 0.9 of it. "Little ink" is counted strokes under 0.3 of the letter's skeleton. It runs only on a miss
from the check, so a right word costs nothing more.

Why strokes, not points: measured as IV&V suggested (recall over the place's skeleton in the word's fit), ink without its last
letter covered a median 0.55 of the place (p95 0.95, probe/B-first-attempt), because the free fit stretches it over the
whole word; and in the shorter word's fit, ink with a short middle letter is squeezed so its last letter lies on the shorter
word's last letter. Neither frame separates them by place coverage alone.

Distributions of the measure (lastInk, share of the letter; TO-56 IV&V's ink, 1368x912, load 3.4 to 17; B/sumB.txt):

| inks | n | 0 | under 0.3 | 0.3 to 0.7 | 0.7 to 1 |
|---|---|---|---|---|---|
| complete words (check refuses none; for reference) | 3,399 | 22 | 47 | 174 | 3,156 |
| drop-last, refused by the check | 1,423 | 1,422 | 0 | 0 | 1 (تكلمتما, named after 90afb08) |
| short-middle, refused by the check | 105 | 4 | 0 | 0 | 101 |

912x1368 drop-last: 1,417 of 1,418 at 0. The short-middle inks are new (tools/myink57.mjs shortMid): the course word's own ink
with one middle د, ذ, ر, ز or و (a letter that ends its piece and has a foot or tail; medial م and ع have none) cut short by
0.35 or 0.6 of its width in its lower part, the ink after it moved up to the word's gap, 3,768 inks on 527 words a size.

Pin: flow.spec "هذا with ذ cut short is a miss that does not say its alif is missing" at 1368x912 and 390x844 (the لا هذا
كتاب pin's ink from before TO-56: ذ without its foot, alif moved to 0.12F).

## EVIDENCE per criterion

{{EVIDENCE}}

## LIMITS

{{LIMITS}}

## NOT DONE

{{NOTDONE}}
