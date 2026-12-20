# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

Version 0.2.0: the full course on a path, New words in every lesson, and a Windows installer.

### Added

- A course of five modules that follows the Alif Baa and Al-Kitaab textbooks in their order. The conversations, characters, sentences, and exercises are written for Qalam; nothing is copied from the books.
- Module 1, Letters and sounds: ten units in the letter order of Alif Baa (third edition), units 1 to 10, from the sounds of Arabic and the long vowels to alif maqṣūra and tanwīn, with the Eastern Arabic numerals. Each unit writes only letters taught so far, and has its own short conversation.
- Module 2, First conversations: five lessons built around short conversations (greetings, names, speaking and understanding Arabic, where you are from, naming things).
- Module 3, Al-Kitaab Part One: all 13 chapters with the textbook's topics and grammar in its order, from nisba adjectives, pronouns and plurals, and idafa through the present tense with لا, هذا and هذه, verbal nouns and the dual, the superlative, the past tense with ما, ordinals, the comparative with أن and إذا, relative clauses with قال and يقول, the future with لن, and لم with أنّ and إنّ. Every chapter teaches at least 18 words.
- Module 4, Al-Kitaab Part Two: all 10 lessons with the textbook's topics and grammar in its order, from finding a home, identity, and the market to holidays, the news, and university today, with كان and أصبح, the dual and active participles, large numbers, the passive, verb forms III and VI, ما زال, and إنّ and its sisters. Every lesson teaches at least 18 words.
- Module 5, Al-Kitaab Part Three: all 10 lessons with the textbook's topics and grammar in its order, from writers and their books, women and the law, and old tales to the Arabic language, religion and public life, globalization, citizenship, and the environment, with قد and لقد, hollow verbs, verb forms I to X, the subjunctive, the passive of hollow verbs, and four-letter verbs. Every lesson teaches at least 18 words.
- The Course tab is a path. Each module has a banner you can open and close, each unit or chapter has a row with one circle per part, and finished parts turn green. The next part is marked "Up next", and the card at the top can show it on the path or open it. Chips jump to a module. Nothing is locked, and after a part, Course puts you back on the circle you opened. Works with the keyboard: Tab moves between rows, and the arrow keys, Home, and End move along a row.
- New words: every lesson starts with New words parts built from its word list, at most six words each, and they are pen-first. Each word is introduced on a card with the vowelled form, transliteration, meaning, audio, and an example sentence from the lesson, and copied with the pen right away. Then each word is checked once (pick the meaning, pick the Arabic, or pick the word you heard), a match follows, and the part ends with every word written from memory from its English and its sound. Cards are not scored; wrong answers go to review. In Letters and sounds, New words use only words written in letters already taught, so a unit with none (unit 1) starts at Write.
- After New words, every lesson is practiced in four parts: Write, Drag and drop, Listen and write, and All together. Finishing a part marks it done on the lesson and on the path, and the button after a part leads to the next part, then the next lesson.
- Lesson page with the conversation played line by line in a man's and a woman's voice, transliteration and English you can hide, and the new words with audio.
- Sentence writing: every writing item in the conversation modules is a full sentence, and every conversation lesson has a sentence of five to eight words to copy and to write from dictation. A sentence is written one word at a time: each word is checked on its own, spoken, typed in print where you wrote it, and set in an answer line above the pad. A wrong word can be tried again or filled in.
- Listen and write exercises: the Arabic plays when the item opens, with Play and Slow buttons, and what was said and what it means are shown after checking. Some items accept more than one correct answer.
- Review: items missed on the first try come back for review, right away and then after 1, 3, 7, 14, and 30 days as you keep getting them right. A Review card on the Practice tab shows what is due and when the next review is, and the Course tab shows it when something is due.
- Practice tab with a button for each method (trace, copy, write from memory, listen and write, listen and answer, Word quiz, build a sentence, match pairs, build a word, free write with Claude), each drawing a random round from the whole course or one module, with a New round button. Word quiz asks New words checks.
- Numerals are read aloud by name.
- Course progress is saved in the browser. Save my progress and Load progress in Settings back up course progress, the review queue, and settings to a file and load them back, for example before updating Qalam. The Claude API key is never saved in the file.
- Settings shows the version and a source fingerprint, such as "Version 0.2.0, source abc1234".
- Windows installer: `npm run build:windows` builds `Qalam-Setup-x64.exe` and `Qalam-Setup-arm64.exe`, which install or update Qalam in your user folder with Start menu and Desktop shortcuts, offline and without admin rights. See Install on Windows in the README.
- Write about it: every conversation lesson now ends with a connected-writing part, a circle on the path after All together. It asks for 3 or 4 sentences of your own on the lesson's topic, with the lesson's goal as the instruction and cues from its own sentences ("Say you live in Chicago."). Write on the ruled Free write page; with a Claude API key, Claude reads and corrects it. Then compare with the lesson's sentences and mark each "I wrote this" or "Not yet". Letters units do not have it, and nothing from it goes to review.
- Today: a button at the top of both home tabs starts one daily session of about 12 items: what is due in Review, then writing from memory and from dictation from the lessons you have studied, then 2 New words checks from the unit you are on. At least half the items are pen work, and the session stays the same all day.
- Practice can draw from What I have studied, every lesson with a finished part, which is the default once you have progress. After picking a module, a lesson picker narrows a drill to one lesson.
- If a screen fails while it is shown, Qalam shows "Something went wrong. Your progress is saved." with a Back to home button, instead of a blank window.
- XP, a daily goal and a streak. Right first-try answers earn XP, pen work most, and finishing earns a bonus. Pick a daily goal of 30, 60, 90 or 120 XP. A day with 10 XP counts toward the streak, and every 7 counted days earn a rest day that keeps the streak through a missed day. A bar on every screen shows streak, goal, level and badges.
- 24 badges: one for each letter group and all 28 letters, words learned, sentences written, Write about it, units, perfect parts, each module, streak, daily goal, Keep writing and runs of right answers. The Achievements page shows them all, with your level, streak, the last 7 days and personal records.
- A complete page after every part, round and session: the praise word writes itself in, with XP, first-try and time tiles and the daily goal bar. New badges, a new level and the day's streak each get a page of their own. Celebrations are silent.
- Keep writing: an endless pen session from the Practice tab, the end of a part, and the end of the path, with a new word every 8 items, missed items coming back, and a summary of what to practice again.
- Settings, Goals and motion: the daily goal, and Motion, Full or Reduced. Reduced turns off confetti and moving celebrations, as the Windows reduced motion setting does.
- A wrong answer explains itself: a slip under the answer says what the answer is, what your answer is (a word you picked or built gets its own meaning), and why, from the course's own words and letters. Pen items name the dots each letter has and what the pen check found. You get one retry at once, which earns no XP; if the retry is wrong too, Show answer puts the answer in place (on the pad, the model is drawn in). Each word of a sentence has its own retry. Matching goes on after a mistake, says what both cards are, and offers Show answer from the second mistake.
- A right first answer shows "+N XP" where you answered, with your run from 3 in a row, and the daily goal pill opens into a bar that fills and tucks back. Crossing the goal adds a check and a small burst. XP is added at Check, in lessons and in Keep writing.
- Sentences are written on one line that types itself. Each word is checked when you rest the pen or start the next word to its left, with no Check press. A right word turns from your ink into print where you wrote it, is said aloud, and joins the answer line, and you keep writing on the same line. A thin saffron line fills under a word while its check is coming. When the line is full, the printed words lift away and you start again at the red margin. Short words such as لا and ما are checked the same way. A short word written much smaller than the line is not checked by itself; Check word pulses instead, so you can check it or go on to the next word. Check word still checks the word at once.
- A wrong word in a sentence is marked where you wrote it, with the green model, red marks and a red line under it, and the slip in the bar as before. Start writing on the pad to try it once more, or press Try again. A stroke you make just as the miss shows is kept faint and is not taken as your retry. Skip word fills the word in, in red, where you wrote it.
- Settings, Grading: Check words as I write (on by default) and Pause before checking, Short, Normal or Long. Both are saved in your progress file; a file from an earlier version leaves them as they are on this device.
- Listen and answer items have a Hint button beside Play and Slow. It shows the English of one right answer.
- Done: when the words you have written already make a full answer and a longer one is still possible, the bar says "That is a full answer. Keep writing, or press Done." Press Done to finish with what you have, or keep writing.
- More celebrations, all silent: Unit complete when you finish every part of a unit, lesson or chapter, with its Arabic title written in and its row of parts filling; streak milestones at 3, 7, 14, 30, 100 and 365 days, and every year after, with a ring of saffron dots round the drop; rays and confetti for the module badges; the alphabet set round the all-letters badge; a burst from the goal check on the complete page; and a teacher's mark, ١٠٠٪ circled in saffron, beside ممتاز on a perfect course part.

