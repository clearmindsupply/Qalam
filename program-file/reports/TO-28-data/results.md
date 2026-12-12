# TO-28 measured results

Generated 2026-12-11T00:07:20.835Z by tests/spike (one command: see spike.config.ts).
Inks per level: 144. Course words: 1183. Lessons: 48.
Skeleton sizes (ruling R-72, at least 208 px): word models taken at 213 px or more; synthetic ink drawn at 489 px or more, then scaled down to the pad.

## Q2 accuracy by level and scope

Lesson scope is scored in full. Module and course scope: the prefilter shortlist (12) is scored; "upper bound" also counts every other scored word of the scope (lesson words and 6 random words), so it is the unpruned accuracy at best.

| Level | Self passes | Lesson top-1 | Lesson top-3 | Module top-1 (shortlist 12) | Module top-1 upper bound | Course top-1 (shortlist 12) | Course top-3 (shortlist 12) | Course top-1 upper bound |
|---|---|---|---|---|---|---|---|---|
| light | 100.0% | 100.0% [97-100] | 100.0% | 97.9% [94-99] | 100.0% | 95.1% [90-98] | 95.1% | 100.0% |
| medium | 100.0% | 100.0% [97-100] | 100.0% | 95.8% [91-98] | 100.0% | 93.1% [88-96] | 93.1% | 100.0% |
| heavy | 75.0% | 80.6% [73-86] | 94.4% | 63.9% [56-71] | 70.8% | 46.5% [39-55] | 56.3% | 62.5% |

Brackets: Wilson 95% interval.

### Margin: right word score minus best wrong score (score points)

| Level | Scope | p5 | p25 | median | share below 0 | share 0 to 9 | share 10 or more |
|---|---|---|---|---|---|---|---|
| light | lesson | 5 | 12 | 26 | 0.0% | 18.8% | 81.3% |
| light | module (shortlist) | 3 | 7 | 13 | 0.0% | 36.1% | 63.9% |
| light | course (shortlist) | 3 | 5 | 8 | 0.0% | 55.6% | 44.4% |
| medium | lesson | 4 | 11 | 26 | 0.0% | 20.8% | 79.2% |
| medium | module (shortlist) | 2 | 8 | 13 | 0.0% | 34.0% | 66.0% |
| medium | course (shortlist) | 2 | 5 | 11 | 0.0% | 49.3% | 50.7% |
| heavy | lesson | -28 | 0 | 9 | 14.6% | 35.4% | 50.0% |
| heavy | module (shortlist) | -28 | 0 | 5 | 21.5% | 42.4% | 36.1% |
| heavy | course (shortlist) | -28 | 0 | 3 | 20.8% | 50.7% | 28.5% |

### Worst confusions (a wrong word passes or beats the right one; right score vs wrong score)

- light, lesson: القاهرة read as القادمة (99 vs 97); لكل read as كل (100 vs 98); غدا read as هذا (97 vs 95); ص read as س (100 vs 96); بحث read as بيت (99 vs 94); الشاي read as شاي (100 vs 95); البحر read as الجو (100 vs 95); لن read as أن (100 vs 95); أمي read as في (100 vs 94); مهندس read as نعم (99 vs 93)
- light, course shortlist: بعيدا read as جيدا (97 vs 96); الله read as لله (100 vs 99); الطلاب read as الطالب (99 vs 97); كاتب read as كتب (100 vs 98); لكل read as كل (100 vs 98); السلامة read as الحكمة (99 vs 96); آدم read as أمام (95 vs 92); تغيرا read as كثيرا (99 vs 96); شاء read as شك (99 vs 96); هذا read as هنا (96 vs 93)
- medium, lesson: القاهرة read as القادمة (99 vs 97); غدا read as هذا (95 vs 93); الكتاب read as كتاب (95 vs 91); الشاي read as شاي (98 vs 94); لكل read as كل (92 vs 88); ص read as س (99 vs 95); البحر read as الجو (99 vs 95); العربية read as الهوية (99 vs 95); تختلف read as تتغير (95 vs 91); أخي read as في (99 vs 94)
- medium, course shortlist: بعيدا read as جيدا (96 vs 96); الطلاب read as الطالب (97 vs 97); لكل read as آكل (92 vs 92); كاتب read as كتب (99 vs 98); السلامة read as العامة (97 vs 95); درس read as سعر (95 vs 93); بطلة read as بطة (97 vs 95); قصيرة read as خبيرة (95 vs 93); غدا read as هنا (95 vs 93); الانتخابات read as ضيفتنا (95 vs 93)
- heavy, lesson: قصيرة read as قصير (59 vs 94); كاتب read as قد (59 vs 91); يونيو read as بخير (59 vs 90); المشاركة read as للقيم (59 vs 90); المنطقة read as البيئة (59 vs 88); ثوب read as ث (59 vs 88); لطيف read as سعيد (59 vs 87); أشتاق read as بيته (59 vs 87); بعيدا read as ليلا (59 vs 86); أفهم read as نعم (59 vs 86)
- heavy, course shortlist: أشرب read as لغة (59 vs 93); المشاركة read as التعارف (59 vs 92); المنطقة read as اللهجات (59 vs 90); الثاني read as كثير (59 vs 89); ثلاثة read as قاعة (59 vs 89); عربية read as طويلة (59 vs 88); بطلة read as جواز (59 vs 87); مشغول read as أستعمل (59 vs 87); أفهم read as أبو (59 vs 86); قرأت read as الفقر (59 vs 84)

