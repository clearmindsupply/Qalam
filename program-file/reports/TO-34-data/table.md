| F001 | [x] | Intro | Qalam is pen-first language learning, starting with Arabic | README.md |
| F002 | [x] | Intro | Lessons are built around short conversations | README.md |
| F003 | [x] | Intro | Every lesson starts with its new words | README.md |
| F004 | [x] | Intro | Practiced four ways: writing by hand on a scored pad, drag and drop, hearing Arabic and writing what was said or an answer, mixed round with earlier lessons | README.md |
| F005 | [x] | Intro | Every conversation lesson ends with Write about it, a few sentences of your own on the topic | README.md |
| F006 | [x] | Intro | A Today session each day mixes review with writing from what you have studied | README.md |
| F007 | [x] | Open it | Double-click Open Qalam.cmd; it opens dist/index.html in its own Edge window | README.md |
| F008 | [x] | Open it | No install and no internet needed | README.md |
| F009 | [x] | Open it | Desktop shortcut: right-click, Show more options, Send to, Desktop (create shortcut) | README.md |
| F010 | [x] | Open it | Start with Pen check to confirm the pen is coming through | README.md |
| F011 | [x] | Open it | Pen check shows pointer type, pressure, tilt, the eraser end, and sample rate | docs/features.md |
| F012 | [x] | Open it | Settings and course progress are saved in Edge on this device | README.md |
| F013 | [x] | Install | The installer is a small program that puts Qalam in your user folder and adds shortcuts | docs/install-windows.md |
| F014 | [x] | Install | It is unsigned, so Windows and Edge warn; expected for a personal build | docs/install-windows.md |
| F015 | [x] | Install/Get it | Test builds arrive by message with installers and Qalam.html attached, not on the Releases page | docs/install-windows.md |
| F016 | [x] | Install/Get it | A tested and merged release is on the Releases page | docs/install-windows.md |
| F017 | [x] | Install/Get it | Open the Releases page in Edge signed in to GitHub; the repository is private | docs/install-windows.md |
| F018 | [x] | Install/Get it | Download one of the files under Assets | docs/install-windows.md |
| F019 | [x] | Install/Get it | Qalam-Setup-x64.exe is for a standard 64-bit Windows PC | docs/install-windows.md |
| F020 | [x] | Install/Get it | Qalam-Setup-arm64.exe is for an ARM64 PC such as a Surface Pro with a Snapdragon chip | docs/install-windows.md |
| F021 | [x] | Install/Get it | Check your type in Settings, System, About, System type | docs/install-windows.md |
| F022 | [x] | Install/Get it | "x64-based processor" means x64; "ARM-based processor" means ARM64 | docs/install-windows.md |
| F023 | [x] | Install/Get it | Not commonly downloaded: downloads list, three dots, Keep, Show more, Keep anyway | docs/install-windows.md |
| F024 | [x] | Install/Check | Release notes list a SHA-256 for each file | docs/install-windows.md |
| F025 | [x] | Install/Check | Get-FileHash command, using the name of the downloaded file; compare with release notes | docs/install-windows.md |
| F026 | [x] | Install/Check | If it differs, delete the file and do not run it | docs/install-windows.md |
| F027 | [x] | Install/Check | A match shows only that the file is the one built for that release | docs/install-windows.md |
| F028 | [x] | Install/Run | SmartScreen "Windows protected your PC": More info, Run anyway | docs/install-windows.md |
| F029 | [x] | Install/Run | Qalam then installs and opens in its own Edge window | docs/install-windows.md |
| F030 | [x] | Install/Run | A short message says it worked or what went wrong | docs/install-windows.md |
| F031 | [x] | Install/SAC | Smart App Control blocks unsigned programs and has no Run anyway button | docs/install-windows.md |
| F032 | [x] | Install/SAC | Fallback: download Qalam.html from the same release and check its hash | docs/install-windows.md |
| F033 | [x] | Install/SAC | Save it as %LOCALAPPDATA%\Qalam\Qalam.html and open it in Edge | docs/install-windows.md |
| F034 | [x] | Install/SAC | Manual shortcut: target msedge.exe, arguments --app= plus the file URL | docs/install-windows.md |
| F035 | [x] | Install/SAC | Target is usually the Program Files (x86) Edge path | docs/install-windows.md |
| F036 | [x] | Install/SAC | Argument --app=file:///C:/Users/<you>/AppData/Local/Qalam/Qalam.html, spaces as %20 | docs/install-windows.md |
| F037 | [x] | Install/SAC | Find the profile: edge://version in the window with your progress, last folder of Profile path (Default, Profile 2) | docs/install-windows.md |
| F038 | [x] | Install/SAC | Put "--profile-directory=<that folder>" before --app= | docs/install-windows.md |
| F039 | [x] | Install/What it does | Needs no admin rights and no internet | docs/install-windows.md |
| F040 | [x] | Install/What it does | Writes these three files and nothing else | docs/install-windows.md |
| F041 | [x] | Install/What it does | %LOCALAPPDATA%\Qalam\Qalam.html is the whole app in one file | docs/install-windows.md |
| F042 | [x] | Install/What it does | Qalam.lnk in the Start menu Programs folder | docs/install-windows.md |
| F043 | [x] | Install/What it does | Qalam.lnk on the Desktop | docs/install-windows.md |
| F044 | [x] | Install/What it does | Both shortcuts run Edge in app mode on Qalam.html | docs/install-windows.md |
| F045 | [x] | Install/What it does | Edge not found: still writes Qalam.html, no shortcuts, opens in default browser, says so | docs/install-windows.md |
| F046 | [x] | Install/What it does | Apart from one profile name, it does not open Edge's data; never changes Edge's data, settings or policies | docs/install-windows.md |
| F047 | [x] | Install/What it does | Writes nothing to the registry | docs/install-windows.md |
| F048 | [x] | Install/Profile | Progress lives in one Edge profile, so shortcuts must open that one | docs/install-windows.md |
| F049 | [x] | Install/Profile | Reads, never changes, the last-used profile name from Local State | docs/install-windows.md |
| F050 | [x] | Install/Profile | Pins it in both shortcuts and the first launch (e.g. Profile 1) | docs/install-windows.md |
| F051 | [x] | Install/Profile | If it cannot read a valid name, it pins Default | docs/install-windows.md |
| F052 | [x] | Install/Profile | Install right after using Qalam in your normal Edge window | docs/install-windows.md |
| F053 | [x] | Install/Profile | Check: edge://version in the window with progress, note last folder of Profile path | docs/install-windows.md |
| F054 | [x] | Install/Profile | Shortcut Properties: same folder after --profile-directory= in Target | docs/install-windows.md |
| F055 | [x] | Install/Profile | If they differ, edit that one value in each shortcut | docs/install-windows.md |
| F056 | [x] | Install/Update | Before updating, Settings, Save my progress | docs/install-windows.md |
| F057 | [x] | Install/Update | If progress does not show after the update, Load progress and pick that file | docs/install-windows.md |
| F058 | [x] | Install/Update | Get the newer installer (message or release page), close the Qalam window, run it | docs/install-windows.md |
| F059 | [x] | Install/Update | Replaces only Qalam.html via a temporary file in the same folder; puts the shortcuts back | docs/install-windows.md |
| F060 | [x] | Install/Update | The address of the app never changes | docs/install-windows.md |
| F061 | [x] | Install/Update | Other files in the folder are left alone | docs/install-windows.md |
| F062 | [x] | Install/Update | Each new installer is a new file, so the same warnings appear again | docs/install-windows.md |
| F063 | [x] | Install/Your progress | Progress, settings and review queue are saved in Edge, not the install folder | docs/data-and-privacy.md |
| F064 | [x] | Install/Your progress | They survive updates and deleting the folder | docs/data-and-privacy.md |
| F065 | [x] | Install/Your progress | Lost if you clear Edge's site data or another HTML file changes them | docs/data-and-privacy.md |
| F066 | [x] | Install/Other files | Every HTML file opened from disk in the same Edge profile shares Qalam saved data | docs/data-and-privacy.md |
| F067 | [x] | Install/Other files | Such a file can read and change: progress, settings, review queue; daily XP with goal and answer counts; Keep writing counts and new words shown; badges and when; open Course modules; Claude model, depth, workspace ID; free write mistakes, page counts, last 30 checks, practice letters and words | docs/data-and-privacy.md |
| F068 | [x] | Install/Other files | A Write about it page that Claude checks is added to the free write record | docs/data-and-privacy.md |
| F069 | [x] | Install/Other files | Qalam checks each saved value before use; a bad one is dropped | docs/data-and-privacy.md |
| F070 | [x] | Install/Other files | The Claude key is not in that saved data; kept in memory for the open window only | docs/data-and-privacy.md |
| F071 | [x] | Install/Other files | Each time it opens it deletes any key an earlier version saved | docs/data-and-privacy.md |
| F072 | [x] | Install/Other files | If you pasted a real key into an earlier version, delete it in the Console and make a new one | docs/data-and-privacy.md |
| F073 | [x] | Install/Other files | Give the key a low spend limit and an expiry | docs/data-and-privacy.md |
| F074 | [x] | Install/Other files | Do not open HTML files you do not trust in this Edge profile | docs/data-and-privacy.md |
| F075 | [x] | Install/Uninstall | Delete the %LOCALAPPDATA%\Qalam folder and the two Qalam.lnk shortcuts | docs/install-windows.md |
| F076 | [x] | Install/Uninstall | Nothing else was installed | docs/install-windows.md |
| F077 | [x] | Install/Build | npm run build:windows builds app and both installers into dist-windows/ with SHA256SUMS.txt | docs/install-windows.md |
| F078 | [x] | Install/Build | Needs Go 1.24.7 and the normal Node setup | docs/install-windows.md |
| F079 | [x] | Install/Build | Release build: npm run build:windows -- --ci, which runs npm ci first | docs/install-windows.md |
| F080 | [x] | Install/Build | See tools/windows/README.md | docs/install-windows.md |
| F081 | [x] | Install (end) | Not affiliated with or endorsed by Georgetown University Press or the authors of Al-Kitaab | README.md |
| F082 | [x] | Home screen | Two tabs, Course and Practice, styled as tabs on a notebook sheet | docs/features.md |
| F083 | [x] | Home screen | Arrow keys move between the tabs | docs/features.md |
| F084 | [x] | Home screen | Today sits at the top of both tabs (src/course/today.ts) | docs/features.md |
| F085 | [x] | Home screen/Today | One tap starts the day's session of about 12 items | docs/features.md |
| F086 | [x] | Home screen/Today | Up to 5 due Review items, then memory and dictation writing from studied lessons, then 2 New words checks from the current unit | docs/features.md |
| F087 | [x] | Home screen/Today | At least half the items are pen work | docs/features.md |
| F088 | [x] | Home screen/Today | Same all day, changes the next day | docs/features.md |
| F089 | [x] | Home screen/Today | Anything you miss goes to Review | docs/features.md |
| F090 | [x] | Home screen/Path | Course is a path (CoursePath.tsx): module banners that open and close, a row per unit with one circle per part | docs/features.md |
| F091 | [x] | Home screen/Path | Finished parts in green; next part marked Up next | docs/features.md |
| F092 | [x] | Home screen/Path | Nothing is locked | docs/features.md |
| F093 | [x] | Home screen/Path | Tab moves between rows; arrows, Home, End move along a row | docs/features.md |
| F094 | [x] | Home screen/Path | After a part, focus returns to the circle you opened | docs/features.md |
| F095 | [x] | Home screen/Path | Start (or Continue) opens the next part straight away | docs/features.md |
| F096 | [x] | Home screen/Path | Show on path scrolls to it | docs/features.md |
| F097 | [x] | Home screen/Path | Chips jump to a module | docs/features.md |
| F098 | [x] | Home screen/Lesson page | Tap a unit's title (e.g. Chapter 4 Food and drink) to open its overview | docs/features.md |
| F099 | [x] | Home screen/Lesson page | Overview shows conversation, new words, every part with best score | docs/features.md |
| F100 | [x] | Home screen/Lesson page | Start and circles skip the page; Back to lesson returns to it | docs/features.md |
| F101 | [x] | Home screen/Practice | Practice buttons: Trace, Copy, Write from memory, Listen and write, Listen and answer, Word quiz, Build a sentence, Match pairs, Build a word, Free write with Claude | docs/features.md |
| F102 | [x] | Home screen/Practice | Round scope (drills.ts): What I have studied (default with progress), whole course, one module, one lesson | docs/features.md |
| F103 | [x] | Home screen/Practice | New round draws again | docs/features.md |
| F104 | [x] | Home screen/XP | Right first-try answer earns XP: 1 for a tap, 1 plus words written (up to 6) for a pen item (stats.ts) | docs/features.md |
| F105 | [x] | Home screen/XP | Finishing a part, round or session earns 5 more, 5 again when all right | docs/features.md |
| F106 | [x] | Home screen/XP | Daily goal 30, 60, 90 or 120 XP, set in Settings or Achievements | docs/features.md |
| F107 | [x] | Home screen/XP | A day with 10 XP or more counts toward the streak | docs/features.md |
| F108 | [x] | Home screen/XP | Every 7 counted days earn a rest day (2 at most), keeping the streak through a missed day | docs/features.md |
| F109 | [x] | Home screen/XP | Levels go up as XP adds up | docs/features.md |
| F110 | [x] | Home screen/XP | A bar on every screen shows streak, goal, level, badges and opens Achievements | docs/features.md |
| F111 | [x] | Home screen/Badges | 24 badges and their subjects (badges.ts, Achievements.tsx) | docs/features.md |
| F112 | [x] | Home screen/Badges | Many badges have levels | docs/features.md |
| F113 | [x] | Home screen/Badges | Each is a teacher's stamp drawn in code with Arabic on its face | docs/features.md |
| F114 | [x] | Home screen/Badges | Achievements shows them all with personal records | docs/features.md |
| F115 | [x] | Home screen/Celebrations | A part ends on a notebook page where the praise word writes itself in, with XP, first-try, time tiles and goal bar | docs/features.md |
| F116 | [x] | Home screen/Celebrations | New badge, level and day streak each get their own page after a button press | docs/features.md |
| F117 | [x] | Home screen/Celebrations | All silent | docs/features.md |
| F118 | [x] | Home screen/Celebrations | Settings, Motion, Reduced (or Windows reduced motion) shows everything at rest | docs/features.md |
| F119 | [x] | Home screen/Keep writing | Endless pen session from Practice, end of a part, or end of the path (keep.ts) | docs/features.md |
| F120 | [x] | Home screen/Keep writing | Due review first, then studied material weighted to recent lessons and misses, a new word every 8 items | docs/features.md |
| F121 | [x] | Home screen/Keep writing | A miss comes back after 3 items | docs/features.md |
| F122 | [x] | Home screen/Keep writing | Finish shows the session and what to practice again | docs/features.md |
| F123 | [x] | Home screen/Review | Anything missed on first try, lesson or drill, comes back for review (review.ts) | docs/features.md |
| F124 | [x] | Home screen/Review | Due right away, then 1, 3, 7, 14, 30 days per right answer, then leaves the queue | docs/features.md |
| F125 | [x] | Home screen/Review | Missing it again starts it over | docs/features.md |
| F126 | [x] | Home screen/Review | A right answer before due does not move it on | docs/features.md |
| F127 | [x] | Home screen/Review | Review card on Practice shows due count or next due; Review now runs up to ten | docs/features.md |
| F128 | [x] | Home screen/Review | Course tab shows the card too when something is due | docs/features.md |
| F129 | [x] | Home screen/Review | The queue is kept in this browser | docs/features.md |
| F130 | [x] | Course | Course code lives in src/course/ | docs/features.md |
| F131 | [x] | Course | Module 1 Letters and sounds: ten units in Alif Baa (3rd ed.) letter order, sounds and long vowels to numerals, shadda, article, alif maqsura, tanwin | docs/features.md |
| F132 | [x] | Course | Each unit only asks for letters already taught; a unit test enforces it | docs/features.md |
| F133 | [x] | Course | Module 2 First conversations: five lessons, named | docs/features.md |
| F134 | [x] | Course | Module 2 is MSA as spoken, without most final case endings | docs/features.md |
| F135 | [x] | Course | Module 3 Al-Kitaab Part One: all 13 chapters, topics and grammar in order | docs/features.md |
| F136 | [x] | Course | Every Part One chapter teaches at least 18 words | docs/features.md |
| F137 | [x] | Course | Module 4 Al-Kitaab Part Two: all 10 lessons, topics and grammar in order | docs/features.md |
| F138 | [x] | Course | Module 5 Al-Kitaab Part Three: all 10 lessons, topics and grammar in order | docs/features.md |
| F139 | [x] | Course | Every Part Two and Part Three lesson teaches at least 18 words | docs/features.md |
| F140 | [x] | Course | Every conversation lesson has a 5 to 8 word sentence to copy then write from dictation (example) | docs/features.md |
| F141 | [x] | Course | Conversations, characters, sentences, exercises are written for Qalam | docs/features.md |
| F142 | [x] | Course | Nothing copied from the textbooks (publisher's copyright); modules follow their sequence to line up with a class | docs/features.md |
| F143 | [x] | Course | Each lesson opens with its conversation between a man and a woman | docs/features.md |
| F144 | [x] | Course | Play it all or a line at a time, in a man's and a woman's voice | docs/features.md |
| F145 | [x] | Course | Transliteration and English can be shown or hidden | docs/features.md |
| F146 | [x] | Course | New words listed with vowelled spelling; tapping one plays it | docs/features.md |
| F147 | [x] | Course | Every writing item is a full sentence from the conversation (examples) | docs/features.md |
| F148 | [x] | Course | Lesson parts: New words, then Write, Drag and drop, Listen and write, All together, each described | docs/features.md |
| F149 | [x] | Course | Conversation lessons then close with Write about it | docs/features.md |
| F150 | [x] | Course | Answers can have more than one correct form (بخير and الحمد لله) | docs/features.md |
| F151 | [x] | Course | Finishing a part checks it off on lesson and path with best first-try count | docs/features.md |
| F152 | [x] | Course | The summary leads to the next part, then the next lesson | docs/features.md |
| F153 | [x] | Write about it | Code: src/course/compose.ts, src/screens/Compose.tsx | docs/features.md |
| F154 | [x] | Write about it | Last part of every conversation lesson, a circle on the path | docs/features.md |
| F155 | [x] | Write about it | Letters units do not have it | docs/features.md |
| F156 | [x] | Write about it | Asks for 3 or 4 sentences on the topic, like the book's written work | docs/features.md |
| F157 | [x] | Write about it | Task built from the lesson: its goal as the instruction (example) | docs/features.md |
| F158 | [x] | Write about it | 3 or 4 cues from the lesson's own sentences (examples) | docs/features.md |
| F159 | [x] | Write about it | If the goal asks you to ask something, a lesson question is among the cues, if one exists | docs/features.md |
| F160 | [x] | Write about it | Same ruled page as Free write | docs/features.md |
| F161 | [x] | Write about it | With a key, Check with Claude reads, corrects, marks each mistake | docs/features.md |
| F162 | [x] | Write about it | Without a key, tap Done | docs/features.md |
| F163 | [x] | Write about it | Then each cue's lesson sentence is shown, vowelled with a speaker button | docs/features.md |
| F164 | [x] | Write about it | Mark each "I wrote this" or "Not yet" | docs/features.md |
| F165 | [x] | Write about it | Finish records the part done with the count ("Wrote 3 of 4 sentences") | docs/features.md |
| F166 | [x] | Write about it | Not scored by the pad; nothing goes to Review | docs/features.md |
| F167 | [x] | Write about it (vocab) | All vocabulary in src/course/vocab.ts and vocab-*.ts, no key twice, with vowelled form, transliteration, meaning | docs/features.md |
| F168 | [x] | Write about it (vocab) | Unit tests check each vowelled form spells the written word | docs/features.md |
| F169 | [x] | Write about it (vocab) | Browser tests check every course word can pass the scorer and a different word does not | docs/features.md |
| F170 | [x] | New words | Code: src/course/words.ts | docs/features.md |
| F171 | [x] | New words | New words parts are built from the lesson's words list; authors only list the words | docs/features.md |
| F172 | [x] | New words | Split in order into parts of at most six, as even as possible; 24 words make four parts | docs/features.md |
| F173 | [x] | New words | Two words with the same English never share a part | docs/features.md |
| F174 | [x] | New words | Letters and sounds: only words in letters taught by that unit, wrong options included; unit 1 has none | docs/features.md |
| F175 | [x] | New words | Pen-first cards: word, vowelled form, transliteration, meaning, spoken as the card opens | docs/features.md |
| F176 | [x] | New words | Shortest lesson sentence with the word shown as an example with a speaker button | docs/features.md |
| F177 | [x] | New words | Cards are not graded and never sent to review | docs/features.md |
| F178 | [x] | New words | Write it on the card leads to copying the word on the pad | docs/features.md |
| F179 | [x] | New words | Then one check per word, shuffled, then a match of up to four pairs | docs/features.md |
| F180 | [x] | New words | Three check kinds in turn: meaning of Arabic, Arabic for meaning, word heard | docs/features.md |
| F181 | [x] | New words | No Arabic voice: hearing check asks by meaning instead | docs/features.md |
| F182 | [x] | New words | Part ends with each word written from memory: English shown, word plays, Play and Slow | docs/features.md |
| F183 | [x] | New words | A phrase is written one word at a time | docs/features.md |
| F184 | [x] | New words | Same-meaning course words both count (فطور / الفطور) | docs/features.md |
| F185 | [x] | New words | Letters and sounds: only words in taught letters are copied and written | docs/features.md |
| F186 | [x] | New words | Four options, one right | docs/features.md |
| F187 | [x] | New words | Wrong options: same lesson first, then earlier module lessons; never look-alikes or same meaning | docs/features.md |
| F188 | [x] | New words | Built the same way every time so review keys stay stable | docs/features.md |
| F189 | [x] | New words | Mouse, pen or keyboard: arrows or 1 to 4 pick, Enter checks, Enter moves on | docs/features.md |
| F190 | [x] | New words | Wrong answer shows and speaks the right one, goes to review, comes back once at the end | docs/features.md |
| F191 | [x] | New words | Score counts checks and writing, not cards | docs/features.md |
| F192 | [x] | New words | Word quiz drill runs these checks from the whole course or a module | docs/features.md |
| F193 | [x] | Settings | Save my progress downloads qalam-progress-YYYY-MM-DD.json with progress, review, settings, XP, streak days, Keep writing counts, badges | docs/data-and-privacy.md |
| F194 | [x] | Settings | File is version 2; an older copy refuses it; update every copy before moving progress | docs/data-and-privacy.md |
| F195 | [x] | Settings | A version 1 file still loads and leaves XP, badges, daily goal, Motion as they are | docs/data-and-privacy.md |
| F196 | [x] | Settings | Load progress reads it back, says what it will replace, asks first | docs/data-and-privacy.md |
| F197 | [x] | Settings | Use before updating, switching profiles, clearing browsing data, moving device | docs/data-and-privacy.md |
| F198 | [x] | Settings | Pages from disk share one storage area (file:// origin), measured in Chrome, not yet Edge on Windows | docs/data-and-privacy.md |
| F199 | [x] | Settings | Moving or replacing the HTML file keeps progress in the same profile; save first anyway | docs/data-and-privacy.md |
| F200 | [x] | Settings | The Claude API key is never written to the file | docs/data-and-privacy.md |
| F201 | [x] | Settings | Bottom of Settings shows version and source fingerprint (example) | docs/features.md |
| F202 | [x] | Settings | Fingerprint is first 7 hex digits of SHA-256 over src/ and package.json; same source, same file | docs/features.md |
| F203 | [x] | Writing pad | Pressure ink with a round pen and a chisel "qalam" nib like a reed pen | docs/features.md |
| F204 | [x] | Writing pad | Palm rejection after the pen touches; a palm just before the pen is dropped | docs/features.md |
| F205 | [x] | Writing pad | Eraser end and barrel button erase whole strokes | docs/features.md |
| F206 | [x] | Writing pad | Undo and redo with toolbar or Ctrl+Z / Ctrl+Y | docs/features.md |
| F207 | [x] | Writing pad | Edge low-latency ink (Delegated Ink Trails); turn off in Settings if stray trails | docs/features.md |
| F208 | [x] | Writing pad | Notebook guides: ascender, descender, body line, solid baseline, right margin | docs/features.md |
| F209 | [x] | Writing exercises | Trace: write over a faint model | docs/features.md |
| F210 | [x] | Writing exercises | Copy: model beside the pad | docs/features.md |
| F211 | [x] | Writing exercises | Write from memory: prompt and audio, no model | docs/features.md |
| F212 | [x] | Writing exercises | Show me animates the model in writing order with a pen tip | docs/features.md |
| F213 | [x] | Sentence writing | One word at a time; answer line shows the sentence, next word highlighted | docs/features.md |
| F214 | [x] | Sentence writing | Write the word large and tap Check word | docs/features.md |
| F215 | [x] | Sentence writing | Right word: spoken, set in print, pad clears | docs/features.md |
| F216 | [x] | Sentence writing | Wrong word: green model over ink, word named and spoken | docs/features.md |
| F217 | [x] | Sentence writing | Try again clears the pad; Skip word fills it in | docs/features.md |
| F218 | [x] | Sentence writing | Retried word underlined red; filled-in word red | docs/features.md |
| F219 | [x] | Sentence writing | Tap any word to hear it | docs/features.md |
| F220 | [x] | Sentence writing | Rest of sentence grey in copy/trace, hidden in memory and listening | docs/features.md |
| F221 | [x] | Sentence writing | Last word set: whole sentence spoken with first-try count | docs/features.md |
| F222 | [x] | Sentence writing | Sentence right first try only if every word was | docs/features.md |
| F223 | [x] | Sentence writing | Each word scored alone at full pad size; course keeps sentences to eight words | docs/features.md |
| F224 | [x] | Scoring | Model rendered from bundled Noto Naskh Arabic, compared on 80x80 grid (scorer.ts) | docs/features.md |
| F225 | [x] | Scoring | Precision, recall and an economy check against scribbling | docs/features.md |
| F226 | [x] | Scoring | Copy and memory search scale and position; trace keeps position | docs/features.md |
| F227 | [x] | Scoring | Dots checked for count and side | docs/features.md |
| F228 | [x] | Scoring | In a word each dot must sit near a model dot (كتاب vs قلم) | docs/features.md |
| F229 | [x] | Scoring | A dash counts as two dots, a caret as three | docs/features.md |
| F230 | [x] | Scoring | Wrong dots cannot pass | docs/features.md |
| F231 | [x] | Scoring | Look-alike feedback for ب, ت, ث | docs/features.md |
| F232 | [x] | Scoring | Hints for left-to-right strokes and dots before the body | docs/features.md |
| F233 | [x] | Scoring | After checking, green model over ink, missed parts red | docs/features.md |
| F234 | [x] | Drag and drop | Pointer events (src/dnd/), same with pen, finger, mouse; HTML5 DnD avoided | docs/features.md |
| F235 | [x] | Drag and drop | Every tile works by tapping and by Enter or Space | docs/features.md |
| F236 | [x] | Drag and drop | Tiles glide (FLIP) and a gap opens where a tile will land | docs/features.md |
| F237 | [x] | Drag and drop | Build a sentence (RTL Arabic, LTR English), match pairs, build a word | docs/features.md |
| F238 | [x] | Drag and drop | Build a word shows letters joining as placed | docs/features.md |
| F239 | [x] | Free write | Write on a ruled page and tap Check with Claude (src/ai/, FreeWrite.tsx) | docs/features.md |
| F240 | [x] | Free write | Sends a clean ink picture; gets what Claude read, correction, translation, numbered mistake boxes | docs/features.md |
| F241 | [x] | Free write | Tap an item to highlight its box | docs/features.md |
| F242 | [x] | Free write | Mistakes cover handwriting and language, listed | docs/features.md |
| F243 | [x] | Free write | Optional "what you meant to write" field | docs/features.md |
| F244 | [x] | Free write | Each check updates a local tally of recurring patterns | docs/features.md |
| F245 | [x] | Free write | Top patterns go with the next check; Claude reports improvement | docs/features.md |
| F246 | [x] | Free write | "Practice these" makes a copy and recall set | docs/features.md |
| F247 | [x] | Free write | Structured JSON output; image sized to Claude's resize rule | docs/features.md |
| F248 | [x] | Voice | A single letter is read by its name (ب as باء) | docs/features.md |
| F249 | [x] | Voice | Read from fully vowelled text; vocalized.ts; Claude returns vowelled text | docs/features.md |
| F250 | [x] | Voice | Every tile, card and letter chosen is spoken in its own language | docs/features.md |
| F251 | [x] | Voice | Transliteration is not spoken | docs/features.md |
| F252 | [x] | Voice | After checking, the correct word or sentence is spoken | docs/features.md |
| F253 | [x] | Voice | Prefers Edge's Saudi Arabic natural voice; pick another in Settings | docs/features.md |
| F254 | [x] | Voice | Conversations use a man's and a woman's voice, or shift pitch with one | docs/features.md |
| F255 | [x] | Lesson runner | Progress bar, Check bar with Enter, missed items back once at the end, summary | docs/features.md |
| F256 | [x] | Practice the mechanics | Sample sets left the home screen; Practice drills the course instead | docs/features.md |
| F257 | [x] | Practice the mechanics | Sample sets open by address (#/run/trace, #/run/wordbank), used by browser tests | docs/features.md |
| F258 | [x] | Set up Claude | Create a key at platform.claude.com/settings/keys | docs/features.md |
| F259 | [x] | Set up Claude | API use is billed separately from a subscription | docs/features.md |
| F260 | [x] | Set up Claude | Give the key an expiration and a spend limit in the Console | docs/features.md |
| F261 | [x] | Set up Claude | Paste the key in Settings under "Claude (free write)" and Test connection | docs/features.md |
| F262 | [x] | Set up Claude | Sonnet 5.5 default; Opus 5.5 more careful at about twice the cost | docs/features.md |
| F263 | [x] | Set up Claude | A page check uses a few thousand tokens; app shows tokens and cost | docs/features.md |
| F264 | [x] | Set up Claude | Key and request go to api.anthropic.com only on Check, Try again after failure, or Test connection | docs/data-and-privacy.md |
| F265 | [x] | Set up Claude | Free write request: ink picture, optional meant-to-write text, recurring patterns | docs/data-and-privacy.md |
| F266 | [x] | Set up Claude | Write about it: task and cues take the place of that text | docs/data-and-privacy.md |
| F267 | [x] | Set up Claude | Test connection: a one-line test message | docs/data-and-privacy.md |
| F268 | [x] | Set up Claude | Key in memory only, not in Edge storage or progress file; paste again on open or reload | docs/data-and-privacy.md |
| F269 | [x] | Set up Claude | Kept on device: patterns, page count, last 30 checks with mistakes, practice letters and words | docs/data-and-privacy.md |
| F270 | [x] | Set up Claude | Apart from practice words, page text is not kept | docs/data-and-privacy.md |
| F271 | [x] | Set up Claude | API called straight from the browser with your key; fine for a personal tool | README.md |
| F272 | [x] | Set up Claude | A public release needs a small back end holding the key | README.md |
| F273 | [x] | Develop | Node 20 or newer; .nvmrc pins 22 | README.md |
| F274 | [x] | Develop | On the Surface, Windows ARM64 Node from nodejs.org, or the Pop!_OS machine | README.md |
| F275 | [x] | Develop | Clone URL, cd, npm ci | README.md |
| F276 | [x] | Develop | npm run dev on localhost:5173 with live reload | README.md |
| F277 | [x] | Develop | npm run build type-checks then writes dist/index.html | README.md |
| F278 | [x] | Develop | npm run check runs everything CI runs | README.md |
| F279 | [x] | Develop | Open Qalam.cmd opens whatever is in dist/, so build after changes | README.md |
| F280 | [x] | Develop | Unit tests next to code, npm test | README.md |
| F281 | [x] | Develop | Browser tests in tests/e2e after a build, real pen, touch, mouse, keyboard | README.md |
| F282 | [x] | Develop | CONTRIBUTING.md for branches, commits, PRs, releases | README.md |
| F283 | [x] | Develop | window.__qalam exposes scorer hooks in the Edge console | README.md |
| F284 | [x] | Layout | Directory tree with one line per folder (verbatim) | README.md |
| F285 | [x] | Layout | Another writing system means a ScriptConfig; pad, scorer, drag engine unchanged | README.md |
| F286 | [x] | Fonts | Two typefaces bundled, both SIL OFL 1.1 | README.md |
| F287 | [x] | Fonts | License text in each package LICENSE under node_modules/@fontsource/ | README.md |
| F288 | [x] | Fonts | Noto Naskh Arabic 400/700, Arabic subset, copyright line | README.md |
| F289 | [x] | Fonts | Nunito 800/900, Latin subset, "Qalam Rounded", copyright line | README.md |
| F290 | [x] | Known limits | Scorer calibrated on synthetic strokes; pass score changeable in Settings | README.md |
| F291 | [x] | Known limits | Show me animates parts, not true stroke paths | README.md |
| F292 | [x] | Known limits | Natural voices need internet; offline needs an installed Arabic voice | README.md |
| F293 | [x] | Known limits | Free write needs internet and a key; everything else offline | README.md |
| F294 | [x] | Known limits | Review queue lives in one browser | README.md |
| F295 | [x] | Known limits | Off-spot dots can merge with a neighbor; separate short strokes can count as dots | README.md |
| F296 | [x] | Known limits | Word-by-word writing does not practice spacing | README.md |
| F297 | [x] | Known limits | MSA only; dialects not covered yet | README.md |