### Changed

- A refreshed look: bold rounded type for headings, numbers and buttons, buttons and answers that press down, brighter right and wrong colours, and a darker focus ring.
- A match with a mistake along the way, and a word built right only after Try again, now count as missed, as other items do: they come back once at the end of the part and go to Review.
- Progress files are version 2 and also hold XP, streak days and badges. Older copies of Qalam refuse them, so update every copy before moving progress; version 1 files still load, and leave your XP, badges, daily goal and Motion setting as they are.

- The home screen has one heading, the app name, and no longer scrolls sideways on a phone-width window: the header wraps.
- Trace, Copy, Write from memory (recall), and Listen and write in Practice now include the New words words, so each draws from 1483 items across the course instead of 657. Where an English cue names two words, such as فطور and الفطور for "breakfast", the item lists both and either counts. Word quiz asks one check per word.
- Two words with the same English, such as أصبح and صار ("he became"), are never in the same New words part, so a cue to write from memory names one word. Part Two lesson 9 now has five New words parts.
- The path keeps each unit on one line, now up to 10 circles. The circles are larger for the pen, and in a narrow window the line scrolls sideways on its own instead of wrapping.
- Test builds arrive by message with their files attached; the README says so and no longer says Al-Kitaab Part Two is unwritten.
- The home screen has Course and Practice tabs and leads with the course. The sample sets are no longer on the home screen; Practice draws from the course instead.
- An item counts as right on the first try only if the first check passed. Passing after Try again no longer counts, so the summary and review see the miss.
- A sentence with words filled in for you no longer offers Try again for the whole sentence: each word has had its own retry, and the sentence comes back at the end of the part and in Review.
- In a word, each dot must sit near one of the model's dots, so a different word with the same number of dots no longer passes.
- The Claude API key is kept in memory for the open Qalam window only. Qalam does not save it in Edge's storage or in a progress file, so you paste it again each time you open or reload Qalam. The key is sent only to api.anthropic.com, when you tap Check with Claude, Try again after a check that did not go through, or Test connection. The Remember the key setting is gone, and Qalam deletes any key an earlier version saved each time it opens. If you pasted a real key into an earlier version, delete it in the Console and create a new one. Other HTML files opened in the same Edge profile could read a saved key.
- A Claude API key pasted into the Workspace ID field by mistake is not saved, and Settings says to paste it in the API key field. Each time it opens, Qalam drops a key that was saved there before.
- Free write no longer keeps the text of your checked pages on the device, apart from the letters and words you last chose to practice. It keeps the recurring mistakes, how many pages you checked, and when you checked each of the last 30 and how many mistakes each had.
- Listen and answer in every lesson: each prompt says in plain English what to answer and as whom, such as "Answer that you live in Washington." or "Answer as Mona: you study Arabic.", and every natural answer counts: with or without أنا, with or without نعم or لا, and the short answer, such as في واشنطن or الشاي, unless the prompt asks for a full sentence. Each item also has a hint, the English of one right answer, ready for a Hint button.
- An item that accepts a short answer, such as نعم for "Are you a student?", no longer ends as soon as the short answer is written: it waits for Done, or for the rest of a longer answer.
- Each word set in a sentence follows the Speak what you choose and write setting. With it off, or with no Arabic voice, a short chime confirms the word instead.
- Listen and write in Practice, Today and Keep writing accepts only the sentence it plays. Write from memory, Trace and Copy made from a Listen and answer item accept only answers that say the same English, so "I live in Washington." accepts أنا أسكن في واشنطن but not في واشنطن.
- Letters and sounds: each unit's word list on the path and the lesson page shows only the words it teaches. Units 5, 9 and 10 add a match that pairs words with their sound, for shadda, the silent lām before sun letters, and tanwīn, and unit 4 adds one for the numerals 1, 5, 6 and 9. New words in units 7, 8 and 10 and in First conversations lesson 4 now hold other words, so their progress starts over: redo them.

