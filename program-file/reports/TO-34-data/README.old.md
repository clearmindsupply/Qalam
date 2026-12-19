# Qalam

Pen-first language learning, starting with Arabic. Lessons are built around short conversations. Every lesson starts with its new words, then is practiced four ways: writing the words by hand on a scored pad, arranging them with drag and drop, hearing Arabic and writing what was said or an answer to it, and a mixed round with earlier lessons. Every conversation lesson ends with Write about it, a few sentences of your own on the lesson's topic, and a Today session each day mixes review with writing from what you have studied.

## Open it on the Surface

Double-click `Open Qalam.cmd`. It opens `dist/index.html` in its own Edge window, with no install and no internet needed. To keep it handy, right-click the file, choose Show more options, then Send to, then Desktop (create shortcut).

Start with **Pen check** to confirm the pen is coming through: it shows pointer type, pressure, tilt, the eraser end, and sample rate.

Settings and course progress are saved in Edge on this device.

## Install on Windows

The installer is a small program that puts Qalam in your user folder and adds shortcuts. It is unsigned, so Windows and Edge will warn before running it. That is expected for a personal build.

**Get it.** Test builds arrive by message: the installers and `Qalam.html` come attached to the message that announces the build, and are not on the Releases page. A release that has been tested and merged is on the repository's Releases page: open it in Edge while signed in to GitHub (the repository is private) and download one of the files under Assets:

- `Qalam-Setup-x64.exe` for a standard 64-bit Windows PC.
- `Qalam-Setup-arm64.exe` for an ARM64 PC, such as a Surface Pro with a Snapdragon chip.

To check which you have, open Settings, System, About, and read System type. "x64-based processor" means x64. "ARM-based processor" means ARM64.

Edge may say the file is not commonly downloaded: open the downloads list, choose the three dots, Keep, then Show more, then Keep anyway.

**Check the file.** The release notes list a SHA-256 for each file. In PowerShell, run `Get-FileHash "$HOME\Downloads\Qalam-Setup-x64.exe" -Algorithm SHA256` (use the name of the file you downloaded) and compare the result with the release notes. If it differs, delete the file and do not run it. A match shows only that the file is the one built for that release.

**Run it.** Windows SmartScreen may show "Windows protected your PC": choose More info, then Run anyway. Qalam then installs and opens in its own Edge window. A short message tells you it worked, or what went wrong.

**If Smart App Control blocks it.** Smart App Control blocks unsigned programs and has no Run anyway button. Use the fallback: download `Qalam.html` from the same release, check its hash with `Get-FileHash`, save it as `%LOCALAPPDATA%\Qalam\Qalam.html`, and open it in Edge. To make a shortcut by hand, set the target to `msedge.exe` and the arguments to `--app=` followed by the file URL of that file. The target is usually `"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"`. The argument is `--app=file:///C:/Users/<you>/AppData/Local/Qalam/Qalam.html`, with any space in your user name written as `%20`. Then add your Edge profile: in the Edge window that has your progress, open `edge://version`, take the last folder of Profile path (for example `Default` or `Profile 2`), and put `"--profile-directory=<that folder>"` before `--app=` in the arguments.

**What the installer does.** It needs no admin rights and no internet. It writes these and nothing else:

- `%LOCALAPPDATA%\Qalam\Qalam.html`, the whole app in one file.
- `Qalam.lnk` in your Start menu Programs folder.
- `Qalam.lnk` on your Desktop.

Both shortcuts run Edge in app mode on `Qalam.html`. If Edge is not found, the installer still writes `Qalam.html`, makes no shortcuts, opens the file in your default browser, and says so. Apart from reading that one profile name, it does not open Edge's data, and it never changes Edge's data, settings, or policies. It writes nothing to the registry.

**Which Edge profile it opens.** Your progress lives in one Edge profile, so the shortcuts must open that one. At install time the installer reads, and never changes, the name of the profile Edge used last from its `Local State` file, and pins it in both shortcuts and in the first launch (for example `Profile 1`). If it cannot read a valid name, it pins `Default`. Install right after using Qalam in your normal Edge window. To check, open `edge://version` in the Edge window that has your progress and note the last folder of Profile path. Then right-click the Qalam shortcut, choose Properties, and look for the same folder after `--profile-directory=` in Target. If they differ, edit that one value in each shortcut.

