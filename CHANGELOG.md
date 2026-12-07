# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- New words: every lesson now starts with New words parts built from its word list, at most eight words each. Words are introduced two at a time on cards with the vowelled form, transliteration, meaning, audio, and an example sentence from the lesson, then checked: pick the meaning, pick the Arabic, or pick the word you heard. Each part ends with a match. Cards are not scored; wrong answers go to review.
- Word quiz: a practice drill of New words checks from the whole course or one module.
- Save my progress and Load progress in Settings: back up course progress, the review queue, and settings to a file and load them back, for example before updating Qalam. The Claude API key is never saved in the file.
- Settings shows the version and a source fingerprint, such as "Version 0.2.0, source abc1234".
- Windows installer: `npm run build:windows` builds `Qalam-Setup-x64.exe` and `Qalam-Setup-arm64.exe`, which install or update Qalam in your user folder with Start menu and Desktop shortcuts, offline and without admin rights. See Install on Windows in the README.

- Review: items missed on the first try come back for review, right away and then after 1, 3, 7, 14, and 30 days as you keep getting them right. A Review card on the Practice tab shows what is due and when the next review is, and the Course tab shows it when something is due.
- Full sentences: every conversation lesson now has a sentence of five to eight words to copy and to write from dictation.

- Al-Kitaab Part One chapters 6 to 13: free time with verbal nouns and the dual, the superlative, the past tense with ما, the daily routine with ordinals, the comparative with أن and إذا, relative clauses with قال and يقول, the future with لن, and لم with أنّ and إنّ. The module now follows the whole of Part One.

- Letters and sounds module: nine units in the letter order of Alif Baa (third edition), units 2 to 10, from the long vowels to alif maqṣūra and tanwīn, with the Eastern Arabic numerals. Each unit writes only letters taught so far, and has its own short conversation.
- Al-Kitaab Part One module: chapters 1 to 5 with the textbook's topics and grammar in its order (nisba adjectives, pronouns and plurals, idafa, the present tense and لا, weather, هذا and هذه, the tens). Conversations, characters, and exercises are original.
- Home screen with Course and Practice tabs. Course has a card that picks up at the first unfinished part. Practice has a button for each method (trace, copy, write from memory, listen and write, listen and answer, build a sentence, match pairs, build a word, free write with Claude), each drawing a random round from the whole course or one module, with a New round button.
- Numerals are read aloud by name.

- Module 1, First conversations: five lessons built around short conversations (greetings, names, speaking and understanding Arabic, where you are from, naming things), each practiced in four parts: Write, Drag and drop, Listen and write, and All together.
- Lesson page with the conversation played line by line in a man's and a woman's voice, transliteration and English you can hide, and the new words with audio.
- Listen and write exercises: the Arabic plays when the item opens, with Play and Slow buttons, and what was said and what it means are shown after checking. Some items accept more than one correct answer.
- Course progress saved in the browser, shown on each lesson and on the home screen, and a button to move on to the next part or lesson.
- Sentence writing: every writing item in the conversation modules is a full sentence.

### Changed

- Lesson pages and the home screen count New words parts with the others, and the continue card and the button after a part lead through them in order.
- The Course tab is now a path. Each module has a banner you can open and close, each unit or chapter has a row with one circle per part, and finished parts turn green. The next part is marked "Up next", and the card at the top can show it on the path or open it. Chips jump to a module. Nothing is locked, and after a part, Course puts you back on the circle you opened. Works with the keyboard: Tab moves between rows, and the arrow keys, Home, and End move along a row.
- Sentences are written one word at a time. Each word is checked on its own, spoken, and set in print in an answer line above the pad, which then clears for the next word. A wrong word can be tried again or filled in. This replaces the word chips, Check word on a full line, and checking the whole sentence at once.
- An item counts as right on the first try only if the first check passed. Passing after Try again no longer counts, so the summary and review see the miss.

- In a word, each dot must sit near one of the model's dots, so a different word with the same number of dots no longer passes.
- The top guide line now leaves room for the hamza on أ, which was being cut off in the model.
- The home screen leads with the course. The sample sets are no longer on the home screen; Practice draws from the course instead.
- First conversations is now module 2, after Letters and sounds.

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
