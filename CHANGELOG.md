# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Al-Kitaab Part One chapters 6 to 13: free time with verbal nouns and the dual, the superlative, the past tense with ما, the daily routine with ordinals, the comparative with أن and إذا, relative clauses with قال and يقول, the future with لن, and لم with أنّ and إنّ. The module now follows the whole of Part One.

- Letters and sounds module: nine units in the letter order of Alif Baa (third edition), units 2 to 10, from the long vowels to alif maqṣūra and tanwīn, with the Eastern Arabic numerals. Each unit writes only letters taught so far, and has its own short conversation.
- Al-Kitaab Part One module: chapters 1 to 5 with the textbook's topics and grammar in its order (nisba adjectives, pronouns and plurals, idafa, the present tense and لا, weather, هذا and هذه, the tens). Conversations, characters, and exercises are original.
- Home screen with Course and Practice tabs. Course has a card that picks up at the first unfinished part. Practice has a button for each method (trace, copy, write from memory, listen and write, listen and answer, build a sentence, match pairs, build a word, free write with Claude), each drawing a random round from the whole course or one module, with a New round button.
- Numerals are read aloud by name.

- Module 1, First conversations: five lessons built around short conversations (greetings, names, speaking and understanding Arabic, where you are from, naming things), each practiced in four parts: Write, Drag and drop, Listen and write, and All together.
- Lesson page with the conversation played line by line in a man's and a woman's voice, transliteration and English you can hide, and the new words with audio.
- Listen and write exercises: the Arabic plays when the item opens, with Play and Slow buttons, and what was said and what it means are shown after checking. Some items accept more than one correct answer.
- Course progress saved in the browser, shown on each lesson and on the home screen, and a button to move on to the next part or lesson.
- Sentence writing: every writing item in the course is now a full sentence. A row of word chips above the pad shows each word's status.
- Check word: after writing a word, check it on its own. It is spoken aloud, marked right or wrong, and a wrong word can be rewritten with one tap. Checking the whole sentence marks each word and names the ones to fix.

### Changed

- Writing items are four words at most, so a sentence fits on one line of the pad. Longer sentences stay in the drag-and-drop exercises.
- When a whole sentence is checked, each small mark goes first to the word whose written letters it sits over, which keeps dots near a word boundary with the right word.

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
