# MER-02 / INTEL: Al-Kitaab series map and Duolingo lesson patterns        v1
Program PATH | TO-01 | Seat 06 INTEL | Accessed 2026-12-06

Conventions. Source grades: A primary or official, B reputable secondary (university or retailer), C forum or unverified. Source IDs [S1] to [S18] are in section 07. "Derived" means my own inference from a published title or grammar list, not a published fact. No dialogue, reading, exercise text, or word list from any book appears here. Vocabulary topic areas are semantic fields chosen by INTEL for Qalam authors, not the books' lists.

Edition note. Georgetown Press TOCs [S1][S2][S3] are for the third edition reissues (ISBNs 9781647121853, ...877, ...914). Wikipedia [S10] gives older third edition years (Part One 2011, Part Two 2013) that conflict with the Press page date for Part Two (Aug 2021) [S4]; treat third edition as the right edition for Alif Baa, Part One, Part Two, and note the date conflict. Part Three has no confirmed third edition: the Press page [S5] calls it Second Edition (Feb 2026 listing), Wikipedia [S10] says no third edition planned, and the series FAQ [S11] says a second edition was planned for fall 2025. Part Three below is the Press page's current ten lessons, edition "second, per publisher"; low confidence on how it relates to the older printings.

---

## 01 / Alif Baa map (third edition, 10 units) [S1 grade A; unit 1 also S12 grade A]

Unit 1 exists. Per the Press TOC it covers the Arabic alphabet, features of the script, pronunciation, formal versus spoken Arabic, and transliteration, plus greetings and introductions in Egyptian and Levantine colloquial. It teaches no new letters by name in the TOC summary. Repo status: the repo has units 2 to 10 only, so unit 1 is the one gap. Recommendation: add a short "Sounds and script" unit 1 lesson (listen, match sound to letter shape, greet and introduce oneself) using only letters from units 2 to 4 if words are written.

| Unit | What the TOC says it covers (grade A) | Repo title (alifbaa.ts) | Match |
|---|---|---|---|
| 1 | Letters and sounds overview, script features, pronunciation, formal vs spoken Arabic, transliteration; greetings and introductions | none | MISSING |
| 2 | alif, baa, taa, thaa, waaw, yaa; short vowels; meeting people (handshake note) | Long vowels and ب ت ث | ok |
| 3 | jiim/giim, Haa, khaa, sukuun, waaw, yaa; greetings; morning and thanks expressions | ج ح خ | ok |
| 4 | Hamza; numerals 0 to 10 and larger; introductions; daal, dhaal, raa, zaay; forms of address | Hamza, numbers, د ذ ر ز | ok |
| 5 | Shadda; siin, shiin, Saad, Daad; taking leave and politeness; saying "I want"; intro to roots | Shadda, س ش ص ض | ok |
| 6 | Gender and taa marbuuTa; Taa, DHaa, ayn, ghayn; coffee time; describing with adjectives | ة ط ظ ع غ | ok |
| 7 | faa, qaaf, kaaf, laam, laam alif; everyday vocabulary; expressions with Allah | ف ق ك ل | ok |
| 8 | miim, nuun, haa; reading strategies; more hamza; describing feelings | م ن ه, more hamza | ok |
| 9 | Definite article and hamzat al-waSl; describing people; patterns and roots in the dictionary | The definite article | ok |
| 10 | alif maqSuura, dagger alif, case and definite endings (tanwiin); handwriting and calligraphy styles | ى, dagger alif, tanwīn | ok |

Functional goals (derived from the unit descriptions): greet and take leave, introduce oneself, ask how someone is, order coffee, say what you want, describe a person and a feeling, count to ten and beyond.

Vocabulary topic areas for Alif Baa (derived; fewer than 20 because words must use only letters taught so far, flagged as a limit): greetings; replies to greetings; introductions and names; titles and forms of address; taking leave; politeness phrases; numbers 0 to 10; larger numbers; "I want" requests; coffee and tea; drinks; feelings and states; adjectives for people (tall, short, new, old); gender pairs (male and female nouns); family basics; everyday objects; religious expressions with Allah; colors (light use); places in the city; question words (basic).