### Fixed

- In a window 760 px wide or less, the answer line of a long sentence no longer shows a stray green line when it wraps to two rows.
- In a sentence, the writing line stays whole and in place while a wrong word's explanation shows. In a narrow window a long explanation scrolls inside the bar instead.
- The top guide line now leaves room for the hamza on أ, which was being cut off in the model.
- A part's best first-try count starts over when an update changes how many items the part has, so it never shows a best earned on other content.
- New words progress saved by test build 1, when a part held up to 8 words, no longer shows those parts as done, since they now hold other words: redo them. A word you missed keeps its review date, moved to the word's check in this build.
- Write about it quotes reported speech and sentences with we, us, or our ("Say “I said that the museum is old.”") instead of rewording them, and no longer gives two cues that differ only by yes or no.
- Every sentence is now vowelled with the joining vowel before the article, such as مِنَ القاهِرَة, عَنِ الوَقْف, تَغَيَّرَتِ اللُّغَة, and أَوِ الفَقْر. 31 sentences showed a sukun there; they are spoken the new way too.
- يقلق and تقلق now say whose action they are: "(he, it) worries (someone)" and "(she, it) worries (someone)".
- A word or sentence said after a check no longer plays over the next item's own word when you move on quickly.
- A damaged or unexpected saved value no longer leaves Home, Practice, Settings, or Free write blank. Qalam drops that one value and keeps the rest.
- The writing pad stays in view after a second wrong try, as it already did after the first and after Show answer. In a window 760 px wide or less, the instruction above the pad keeps to two lines while a result shows, so a wider font no longer pushes the pad under the bar.
- Bread, tea and bed in Write from memory, Today and Keep writing accept both their forms (خبز and الخبز, شاي and الشاي, سرير and الفراش) once both are taught. In Letters and sounds units 4 and 5, before the article's lām is taught, only خبز, شاي and سرير are asked.
- Al-Kitaab Part One, chapter 2: "Do you live with your family?" no longer accepts لا أسكن وحدي, which, written without a comma, reads "I don't live alone". Chapter 13: the question before "I decided to stay here" now asks "What did you decide?" instead of "Why did you stay here?". First conversations lessons 4 and 5 ask "Where are you from?" fully vowelled, as a question (مِنْ أَيْنَ أَنْتَ؟).
- If Qalam cannot start, the page now says so ("Qalam could not start. Your progress is saved. Close this page and open it again.") instead of staying blank.
- Al-Kitaab Part One no longer marks right answers wrong. Write from memory and Build a sentence accept the sentence with or without أنا, هو, هم or نحن where the verb already says who, the other natural word order (ابن عمي درس الهندسة beside درس ابن عمي الهندسة), a time word put first (كل يوم أشرب القهوة), and both forms a chapter teaches as equal: سوف أسافر beside سأسافر, في الصيف beside صيفا. Where the English fits two words the chapter teaches (my aunt, my cousin, the student, my friend), both count or the English says which.
- Al-Kitaab Part One never asks you to write a word, from memory or from dictation, before New words has taught it. Nine chapters teach a few more words (such as أنت, أدرس and كبيرة in chapter 1, and لأن and الصحراء in chapter 5), and chapter 9 teaches والنصف and chapter 11 بالخجل as they are written, so some New words parts hold other words now: redo them. Chapters 4 and 5 now have five New words parts, so their rows on the path have one more circle. Chapter 2 now teaches أستاذة and chapter 12 إن شاء الله, which Letters and sounds no longer teaches, so New words 3 of chapter 2 and New words 4 of chapter 12 each have one more word: redo them.
- The New words card for إنّ shows قال إن الجو بارد as its example, not a sentence with أنْ. الأخيرة is now "final", apart from الماضية, "last": chapter 7 asks for "the final year", and chapter 8 adds "I didn't travel last year." with الأخيرة as the wrong tile.
- Write about it in Al-Kitaab Part One gives each chapter a plain instruction with no grammar terms, and its cues cover it: chapter 11 has a cue with قال, chapter 13 one with إنّ, and chapter 1 no longer suggests both Washington and Chicago as where you live. Five new Write from memory sentences carry these cues.
- Al-Kitaab Part One glosses: كرة القدم is "soccer" and is spoken kurat al-qadam, أترك "I leave", أرجع "I go back", بالخجل "with shyness", and الثانوية العامة "the general secondary certificate (Egypt)". "Will you drink something cold?" now reads "Would you like something cold to drink?". "When is the exam?" also accepts الامتحان غدا, and "Where does your family live?" accepts عائلتي تسكن في كاليفورنيا.
- Letters and sounds and First conversations, from an independent walkthrough of both modules:
  - "Hello, Layla." in unit 10 accepts مرحبا and السلام عليكم as well as أهلا, with or without يا, and the unit teaches أهلا in New words first.
  - Write from memory accepts a sentence the course accepts for the same English elsewhere, such as أنا أتكلم العربية قليلا for "I speak Arabic a little."
  - Building an English sentence from tiles accepts other correct orders, such as "I speak a little Arabic".
  - "Thanks very much." is شكرا جزيلا, taught in unit 10's New words. شكرا جدا is no longer asked for.
  - Nothing is asked from memory before it is shown: unit 8 teaches كيف حالك, نعم and بخير in New words, and unit 10 teaches أهلا and شكرا جزيلا.
  - Unit 7 practises lām-alif: it traces لا and writes and hears طلاب, and both are New words.
  - "Where are you from?" is said and shown as مِنْ أَيْنَ أَنْتَ (min ayna anta) everywhere, and كَيْفَ حالُك keeps its fatha in the word banks.
  - A present-tense verb before the article is spoken with its ending, as the conversations say it: هَلْ تَتَكَلَّمُ العَرَبِيَّة, أَتَكَلَّمُ الإِنْجِلِيزِيَّة.
  - English that gives no gender accepts a woman's answer too ("The student is tall.", "I'm a student too."), and English that wants a man's words says so ("a tall student (a man)").
  - Unit 1 Listen and write says whether to write the letter or the word, since the letter wāw and the word واو sound the same.
  - Letter prompts read plainly: "Trace ʿayn, a sound from the throat.", "Trace alif maqṣūra, long a at the end of a word."
  - New words checks take wrong options from words you have already met, and never offer two that mean the same, such as جميل and جميلة.
  - "Answer no: this is a book." no longer takes لا alone, and "Is this a new book?" takes هو answers, as unit 9 does.
  - The conversations: in unit 2 Karim meets Nadia and in unit 4 his professor, Salma, since he and Huda already met in unit 1; units 1, 3, 8 and 10 have small fixes to a translation and to vowels.
  - Lesson 1 calls وعليكم السلام "And hello to you.", and lesson 4 no longer teaches the sentence أنا من أمريكا as a word.
