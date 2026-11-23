# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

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