**Update.** Before you update, open Settings and choose Save my progress. If your progress does not show after the update, choose Load progress and pick that file. Then get the newer installer (attached to the message for a test build, or from the release page), close the Qalam window, and run it. It replaces only `Qalam.html`, using a temporary file in the same folder, and puts the shortcuts back. The address of the app never changes. Other files in the folder are left alone. Each new installer is a new file, so the same warnings appear again.

**Your progress.** Progress, settings, and the review queue are saved in Edge, not in the install folder. They survive updates and deleting the folder. They are lost if you clear Edge's site data, or if another HTML file changes them (see Other files you open in Edge).

**Other files you open in Edge.** Every HTML file you open from disk in the same Edge profile shares Qalam's saved data. Such a file can read and change everything Qalam saves there: your progress, settings, and review queue, your XP for each day with its goal and answer counts (which make your streak and level), your Keep writing counts and the new words it has shown you, the badges you have earned and when, which Course modules are open, your Claude model, depth, and workspace ID, and from free write the recurring mistakes, how many pages you have checked, when you checked each of the last 30 and how many mistakes each had, and the letters and words you last chose to practice. A Write about it page that Claude checks is added to that free write record too. Qalam checks each saved value before it uses it, so a bad one is dropped instead of breaking a screen. Your Claude key is not in that saved data: Qalam keeps it in memory for the open Qalam window only, and each time it opens it deletes any key an earlier version saved there. If you pasted a real key into an earlier version, delete that key in the Console and create a new one. Give the key a low spend limit and an expiry, and do not open HTML files you do not trust in this Edge profile.

**Uninstall.** Delete the `%LOCALAPPDATA%\Qalam` folder and the two `Qalam.lnk` shortcuts. Nothing else was installed.

**Build it yourself.** `npm run build:windows` builds the app and both installers into `dist-windows/`, with `SHA256SUMS.txt`. It needs Go 1.24.7 and the normal Node setup. For a release build, run `npm run build:windows -- --ci`, which runs `npm ci` first. See `tools/windows/README.md`.

Qalam is not affiliated with or endorsed by Georgetown University Press or the authors of Al-Kitaab.

## What works

**Home screen**

