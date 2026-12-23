# TO-53 test results, appended as each run ends (load from /proc/loadavg at the time)

## Item A (commit 7edde73)
- head (dist 392111d5): flow.spec -g "TO-53 A" 6 passed at 1368 and 390 (1.5 min, load 3.2 with other seats running); course-writing "Show me starts every course word" 1 passed (1166 words x 3 sizes); writing.spec 4 passed; vitest 62 files 807 tests passed.
- df97194 (scratch tree /home/claude/to53-scratch/base, its own dist 2c3da629): flow.spec -g "TO-53 A": the order test fails at both sizes ("the first part drawn is the alif"); أنا then أمريكية fails at both sizes (hamza first in Show me's order; written in that order at once, أنا is marked "Check the dots ... Your ink has 13 dots", screenshots A-1368/A-390-df97194-showme-order-anaamrikiyya-miss.png); أنا then طالب passes on both (no hamza on the second word).

## Items B and C (commit bf8bce1)
- head (dist b6856090): course-writing "TO-53 items B and C" 2 passed (Copy/Trace 1.2 min, Listen and answer 2.4 min; load 3 to 7 with other seats); flow.spec -g "TO-53 C" 2 passed at 1368 and 390.
- df97194: course-writing B fails with 35 Copy/Trace items (line shows the longer answer, next word not the label's), C fails with 75 Listen and answer items (slots = longest answer, not the Hint's); full list BC-df97194-failures.txt. flow.spec "TO-53 C" fails at both sizes (Expected 3 slots, Received 4).

## Items F, G, H (commits 2e3fb66, 76c3b50, d017788)
- head: flow.spec -g "TO-53" 16 passed at 1368 and 390 (A order, A three pen pairs incl. أنا then أسكن, C, F, G, H; 3.5 min, load 1.7 to 3.4). course.spec + wrote.spec 31 passed on F (3.6 min, load 4). flow+course Hint tests 8 passed on G. H test + course "full sentence" 3 passed.
- df97194: flow "TO-53 F" fails at both sizes (bar idle on the next item, not "Skipped"); "TO-53 G" fails at both sizes (gap 0.0 px); "TO-53 H" fails at both sizes (line highlights أنا); A "أنا then أسكن" fails at both sizes (hamza first in Show me's order; written so, the item is marked wrong, next word never set).
- bf8bce1 (item B alone, dist swapped into the df97194 tree): "TO-53 H" fails at both sizes (slip "Word 1 is أنا" for ink أين while the line highlights عملت), so H's own change is what passes it.

## Item E (commit see git log, "content(course): Write starts with its Trace")
- 38 Write parts reordered (Trace to the front): m1-l1 to m1-l5, ak1-c1 to ak1-c13 (c13's Trace was 3rd, the rest 2nd), ak2-l1 to ak2-l10, ak3-l1 to ak3-l10. ab-u4 and ab-u7 start with a Trace and pair letters; left as they are, documented.
- The sorted review keys (itemKey) of every part of every module are identical on df97194 and head (408 parts; E-review-keys-per-part-head.txt): nothing starts over in Review, no part changes size.
- head: vitest 62 files 808 tests passed; course.spec + today.spec 25 passed (2.5 min, load 4.4).
- df97194: course.test "every Write part starts with a Trace" fails (m1-l1 Write starts with copy).

## Item D (commit ae0859c, tests only)
- Not reproduced. Cause: the cold run's probe (TO-51-data/tools/walker.mjs click()) filters buttons with hasText /^Show me this word$/; the button's textContent is " Show me this word" (icon, then a space), so the regex matched no button (probe here: count 0) and nothing was pressed; its screenshots show the button enabled at 0.6 s and 2.1 s, which it is only when no demo runs. With a real press Show me draws on Listen and answer (overlay ink 983 to 1591 px at 2.1 s, screenshots D-*).
- flow.spec "TO-53 D" (Show me on Trace, Copy, recall, Listen and write, Listen and answer, single pads and the line) passes on df97194 and head at 1368 and 390; course-writing "Show me draws every course word" passes on head (1166 words x 3 sizes).
