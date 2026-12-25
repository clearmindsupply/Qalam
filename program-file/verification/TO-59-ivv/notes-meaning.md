# TO-59 IV&V working notes: meaning review (resume aid; the record is TO-59-ivv.md)

Own dump (tools /home/claude/ivv59tools/dump.ts, diff.py) agrees with the seat: 138 forms on 37 Listen and answer items,
63 forms on 26 other lesson items through the pool, 0 answers removed, 0 dictations changed, 0 models/prompts/hints changed.

Every one of the 138 respond forms read against its prompt and question: each is a correct answer that says what the
prompt asks, in natural MSA. None changes the meaning, none drops what the prompt asks for (short answers mirror short
answers the item already took), none is ungrammatical. Fronted adverb + pronoun orders (كل يوم أنا أذاكر, في البيت أنا
أفصل النفايات, اليوم أنا وصلت ...) are marked but grammatical. أفضل for أحسن: right (هَذَا أَفْضَل, vowelled أَفْضَل).
لم أسافر for ما سافرت (ak1-c8): right, the standard MSA past negative; the prompt does not name ما.
Vowelling follows the course's conventions (pausal endings in sentences; joining kasra لَمْ أُسافِرِ السَّنَة).
No form is a distinctive textbook sentence: all are word swaps or moves of sentences already in the course.

Missing (lead closure, data/lead-closure.txt): أنا اليوم وصلت إلى السوق متأخرا (item A: اليوم وصلت إلى السوق متأخرا with
the leading أنا the item takes) is refused. Same gap, B: أنا كل يوم أذاكر, أنا السنة الماضية لم أسافر, أنا مساء أذهب إلى
العمل, أنا في الصيف أريد أن أزور عائلتي, أنا في الصيف لن أسافر, نحن بعد الزواج استقررنا في هذا الحي, أنا في الجامعة أدرس
الإعلام, أنا في البيت أفصل النفايات (the 'front' move goes before أنا, never after it; ak2-l8 alone has an after-أنا rule).
Left out by MAX_WRITE_WORDS (R-32/33): 3 nine-word forms; stated by the seat.

Refused (data/refused-check.txt): 1861 dictations accept only their sentence; 67 meaning-changing forms on 19 items refused
(order C, council's الشاي/هو/أبي/وصلت متأخرا, more).
Mutations (mutations.txt): M1 to M8 each fail the tests that should catch them (digest fails on a changed dictation).
