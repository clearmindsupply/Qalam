# Features

Everything Qalam does today, grouped by where it lives in the app, with source paths for developers. Back to the [README](../README.md).

- [Home screen](#home-screen)
- [Today](#today)
- [Course](#course)
- [Practice](#practice)
- [Review](#review)
- [Settings](#settings)
- [Free write with Claude](#free-write-with-claude)
- [Across the app](#across-the-app)

## Home screen

Two tabs, Course and Practice, styled as tabs on a notebook sheet. Arrow keys move between them. Today sits at the top of both tabs.

## Today

`src/course/today.ts`

- One tap starts the day's session of up to 12 items: up to 5 Review items that are due, then writing from memory and from dictation drawn from the lessons you have studied (any part finished), then 2 new words from the unit you are on, each shown on its card before it is checked, as in a New words part: the unit Continue points into, so an Al-Kitaab learner's new words come from their chapter, never from Alif Baa (`resumeLesson` in `src/screens/path.ts`). A card is an item, as on the item counter, so 12 items hold 2 cards and 2 checks. While there is little to draw from, as on a new learner's first day, the session is shorter.
- New words come only from New words parts you have not finished, and a word whose New words part you finished, in this unit or another, is never offered as new. A word Keep writing has already introduced can still be offered, until its New words part is finished. When your unit's New words are done, they come from the next units of the same module. In Letters and sounds they never come from a unit after the one Continue is in, but can come from an earlier unit you skipped. When fewer than 2 are left, Today shows what is left and the card says why: "No other new words are left in Al-Kitaab Part One." or "New words come in a later unit." Words of an unfinished New words part that Review asks today are not offered as new that day, but they count as left, since they come back as new later: the card never says none are left while Review holds some of them, and never sends you to a later unit while your own unit still has some.
- At least half the items are pen work.
- The session is drawn the first time Today is shown on a day and kept for the day (`src/course/todayStore.ts`): its items and the card's counts stay the same all day, whatever you do in Review or the course, and it changes the next day. Once it is finished with at least one item answered, the card says "Done for today." with the same counts, and Practice again plays it again. A session where every item was skipped is not done: its summary is headed "Today: every item skipped" and says Today is not done yet, and the card keeps offering it. A session already finished and played again with every item skipped stays done, and its summary says so. Anything you miss goes to Review.

## Course

`src/course/`

### The path

`src/screens/CoursePath.tsx`

- Course is a path: a banner for each module that opens and closes, a row for each unit, lesson, or chapter with one circle per part, finished parts in green, and the next part marked Up next. Nothing is locked.
- Tab moves between rows; the arrow keys, Home, and End move along a row. After a part, the Course tab puts focus back on the circle you opened.
- **Start** (or Continue) on the card at the top opens the next part on the path straight away; Show on path scrolls to it. Chips jump to a module. "Pick up where you left off" means it: the next part after the one you finished for the first time most recently, in the module you were working in, so an Al-Kitaab learner stays in Al-Kitaab; only when that module is complete does it move on to the next module (`resumeNode` in `src/screens/path.ts`). Each part keeps the date of its first finish, so replaying a finished part, in any module, does not move Continue. Progress saved before first finishes were kept counts from its last finish.
- On a phone, a row with more parts than fit fades at the edge that has more and starts scrolled to its next part. The fade is as wide as what that edge hides, up to the width of a part, so it shrinks as the row scrolls; a row that hides only the space at its end has none, and a row that overflows by up to 24 px is drawn that much tighter so it fits. It scrolls with a finger swipe or a pen drag; a pen tap still opens a part.
- **The lesson page**: tap a unit's title on the path (for example "Chapter 4 Food and drink") to open its overview ("Module 3, chapter 4 of 13", in the module's own word for a lesson), with a line under its title, the conversation, the words its New words parts teach (none in a unit without New words), and every part with your best score. Each part says what it does in that lesson, built from its own items (`src/course/notes.ts`): the words a New words part brings, what Write has you trace, copy and write from memory, what Drag and drop has you match and build, and the lesson's own Write about it task. Its count is the item counter's: every card, word cards included, so "25 items, 19 to answer" is "0/25" at the top of the part, and 19 is the total of "Best: N of 19". The line under the title is what the lesson's Write about it asks, as a sentence in the same plain words (`lessonLine` in `src/course/compose.ts`); a Letters and sounds unit, which has no Write about it, shows its goal, which names its letters. Start and the circles skip this page and go straight to a part; Back to lesson returns to it.

### Modules

- Module 1, Letters and sounds: ten units that follow the letter order of the Alif Baa textbook (third edition), units 1 to 10, from the sounds of Arabic and the long vowels to the numerals, shadda, the definite article, alif maqṣūra, and tanwīn. Each unit only asks you to write letters already taught, which a unit test enforces.
- Module 2, First conversations: five lessons (Greetings, Names, Do you speak Arabic?, Where are you from?, What's this?) in Modern Standard Arabic as it is spoken, without most final case endings.
- Module 3, Al-Kitaab Part One: all 13 chapters, following the textbook's topics and grammar in its order: introductions and nisba adjectives; family with pronouns and plurals; the extended family with idafa; food with the present tense and لا; weather with هذا, هذه, and the tens; free time with verbal nouns and the dual; the superlative; the past tense with ما; the daily routine with ordinals; the comparative, أن with a verb, and إذا; relative clauses with قال and يقول; the future with لن; and لم with أنّ and إنّ. Every chapter teaches at least 18 words.
- Module 4, Al-Kitaab Part Two: all 10 lessons, following the textbook's topics and grammar in its order: finding a home with place nouns; identity with مثل, كـ, and كما; the market with كان and أصبح; a wedding invitation with case endings; a misunderstanding with the dual and active participles; leaving home with large numbers and doubled verbs; travel with the passive; holidays with participles and verb forms III and VI; the news with ما زال and verbs with و or ي in the root; and university today with ذو and ذات and إنّ and its sisters. Every lesson teaches at least 18 words.
- Module 5, Al-Kitaab Part Three: all 10 lessons, following the textbook's topics and grammar in its order: writers and their books with قد and لقد; women, work and the law with case endings and defective nouns; old tales with the imperative and صار and ظل; endowments and public institutions with hollow verbs; a new generation with verb forms I to X; Arabic today with the subjunctive and nouns without tanwin; religion and public life with لا of absolute negation and the passive of hollow verbs; globalization with four-letter verbs; citizens and neighbors with reasons such as احتراما and بدأ with a present verb; and a greener future, which reviews lessons 6 to 9. Every lesson teaches at least 18 words.
- The conversations, characters, sentences, and exercises are written for Qalam. Nothing is copied from the textbooks, which are the publisher's copyrighted material; the modules follow their sequence so the app lines up with a class that uses them.

### A lesson

- Each lesson opens with its conversation between a man and a woman. Play it all, or one line at a time, in a man's and a woman's voice. Transliteration and English can be shown or hidden. The new words are listed with their vowelled spelling, and tapping one plays it.
- Every lesson starts with **New words** (see [New words](#new-words)), then four parts: **Write** (trace, copy, then write from memory: it starts with a trace, its easiest item; unit 4 of Letters and sounds traces a letter and then copies its look-alike, pair by pair, and unit 7 traces ف and ق, copies ك and ل, then traces لا), **Drag and drop** (build sentences in both directions, match meanings, build words from letters), **Listen and write** (hear a word and write it, or hear a question and write your answer; see [Listening items](#listening-items)), and **All together** (a mixed round that brings back earlier lessons). Conversation lessons then close with **Write about it** (see [Write about it](#write-about-it)).
- Every writing item is a full sentence from the lesson's conversation, such as بخير شكرا or أنا من أمريكا.
- Every conversation lesson has at least one full sentence of five to eight words to copy and then write from dictation, such as أشرب القهوة كل يوم لكن لا أشرب الشاي.
- Answers can have more than one correct form: asked how you are, both بخير and الحمد لله count.
- Finishing a part checks it off on the lesson and on the path, with your best first-try count. The summary leads to the next part, then the next lesson.

### Listening items

`src/course/build.ts` (`dictate`, `respond`), `src/course/drills.ts`

- Listen and write plays the Arabic when the item opens, with Play and Slow buttons, and shows what was said and what it means after checking. Wherever it appears (lessons, drills, Today, Keep writing) it accepts only the sentence it plays.
- Skip on a Listen and write or Listen and answer item shows the same before the next item: what was said and what it means, and for Listen and answer one answer. Continue moves on. A skipped item counts as missed, as before.
- In Listen and answer you hear a question and write your answer. Each prompt says in plain English what to answer and as whom, such as "Answer that you live in Washington." or "Answer as Mona: you study Arabic." Every natural answer counts: with or without أنا, with or without نعم or لا, and the short answer, such as في واشنطن or الشاي, unless the prompt asks for a full sentence.
- A Hint button sits beside Play and Slow on Listen and answer items. It shows how one right answer starts, without repeating the prompt in English: its first Arabic word with a button to hear it and its transliteration, and how many words follow, for example One answer: نَعَم (naʿam) and 2 more words. It costs nothing, and Hide hint closes it.
- An item that accepts a short answer, such as نعم for "Are you a student?", does not end as soon as the short answer is written. It offers Done, so you can stop there or write the longer answer (see [Sentence writing](#sentence-writing)).
- Write from memory, Trace and Copy made from a Listen and answer item accept only answers that say the same English, so "I live in Washington." accepts أنا أسكن في واشنطن but not في واشنطن.

### New words

`src/course/words.ts`

- Every lesson begins with New words parts, built from the lesson's `words` list, so lesson authors only list the words. A lesson's words are split in order into parts of at most six (New words 1, New words 2, ...), as even as possible, so a 24-word chapter gets four short parts before Write. Two words with the same English never share a part: the later one moves to the next part. In Letters and sounds a New words part shows only words written in letters taught by that unit, wrong options included, so unit 1 has none and starts at Write.
- New words are pen-first. Each word comes on a card: the word, its vowelled form, the transliteration, and the meaning, spoken as the card opens. When the lesson writes or builds a sentence with the word, the shortest one is shown as an example, with its own speaker button. Cards are not graded and are never sent to review. Write it on the card leads straight to copying the word from the model on the pad.
- A word shown or said on its own (its card, its checks and match, a word bank tile, the You wrote row) is in its citation form: a noun or adjective in the nominative, نَفْسُها, and a present verb in the indicative, نُشَجِّع. A sentence says the case or mood its place needs, نَرى المَحَلّات نَفْسَها and يَجِب أَنْ نُشَجِّعَ, through a second entry for the same word (`نفسها|acc`, `نشجع|sub`). Adverbs keep the accusative their meaning needs (شِتاءً, "in winter"), and a word whose letters carry its case or mood (عامًا, يُحِبُّوا) is shown as the lesson writes it, with a meaning that names the context that needs that form, such as "years (after 11 to 99 or كم)" or "something (as an object)". `src/course/citation.test.ts` checks this over the whole course and names each exception with its reason.
- After every word has been met and copied comes one check on each word in a shuffled order, then a match of up to four pairs. Each check is one of three kinds, in turn: pick the meaning of an Arabic word, pick the Arabic for a meaning, or pick the word you heard. With no Arabic voice installed, a hearing check asks by meaning instead.
- The part ends with every word written from memory: the English is on screen and the word plays as the item opens, with Play and Slow buttons. A phrase is written on the sentence line, word by word (see [Sentence writing](#sentence-writing)). When another course word has the same meaning (فطور and الفطور are both breakfast), writing either one counts. In Letters and sounds only words in letters already taught are copied and written.
- Four options, one right. Wrong options come from the same lesson first, then earlier lessons of the module, and are never a look-alike of the answer (same consonants) or a second option with the same meaning. Everything is built the same way every time, so review keys stay stable.
- Choose with the mouse, the pen, or the keyboard: arrows or 1 to 4 pick, Enter checks, Enter again moves on. A wrong answer speaks the right word and explains itself, with one retry (the options come back in a new order) and then Show answer, as in [Wrong answers](#wrong-answers). It goes to review and comes back once at the end of the part.
- The score at the end counts checks and writing, not cards. The Word quiz drill on the Practice tab runs a round of these checks from any of its scopes: what you have studied, the whole course, one module or one lesson (see [Drills](#drills)).

### Write about it

`src/course/compose.ts`, `src/screens/Compose.tsx`

- The last part of every conversation lesson, a circle on the path like the others. Letters units do not have it. It asks for 3 or 4 sentences of your own on the lesson's topic, the way the book's written work ends in a short paragraph.
- The task is built from the lesson: its goal, or the task the lesson words itself, as the instruction ("Write 3 or 4 sentences in Arabic: say who you are, where you are from, ..."), in plain words: clauses that only name grammar ("use plurals such as ...", "with the passive") are left out, while the words it asks you to use ("with لأن") stay (`plainTask`). Nothing is read aloud. Then 3 or 4 cues from the lesson's own sentences ("Say you live in Chicago.", "Ask “Where are you from?” (to a man)"). When the goal asks you to ask something, a question from the lesson is among the cues, if the lesson writes one.
- You write on the same ruled page as Free write. With a Claude API key, Check with Claude reads the page, corrects it, and marks each mistake, as Free write does. Without a key, tap Done.
- Either way, the lesson's own sentence for each cue is then shown, vowelled and with a speaker button, and you mark each one "I wrote this" or "Not yet". Finish records the part as done with that count ("Wrote 3 of 4 sentences" on the lesson page). It is not scored by the pad and nothing goes to Review.

### Vocabulary

- All vocabulary lives in `src/course/vocab.ts` (and `vocab-*.ts` files spread into it, with no key defined twice) with its vowelled form, transliteration, and meaning, so every Arabic item the course speaks is read correctly.
- Unit tests check that each vowelled form spells the same word as what is written, and browser tests check that every word the course asks you to write can pass the scorer and that a different course word does not.

## Practice

### Drills

`src/course/drills.ts`

- Practice has a button for each practice method: Trace, Copy, Write from memory, Listen and write, Listen and answer, Word quiz, Build a sentence, Match pairs, Build a word, and Free write with Claude.
- Choose what each round draws from: What I have studied (every lesson with a finished part, and the default once you have progress), the whole course, one module, or, after picking a module, one of its lessons from the lesson picker. New round draws again.

### Keep writing

`src/course/keep.ts`

- An endless pen session from the Practice tab, the end of a part, or the end of the path.
- Due review writing comes first, then what you have studied, weighted to recent lessons and misses, with a new word every 8 items. New words start where Continue points and go on through that module and the modules after it, never back into an earlier module; one just practised waits out the cooldown. A miss comes back after 3 items.
- Finish shows the session and what to practice again.

### Sample sets

- The sample sets are no longer on the home screen; the Practice tab drills each kind of exercise from the course instead. Each sample set still opens by address, for example `#/run/trace` or `#/run/wordbank`, which the browser tests use.

## Review

`src/course/review.ts`

- Anything missed on the first try, in a lesson or a drill, comes back for review.
- It is due right away, then after 1, 3, 7, 14, and 30 days each time you get it right, and leaves the queue after that. Missing it again starts it over. A right answer before the item is due does not move it on.
- The Review card on the Practice tab shows how many items are due or when the next one is, and a Review now button runs a round of up to ten. The Course tab shows the card too when something is due.
- The queue is kept in this browser.

## Settings

- **Save my progress** and **Load progress** back up and restore your progress. What the file holds, its version, and when to use it are in [Back up and restore](data-and-privacy.md#back-up-and-restore).
- The bottom of Settings shows the version and a source fingerprint, for example "Version 0.2.0, source abc1234". The fingerprint is the first seven hex digits of a SHA-256 over `src/` and `package.json`, so the same source always builds the same file.
- **Grading** holds the pass score (see [Known limits](../README.md#known-limits)) and the two settings for sentences: Check words as I write and Pause before checking (see [Sentence writing](#sentence-writing)).
- **Goals and motion** holds the daily goal and Motion, Full or Reduced. Reduced turns off confetti and moving celebrations, as the reduced motion setting in Windows does.
- Settings also holds the voice, Edge's low-latency ink, and your Claude key ([Set up Claude](#set-up-claude)).

## Free write with Claude

`src/ai/`, `src/screens/FreeWrite.tsx`

- Write anything on a ruled page and tap Check with Claude. The app sends a clean picture of the ink to the Claude API and gets back what Claude read (mistakes included), the corrected text, an English translation, and each mistake as a numbered box on the page. Tap an item in the list to highlight its box.
- Mistakes cover handwriting (letter shape, dots, joining, size, baseline, spacing) and language (spelling, grammar, word choice).
- Optional "what you meant to write" field helps Claude tell a handwriting slip from a language mistake.
- It learns what you keep getting wrong: every check updates a local tally of recurring patterns (for example "dots on ت"). The top patterns go along with the next check, and Claude reports whether each one improved. "Practice these" turns flagged letters and words into a copy and recall set on the regular writing pad.
- Uses structured JSON output, and the image is sized to Claude's own resize rule so its boxes land exactly on your ink.

### Set up Claude

1. Create an API key at platform.claude.com/settings/keys. API use is billed separately from a Claude subscription. Give the key an expiration and set a spend limit in the Console.
2. In the app, open Settings, paste the key under "Claude (free write)", and tap Test connection.
3. Sonnet 5.5 is the default model. Opus 5.5 reads messy pages more carefully at about twice the cost. A one-page check typically uses a few thousand tokens; the app shows the tokens and an estimated cost after each check.

What is sent to Claude, and how the key is kept: [Your data and privacy](data-and-privacy.md#what-qalam-sends-to-claude).

## Across the app

### XP, streak and badges

`src/course/stats.ts`, `src/course/badges.ts`, `src/screens/Achievements.tsx`

- A bar on every screen shows the streak, the goal, the level and the badges, and opens Achievements.
- A right first-try answer earns XP, more for pen work (1 for a tap, 1 plus the words written, up to 6, for a pen item), and finishing a part, round or session earns 5 more (5 again when every answer was right). A part, round or session where every item was skipped earns nothing for finishing. Levels go up as XP adds up.
- The daily goal is 30, 60, 90 or 120 XP (Settings or Achievements). A day with 10 XP or more counts toward the streak; every 7 counted days earn a rest day (2 at most), which keeps the streak through a missed day.
- In a lesson, a right first answer opens the goal pill into a drawer beside the item counter. On a phone the drawer has no bar and no label, so its number keeps its unit: "41 of 60 XP", "41/120 XP" when the long form would not fit, and "101 XP" past the goal. On a phone the pill itself shows its number beside the ring on Home and in a lesson, such as "0/60", or "247 XP" once the goal is met; on a screen with a title in its bar, such as Achievements or Settings, it is the ring alone.
- 24 badges, one for each letter group, all 28 letters, words learned, sentences written, Write about it, units, perfect parts, each module, streak, daily goal, Keep writing and runs of right answers. Many have levels. Each is a teacher's stamp drawn in code with Arabic on its face. Achievements shows them all with personal records.
- Only items you write with the pen and pass count as written. A letter group's badge needs each of its letters written with the pen, and passed, in that unit's Write part; skipping through Write does not earn it. Sentences written counts the sentences you wrote and passed, in lessons and in Keep writing. Keep writing's "N written" and its badge count the items you wrote and passed. Write about it counts a lesson once you mark at least one of its sentences "I wrote this". Each part keeps which of its writing items you wrote and passed, by each item's review key, so a part reordered by a later version still credits the same items (`wrote` on its record in `src/course/progress.ts`); a part finished before Qalam kept that counts every writing item in it, as it did then, and replaying it never lowers a count. An older copy of Qalam opened in the same Edge profile saves progress without that record, and then every writing item of a finished part counts again.
- **Celebrations**: a part ends on a notebook page where the praise word writes itself in, with XP, first-try and time tiles and the daily goal bar. When every item was skipped there is no praise word, no first-try tile and no XP, and the page says that every item was skipped, so there is no XP this time. A new badge, a level and the day's streak each get their own page after you press a button there. All silent. With Motion set to Reduced (Settings, Goals and motion), or reduced motion on in Windows, there is no confetti and everything shows at rest.

### Writing pad

- Pressure-sensitive ink with two styles: a round pen and a chisel "qalam" nib held at an angle like a reed pen.
- Palm rejection: once the pen has touched a pad, finger and palm touches are ignored. A palm that lands just before the pen is dropped when the pen arrives. A stroke the browser or the system cancels before the pen lifts (pointercancel: a palm, a gesture, a scroll) is erased and never checked; the strokes before it stay.
- The pen's eraser end and barrel button erase whole strokes. Undo and redo with the toolbar or Ctrl+Z and Ctrl+Y.
- Edge's low-latency ink (Delegated Ink Trails) draws the newest ink ahead of the app. Turn it off in Settings if it ever leaves stray trails.
- Notebook guides: ascender and descender lines, the body line, a solid baseline, and the margin on the right as in Arabic notebooks.
- **Pen check** shows pointer type, pressure, tilt, the eraser end, and sample rate, to confirm the pen is coming through.

### Writing exercises

- Trace: write over a faint model.
- Copy: the model sits beside the pad.
- Write from memory: a prompt and audio, no model.
- Show me: animates the model part by part in writing order (right to left, tall strokes top to bottom, a hamza or madda straight after the letter it sits on, dots last) with a pen tip riding the edge. So أنا starts with its alif, the order the sentence line needs (see [Sentence writing](#sentence-writing)). Which marks these are is in the ScriptConfig (`bareSeats` in `src/script/arabic.ts`).

### Sentence writing

`src/exercises/WritingExercise.tsx`, `src/exercises/FlowLayer.tsx`, `src/writing/flowLine.ts`, `src/writing/boundary.ts`

Any item with more than one word, a New words phrase included, is written on one notebook line that types itself as you go. Letters and single words keep their own pad and the Check button.

- Write right to left from the red margin. A small saffron diamond on the line marks where the next word goes. The answer line above shows the sentence, with the word you are on highlighted. In copy and trace items the rest of the sentence shows in grey as the model, and trace items also draw the remaining words faintly on the line. In write-from-memory and listening items the sentence stays hidden, one slot for each word. The line shows the item's own sentence, the one its prompt and transliteration name and, in Listen and answer, the one the Hint describes, so it has as many slots as the Hint says. Other accepted answers still count: write one, such as أنا أسكن في شيكاغو for “I live in Chicago.”, and the line follows it from its first word.
- Each word is checked when you rest the pen, or when you start the next word to its left: the word before is checked as you lift the pen from the next word's first stroke, within 0.4 s of that lift, so the time it takes to draw that stroke comes first. There is nothing to press. While a check is coming, a thin saffron line fills under the word. It never runs while the pen is down, and touching the pen to the pad again starts the wait over, so a dot or a hamza added after the body is still part of the word. Short words such as لا are checked the same way. The piece after a letter that does not join, such as the last alif of هذا or the م of يستخدم, belongs to its word even when it stands a little apart: a short stroke within the word's reach that completes the word is taken as part of it, not as the next word. A short first stroke of the next word, started a clear gap away, does not join a word already written whole just because it lies within that word's reach: it joins only when it completes the word's last piece, or when it makes the word fit its model clearly better, as a hamza written first can (see the next point). A next word whose first letter is written small, such as the م of من or the ع of عملت written at about two thirds of the print's size, is weighed as the next word's start like any other first stroke, so the word before it is checked on its own; a dot, a hamza or a tap never starts a word. A word started closer than that gap, about a quarter of the letters' size, is checked together with the word before it, as one word (see the README's limits). Where an item accepts answers that start with different words, each answer's words are weighed on their own, so another answer's first word does not cut an accepted answer short when it is written at about the line's size, and a correct word written narrow does not take the next word's first stroke because another answer's word starts that way. One case is known: الدرس written about two thirds of its printed width or less, before الثاني, can be marked wrong in Part One, chapter 9, All together, item 4, because the two together look like هذا. Writing the word at its normal width avoids it. A few answers written much larger are still cut short, until a later fix.
- When you write on without resting the pen, start a word that begins with أ, إ or آ with its alif, not its hamza. A hamza written first is taken into the word before, the rest of the new word then joins it too, and the two are checked as one word, which counts as a miss. Once the word before has been checked and set, the order does not matter.
- A right word turns from your ink into print where you wrote it, is said aloud from its vowelled form, and joins the answer line. You write the next word beside it on the same line. If Speak what you choose and write is off, or Edge has no Arabic voice, a short chime confirms the word instead. When the line is full, the printed words lift away and the next word starts at the margin again. With reduced motion the print appears at once.
- Check word, or Enter, checks the word at once. Show me this word plays the next word's model where it goes on the line, in the order to write it there: a word that begins with أ, إ or آ starts with its alif, and its dots come last.
- Two settings under Settings, Grading change this. Check words as I write is on by default. Turned off, only Check word checks, and the line still types each word in place; if you write two words or more before pressing it, each is checked as its own word, in turn, as long as the first passes as the word asked for. A wrong first word is checked whole, with everything written after it, and marked wrong; after Skip word you write the next word again. Pause before checking is Short (0.7 s), Normal (1.2 s, the default) or Long (2 s): how long the pen rests before a word is checked. The rule for the wait: the line waits the pause after your last stroke; when your ink has fewer dots or hamzas, or fewer pieces, than the word could have, it waits three quarters of the pause longer (2.1 s at Normal), so you can add them. While it waits that longer time, the saffron line under the word is dotted and the bar says what it is waiting for: "Waiting a little longer for any dots or hamza." or "Waiting a little longer for the rest of the word." Both settings are saved in the progress file; a file from an earlier version leaves them as they are on this device.
- A wrong word is marked where you wrote it, with the green model and red marks over your ink and a red line under it, and the slip in the bar explains it (see [Wrong answers](#wrong-answers)). In copy and trace items the slip explains it against the word the answer line highlights, even where another accepted answer's word fits the ink better. To try once more, start writing on the pad or press Try again. When the miss was found as you started the next word, your strokes are kept faint and not taken as the retry until the pen has rested for 0.6 s. When a wrong word kept the next word's first strokes, because they made it fit a little better, the line ends the wrong word where the strokes that pass as the next word begin, as soon as you lift the pen from them, if your ink has all the dots and hamzas the word could have: the miss shows under the wrong word alone, and the next word's strokes are kept faint for it. While the line still waits for dots, a hamza or pieces, it never ends a word this way, so a word written body first, its dots after, is checked whole. A wrong word much narrower than the word asked for, under the size a word must have to be checked on its own, can still be checked together with the next word at the pause, and now and then the line ends a wrong word partway into the next word, so the miss takes that word's first letters, or cuts a wrong word short, so the rest of it is kept faint with the next word's ink. Skip word fills the word in, in red, where you wrote it, and the faint strokes become the start of the next word. When they pass as the next word, it is checked by itself once the pen has rested for the pause, counted from Skip word, as any word is; when the rest of a wrong word that was cut short comes before them, that rest fades first, and the next word is taken from where it begins. Faint strokes that do not yet pass as the next word, such as a word only begun, stay as its start and are checked with what you write next; so does the rest of a wrong word when no next word was written before Skip word. After the retry, Show answer puts the word in its slot in the answer line and draws its model, and Next word (Finish sentence on the last word) fills it in.
- When the words you have written already make a full answer and a longer one is still possible, the bar says "That is a full answer. Keep writing, or press Done." Done finishes the item with what you have. If you keep writing, the next word is checked against the longer answers, and if it misses its first check, the item counts as missed even though a full answer was there.
- In the answer line, a word that took a retry is underlined in red, and a word that was filled in is red. Tap any word to hear it.
- When the last word is set, the whole sentence is spoken, with how many words were right on the first try. The sentence counts as right on the first try, and earns its XP, only if every word passed its first check.
- Each word is scored alone at the line's size, so sentences can be as long as the lesson needs. The course keeps them to eight words.
- In a phone-width window (390 px) the line holds only one or two words, so it lifts often.

### Handwriting scoring

`src/writing/scorer.ts`

- The model is rendered from the bundled Noto Naskh Arabic font and compared with the ink on an 80 by 80 grid. Precision asks whether the ink stays on the letter, recall asks whether every part of the letter is covered, and an economy check stops scribbling from scoring well.
- Copy and memory modes search scale and position, so size and placement do not matter. Trace mode keeps position.
- Dots get their own check: count and side (above, below, inside the curve). In a word, each dot also has to sit near one of the model's dots, so writing كتاب when asked for قلم fails even though both have the same number of dots. A dash counts as two dots and a caret as three, the way people actually write them. Wrong dots cannot pass, because in Arabic they make a different letter.
- Look-alike letters: if the ink fits ب, ت, or ث better than the target, the feedback says so.
- A word written without its last letter does not pass. On its own, the score cannot see it: the search for scale and position stretches the shorter ink over the model, the last letter is a small part of the word's outline, and the pass score needs only about half of a perfect fit, so أصب scored 91 as أصبح. So once ink passes, it is also fitted to the word without its last letter (`withoutLastLetter` in the ScriptConfig: أصبح gives أصب), with any ink that fit pushes off the grid counted as ink off the letter. In trace mode the shorter word is placed on the model's first letters, both as the model draws them (أصب with its ب joined) and as it ends the shorter word. When the shorter word fits better than the word, and the ink has its dots, the ink is the shorter word: the score is held under the pass score and the hint says "The last letter, ح, is missing. Finish the word." A shorter word of one letter must fit clearly better (by 0.05 in F), since a letter alone is drawn with a full ending it never has inside a word (ق alone looks much like قد). The check runs only on ink that passes, so it can only turn a pass into a miss. The recognizer behind You wrote, and the pad's check for another word, rank words without it, as before.
- Hints for writing a stroke left to right and for adding dots before the body.
- After checking, the model appears in green over the ink and parts that were missed are marked in red.

### Drag and drop

`src/dnd/`

- Built on pointer events, so it works the same with the pen, a finger, and a mouse. HTML5 drag-and-drop is avoided because it does not fire for pen or touch.
- Every tile also works by tapping, and by Enter or Space from the keyboard.
- Tiles glide to their new place (FLIP animation) and a gap opens where a dragged tile will land.
- Exercises: build a sentence from word tiles (right to left for Arabic answers, left to right for English), match pairs, and build a word from letter tiles. In the last one the line above the slots shows the letters joining as they are placed, which teaches the connected forms.

### Voice

- A single letter is read by its name (ب is read as باء), never as a bare character.
- Words and sentences are read from fully vowelled text so the voice says them correctly. Sample items use `src/content/vocalized.ts`; Claude returns vowelled text for its corrections and practice words.
- Every tile, card, and letter you choose is spoken in its own language. Transliteration such as "th", and a card that says how a letter or word sounds, such as "th as in think" or "long a", is not spoken. After you check an answer, the correct word or sentence is spoken.
- An item's own sound (a Listen and write sentence, a new word's card, a word check you hear) waits while a badge, level or streak page is open over it, and plays once that page is closed (`holdOpenings` in `src/audio/speech.ts`).
- The app prefers Edge's Saudi Arabic natural voice for MSA. Pick another in Settings. Course conversations use a man's and a woman's Arabic voice when Edge has both, and shift the pitch when it has only one.

### Wrong answers

`src/exercises/tries.ts`, `src/exercises/explain.ts`, `src/exercises/ExplainSlip.tsx`

- A wrong first answer explains itself. A slip in the bar says what the answer is, what you answered (a word you picked or built gets its own meaning), and why. It is built from the course's own words and letters, never from Claude. On pen items it names the dots each letter has and what the pen check found.
- You get one retry at once, and it earns no XP. If the retry misses too, Show answer puts the answer in place (on the pad, the model is drawn in), and Continue moves on. In a sentence each word has its own retry.
- The item counts as missed even after a right retry: it comes back once at the end of the part and goes to Review.
- Matching goes on after a mistake and says what both cards are. The first mistake makes the match a miss, and Show answer is offered from the second.

#### You wrote

`src/writing/recognize.ts`, `src/writing/recognizeRun.ts`, `src/writing/wordModel.ts`

- When a written word or letter misses, the slip can add a "You wrote" row that names the course word you actually wrote, with its vowelled form, transliteration and meaning and a button to hear it, such as You wrote: جِدًّا (jiddan), “very”. A letter is given by its name, such as ح (ḥāʾ).
- The row appears only when Qalam is confident. It chooses only among the words of the lessons that teach this item's words, and never names the word you were asked for. When it is not sure, it says nothing.
- When it names another word, the slip's title is "Different word" and the Why row says so, with no dot count: the ink is another word, not a dot slip.
- It runs on the device and needs no connection.

#### Different word on a single word's pad

`src/writing/padGate.ts`

- A letter or word written on its own pad, and accepted by the shape check, is also read by the same recognizer, among the words of the lessons that teach it. When it is sure the ink is another course word that the item does not accept (score 95 or more, 10 points clear of the next word, and above the answer's own score from the shape check), the pad marks it wrong: the title says "Different word" (or "Different letter"), the slip names the word as You wrote and says "Yours looks more like على, a different word.", and the usual retry follows with no XP. The score shown is the shape check's, unchanged, on a red ring.
- A word that is the answer with letters after it, such as أسلوبها for أسلوب, needs only 6 points clear, because the shape check fits the whole ink onto the shorter word and scores it close to the longer one.
- On a letter's pad, ر and د, and ز and ذ, are never named for each other (the pairs are in the ScriptConfig, `gateTwins`). Only the depth below the baseline separates them, and where a hand puts the letter on the pad does not keep it: a ز with a flat tail, or written a little higher than the model, reads as ذ to the shape fit. For these four letters the shape check's grade stands; a ذ written for ز is accepted if the shape check accepts it.
- The recognizer gets at most 400 ms after the shape check; the shape check's own time comes on top of that. The lesson's word models are built in idle time from the moment a part, round or session opens (while you read a New words card, for instance), and while the item is open and the pen is up, each step starts only if it is expected to fit in the time left, and when the recognizer has not answered by then the shape check's grade stands. A step already running cannot be stopped, so a computer that stalls in the middle of one makes the grade wait until it ends. Most right answers need no wait at all: nothing can be named over an answer that scored 100, or over 90 while it is among the recognizer's three closest words (over 94 when the lesson has a longer word that starts with the answer, the case above).
- Sentences on the writing line are not checked this way.

### Lesson runner

- Progress bar, Check bar with Enter as the main key, missed items come back once at the end, and a summary. A miss explains itself first (see [Wrong answers](#wrong-answers)).