- Vocabulary: قليلا is fully vowelled (قَلِيلًا); the New words cards for درجة الحرارة, وقت الفراغ and السنة القادمة show them without a case ending, while sentences keep the ending the conversations give them; أزور, أبقى, أسافر and أدرس read "I visit", "I stay", "I travel", "I study"; الماضية (last, the one just gone) and الساعة (the hour) have clearer meanings; and والسباحة is transliterated wa-s-sibāḥa.
- One set of right answers per meaning. Every writing item, whatever its kind and wherever it is, accepts every answer the course accepts for the same English: a Copy or Trace of "I live in Chicago." takes أنا أسكن في شيكاغو, chapter 8's "I didn't study literature." takes لم أدرس الأدب, and a Part Two "The wedding is in June." takes العرس في يونيو. 81 items accept more answers. Listen and write still accepts only what it plays, and a Listen and answer item takes only answers in its own words, since its question says who is speaking and about whom.
- Practice, Today and Keep writing accept what the lessons accept for the same sentence, even when the sentence is first dictated and only later asked with its other forms. A Listen and write drill keeps the lesson's wording, so it tells the letter و ("Write the letter you hear.") from the word واو, and the number ٤ from a word.
- A New words card always shows a sentence with its own word, whatever order the lesson's items are in: the card for إنّ never shows one with أنْ.
- Write about it in First conversations lessons 2 and 4 and Al-Kitaab Part One chapters 2, 5, 6, 8, 9, 10 and 12 has cues you can answer about yourself, one per idea. The sentences are your own, with no fixed speaker, name or place ("Say which city you are from.", "Say you are a student, with طالب for a man or طالبة for a woman."); three cues ask a question of a man ("Ask a man his name."). Between them they cover the task: the weather and the temperature in chapter 5, a reason with لأني and the teaching assistant in chapter 6, the major in chapter 8, and how long with سنتين in chapter 12.
- Al-Kitaab Part One says a present-tense verb before the article with its ending, as the conversations do: أَشْرَبُ القَهْوَة, لا أُحِبُّ الصَّيْف, لِماذا تَدْرُسُ العَرَبِيَّة, لَمْ أَدْرُسِ الأَدَب. Part Three says يَسْتَفِيدُ الطُّلّاب. Chapter 1 says أَيْنَ تَسْكُن with the fatha. Listen and write items with these sentences play the new form, so Review treats them as new items.
- Adjectives say their gender both ways: صغير is "small (masculine)" beside صغيرة "small (feminine)", and الطالب is "the student (man)" beside الطالبة "the student (woman)".
- Practice, Today and Keep writing accept أنا لا أفهم for "I don't understand", as First conversations lesson 3 does.
- Chapter 12's Listen and answer "Answer no, in a full sentence: you won't travel in the summer." accepts لن أسافر صيفا and أنا لن أسافر صيفا, as the chapter's Write from memory does.
- Write about it in Al-Kitaab Part One chapter 11 has cues of its own, and one asks for a sentence with التي ("Say who a woman you know is, with التي."). The others ask about a friend with الذي, what someone said with قال or قالت, and when you feel shy.