## Look-alike false accepts of the per-target scorer (score >= 60 on a different word)

| Level | Scope | Wrong pairs | Pairs passing | Inks with any wrong word passing | Inks where a passing wrong word outranks the right one |
|---|---|---|---|---|---|
| light | lesson (all words) | 5832 | 3.1% | 55.6% | 0.0% |
| light | course shortlist 12 | 1591 | 26.6% | 75.7% | 0.0% |
| light | 6 random course words | 864 | 3.5% | 18.1% | 0.0% |
| medium | lesson (all words) | 5832 | 3.2% | 56.3% | 0.0% |
| medium | course shortlist 12 | 1594 | 24.6% | 70.8% | 0.0% |
| medium | 6 random course words | 864 | 2.9% | 16.0% | 0.0% |
| heavy | lesson (all words) | 5832 | 3.8% | 61.1% | 15.3% |
| heavy | course shortlist 12 | 1643 | 23.9% | 64.6% | 22.2% |
| heavy | 6 random course words | 864 | 3.0% | 15.3% | 2.8% |

The course's own next-word target sets (items whose accepted answers differ at a position):

| Level | Words | Right word passes | Pairs | Wrong target passes | Wrong target outranks right | Examples (right / wrong score) |
|---|---|---|---|---|---|---|
| light | 95 | 100.0% | 128 | 17 (13.3%) | 1 | الفطور -> فطور (97 / 97); نعم -> أفهم (99 / 87); نعم -> أذاكر (99 / 83); التاريخ -> تاريخ (98 / 94); هي -> أمي (100 / 85) |
| medium | 95 | 100.0% | 128 | 20 (15.6%) | 0 | الفطور -> فطور (96 / 92); أنا -> من (99 / 60); نعم -> أفهم (98 / 87); نعم -> أنا (98 / 70); نعم -> أذاكر (98 / 79) |
| heavy | 95 | 80.0% | 128 | 17 (13.3%) | 3 | الفطور -> فطور (95 / 91); نعم -> هذا (90 / 80); نعم -> أفهم (90 / 85); نعم -> أنا (90 / 76); أفهم -> نعم (59 / 86) |

## Prefilter recall (right word within the first k of the shape prefilter)

| Level | Scope | k=1 | k=3 | k=5 | k=8 | k=12 |
|---|---|---|---|---|---|---|
| light | lesson | 97.2% | 97.9% | 98.6% | 100.0% | 100.0% |
| light | module | 91.0% | 95.8% | 96.5% | 97.2% | 97.9% |
| light | course | 86.1% | 93.8% | 95.1% | 95.1% | 95.1% |
| medium | lesson | 93.1% | 97.2% | 98.6% | 99.3% | 100.0% |
| medium | module | 84.7% | 91.0% | 93.8% | 95.8% | 95.8% |
| medium | course | 80.6% | 86.8% | 88.9% | 91.7% | 93.1% |
| heavy | lesson | 67.4% | 81.9% | 88.9% | 91.7% | 92.4% |
| heavy | module | 51.4% | 60.4% | 64.6% | 69.4% | 75.7% |
| heavy | course | 36.1% | 45.8% | 50.0% | 52.8% | 59.0% |

Pruned lesson scope (prefilter shortlist k, then the scorer):

| Level | k=3 top-1 | k=5 top-1 | k=8 top-1 | full lesson top-1 |
|---|---|---|---|---|
| light | 97.9% | 98.6% | 100.0% | 100.0% |
| medium | 97.2% | 98.6% | 99.3% | 100.0% |
| heavy | 78.5% | 81.9% | 81.9% | 80.6% |

Random words beyond the course shortlist (medium, 6 per ink): one scores at least the right word on 0 of 144 inks; one passes on 23 of 144.

## Timing on this host

Host: 2 CPUs, shared with other seats' browser runs; one-minute load average 3.8 before the timing step and 3.3 after it.

| Measure | median | p90 | max |
|---|---|---|---|
| One scoreWriting call, ms (alone, 981 calls) | 35.6 | 48.2 | 105.9 |
| One scoreWriting call, ms (two workers, 27840 calls) | 46.3 | 95.0 | |
| One word against its whole lesson, ms (24 words, lessons of 41.5 words on average, 77 at most) | 1505 | 2967 | 3116 |
| Prefilter over the lesson then 3 scorer calls, ms | 110 | | 164 |
| Prefilter over the lesson then 5 scorer calls, ms | 176 | | 255 |
| Prefilter over the lesson then 8 scorer calls, ms | 284 | | 346 |
| Prefilter over the lesson, ms (Node, same V8) | 2.27 | | 14.77 |
| Prefilter over all 1183 course words, ms (Node) | 50.5 | | 85.3 |
| Build one WordModel in the page, ms | 27.6 | 54.0 | total 40.4 s |

