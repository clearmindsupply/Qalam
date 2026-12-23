VERDICT: DRAFT (IV&V in progress; see verification/TO-53-ivv/progress.md)

Draft written at 14:36Z to survive a host restart. Results so far are in verification/TO-53-ivv/.
- A with the pen, 10 pairs at 1368: head 10 of 10 right; df97194 8 wrong (every pair whose second word starts with a hamza seat), 2 right.
- B walk, 1,229 Copy and Trace items at 1368: head 0 mismatches; df97194 35, the seat's list exactly.
- C walk, 161 Listen and answer items: head 0 at 1368 and 390; df97194 97 (75 in Listen and write parts, the seat's 75, and 22 in All together parts).
- G: gap 10 px on every Hint line at both sizes on head, 0 on df97194.
- D: the cold run's click regex matches 0 buttons on both builds; a real press draws on Listen and answer on both.
- F, H: reproduced on df97194 (and H on bf8bce1), fixed on head, both sizes.
- E: 38 Write parts reordered only; review keys identical per part; m1-l1 Write about it cue order also changed.
- Pins: 14 of 18 flow TO-53 tests and 3 of 3 course-writing TO-53 tests fail on df97194 for the right reasons; mutations M1 to M4 each fail their pin.
- Static: tsc, eslint, prettier, vitest (808), build twice SHA-256 ec98a77c... equal to the committed dist; dist equals a fresh build at all 8 commits.
