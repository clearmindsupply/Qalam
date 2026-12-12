# TO-15 report / QA / Per-lesson scorer spec

## STATUS
DONE, with the lone-alif item documented and not fixed. Commit on wt/TO-15 (not pushed).

## FILES
- tests/e2e/course-writing.spec.ts (one test per lesson, named "<module title>: <lesson title>", timeout 30 s + 0.6 s per item; lessons with no write items are skipped). Different-word and dots-off tests, size picking, diagnostics, scorer and thresholds untouched.

## EVIDENCE
Item counts (distinct mode|word), module before (one test) vs after (sum over lessons, largest lesson):
- Letters and sounds: 149 -> 161 over 9 lessons, max 23
- First conversations: 86 -> 118 over 5 lessons, max 28
- Al-Kitaab Part One: 349 -> 496 over 13 lessons, max 45
(Part One was 349 on this branch, which lacks TO-08/09 content.) The union of items is identical. The sum rises because a word asked in two lessons is now scored in each, about 42 percent more scoring work for Part One in total.

Run (2 workers, busy 2-core machine), 22 passed in 5.1 min. Per-test times:
Letters and sounds: Long vowels 17.1 s, ج ح خ 18.7, Hamza/numbers 15.6, Shadda 17.5, ة ط ظ 19.8, ف ق ك ل 19.3, م ن ه 19.9, definite article 20.0, ى/dagger alif 19.1.
Part One: Who you are 24.0, On my own 26.6, My father's family 27.8, Food and drink 30.0, Hot summers 35.9, Free time 36.7, Oldest and youngest 25.7, What I studied 37.2, My day 40.9, Bigger than 43.8, Friends 39.9, Next year 35.9, Why I stayed 33.1.
Slowest is 43.8 s, about half the 90 s target. tsc, eslint, prettier clean.

Lone alif: at the trace size (1100x480, font 279 px) skeletonStrokes('ا') returns no parts; at 1100x600 (font 349) it returns one 225-point part. Hypothesis from reading src/debug.ts: the walk starts at the rightmost point, which on a vertical stroke is an arbitrary middle point, so it splits the stroke into two halves of about 90 points, each under minLen (max(40, 0.32*font) = 89), and both are dropped. A fix (fall back to the whole component ordered by y when a non-dot component keeps nothing) would leave every item that produces ink unchanged, but it needs a dist/index.html rebuild, which the constraints exclude, so I did not apply it. Untested.

## LIMITS
- First attempt ran concurrently with another run on the machine; 5 Part One lessons timed out at 51 to 57 s at load. Rerun alone passed. Per-test times scale with machine load.
- Did not run Part Two and Three or First conversations.
- Playwright allows duplicate test titles; none exist in these modules, but a repeated lesson title in one module would collide.

## NOT DONE
- Lone alif generator fix.

## UPDATE (PM ruling: first lesson owns each item)
Within a module each (mode, word) item is now scored once, in the first lesson that asks for it. Lessons left with no items of their own get no test (none occurred: all 22 lessons in the two modules still have a test). Module totals equal the old per-module counts by construction (union of items): Letters and sounds 149, Part One 349 on this branch (First conversations 86). Timeout formula unchanged. Lone-alif fix still left out.
Rerun alone, Letters and sounds + Part One: 22 passed in 4.9 min. Times: Letters and sounds 19.9 to 26.3 s; Part One 13.4 s (Why I stayed), 16.6, 21.4, 22.6, 23.6, 26.3, 31.2, 32.3, 32.6, 34.1, 35.1, 38.5, 39.0 s (Who you are). Slowest 39.0 s. tsc, eslint, prettier clean.