## Confidence rule (medium distortion)

Chosen: name the best word when its score is at least 95 and it beats the runner-up by at least 2 points. Searched score 60 to 99 and margin 0 to 40 in steps of 1; kept the rule with the most coverage whose precision, counting namings of in-scope inks and of inks whose word was removed from the scope, is at least 95% in both lesson pools.

| Level | Pool | In scope: named | right | precision | coverage | Out of scope: wrongly named | Precision, in and out of scope together |
|---|---|---|---|---|---|---|---|
| light | lesson, all words | 143 of 144 | 143 | 100.0% [97-100] | 99.3% | 6 of 144 (4.2%) | 96.0% |
| light | lesson, shortlist 3 | 141 of 144 | 140 | 99.3% [96-100] | 97.9% | 6 of 144 (4.2%) | 95.2% |
| light | course, shortlist 12 | 136 of 144 | 135 | 99.3% [96-100] | 94.4% | 20 of 144 (13.9%) | 86.5% |
| medium | lesson, all words | 139 of 144 | 139 | 100.0% [97-100] | 96.5% | 4 of 144 (2.8%) | 97.2% |
| medium | lesson, shortlist 3 | 136 of 144 | 136 | 100.0% [97-100] | 94.4% | 3 of 144 (2.1%) | 97.8% |
| medium | course, shortlist 12 | 130 of 144 | 129 | 99.2% [96-100] | 90.3% | 10 of 144 (6.9%) | 92.1% |
| heavy | lesson, all words | 29 of 144 | 29 | 100.0% [88-100] | 20.1% | 0 of 144 (0.0%) | 100.0% |
| heavy | lesson, shortlist 3 | 29 of 144 | 29 | 100.0% [88-100] | 20.1% | 0 of 144 (0.0%) | 100.0% |
| heavy | course, shortlist 12 | 27 of 144 | 24 | 88.9% [72-96] | 18.8% | 6 of 144 (4.2%) | 72.7% |

Recommended rule (score at least 95, margin at least 10):

| Level | Pool | Named | Right | Coverage | Out of scope: wrongly named | Precision, in and out of scope together |
|---|---|---|---|---|---|---|
| light | lesson, all words | 116 | 116 | 80.6% | 2 of 144 | 98.3% |
| light | lesson, shortlist 3 | 123 | 122 | 85.4% | 5 of 144 | 95.3% |
| light | course, shortlist 12 | 61 | 61 | 42.4% | 5 of 144 | 92.4% |
| medium | lesson, all words | 110 | 110 | 76.4% | 4 of 144 | 96.5% |
| medium | lesson, shortlist 3 | 127 | 127 | 88.2% | 3 of 144 | 97.7% |
| medium | course, shortlist 12 | 67 | 67 | 46.5% | 2 of 144 | 97.1% |
| heavy | lesson, all words | 25 | 25 | 17.4% | 0 of 144 | 100.0% |
| heavy | lesson, shortlist 3 | 29 | 29 | 20.1% | 0 of 144 | 100.0% |
| heavy | course, shortlist 12 | 12 | 12 | 8.3% | 0 of 144 | 100.0% |

Smallest margin that reaches 95% at each score floor (medium; worst of the two pools):

| Score floor | Margin | Precision | Coverage |
|---|---|---|---|
| 60 | 36 | 96.1% | 42.4% |
| 70 | 36 | 96.1% | 42.4% |
| 80 | 36 | 96.1% | 42.4% |
| 85 | 36 | 96.8% | 42.4% |
| 90 | 36 | 96.8% | 42.4% |
| 95 | 0 | 97.2% | 94.4% |

## Kill criteria

- Lesson top-1 at medium: 100.0% (kill if under 85%): pass.
- One word against the whole lesson, median 1505 ms (kill if over 250 ms): KILL.

## Q3 inputs from the font (Noto Naskh Arabic, pad layout)

Words with more than one part: 921 of 1183. Gap from the left edge of the ink so far to the right edge of the next part, in ems (1848 gaps): median 0.086, p90 0.136, p95 0.136, p99 0.136, max 0.147; 15.4% overlap (negative). The font's word space is 0.250 em.
Word body width in ems: min 0.10, p5 0.92, median 1.90, max 4.67.
Multi-part words, share of the word's width written when only the last part is still to come: median 0.60; under 0.6 for 50.1% of 921 words.

## Q1 local check (Chromium on this Linux host, page from file://)

```
{
 "default": {
  "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.8154.6 Safari/537.36",
  "isSecureContext": true,
  "protocol": "file:",
  "createHandwritingRecognizer": false,
  "queryHandwritingRecognizer": false,
  "ar": "no queryHandwritingRecognizer",
  "en": "no queryHandwritingRecognizer"
 },
 "experimental web platform features": {
  "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.8154.6 Safari/537.36",
  "isSecureContext": true,
  "protocol": "file:",
  "createHandwritingRecognizer": true,
  "queryHandwritingRecognizer": true,
  "ar": "null",
  "en": "null"
 }
}
```
