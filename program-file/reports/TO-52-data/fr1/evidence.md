# TO-52 fix round 1 evidence (2026-12-23, about 12:45 to 14:00 UTC)

Load at the runs: 4.6 to 10.8 (1-minute average), TO-53 and other seats running; no synthetic load.

| Finding | Check | Result |
|---|---|---|
| F-3 | badges.test.ts "credits the same items when a later build reorders the part at the same length", "a stored list of places ... counts nothing as written"; stored.test.ts and backup.test.ts list cases | pass on ba1c095; on 7bd95ff with these tests 7 fail (pins-on-7bd95ff.txt) |
| F-1 | gamify.spec Keep writing: one word written with the pen after the skips, "Keep writing: 1 written", keep.items 1 | pass; under mutation M6 (KeepRunner never adds a passed item) it fails (expected "1 written" not visible), mutation reverted, file identical to the commit |
| F-4 | xp.spec 390 drawer: exact "41 of 120 XP" (fits), exact "41/120 XP" with the face held to 96 px; today.test.ts exact [4, 6, 1] and full card text; today.spec exact review and writing counts | pass |
| F-5, F-6, F-2 | README "From this version on ..."; CHANGELOG B entry splits Keep writing (praise only); Known limits line on an older copy in the same profile; features.md follows | read in the diff |
| F-7 | today.spec "a Today with every item skipped is not done": heading "Today: every item skipped", the note, card keeps "Today" and Start today after a reload; the done test answers once | pass on ba1c095; on 7bd95ff fails (note "Every item was skipped, so there is no XP this time.") |
| B flash (observation) | Runner keeps the answer count in state | no separate pin (one-frame effect) |
| static | tsc, eslint ., prettier --check ., vitest 64 files 841 tests, build | green on 5cecbd9 and ba1c095 (static-*.txt) |
| dist | fresh build of each commit's tree against its committed dist | 5cecbd9 EQUAL, ba1c095 EQUAL; 802cb2d no src change (../dist-check.txt) |
| specs | runspec --workers=1 (fr1/specs/) | ba1c095: today 8, xp 17, gamify 8, celebrate 10. 802cb2d (src/ differs from ba1c095 only in Today's skipped heading): speech 10, course 19, path 15, words 13 (7 in 6.3 min, 6), storage 8. All pass. One gamify fail on 5cecbd9 (badge dialog test still expected places), fixed in 802cb2d |
| shots | fr1/shots/ F7 summary and card at 1368 and 390; shots/D-* retaken with one answer | log.json |
