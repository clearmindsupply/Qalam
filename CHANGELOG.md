# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Module 1, First conversations: five lessons built around short conversations (greetings, names, speaking and understanding Arabic, where you are from, naming things), each practiced in four parts: Write, Drag and drop, Listen and write, and All together.
- Lesson page with the conversation played line by line in a man's and a woman's voice, transliteration and English you can hide, and the new words with audio.
- Listen and write exercises: the Arabic plays when the item opens, with Play and Slow buttons, and what was said and what it means are shown after checking. Some items accept more than one correct answer.
- Course progress saved in the browser, shown on each lesson and on the home screen, and a button to move on to the next part or lesson.
- Sentence writing: every writing item in the course is now a full sentence. A row of word chips above the pad shows each word's status.
- Check word: after writing a word, check it on its own. It is spoken aloud, marked right or wrong, and a wrong word can be rewritten with one tap. Checking the whole sentence marks each word and names the ones to fix.

### Changed

- In a word, each dot must sit near one of the model's dots, so a different word with the same number of dots no longer passes.
- The top guide line now leaves room for the hamza on أ, which was being cut off in the model.
- The home screen leads with the course; the sample sets move under Practice the mechanics.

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