## [0.1.0] - 2026-11-23

First build: the core mechanics with sample items.

### Added

- Writing pad for the Surface Pen: pressure ink, round pen and angled qalam nib, palm rejection, eraser end and barrel button, undo and redo, Edge low-latency ink, notebook guides with the margin on the right.
- Handwriting scoring against the bundled Noto Naskh Arabic font, with checks for dots, look-alike letters, and stroke direction. Trace, copy, and write-from-memory modes, plus a Show me animation.
- Drag and drop for pen, touch, mouse, and keyboard: build a sentence (right to left and left to right), match pairs, and build a word from letters with live joining.
- Free write reviewed by the Claude API: transcription, correction, translation, numbered mistakes on the page, a local record of recurring mistakes, and practice sets built from them.
- Speech: letters read by name, words and sentences from fully vowelled text, every choice spoken, Saudi Arabic natural voice preferred.
- Lesson runner, Pen check screen, and Settings.
- Version control conventions, unit tests (Vitest), browser tests (Playwright), linting, formatting, and CI on GitHub Actions.

### Fixed

- A tile dropped into the sentence line now lands exactly where the gap was shown, even while other tiles are still gliding.

[Unreleased]: https://github.com/clearmindsupply/Qalam/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/clearmindsupply/Qalam/releases/tag/v0.1.0