---

## 02 / Part One map (third edition, 13 lessons) [S2 grade A; grammar corroborated for lessons 7 to 10 by S13 grade B]

Titles below are the published English translations given in the TOC. Arabic titles are published but the extracted text is garbled in the PDF conversion, so I do not reproduce them (repo has its own titleAr). Functional goals are derived.

| Ch | Published title | Main grammar (grade A) | Functional goals (derived) |
|---|---|---|---|
| 1 | I live in New York City | feminine and masculine, nisba adjectives, question words, definite article | say who you are, nationality, where you live, ask basic questions |
| 2 | I'm really alone! | subject pronouns, plural verb conjugation, noun plurals | talk about feeling lonely, people around you, plural statements |
| 3 | My father's family is big | plurals (broken and feminine), idafa, possessive pronouns | describe a family, name relatives, say whose things are whose |
| 4 | How do I memorize all the names?! | present tense and verb forms, negating present, object pronouns, nominal vs verbal sentences | say what you do and don't do, refer to people with pronouns |
| 5 | The weather is very hot in summer | definite vs indefinite, this/that, numbers 11 to 100, tanwiin al-fatH adverbs | describe weather and seasons, count to 100, give quantities |
| 6 | Teaching assistant at the College of Commerce (title partly garbled in source) | dual, verbal noun (maSdar), why (li-maadhaa) | talk about work and school roles, give reasons |
| 7 | May God have mercy on her | superlative (af'al), fronted predicate | compare and rank, talk about family members and loss |
| 8 | The future is in commerce | past tense and its negation, root and pattern, verb study, using a dictionary | talk about studies and plans, say what happened, look words up |
| 9 | My grandmother wakes me at 6:30 | present indicative and bi- + present, ordinal numbers | tell time, describe a daily routine |
| 10 | The family home | conditionals (idhaa, law), comparative, subjunctive present | describe a home, compare, say "if" statements and wishes |
| 11 | I sometimes feel shy | qaala/yaquulu colloquial, descriptive clauses, verb patterns | describe feelings and character, quote what people say |
| 12 | The hardest decision of my life | future tense and negation, accusative noun, verb-subject agreement | talk about decisions and plans |
| 13 | Why did you decide to stay in America? | an and inna complements, negating the past with lam + jussive, review of present moods | explain reasons for a decision, report and justify |

Repo comparison (src/course/alkitaab1.ts titles vs published). Titles are original paraphrases, which is fine, but topic fidelity is what matters. Grade A for the published side; the repo side read from the file.

| Ch | Repo title | Published title | Flag |
|---|---|---|---|
| 1 | Who you are, where you live | I live in New York City | ok |
| 2 | On my own | I'm really alone! | ok |
| 3 | My father's family | My father's family is big | ok |
| 4 | Food and drink | How do I memorize all the names?! | MISMATCH of theme. Published theme is learning many names and verbs of daily activity; "food and drink" is not in the title. Medium confidence: the TOC gives no topic text beyond title and grammar. |
| 5 | Hot summers, cold winters | The weather is very hot in summer | ok |
| 6 | Free time | Teaching assistant at the College of Commerce | MISMATCH. Published theme is work and school roles. Hobbies appear in chapter 8 per a syllabus [S13]. Low confidence on exact theme because the title is garbled in the PDF. |
| 7 | The oldest and the youngest | May God have mercy on her | Partial. Superlative grammar matches [S13 corroborates]; theme is family and loss. Medium. |
| 8 | What I studied | The future is in commerce | Partial. Studies and future plans match [S13]; hobbies and maSdar also sit here per [S13]. |
| 9 | My day | My grandmother wakes me at 6:30 | ok (time, routine) [S13] |
| 10 | Bigger than | The family home | MISMATCH of theme. Comparative grammar matches; theme is the family home. |
| 11 | Friends | I sometimes feel shy | Partial. Published theme is feelings and shyness. |
| 12 | Next year | The hardest decision of my life | Partial. Future tense matches; theme is a major decision. |
| 13 | Why I stayed | Why did you decide to stay in America? | ok |

Recommendation: keep the repo titles if the grammar progression holds, but when expanding to 18+ words per chapter, pick words from the published theme (chapters 4, 6, 10, 11, 12 especially) so the vocabulary matches the book sequence.

Vocabulary topic areas, Part One (derived from the published titles and grammar; 20 per chapter, shortened where listed):
- Ch1: nationalities; countries; US cities and states; neighborhoods; apartments and rooms; furniture; occupations (student, teacher); school subjects; ages; marital status; languages spoken; polite introductions; question words; days of the week; months; colors (basic); adjectives of place (big, small, far, near); transport; shops; city buildings.
- Ch2: feelings of loneliness and company; friends and roommates; classmates; family members at a distance; telephone and messaging; daily routines at home; weekdays; university places; study spaces; common verbs of staying and living; time words; plural people nouns; city life; neighbors; hobbies at home; reading and writing materials; classroom items; invitations; emotions; weather words (light).
- Ch3: immediate family; extended family; in-laws; marital relationships; birthplaces; ages of relatives; professions of relatives; family size; houses of relatives; cities relatives live in; pets; family gatherings; family titles of respect; adjectives for people; possessives with kinship; plural kin; names of the fathers' side; nationalities of relatives; descriptions of appearance; numbers 1 to 20.
- Ch4: first names and surnames; people at work; classmates by origin; daily activities (eat, drink, study, write); meals; food and drink; kitchen items; shopping for food; restaurants; cafe orders; likes and dislikes; negation phrases; school objects; clothing basics; body basics; time of day words; frequency words; hobbies; communication verbs; object pronoun contexts.
- Ch5: weather; seasons; temperature; months; geography (countries and regions); landscape (sea, desert, mountains); cities and climate; clothing by season; numbers 11 to 100; prices; quantities; distances; travel; vacations; beaches; farming and nature; animals; sports by season; holidays by season; adjectives (hot, cold, mild).
- Ch6: university departments; academic ranks; jobs on campus; work schedules; business and commerce; offices; salary and fees; courses and exams; degrees; student life; two of something (dual objects); people in pairs; reasons and causes; verbal nouns of study and work; school supplies; computers; libraries; meetings; applications; career choices.
- Ch7: family relations (age order); grandparents; siblings by age; marriage; condolences; religious expressions of sympathy; superlative adjectives; rankings; childhood memories; old and young; health and illness; hospitals; death and mourning; neighbors; apartment buildings; stories of the past; character traits; feelings of loss; gifts; visits.
- Ch8: university majors; academic plans; careers; commerce and business subjects; economics; verbs of study and writing; past-tense verbs of daily life; dictionary use; roots and patterns terms; hobbies; free time activities; sports; music; reading; travel plans; future jobs; salary; exams; graduation; countries for study.
- Ch9: telling time; hours and minutes; ordinal numbers; waking and sleeping; morning routine; hygiene; clothing; breakfast; commuting; class schedule; household chores; evening routine; bedroom items; family routines; grandparents; prayer times; days of the week; frequency adverbs; alarm and clocks; meals by time of day.
- Ch10: rooms of a house; furniture; household appliances; building types; apartments vs houses; neighborhoods; rent; moving; conditions with "if"; wishes; comparison adjectives; sizes; prices; family members at home; guests; cleaning; garden; household verbs; city districts; real-estate terms.
- Ch11: emotions; shyness and confidence; character traits; friendships; social situations; speech verbs (say, tell, ask); descriptions of people; appearance; relationships with classmates; parties; invitations; compliments; manners; embarrassment; opinions; conversation fillers; life events; youth and age; verb patterns of feeling; behaviors.
- Ch12: decisions; choices; life plans; future time words; careers; study abroad; moving; family approval; difficulties; advice; money; scholarships; travel; applications; deadlines; hopes and fears; accusative nouns for time and place; verbs of deciding and planning; weighing options; consequences.
- Ch13: reasons and explanations; staying and leaving; immigration; living abroad; homesickness; work abroad; family back home; citizenship; culture differences; adaptation; language learning; opportunities; sentence-complement verbs (believe, think, say that); negated past events; review of life stories; feelings about home; future hopes; communities; religion and traditions; friends abroad.

---

## 03 / Part Two map (third edition, 10 lessons) [S3 grade A; lessons 1 to 4 corroborated by S14 grade B; lesson 2 by S15 grade B]

Published English and Arabic titles are from the Press TOC. Grammar names come from the TOC unless marked. The TOC lists subsections; grammar items named there are listed. Functional goals are derived.

| Ch | English title / Arabic title | Theme | Main grammar points | Functional goals (derived) |
|---|---|---|---|---|
| 1 | Settle Down and Stabilize / سكن واستقر | housing, finding an apartment, marriage and home | place nouns (ism al-makaan), idafa (definite and indefinite), nominal sentences describing places, verb patterns (awzaan), verb tamanna | describe where you live, talk about renting and settling, discuss marrying and living with family |
| 2 | Arabs in America / عرب في أمريكا | identity, nationality, Arab-Americans | relative pronouns, negation review, comparison particles (mithl, ka-, kamaa), verb "to remain" [S15] | say who you are and where you are from, compare, describe youth freedoms |
| 3 | From Home to the Market / من البيت إلى السوق | shopping, markets, old Arab markets | verb forms II, IV, V; colors; kaana and her sisters; min al- + verbal noun; verbs "to arrive", "to buy" | shop, name colors, describe markets and past/present states |
| 4 | Arrangements and Preparations / ترتيبات واستعدادات | holidays, weddings, invitations, months | case endings (nominative, accusative, genitive), genitive case, pronoun suffixes; verbs "to invite", "to put" | invite, wish well at holidays, plan a celebration, use case endings in reading |
| 5 | Communication and Understanding / تواصل وتفاهم | communication, opinions, appearance | active participles, dual forms, nominative noun | express opinions, describe people, talk about understanding |
| 6 | Migration: Causes and Experiences / الهجرة: أسباب وتجارب | migration and its causes | geminate verbs, past and present review, hundreds and thousands and dates, accusative noun, verbs "to give", "to choose" | give dates and big numbers, discuss why people migrate |
| 7 | Travels and Journeys / رحلات وأسفار | travel, history, Ibn Battuta | passive verbs (two forms), feminine plurals, numbers with nouns | narrate a journey, use passives, give counts of things |
| 8 | Holidays and Celebrations / أعياد واحتفالات | Ramadan, Easter, Mawlid, Amazigh New Year, fasting | passive participle, active participle of the present, verb forms III and VI | describe holiday customs, compare celebrations |
| 9 | Journalism and Media / صحافة وإعلام | press, media, technology | weak verb roots (waaw and yaa), kaana and sisters expanded, idafa expanded, meanings of maa | discuss news and media, read short articles |
| 10 | Education and Universities in a Changing World / تعليم وجامعات في عالم متغير | higher education, university life | dhuu (possessor), defective verbs, inna and her sisters, passive past and present, verb "to see" | discuss universities and education, state general claims with inna |

Source note on Arabic titles: the TOC text extracted with a typo in lesson 7 (رحالت for رحلات). Used the corrected form. Low-risk fix.

Vocabulary topic areas (derived, 22 to 24 per chapter):
- Ch1: apartments; rooms; furniture; household appliances; rent and lease; moving; real-estate brokers; neighborhoods; buildings; floors and elevators; utilities; contracts; marriage and engagement; living with parents; roommates; cleaning; decoration; verbs of wishing and hoping; places in a city; comfort and stability; budgets; locations and directions; neighbors; home repair.
- Ch2: nationalities and heritage; identity words; immigrants; American cities; high school and college; clubs; religion and tradition; cultural clash; family expectations; curfews and freedom; gender roles; dating (light); language heritage; interviews; opinions; accents; belonging; pride; friendship; discrimination; community centers; holidays abroad; food heritage; clothing and dress codes.
- Ch3: markets; shops; goods; clothing; fabrics; colors; shapes; prices and bargaining; money and payment; shopping verbs; buying and selling; vendors; spices and food items; crafts; old city quarters; transportation to the market; quantities and weights; fruits and vegetables; gifts; sales and discounts; souvenirs; crowds; city districts; trade history.
- Ch4: holidays; celebrations; weddings; invitations; congratulations; greeting phrases; months of the year; Islamic calendar; Gregorian calendar; religious texts (general); gifts; food for events; decorations; guests; hosts; gatherings; dates and appointments; preparations; kunya and naming; student life abroad; diaries; wishes; family events; clothes for events.
- Ch5: communication verbs; opinions and attitudes; understanding and misunderstanding; arguing; agreeing; media for communication; people's appearance; skin and hair colors; character traits; gender; questions and answers; interviews; writers and literature; authors; emotions; thoughts; ideas; discussion; relationships; dual nouns for pairs; speech acts; letters and messages; conversation habits; social gaps.
- Ch6: migration; refugees; emigrants; reasons (war, work, study); passports and visas; borders; airports; economic conditions; unemployment; poverty; homeland; homesickness; adaptation; language barriers; numbers (hundreds, thousands); dates and years; history events; Jerusalem and cities (general); host countries; communities abroad; remittances; hardship; hope; integration.
- Ch7: travel; transportation; luggage; hotels; honeymoon; sea and land journeys; maps; routes; distances; explorers; history and civilizations; medieval world; scholars; sociology; countries and capitals; geography; passive events (what was built, written); counting things; trade routes; pilgrimage (general); tourism; souvenirs; return home; travel stories.
- Ch8: Ramadan; fasting; pre-dawn and sunset meals; holiday foods; Eid; Easter; Mawlid; New Year customs; religious minorities (Copts, Amazigh); processions; family visits; gift giving; decorations; songs and sweets; calendars; greetings; charity; community events; traditional dress; television in holidays; mosques and churches; participants; tradition vs modernity.
- Ch9: newspapers; magazines; television; radio; internet and blogs; social media; journalists; editors; headlines; news types; freedom of speech; censorship; politics; history of the press; technology; devices; advertising; reporters; interviews; reading and writing articles; opinions; modern Egyptian history; mass media; information.
- Ch10: universities; faculties; degrees; admission; exams; scholarships; teachers and professors; students; curriculum; research; libraries; campus life; student friendships; mixed-gender settings; higher education reform; technology in education; tuition; graduation; careers; Arab universities; vision to see (seeing, observing); ownership phrases ("possessor of"); general claims; reform and change.

---

## 04 / Part Three map (10 lessons, publisher page) [S5 grade A; edition per publisher: Second Edition; see edition note]

The publisher page gives the ten lesson titles and one aggregate grammar list, not a per-lesson grammar assignment. I did not find a per-lesson TOC (no ISBN-specific TOC PDF surfaced, and the alkitaabtextbook.com page [S16, grade A, the series site] lists only links). Per-lesson grammar is therefore unconfirmed. I list the aggregate grammar (grade A) and flag any lesson alignment as derived and low confidence. Arabic titles not found.

Aggregate grammar named by the publisher (order as on the page, which suggests but does not confirm lesson order): uses of qad and laqad; the "unreal" addition and the superlative af'al; case and the defective noun; waaw, the imperative, and "yaa ayyuha"; kaana and its sisters; the hollow verb including its passive; negation and gender; the quadriliteral verb; the subjunctive and the absolute object; the object of purpose and verbs of initiation; verb forms and imperfect verbs. Also stated: each lesson mixes formal Arabic with Levantine and Egyptian, and includes reading, listening, speaking, writing, and cultural work [S5]. Series themes: Wikipedia (grade B) notes poetry begins in chapter 4 and later chapters include poems, and readings include short stories (this is for older printings; low confidence for the current edition) [S10].

| Ch | Title (grade A) | Theme | Grammar (confirmed?) | Functional goals (derived) |
|---|---|---|---|---|
| 1 | Literature and Writers | authors and literary works | unconfirmed per lesson; aggregate list applies (possibly qad/laqad, unreal "addition", af'al) | name genres, talk about writers, summarize a story |
| 2 | Contributions and Challenges in Women's Issues | women's rights and roles | unconfirmed per lesson | discuss social issues, state positions, give examples |
| 3 | Folklore in Contemporary Culture | folktales, proverbs, tradition today | unconfirmed per lesson | retell a tale, describe customs |
| 4 | From Arab-Islamic Civil Institutions | endowments, schools, hospitals, civic institutions | unconfirmed per lesson | describe institutions, historical contribution |
| 5 | The World of Youth | young people, trends, challenges | unconfirmed per lesson | discuss youth concerns, trends |
| 6 | Arabic Language: Present Challenges and Future Prospects | language, dialects, standard vs colloquial, education | unconfirmed per lesson | discuss language policy and change |
| 7 | Islam and Politics | religion in public life, political movements | unconfirmed per lesson | describe positions neutrally, summarize news |
| 8 | Globalization and its effects on culture and societies | economy, culture, technology | unconfirmed per lesson | weigh benefits and harms |
| 9 | Citizenship, Pluralism and Social Cohesion | rights, minorities, civic life | unconfirmed per lesson | argue a view, discuss civic life |
| 10 | Environmental and Sustainable Development Issues | environment, energy, sustainability | unconfirmed per lesson | describe problems and solutions |

Confidence: chapter titles high (single official source, but it is the publisher). Grammar per chapter low (unconfirmed). Do not assign grammar to Part Three lessons beyond the aggregate list without a TOC; the build seat should use the aggregate list in teaching order from Part Two's endpoint (case endings, passives, weak verbs are already covered, so Part Three can focus on qad/laqad, imperative, kaana review, hollow verb passive, quadriliteral, subjunctive uses, absolute and purpose objects).

Vocabulary topic areas (derived from the titles only, not from the book; 22 per chapter; this is the area where the book's own vocabulary is most abstract, so authors should use common words and avoid specialist terms):
- Ch1: novels; short stories; poetry; plays; authors; characters; plot; setting; narrators; themes; literary prizes; publishers; bookstores; libraries; reading habits; translation; criticism; the writing process; inspiration; imagination; classic vs modern literature; book genres.
- Ch2: women's education; women in work; rights and equality; legal rights; marriage and family law; motherhood; leadership; political participation; activism; organizations; stereotypes; harassment (general); health; economic independence; history of women's movements; achievements; obstacles; reforms; media portrayals; role models; society and tradition; opinions.
- Ch3: folktales; legends; proverbs; riddles; storytellers; songs; dance; festivals; traditional dress; handicrafts; food traditions; heroes; magical creatures; moral lessons; oral history; village life; grandparents' stories; cultural heritage; museums; film and television; preservation; continuity vs change.
- Ch4: endowments; charity; schools and madrasas; hospitals; libraries; orphanages; public fountains; guilds; markets; courts; governance; city planning; scholars; donors; community service; history; civil society; volunteering; social welfare; architecture of institutions; funding; legacy.
- Ch5: youth culture; school and university life; social media; music; fashion; sports; friendships; dating (light); unemployment; first jobs; ambitions; migration of youth; technology; gaming; protest and activism; generational gap; parents; identity; lifestyle; volunteering; mental well-being (general); future plans.
- Ch6: Arabic dialects; standard Arabic; diglossia terms; language academies; dictionaries; grammar; teaching Arabic; writing systems; calligraphy; loanwords; translation; foreign languages in schools; media language; social-media language; language and identity; literature in Arabic; digital Arabic; keyboards; preservation; challenges; policy; future outlook.
- Ch7: religion in society; mosques; scholars; politics; parties; elections; governments; constitutions; law; movements; extremism (general); tolerance; reform; history of states; role of religion in education; media; protests; international relations; opinion polls; dialogue; secularism; public debate.
- Ch8: globalization; economy; trade; companies; brands; multinational firms; labor and wages; technology; internet; media; cultural exchange; tourism; language spread; cities; migration; inequality; local traditions; consumerism; international organizations; advantages; disadvantages; identity.
- Ch9: citizenship; nationality; rights and duties; voting; law and courts; minorities; religious diversity; ethnic diversity; equality; coexistence; integration; tolerance; discrimination; social cohesion; civic participation; community organizations; education for citizenship; constitution; protests; human rights; media; public opinion.
- Ch10: environment; climate; weather extremes; pollution; water scarcity; energy; renewable energy; recycling; agriculture; desertification; wildlife; forests; cities and traffic; sustainable development; governments and policy; international agreements; activism; technology for green solutions; food security; health; economy and ecology; future generations.

---

## 05 / Duolingo patterns

Findings stated with grade A sources (Duolingo's own blog, S6 to S9) and one grade B retailer-type summary not used. Where the official sources are silent I say so rather than guess.

New word introduction. Duolingo says units start with easier exercises, "such as recognizing a new word," and get harder until the learner types the word themselves; exercise types named are translation, tap what you hear, and speaking a response [S6, A]. Lessons also start with simpler exercises to help notice patterns and then move to harder examples applied in new contexts, with optional hints and short explanations [S9, A]. The source says nothing about explicit pre-lesson word cards, so any "intro card" pattern is not confirmed by official sources; Qalam's `words` part is a design choice, not a Duolingo copy.

Unit and path structure. The path is a single linear sequence of circles (nodes); tapping a node shows the lesson topic; units group nodes and the unit header names the new concepts; a guidebook for each unit is at the top right; completed levels turn gold and can be revisited; Legendary challenges sit at the end of a unit [S7, A]. Units are each built around a communication goal and the vocabulary and grammar needed for it, with node icons for speaking, writing, reading, listening [S6, A]. Intermediate learners get mini-units: about eight nodes each with different icons, a handful of new words and grammar, used right away in Stories, DuoRadio, and Video Call, with more listening and speaking [S8, A].

Lesson length. Official sources say only "bite-sized" and "take just a few minutes" [S9, A]. No exercise count or minute figure is published in the pages I read; low confidence on any number. Qalam note: keep each part to a short sequence (suggest 8 to 12 exercises, my recommendation, not a Duolingo fact).

Review. Lessons are ordered with spaced repetition, so new material is mixed with earlier concepts needing review, and practice sessions are built into the path [S7, A]. Each unit includes personalized practice that targets content due for review and mistakes [S6, A]. Past sections and units can be revisited from the unit label [S17, A]. States: completed nodes are gold and revisitable [S7, A].

Caveat. S7 describes the 2022 path redesign page and may be stale; S6, S8, S9 are current as retrieved. Cached copies were returned for several pages ("stored copy" retrieval times), so recency is not confirmed.

---

## 06 / Recommendations for Qalam

1. Part Two and Part Three module lists: use the ten published lesson titles in section 03 and 04 as the sequence. Part Two has 10 lessons, Part Three has 10. Charter acceptance 4 needs "every chapter in the INTEL map": Part Two 10 chapters, Part Three 10 chapters.
2. Add Alif Baa unit 1 (confirmed to exist). Make it a short "Sounds and script" lesson with greetings, since the book pairs it with greetings and introductions in colloquial.
3. Part One: no chapter must be renamed, but write the expanded vocabulary to the published themes for chapters 4, 6, 10, 11, 12, where repo titles diverge. Optionally retitle chapters 4, 6, 10 to match.
4. Part Three grammar: the build seat should treat per-lesson grammar as unconfirmed and pick grammar from the aggregate list. If Cal owns the book, a one-time read of the TOC page would close this gap.
5. Duolingo: model the path (unit header with a goal, gold done nodes, one highlighted next node, guidebook link). Keep the words part first and graded checks easy-to-hard (recognize, choose, then write), which matches S6 and S9. Make a unit a communication goal ("rent an apartment") rather than a grammar label.
6. Vocabulary selection: Part Two themes are abstract (migration, media, education). Pick common concrete words that the theme needs, and teach each word with a short original sentence; never reuse the book's lists or glosses.
7. Part Three vocabulary is derived from titles only; the content seats should treat the topic areas as prompts, and keep 18 words per lesson to common, high-frequency terms.

---

## 07 / Sources

| ID | URL | Accessed | Grade | Used for |
|---|---|---|---|---|
| S1 | https://Press.GeorgeTown.edu/files/materials/9781647121853_AB3e-TOC.pdf | 2026-12-06 | A | Alif Baa TOC, unit 1 |
| S2 | https://Press.GeorgeTown.edu/files/materials/9781647121877_AK1-3e-TOC.pdf | 2026-12-06 | A | Part One TOC |
| S3 | https://Press.GeorgeTown.edu/files/materials/9781647121914_AK2-3e-TOC.pdf | 2026-12-06 | A | Part Two TOC |
| S4 | https://press.georgetown.edu/Book/Al-Kitaab-Part-Two-with-Website | 2026-12-06 | A | Part Two edition and date (Aug 2021), description |
| S5 | https://press.georgetown.edu/book/Al-Kitaab-Part-Three-with-Website | 2026-12-06 | A | Part Three lessons and grammar |
| S6 | https://blog.duolingo.com/duolingo-101-how-to-learn-a-language-on-duolingo | 2026-12-06 | A | units, word recognition to typing, practice |
| S7 | https://blog.duolingo.com/new-duolingo-home-screen-design | 2026-12-06 | A | path, nodes, states, spaced repetition |
| S8 | https://blog.duolingo.com/intermediate-mini-units | 2026-12-06 | A | mini-units |
| S9 | https://blog.duolingo.com/duolingo-teaching-method | 2026-12-06 | A | lesson length "few minutes", simple to hard |
| S10 | https://en.wikipedia.org/wiki/Al-Kitaab_series | 2026-12-06 | B (reference, secondary) | edition years, chapter counts, themes (conflicts noted) |
| S11 | https://alkitaabtextbook.com/updates-and-faqs | 2026-12-06 | A (series site) | series order, editions |
| S12 | (same as S1) | | A | unit 1 |
| S13 | https://languages.ufl.edu/wp-content/uploads/sites/119/Fall20_ARA2200_Syllabus.pdf | 2026-12-06 | B | Part One chapters 7 to 10 grammar |
| S14 | https://uwm.edu/language-resource-center/?p=550 | 2026-12-06 | B | Part Two lessons 1 to 4 grammar |
| S15 | https://bpb-us-e2.wpmucdn.com/sites.middlebury.edu/dist/5/5312/files/2021/09/schedule-for-Unit-2-last-updated-Sept-22.pdf (Middlebury) | 2026-12-06 | B | Part Two lesson 2 grammar |
| S16 | https://alkitaabtextbook.com/al-kitaab-part-three-first-edition/ | 2026-12-06 | A | Part Three edition page (no lesson detail) |
| S17 | https://blog.duolingo.com/how-to-review-lessons-on-duolingo | 2026-12-06 | A | revisiting units |

Fetch note: several fetches returned cached copies with earlier "retrieved" times; contents were not re-verified live.

---

## 08 / Limits

- Part Three: per-lesson grammar and Arabic titles are unconfirmed; only the aggregate grammar and English titles come from a single official page. Edition label (second per publisher) conflicts with the "third edition" assumed in the task and with Wikipedia's "no third edition". Only one source for the lesson titles (S5); an extra independent syllabus was not found. Per the rules, titles are stated but marked single-source.
- Part Two: TOC is grade A with two grade B corroborations for lessons 1 to 4 only. Lessons 5 to 10 grammar rests on the Press TOC alone.
- Part One: chapter 6 title is partly garbled in the PDF extraction; theme confidence low. Topic fit for chapters 4, 7, 11, 12 rests on titles and grammar, since the TOC gives no theme text.
- Press page Part Two description gives no chapter count; the Wikipedia 10-lesson figure matches the TOC.
- Vocabulary topic areas are my derivations from titles and grammar lists, not from reading the books; they have not been checked against the books' own vocabulary sections, which I did not and may not copy. Part Three areas are lowest confidence.
- Alif Baa area lists are fewer than 20 because vocabulary is limited to learned letters.
- Duolingo: no official lesson-length number and no confirmed "intro card" pattern; S7 is dated (2022 redesign). Duolingo help center was not fetched (budget). Only blog sources used (A, official).
- Tool use: about 30 calls; Google Books and Amazon TOCs were not fetched (Press TOC PDFs superseded them).
- Hyperlinks only; no book text reproduced.
