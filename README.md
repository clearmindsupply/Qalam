# Qalam

Qalam is a pen-first language learning app, starting with Arabic, with lessons built around short conversations. Every lesson starts with its new words, then is practiced four ways: writing the words by hand on a scored pad, arranging them with drag and drop, hearing Arabic and writing what was said or an answer to it, and a mixed round with earlier lessons. Every conversation lesson ends with Write about it, a few sentences of your own on the lesson's topic, and a Today session each day mixes review with writing from what you have studied.

## Open it now

From the repository folder, double-click `Open Qalam.cmd`. It opens `dist/index.html` in its own Edge window, with no install and no internet needed. That file is the whole app, so you can also open it in Edge yourself. To keep the launcher handy, right-click it, choose Show more options, then Send to, then Desktop (create shortcut). If you only have the files from a build message, use Install on Windows below.

Start with **Pen check** to confirm the pen is coming through. Settings and course progress are saved in Edge on this device.

## Install on Windows

The installer puts Qalam in your user folder and adds Start menu and Desktop shortcuts, with no admin rights and no internet. It is unsigned, so Windows and Edge warn before running it. That is expected for a personal build.

1. Get the file for your PC: `Qalam-Setup-arm64.exe` for an ARM64 PC such as a Surface Pro with a Snapdragon chip, or `Qalam-Setup-x64.exe` for a standard 64-bit PC. Each test build comes attached to the message that announces it, with a read-me that lists each file's SHA-256. Nothing is on the repository's Releases page yet.
2. If Edge says the file is not commonly downloaded, open the downloads list and choose the three dots, Keep, then Show more, then Keep anyway.
3. Run it. If SmartScreen shows "Windows protected your PC", choose More info, then Run anyway. Qalam installs and opens in its own Edge window.

