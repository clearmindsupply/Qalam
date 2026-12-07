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
- New words: every lesson starts with New words parts built from its word list, at most eight words each. Words are introduced two at a time on cards with the vowelled form, transliteration, meaning, audio, and an example sentence from the lesson, then checked: pick the meaning, pick the Arabic, or pick the word you heard. Each part ends with a match. Cards are not scored; wrong answers go to review. In Letters and sounds, New words use only words written in letters already taught, so a unit with none (unit 1) starts at Write.
- After New words, every lesson is practiced in four parts: Write, Drag and drop, Listen and write, and All together. Finishing a part marks it done on the lesson and on the path, and the button after a part leads to the next part, then the next lesson.
- Lesson page with the conversation played line by line in a man's and a woman's voice, transliteration and English you can hide, and the new words with audio.
- Sentence writing: every writing item in the conversation modules is a full sentence, and every conversation lesson has a sentence of five to eight words to copy and to write from dictation. A sentence is written one word at a time: each word is checked on its own, spoken, and set in print in an answer line above the pad, which then clears for the next word. A wrong word can be tried again or filled in.
- Listen and write exercises: the Arabic plays when the item opens, with Play and Slow buttons, and what was said and what it means are shown after checking. Some items accept more than one correct answer.
- Review: items missed on the first try come back for review, right away and then after 1, 3, 7, 14, and 30 days as you keep getting them right. A Review card on the Practice tab shows what is due and when the next review is, and the Course tab shows it when something is due.
- Practice tab with a button for each method (trace, copy, write from memory, listen and write, listen and answer, Word quiz, build a sentence, match pairs, build a word, free write with Claude), each drawing a random round from the whole course or one module, with a New round button. Word quiz asks New words checks.
- Numerals are read aloud by name.
- Course progress is saved in the browser. Save my progress and Load progress in Settings back up course progress, the review queue, and settings to a file and load them back, for example before updating Qalam. The Claude API key is never saved in the file.
- Settings shows the version and a source fingerprint, such as "Version 0.2.0, source abc1234".
- Windows installer: `npm run build:windows` builds `Qalam-Setup-x64.exe` and `Qalam-Setup-arm64.exe`, which install or update Qalam in your user folder with Start menu and Desktop shortcuts, offline and without admin rights. See Install on Windows in the README.

### Changed

- The home screen has Course and Practice tabs and leads with the course. The sample sets are no longer on the home screen; Practice draws from the course instead.
- An item counts as right on the first try only if the first check passed. Passing after Try again no longer counts, so the summary and review see the miss.
- In a word, each dot must sit near one of the model's dots, so a different word with the same number of dots no longer passes.
- The Claude API key is kept for the open Qalam window and survives a reload. You paste it again each time you open Qalam. Edge writes the window's session data, including the key, to your Edge profile folder while Qalam is open. After Qalam closes, that copy can stay on disk, even through later Edge starts, depending on your Edge start-up setting. Other HTML files cannot read it unless one is opened in the Qalam window itself while the key is there. Clearing the key field before you close Qalam removes it from the window, and Edge's copy goes when Edge itself closes. The Remember the key setting is gone, and a key that an earlier test build saved is deleted the first time this version opens. Other HTML files opened in the same Edge profile could read a saved key.
- Free write no longer keeps the text of your checked pages on the device, apart from the words you last chose to practice. It keeps the recurring mistakes, how many pages you checked, and when you checked each of the last 30 and how many mistakes each had.

### Fixed

- The top guide line now leaves room for the hamza on أ, which was being cut off in the model.
- A damaged or unexpected saved value no longer leaves Home, Practice, Settings, or Free write blank. Qalam drops that one value and keeps the rest.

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