- Two tabs, Course and Practice, styled as tabs on a notebook sheet. Arrow keys move between them.
- **Today** sits at the top of both tabs (`src/course/today.ts`). One tap starts the day's session of about 12 items: up to 5 Review items that are due, then writing from memory and from dictation drawn from the lessons you have studied (any part finished), then 2 New words checks from the unit you are on. At least half the items are pen work. The session is the same all day and changes the next day; anything you miss goes to Review.
- Course is a path (`src/screens/CoursePath.tsx`): a banner for each module that opens and closes, a row for each unit, lesson, or chapter with one circle per part, finished parts in green, and the next part marked Up next. Nothing is locked. Tab moves between rows; the arrow keys, Home, and End move along a row. After a part, the Course tab puts focus back on the circle you opened.
- **Start** (or Continue) on the card at the top opens the next part on the path straight away; Show on path scrolls to it. Chips jump to a module.
- **The lesson page**: tap a unit's title on the path (for example "Chapter 4 Food and drink") to open its overview, with the conversation, the new words, and every part with your best score. Start and the circles skip this page and go straight to a part; Back to lesson returns to it.
- Practice has a button for each practice method: Trace, Copy, Write from memory, Listen and write, Listen and answer, Word quiz, Build a sentence, Match pairs, Build a word, and Free write with Claude. Choose what each round draws from (`src/course/drills.ts`): What I have studied (every lesson with a finished part, and the default once you have progress), the whole course, one module, or, after picking a module, one of its lessons from the lesson picker. New round draws again.
- **XP, daily goal and streak** (`src/course/stats.ts`): a right first-try answer earns XP, more for pen work (1 for a tap, 1 plus the words written, up to 6, for a pen item), and finishing a part, round or session earns 5 more (5 again when every answer was right). The daily goal is 30, 60, 90 or 120 XP (Settings or Achievements). A day with 10 XP or more counts toward the streak; every 7 counted days earn a rest day (2 at most), which keeps the streak through a missed day. Levels go up as XP adds up. A bar on every screen shows the streak, the goal, the level and the badges, and opens Achievements.
- **Badges and Achievements** (`src/course/badges.ts`, `src/screens/Achievements.tsx`): 24 badges, one for each letter group, all 28 letters, words learned, sentences written, Write about it, units, perfect parts, each module, streak, daily goal, Keep writing and runs of right answers. Many have levels. Each is a teacher's stamp drawn in code with Arabic on its face. Achievements shows them all with personal records.
- **Celebrations**: a part ends on a notebook page where the praise word writes itself in, with XP, first-try and time tiles and the daily goal bar. A new badge, a level and the day's streak each get their own page after you press a button there. All silent; Settings, Motion, Reduced (or reduced motion in Windows) shows everything at rest.
- **Keep writing** (`src/course/keep.ts`): an endless pen session from the Practice tab, the end of a part, or the end of the path. Due review writing comes first, then what you have studied, weighted to recent lessons and misses, with a new word every 8 items. A miss comes back after 3 items. Finish shows the session and what to practice again.
- Review (`src/course/review.ts`): anything missed on the first try, in a lesson or a drill, comes back for review. It is due right away, then after 1, 3, 7, 14, and 30 days each time you get it right, and leaves the queue after that. Missing it again starts it over. A right answer before the item is due does not move it on. The Review card on the Practice tab shows how many items are due or when the next one is, and a Review now button runs a round of up to ten. The Course tab shows the card too when something is due. The queue is kept in this browser.

**Course** (`src/course/`)