If Smart App Control blocks it, there is no Run anyway button. Take the `Qalam.html` that came with the installer, [check its hash](docs/install-windows.md#check-the-file), save it as `%LOCALAPPDATA%\Qalam\Qalam.html` and open it in Edge.

To update, first open Settings and choose Save my progress. Then close Qalam and run the newer installer.

[Install on Windows in full](docs/install-windows.md) covers checking the file's hash, which Edge profile the shortcuts open, making a shortcut by hand, what the installer writes, uninstalling, and building the installers yourself.

## What you can do

The home screen has two tabs, Course and Practice, with Today at the top of both. The full list, with details and source paths, is in [docs/features.md](docs/features.md).

### Today

- One tap starts the day's session of up to 12 items: due review, writing from memory and from dictation, and 2 new words, each shown on its card before it is checked. While there is little to draw from, as on your first day, it is shorter. It stays the same all day, and once it is done its card says so.

### Course

- Five modules on one path: Letters and sounds (in the Alif Baa letter order), First conversations, and Al-Kitaab Parts One, Two and Three. Nothing is locked.
- Each lesson opens with a conversation between a man and a woman. Play it whole or a line at a time.
- New words come first: a card for each word, a check on each one, then each word written from memory.
- Then four parts: Write, Drag and drop, Listen and write, and All together.
- Listen and answer prompts say in English what to answer. Every natural answer counts, short ones too unless the prompt asks for a full sentence, and Hint shows how one answer starts: its first Arabic word and how many words follow. The answer line has a slot for each of those words.
- Conversation lessons close with Write about it: 3 or 4 sentences of your own on the topic.
- Tap a unit's title to see its lesson page with your best score on each part.

### Practice

- A drill for each kind of exercise, from Trace to Build a word, drawn from what you have studied, the whole course, one module or one lesson.
- Keep writing: an endless pen session that starts with what is due for review.

### Review

- Anything you miss on the first try comes back right away, then after 1, 3, 7, 14 and 30 days while you keep getting it right.
- Review now runs a round of up to ten.

### Settings

- Save my progress downloads a backup file, and Load progress restores it.
- Your daily goal and Motion, the Arabic voice, Edge's low-latency ink, the pass score, Check words as I write with its pause, and your Claude key.
- The version and source fingerprint, at the bottom.

### Free write and Claude

- Write anything on a ruled page and tap Check with Claude. It reads the page, corrects it, translates it, and boxes each mistake on your ink.
- It tracks the mistakes you repeat, and Practice these turns them into a writing set.
- You need your own Claude API key: create one, paste it in Settings, and tap Test connection ([set up Claude](docs/features.md#set-up-claude)).

### Across the app

- A bar on every screen shows your streak, daily goal, level and badges, and opens Achievements. From this version on, badges and counts of what you write, such as a letter group or Sentences written, count only what you write with the pen and pass, not what you skip. Parts you finished before this version still count as they did, since Qalam did not keep then which items were skipped.
- The pen pad has pressure ink, palm rejection, the eraser end, undo, and notebook guide lines.
- Sentences are written on one line with no button to press: each word is checked when you rest the pen or start the next word. A right word turns from ink into print where you wrote it and is spoken, and you keep writing beside it. Check word still checks at once, and Settings can turn the automatic check off. When what you have written is already a full answer and a longer one is possible, Done finishes the item.
- Every letter and word is scored on its shape and its dots.
- A wrong answer explains itself and gives you one retry, which earns no XP; if that misses too, Show answer puts the answer in. Matching has no retry: it goes on after a mistake, and Show answer is offered from the second. In a sentence the missed word is marked where you wrote it. When Qalam can tell which course word you wrote instead, the slip names it under "You wrote". A word or letter written on its own that Qalam is sure is another course word is marked wrong as that word, even when its shape is close to the answer.
- Drag and drop works with the pen, a finger, a mouse, or the keyboard.
- Arabic is spoken from vowelled text, and a single letter is read by its name.

## Your progress and privacy

- Progress, settings and the review queue are saved in Edge, in one Edge profile, not in the install folder. They survive updates. Clearing Edge's site data erases them.
- Save my progress in Settings downloads a backup file, and Load progress reads it back. Save before you update, switch Edge profiles, clear browsing data or move to another device.
- Every HTML file you open from disk in the same Edge profile can read and change Qalam's saved data. Do not open HTML files you do not trust in that profile.
- Qalam keeps your Claude key in memory for the open window only, so you paste it again each time you open or reload Qalam. It talks to Claude only when you tap Check with Claude, Try again after a check that did not go through, or Test connection.
- The app calls the Claude API straight from the browser with your own key, which is fine for a personal tool. A public release needs a small back end that holds the key and forwards requests, so users never see it.

What is saved, what other files can see, and exactly what goes to Claude: [Your data and privacy](docs/data-and-privacy.md).

## Develop

You need Node 20 or newer (`.nvmrc` pins 22). On the Surface, install the Windows ARM64 build from nodejs.org, or work on the Pop!_OS machine. Until the toolchain upgrade, do not run `npm run dev` on Windows; build and open `dist/index.html` there instead ([why](CONTRIBUTING.md#do-not-run-the-dev-server-on-windows-yet)).

```
git clone https://github.com/clearmindsupply/Qalam.git
cd Qalam
npm ci
npm run dev      # Linux or macOS only for now: http://localhost:5173 with live reload
npm run build    # type-checks, then writes the single file dist/index.html
npm run check    # everything CI runs: types, lint, format, unit tests, build, browser tests
```

`Open Qalam.cmd` always opens whatever is in `dist/`, so run the build after changes. To build the Windows installers, see [Build it yourself](docs/install-windows.md#build-it-yourself).

For iPhone, iPad and Android, see [Qalam on iPhone, iPad and Android](docs/platforms.md): the Capacitor scaffold in `native/`, the sync check, and what is left to do.

Tests: unit tests live next to the code (`src/**/*.test.ts`, run with `npm test`); browser tests live in `tests/e2e` (run with `npm run test:e2e` after a build) and drive the built app with real pen, touch, mouse, and keyboard events. See [CONTRIBUTING.md](CONTRIBUTING.md) for branches, commits, pull requests, and releases.

In the Edge dev console (F12), `window.__qalam` exposes `scoreWriting`, `layoutLine`, `getRefInfo`, and `skeletonStrokes` for tuning the scorer, and `recognize`, `scopeFor` and `recognizeMiss` among the hooks for the recognizer behind "You wrote".

### Layout

```
src/
  main.tsx     startup: fonts, the motion setting, debug hooks; App.tsx is the hash router
  debug.ts     window.__qalam, the hooks for tests and the console
  version.ts   the version and source fingerprint shown in Settings
  core/        settings (saved in the browser), stored-value checks, Save and Load progress, motion, bundled font, geometry helpers
  script/      ScriptConfig per writing system; arabic.ts is the only one so far
  ink/         InkPad (pen input, palm rejection, eraser, undo) and stroke rendering
  writing/     line layout and guides, the scorer, raster helpers, the Show me animation, the sentence line (flowLine.ts), when a written word is finished (boundary.ts), the recognizer behind "You wrote" (recognize.ts, recognizeRun.ts, wordModel.ts) and the check that marks a single word written as another course word (padGate.ts)
  dnd/         drag engine and FLIP animation hook
  exercises/   WritingExercise and its sentence line (FlowLayer), WordBank, MatchPairs, LetterBuilder, ChooseExercise, IntroCard, Runner, KeepRunner, the complete page, retries and explanations (tries.ts, explain.ts), XP pop, shared UI
  course/      course types, vocabulary, exercise and letter builders, New words, Write about it, the modules, practice drills and scopes, Today, Keep writing, review, saved progress, XP and streak, badges, rewards, celebrations
  platform/    the platform adapter for native apps: interface, web implementation, Capacitor bridge types, Arabic voice genders, the storage mirror rule
  content/     sample.ts: sample sets for each exercise type; vocalized.ts: vowelled forms for speech
  screens/     Home, the Course path, Lesson overview, Write about it, Free write and its shared ruled page, Pen check, Settings, Achievements, the stats bar, celebrations and badge seals, the error boundary
  ai/          Claude API client, page image export, audit prompt and schema, writing profile, practice sets
  audio/       speech rules (letter names, vowelled text), browser voices, sound effects
tests/e2e/     Playwright browser tests (scorer calibration, pen pad, sentence line, recognizer, retries, drag and drop, speech, free write, course, path, New words, Write about it, Today and Practice scopes, XP, streak, badges, Keep writing, celebrations, where the Claude key is kept)
native/        Capacitor project for iPhone, iPad and Android, with its own package.json (see docs/platforms.md)
docs/          install-windows.md, features.md, data-and-privacy.md, platforms.md
tools/         build-windows.mjs and windows/, the Go installer for x64 and ARM64 (see tools/windows/README.md)
context/       notes for new Claude sessions: overview, architecture, course, workflow, decisions, status
.github/       CI workflow, Dependabot, PR and issue templates
```

Adding another writing system (Korean, Devanagari) means adding a `ScriptConfig` with its font, guide-line characters, writing direction, and look-alike groups. The pad, scorer, and drag engine do not change.

### Fonts

Qalam bundles two typefaces in the single HTML file, both under the SIL Open Font License, Version 1.1 (https://openfontlicense.org). The license text is in each package's `LICENSE` file under `node_modules/@fontsource/`.

- Noto Naskh Arabic (`@fontsource/noto-naskh-arabic`), weights 400 and 700, Arabic subset: Copyright 2022 The Noto Project Authors (https://github.com/notofonts/arabic).
- Nunito (`@fontsource/nunito`), weights 800 and 900, Latin subset, used as "Qalam Rounded" for headings, numbers and buttons: Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito).

## Known limits

- The scorer, and the rules that decide when a word in a sentence is finished, are calibrated on synthetic strokes. They need real handwriting from the Surface pen to tune. Meanwhile the pass score and the pause before checking can be changed in Settings.
- "You wrote" was tuned on synthetic strokes too, so on real handwriting it will name a word less often. Now and then it can name a shorter course word inside the one you wrote, such as جيب for حبيب. The same recognizer now marks a single word wrong when it is sure the word is another course word. In testing, it refused no complete correct word on synthetic strokes: every course word in six styles (the font's own shape taken two ways, each also with its last stroke run on, a slanted and shaky hand, and a wobble) at three screen sizes, 20,912 checks; every course word with ر, ز, د or ذ, and those four letters, written higher, lower, smaller and shallower, 18,683 checks; and the 455 measured words written through the pad itself in the font's shape and in the probe ink at each size. On a letter's pad it never marks ز as ذ or ر as د, or the other way round, since only the line separates them. It has not yet been measured on real handwriting, which is messier than any of these.
- In a sentence, a word started very close to the one before it, less than about a quarter of the letters' size away, is checked together with that word, as one word, and that counts as a miss. Leave a clear gap between words.
- In a sentence, a wrong word written with the next word right after it is now and then cut short: the miss marks only its first letters, and the rest of it stays faint with the next word's ink. After Skip word, when the next word's ink passes as that word, the rest fades and the next word is checked alone. When you press Skip word before writing the next word, the rest stays as the next word's start and is checked with it: rub it out with the eraser first. A wrong word written much narrower than the word asked for can still take the next word with it into its miss.
- A word written without its last letter is marked wrong, with the letter named, but it can still pass when the letter before it is written joined on, as in the whole word, instead of ended, and when it looks like another answer the item takes (جوعا, جوعان without its ن, passes as جائع). When the check catches another slip, such as a missing first letter, its hint still names the last letter.
- Show me animates parts of the letter, not true stroke paths. Authored stroke-order data per letter would replace it.
- Speech uses Edge's voices. The Arabic natural voices need an internet connection; offline speech needs an Arabic voice installed in Windows.
- Free write, and Check with Claude in Write about it, need an internet connection and a Claude API key. Everything else works offline, apart from the natural voices above.
- Progress, the review queue, XP, streak and badges live in one Edge profile. Clearing site data or moving to another browser starts them empty, unless you load a file saved with Save my progress.
- A dot written far enough off its spot to rest on a neighboring letter can be read as part of that letter, and the dot count then comes up short. The reverse also happens: a short piece of a letter written with a separate pen stroke, away from the body, can be counted as a dot.
- The course teaches Modern Standard Arabic. Spoken dialects are not covered yet.

## Al-Kitaab

Qalam is not affiliated with or endorsed by Georgetown University Press or the authors of Al-Kitaab. The conversations, characters, sentences, and exercises are written for Qalam. Nothing is copied from the textbooks; the modules follow their sequence so the app lines up with a class that uses them.