- Module 1, Letters and sounds: ten units that follow the letter order of the Alif Baa textbook (third edition), units 1 to 10, from the sounds of Arabic and the long vowels to the numerals, shadda, the definite article, alif maqṣūra, and tanwīn. Each unit only asks you to write letters already taught, which a unit test enforces.
- Module 2, First conversations: five lessons (Greetings, Names, Do you speak Arabic?, Where are you from?, What's this?) in Modern Standard Arabic as it is spoken, without most final case endings.
- Module 3, Al-Kitaab Part One: all 13 chapters, following the textbook's topics and grammar in its order: introductions and nisba adjectives; family with pronouns and plurals; the extended family with idafa; food with the present tense and لا; weather with هذا, هذه, and the tens; free time with verbal nouns and the dual; the superlative; the past tense with ما; the daily routine with ordinals; the comparative, أن with a verb, and إذا; relative clauses with قال and يقول; the future with لن; and لم with أنّ and إنّ. Every chapter teaches at least 18 words.
- Module 4, Al-Kitaab Part Two: all 10 lessons, following the textbook's topics and grammar in its order: finding a home with place nouns; identity with مثل, كـ, and كما; the market with كان and أصبح; a wedding invitation with case endings; a misunderstanding with the dual and active participles; leaving home with large numbers and doubled verbs; travel with the passive; holidays with participles and verb forms III and VI; the news with ما زال and verbs with و or ي in the root; and university today with ذو and ذات and إنّ and its sisters. Every lesson teaches at least 18 words.
- Module 5, Al-Kitaab Part Three: all 10 lessons, following the textbook's topics and grammar in its order: writers and their books with قد and لقد; women, work and the law with case endings and defective nouns; old tales with the imperative and صار and ظل; endowments and public institutions with hollow verbs; a new generation with verb forms I to X; Arabic today with the subjunctive and nouns without tanwin; religion and public life with لا of absolute negation and the passive of hollow verbs; globalization with four-letter verbs; citizens and neighbors with reasons such as احتراما and بدأ with a present verb; and a greener future, which reviews lessons 6 to 9. Every lesson teaches at least 18 words.
- Every conversation lesson has at least one full sentence of five to eight words to copy and then write from dictation, such as أشرب القهوة كل يوم لكن لا أشرب الشاي.
- The conversations, characters, sentences, and exercises are written for Qalam. Nothing is copied from the textbooks, which are the publisher's copyrighted material; the modules follow their sequence so the app lines up with a class that uses them.
- Each lesson opens with its conversation between a man and a woman. Play it all, or one line at a time, in a man's and a woman's voice. Transliteration and English can be shown or hidden. The new words are listed with their vowelled spelling, and tapping one plays it.
- Every writing item is a full sentence from the lesson's conversation, such as بخير شكرا or أنا من أمريكا.
- Every lesson starts with **New words** (see below), then four parts: **Write** (trace, copy, then write from memory), **Drag and drop** (build sentences in both directions, match meanings, build words from letters), **Listen and write** (hear a word and write it, or hear a question and write your answer, with Play and Slow buttons and what was said shown after checking), and **All together** (a mixed round that brings back earlier lessons). Conversation lessons then close with **Write about it** (see below).
- Answers can have more than one correct form: asked how you are, both بخير and الحمد لله count.
- Finishing a part checks it off on the lesson and on the path, with your best first-try count. The summary leads to the next part, then the next lesson.

**Write about it** (`src/course/compose.ts`, `src/screens/Compose.tsx`)

- The last part of every conversation lesson, a circle on the path like the others. Letters units do not have it. It asks for 3 or 4 sentences of your own on the lesson's topic, the way the book's written work ends in a short paragraph.
- The task is built from the lesson: its goal as the instruction ("Write 3 or 4 sentences in Arabic: introduce yourself, say where you are from, ..."), and 3 or 4 cues from the lesson's own sentences ("Say you live in Chicago.", "Ask “Where are you from?” (to a man)"). When the goal asks you to ask something, a question from the lesson is among the cues, if the lesson writes one.
- You write on the same ruled page as Free write. With a Claude API key, Check with Claude reads the page, corrects it, and marks each mistake, as Free write does. Without a key, tap Done.
- Either way, the lesson's own sentence for each cue is then shown, vowelled and with a speaker button, and you mark each one "I wrote this" or "Not yet". Finish records the part as done with that count ("Wrote 3 of 4 sentences" on the lesson page). It is not scored by the pad and nothing goes to Review.
- All vocabulary lives in `src/course/vocab.ts` (and `vocab-*.ts` files spread into it, with no key defined twice) with its vowelled form, transliteration, and meaning, so every Arabic item the course speaks is read correctly. Unit tests check that each vowelled form spells the same word as what is written, and browser tests check that every word the course asks you to write can pass the scorer and that a different course word does not.

**New words** (`src/course/words.ts`)

- Every lesson begins with New words parts, built from the lesson's `words` list, so lesson authors only list the words. A lesson's words are split in order into parts of at most six (New words 1, New words 2, ...), as even as possible, so a 24-word chapter gets four short parts before Write. Two words with the same English never share a part: the later one moves to the next part. In Letters and sounds a New words part shows only words written in letters taught by that unit, wrong options included, so unit 1 has none and starts at Write.
- New words are pen-first. Each word comes on a card: the word, its vowelled form, the transliteration, and the meaning, spoken as the card opens. When the lesson writes or builds a sentence with the word, the shortest one is shown as an example, with its own speaker button. Cards are not graded and are never sent to review. Write it on the card leads straight to copying the word from the model on the pad.
- After every word has been met and copied comes one check on each word in a shuffled order, then a match of up to four pairs. Each check is one of three kinds, in turn: pick the meaning of an Arabic word, pick the Arabic for a meaning, or pick the word you heard. With no Arabic voice installed, a hearing check asks by meaning instead.
- The part ends with every word written from memory: the English is on screen and the word plays as the item opens, with Play and Slow buttons. A phrase is written one word at a time. When another course word has the same meaning (فطور and الفطور are both breakfast), writing either one counts. In Letters and sounds only words in letters already taught are copied and written.
- Four options, one right. Wrong options come from the same lesson first, then earlier lessons of the module, and are never a look-alike of the answer (same consonants) or a second option with the same meaning. Everything is built the same way every time, so review keys stay stable.
- Choose with the mouse, the pen, or the keyboard: arrows or 1 to 4 pick, Enter checks, Enter again moves on. A wrong answer shows and speaks the right one, goes to review, and comes back once at the end of the part.
- The score at the end counts checks and writing, not cards. The Word quiz drill on the Practice tab runs a round of these checks from the whole course or one module.

**Settings**

- Save my progress downloads `qalam-progress-YYYY-MM-DD.json` with your course progress, review queue, settings, XP, streak days, Keep writing counts, and badges. This file is version 2: an older copy of Qalam refuses it ("saved by a newer version"), so update every copy of Qalam before you move progress between them. A version 1 file from an older copy still loads; it leaves your XP, badges, daily goal, and Motion setting on this device as they are. Load progress reads it back, says what it will replace, and asks first. Use it before updating Qalam, switching Edge profiles, clearing browsing data, or moving to another device. Pages opened from disk share one storage area (the `file://` origin; measured in Chrome, not yet in Edge on Windows), so moving or replacing the HTML file in another folder keeps your progress in the same Edge profile. Save first anyway when you move it. The Claude API key is never written to the file.
- The bottom of Settings shows the version and a source fingerprint, for example "Version 0.2.0, source abc1234". The fingerprint is the first seven hex digits of a SHA-256 over `src/` and `package.json`, so the same source always builds the same file.

**Writing pad**

- Pressure-sensitive ink with two styles: a round pen and a chisel "qalam" nib held at an angle like a reed pen.
- Palm rejection: once the pen has touched a pad, finger and palm touches are ignored. A palm that lands just before the pen is dropped when the pen arrives.
- The pen's eraser end and barrel button erase whole strokes. Undo and redo with the toolbar or Ctrl+Z and Ctrl+Y.
- Edge's low-latency ink (Delegated Ink Trails) draws the newest ink ahead of the app. Turn it off in Settings if it ever leaves stray trails.
- Notebook guides: ascender and descender lines, the body line, a solid baseline, and the margin on the right as in Arabic notebooks.

**Writing exercises**

- Trace: write over a faint model.
- Copy: the model sits beside the pad.
- Write from memory: a prompt and audio, no model.
- Show me: animates the model part by part in writing order (right to left, tall strokes top to bottom, dots last) with a pen tip riding the edge.

**Sentence writing**

- A sentence is written one word at a time. The answer line above the pad shows the sentence; the next word is highlighted. Write that word large on the pad and tap Check word.
- A right word is spoken, set in print in the answer line, and the pad clears for the next word. A wrong word shows the green model over your ink and names the word, which is also spoken. Try again clears the pad for another go; Skip word fills the word in for you.
- In the answer line, a word that took another try is underlined in red, and a word that was filled in is red. Tap any word to hear it. In copy and trace items the rest of the sentence shows in grey as the model; in write-from-memory and listening items it stays hidden.
- When the last word is set, the whole sentence is spoken, with how many words were right on the first try. The sentence counts as right on the first try only if every word was.
- Each word is scored alone at the full size of the pad, so sentences can be as long as the lesson needs. The course keeps them to eight words.

**Handwriting scoring** (`src/writing/scorer.ts`)

- The model is rendered from the bundled Noto Naskh Arabic font and compared with the ink on an 80 by 80 grid. Precision asks whether the ink stays on the letter, recall asks whether every part of the letter is covered, and an economy check stops scribbling from scoring well.
- Copy and memory modes search scale and position, so size and placement do not matter. Trace mode keeps position.
- Dots get their own check: count and side (above, below, inside the curve). In a word, each dot also has to sit near one of the model's dots, so writing كتاب when asked for قلم fails even though both have the same number of dots. A dash counts as two dots and a caret as three, the way people actually write them. Wrong dots cannot pass, because in Arabic they make a different letter.
- Look-alike letters: if the ink fits ب, ت, or ث better than the target, the feedback says so.
- Hints for writing a stroke left to right and for adding dots before the body.
- After checking, the model appears in green over the ink and parts that were missed are marked in red.

**Drag and drop** (`src/dnd/`)

- Built on pointer events, so it works the same with the pen, a finger, and a mouse. HTML5 drag-and-drop is avoided because it does not fire for pen or touch.
- Every tile also works by tapping, and by Enter or Space from the keyboard.
- Tiles glide to their new place (FLIP animation) and a gap opens where a dragged tile will land.
- Exercises: build a sentence from word tiles (right to left for Arabic answers, left to right for English), match pairs, and build a word from letter tiles. In the last one the line above the slots shows the letters joining as they are placed, which teaches the connected forms.

**Free write with Claude** (`src/ai/`, `src/screens/FreeWrite.tsx`)

- Write anything on a ruled page and tap Check with Claude. The app sends a clean picture of the ink to the Claude API and gets back what Claude read (mistakes included), the corrected text, an English translation, and each mistake as a numbered box on the page. Tap an item in the list to highlight its box.
- Mistakes cover handwriting (letter shape, dots, joining, size, baseline, spacing) and language (spelling, grammar, word choice).
- Optional "what you meant to write" field helps Claude tell a handwriting slip from a language mistake.
- It learns what you keep getting wrong: every check updates a local tally of recurring patterns (for example "dots on ت"). The top patterns go along with the next check, and Claude reports whether each one improved. "Practice these" turns flagged letters and words into a copy and recall set on the regular writing pad.
- Uses structured JSON output, and the image is sized to Claude's own resize rule so its boxes land exactly on your ink.

**Voice**

- A single letter is read by its name (ب is read as باء), never as a bare character.
- Words and sentences are read from fully vowelled text so the voice says them correctly. Sample items use `src/content/vocalized.ts`; Claude returns vowelled text for its corrections and practice words.
- Every tile, card, and letter you choose is spoken in its own language. Transliteration such as "th" is not spoken. After you check an answer, the correct word or sentence is spoken.
- The app prefers Edge's Saudi Arabic natural voice for MSA. Pick another in Settings. Course conversations use a man's and a woman's Arabic voice when Edge has both, and shift the pitch when it has only one.

**Lesson runner**

- Progress bar, Check bar with Enter as the main key, missed items come back once at the end, and a summary.

**Practice the mechanics**

- The sample sets are no longer on the home screen; the Practice tab drills each kind of exercise from the course instead. Each sample set still opens by address, for example `#/run/trace` or `#/run/wordbank`, which the browser tests use.

## Set up Claude for free write

1. Create an API key at platform.claude.com/settings/keys. API use is billed separately from a Claude subscription. Give the key an expiration and set a spend limit in the Console.
2. In the app, open Settings, paste the key under "Claude (free write)", and tap Test connection.
3. Sonnet 5.5 is the default model. Opus 5.5 reads messy pages more carefully at about twice the cost. A one-page check typically uses a few thousand tokens; the app shows the tokens and an estimated cost after each check.

What Qalam sends to Claude: your key and a request, sent to api.anthropic.com only when you tap Check with Claude, Try again after a check that did not go through, or Test connection. For Check with Claude and Try again in Free write, the request holds a picture of your ink, your optional "meant to write" text, and the short list of recurring patterns. In Write about it, the task and its cues take the place of that text. For Test connection, it holds a one-line test message. Qalam keeps the key in memory for the open Qalam window only. It does not save it in Edge's storage or in a progress file, so you paste it again each time you open or reload Qalam. On this device Qalam keeps the recurring patterns, how many pages you have checked, when you checked each of the last 30 and how many mistakes each had, and the letters and words you last chose to practice. Apart from those practice words, it does not keep the text of your pages.

The app calls the API straight from the browser with your own key, which is fine for a personal tool. A public release needs a small back end that holds the key and forwards requests, so users never see it.

## Develop

You need Node 20 or newer (`.nvmrc` pins 22). On the Surface, install the Windows ARM64 build from nodejs.org, or work on the Pop!_OS machine.

```
git clone https://github.com/clearmindsupply/Qalam.git
cd Qalam
npm ci
npm run dev      # http://localhost:5173 with live reload
npm run build    # type-checks, then writes the single file dist/index.html
npm run check    # everything CI runs: types, lint, format, unit tests, build, browser tests
```

`Open Qalam.cmd` always opens whatever is in `dist/`, so run the build after changes.

Tests: unit tests live next to the code (`src/**/*.test.ts`, run with `npm test`); browser tests live in `tests/e2e` (run with `npm run test:e2e` after a build) and drive the built app with real pen, touch, mouse, and keyboard events. See CONTRIBUTING.md for branches, commits, pull requests, and releases.

In the Edge dev console (F12), `window.__qalam` exposes `scoreWriting`, `layoutLine`, `getRefInfo`, and `skeletonStrokes` for tuning the scorer.

## Layout

```
src/
  core/        settings (saved in the browser), bundled font, geometry helpers
  script/      ScriptConfig per writing system; arabic.ts is the only one so far
  ink/         InkPad (pen input, palm rejection, eraser, undo) and stroke rendering
  writing/     line layout and guides, the scorer, raster helpers, the Show me animation
  dnd/         drag engine and FLIP animation hook
  exercises/   WritingExercise, WordBank, MatchPairs, LetterBuilder, Runner, shared UI
  course/      course types, vocabulary, exercise and letter builders, New words, Write about it, the modules, practice drills and scopes, Today, saved progress
  content/     sample.ts: sample sets for each exercise type; vocalized.ts: vowelled forms for speech
  screens/     Home, the Course path, Lesson overview, Write about it, Free write and its shared ruled page, Pen check, Settings
  ai/          Claude API client, page image export, audit prompt and schema, writing profile, practice sets
  audio/       speech rules (letter names, vowelled text), browser voices, sound effects
tests/e2e/     Playwright browser tests (scorer calibration, pen pad, drag and drop, speech, free write, course, path, New words, Write about it, Today and Practice scopes)
tools/         build-windows.mjs and windows/, the Go installer for x64 and ARM64 (see tools/windows/README.md)
context/       notes for new Claude sessions: overview, architecture, course, workflow, decisions, status
.github/       CI workflow, Dependabot, PR and issue templates
```

Adding another writing system (Korean, Devanagari) means adding a `ScriptConfig` with its font, guide-line characters, writing direction, and look-alike groups. The pad, scorer, and drag engine do not change.

## Fonts

Qalam bundles two typefaces in the single HTML file, both under the SIL Open Font License, Version 1.1 (https://openfontlicense.org). The license text is in each package's `LICENSE` file under `node_modules/@fontsource/`.

- Noto Naskh Arabic (`@fontsource/noto-naskh-arabic`), weights 400 and 700, Arabic subset: Copyright 2022 The Noto Project Authors (https://github.com/notofonts/arabic).
- Nunito (`@fontsource/nunito`), weights 800 and 900, Latin subset, used as "Qalam Rounded" for headings, numbers and buttons: Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito).

## Known limits

- The scorer is calibrated on synthetic strokes. It needs real handwriting from the Surface pen to tune. The pass score can be changed in Settings meanwhile.
- Show me animates parts of the letter, not true stroke paths. Authored stroke-order data per letter would replace it.
- Speech uses Edge's voices. The Arabic natural voices need an internet connection; offline speech needs an Arabic voice installed in Windows.
- Free write needs an internet connection and a Claude API key. Everything else works offline.
- The review queue lives in one browser. Clearing site data or moving to another browser starts it empty.
- A dot written far enough off its spot to rest on a neighboring letter can be read as part of that letter, and the dot count then comes up short. The reverse also happens: a short piece of a letter written with a separate pen stroke, away from the body, can be counted as a dot.
- Writing a sentence word by word does not practice spacing between words on a line.
- The course teaches Modern Standard Arabic. Spoken dialects are not covered yet.
