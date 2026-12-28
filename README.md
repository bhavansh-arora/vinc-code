# VINC Code

A gamified coding platform for Classes 3 to 8, starring **Vinc**, the robot built from spare parts.
Students code Vinc through puzzles, teachers track progress and assign class-wise assessments,
schools manage their teachers and sections, and VINC admins run the whole platform.

## Quick start

Requires **Node.js 22.13 or later** (the database uses Node's built-in SQLite, so nothing else to install).

```bash
npm install
npm run seed      # demo school, teachers, students, progress and results
npm run dev       # http://localhost:3000
```

### Demo logins (demo data only)

| Role | Username | Password | What to look at |
|---|---|---|---|
| VINC admin | `admin` | `vinc-demo-admin` | All schools, add a school, assessment bank |
| School admin | `dps-admin` | `demo1234` | Teachers, sections, class-wise summary |
| Teacher | `dps-meerai` | `demo1234` | Sections 3-A and 4-A, results by question |
| Teacher | `dps-rohand` | `demo1234` | Section 6-B |
| Student (Class 3) | `dps-aaravk` | `demo1234` | Dashboard, assessments, the game |
| Student (Class 4) | `dps-reyanshg` | `demo1234` | Has one assessment still to do |
| Student (Class 6) | `dps-tarak` | `demo1234` | |
| Parent | `sunita.gupta` | `demo1234` | Reyansh's progress and results |
| Sales demo | `sales` | `Sales@27` | Read-only tour of every view (see below) |

Demo codes for trying **Create account** at `/signup`: student joining code `DPS-JOIN`,
teacher joining code `DPS-TCHR`, family code `REYAN4` (Reyansh), School ID `VL-DEMO26`.

`npm run seed -- --reset` deletes the database and creates the demo again.

## Sales demo (`sales` / `Sales@27`)

One shared, **read-only** login for showing the whole portal to a school. It needs no seed: the server
creates the login and a complete **VINC Demo School** by itself on start (also on the live site).

- After signing in, a dark tab bar at the top switches the view with one click, no second login:
  **Overview** (the `/demo` guide) · **School** · **Teacher** · **Student** (Class 3, 4, 5, 6, 7 or 8) ·
  **Parent** · **Assessments** (the class-wise bank) · **Certificates** · **CBSE** · **AI Lab** · **League** · **Studio**.
- The demo school has 60 students in 8 sections (Classes 3–8), two teachers, a parent with two children,
  lesson and game progress, assessments with results, and certificates. Classes 4, 6 and 8 show a student
  who has earned the certificate; Classes 3, 5 and 7 a student who still has lessons and the End of Class test to do.
- Nothing can be changed: every form answers with a short "demo" notice, game runs are played but not
  saved, and an assessment taken in the demo is marked straight away without saving. The password
  cannot be changed from the app, the admin area is closed, and the demo school's joining and family
  codes do not work at sign-up.
- The demo school rebuilds itself when it is a week old, so dates always look current.
- A VINC admin can change the password at any time under **Sales login** in the menu (`/admin/sales`).
- `SALES_PASSWORD` in `.env` sets a different password when the login is first created;
  `SALES_DEMO=off` removes the login and stops building the demo school.

## Certificates

A student earns the certificate for their class when they finish **every lesson of the class** and score
**60% or more in its End of Class assessment**. Nothing extra to do: it appears on the student's and
parent's dashboards, in the teacher's class page and on the **Certificates** page (school and teacher),
graded *Distinction* (85%+ and most stars), *Merit* (70%+) or *Achievement*. Each certificate prints on
one A4 landscape page and carries an ID (e.g. `VC5-1A2B3C4D`) that anyone can check at `/verify/<ID>`,
which shows only the first name and initial.

## Play: the game (`/play`)

Anyone can play from the landing page's **Start playing** button, with no login. Guests' stars are kept in their browser;
when a student logs in, those levels are re-checked and saved to their account. Students' progress saves to the account
(the server re-runs every program, so wins and stars cannot be faked) and shows on the teacher's class page.

| Track | Who | Chapters | How you code |
|---|---|---|---|
| **Junior** | Classes 3–4 | First Steps · Big Plans · Loop Hill · Jumping River (24 levels: the Class 3–4 block lessons) | Drag or tap **picture-only blocks** into a row of slots, press the big ▶ |
| **Code Bridge** | Classes 4–5 | From Blocks to Code (8 levels, `src/data/bridge.ts`) | Match pictures with Python lines, fill in missing words, then type |
| **Adventure** | Classes 5–8 | Spark Island · Loop Lagoon · Sensor Jungle · Function Factory (32 levels, `src/data/adventure.ts`) | Type **VincScript**: `step(3)`, `turn_left()`, `for`, `while`, `if/elif/else`, `def` (`src/lib/vincscript.ts`) |

- A world map with chapter medallions (each with its crew tutor), progress, stars and locks: finish a chapter to open the next.
- Each level opens with a tutor card that is **read aloud** (the browser's speech; 🗣 switches it off), has sound effects (🔊),
  hints, a pointing-hand tutorial on the very first level, a **ruler** in Adventure (tap a square to count the squares),
  friendly error messages ("Did you mean step?") and a 3-star win screen. Fewer blocks or lines earn more stars.
- Every level is a themed 3D world (meadow, orchard, hills, river, beach, lagoon, jungle, factory) built by the game engine.
- Teachers and school admins can open any level, and a 👁 button loads the answer.
- **Python Quest** (Classes 5–8): the 48 Python lessons as four worlds, one per class (Sensor Canyon, Number Bazaar,
  Tadka's Kitchen, Space Station). Real Python runs in the browser; Vinc lessons play on the 3D board and print/input/test
  lessons show their output on a glowing "Vinc's screen". Every world is open (students: up to their own class), levels open one by one.
- **Story cutscenes** (`src/data/stories.ts`, `Cutscene.tsx`): an animated prologue trailer (also on the landing page) and a
  short intro for each of the 12 worlds, shown the first time a world is opened. Characters walk in, hop, sneak and dance;
  captions are typed out and read aloud; ▶/❚❚, ⏭ and Skip controls. 🎬 replays them.
- **Music** (`music.ts`): a recorded soundtrack for every world (see Soundtrack below; the Web Audio tune is the
  fallback), quieter while the narrator speaks; 🎵 switches it off. **Sound effects** and **narration** have their own switches.
- **Moving worlds** (`Ambient.tsx`): birds, gulls, butterflies, petals, bubbles, fireflies, vines, gears, steam, kites,
  bunting, a circling hawk, tumbleweeds, shooting stars. **Reactions**: the world's buddy pops up with funny lines when Vinc
  sets off, grabs a spark, bumps, wins or waits; Vinc hops for sparks and sees dizzy stars after a bump.
- All lesson links for students now open the game (Junior for Classes 3–4, Python Quest for Classes 5–8); staff keep the
  lesson previews at `/lessons`.

`npm run check:lessons` proves every Junior and Adventure model answer wins with 3 stars and every starter fails.

### Recorded voices

Narration is recorded ahead of time with **ElevenLabs** voices with Indian English accents, one voice per character
(`src/lib/voice.ts`), into `public/voice/` (664 short MP3 clips). Lines that change at run time (for example Python
error messages) use the device's best voice, Indian English first.

| Character | ElevenLabs voice | Read |
|---|---|---|
| Narrator | Rida M | warmly (win cheers: excited) |
| Vinc | Monu N | cheerful |
| Glitch | Rhea | mischievously |
| Pip | Asha | excited |
| Loopa | Vidhita | gently |
| Hoot | Vedant | wise |
| Pocket | Pavan M | energetic |
| Chef Tadka | Devrath | jolly |
| Nova | Alina | confident |

After changing any lesson, level or story text, record the new lines (each recording uses ElevenLabs credits, about one
credit for every two characters; unchanged lines are never recorded again):

```bash
ELEVENLABS_API_KEY=... npm run voice   # ffmpeg must be installed; records only new or changed lines
npm run check:voice                    # every line has a recording
```

To change a character's voice, change its id in `VOICES` and run `npm run voice` again: every line of that character
gets a new key and is recorded again.

### Soundtrack

Each world has its own looping soundtrack, made with ElevenLabs Music (instrumental, Indian instruments with a
game-adventure feel): `public/music/<theme>.mp3`. The game crossfades each track into itself so it loops without a gap,
lowers it while someone is speaking, and falls back to the Web Audio tune in `music.ts` if a file cannot be loaded.
After replacing a track, raise `MUSIC_VERSION` in `music.ts` so browsers fetch the new file.

## Deeper levels: gems, daily practice and Code Bridge

Each of the 112 levels has up to three extra steps, called gems:

| Gem | When | What |
|---|---|---|
| 🔮 Predict | Before coding (can be skipped) | Say where Vinc stops or what gets printed, then watch the program run. One try; a surprise still wins the gem |
| 🧱 Build | After solving ("Go deeper") | Put mixed-up lines in order; one or two lines do not belong. The five shortest levels have no build step |
| ✏️ Change | After solving | Start from your own working program and make it do something new. Too hard? Build it from ready lines |

- **Daily practice** (`/practice`): five short questions a day from levels the student has solved, open after three levels.
  Every idea (loops, turns, lists…) comes back after 1, 3, 7, 14 and 30 days while the answers are right, and the next day
  after a wrong one. Ideas show as *Needs practice*, *Growing* or *Strong* to the student, the parent and the teacher; the
  class page lists the ideas most students find hard, with a tip for the lesson.
- **Blocks as Python**: the 🐍 button in the Junior game shows the picture program as Python, with the running line lit up
  (offered from level 7 of Class 3, open from the start in Class 4 on wide screens).
- **Answers stay on the server** (`/api/play/steps`, `/api/practice`). Board programs are run again on the server; Python
  steps run in the student's browser, as Python lessons do.
- **XP**: 5 for each gem (2 for a wrong prediction) and 10 for a finished practice day. Stars, certificates and CBSE skill
  numbers do not change.
- The text of the new steps is on screen only. The read-aloud button appears when a line has a recording. The openings
  and all 16 hints of the eight Code Bridge levels are recorded. After changing one of these lines, run `npm run voice`
  (uses ElevenLabs credits); until then that line is only written.
- `npm run check:steps` solves every step and every practice question, and checks that no other choice is also right. It
  needs `python3`. Run it after changing a level or `src/data/steps/`.

Code: `src/lib/steps.ts` (makes and checks the steps), `src/lib/practice.ts`, `src/lib/steps-db.ts`, `src/components/steps/`,
`src/data/steps/`.

## Teacher kit (`/teach`)

For teachers, schools and admins. Students cannot open it, because the answers are in the pages.

- **Plans** (`/teach/plan/3-L4`): a 40-minute period in five parts (6 warm-up, 7 show and predict, 17 coding, 5 talk, 5 exit
  question) for each of the 72 lessons, with answers, what students often get wrong, and what to say. Made for printing.
- **Projector mode** (`/teach/show/3-L4`): nine full-screen slides with a live board and editor, a timer, and answers that
  appear when the teacher asks for them. Keys: arrows to move, **F** full screen, **B** blank.
- **Worksheets** (`/teach/worksheet/3-L4`): six questions on paper, in four versions with an answer key each. The questions
  come from daily practice, so `npm run check:steps` has already proved them.
- **No computer needed**: 25 activities, and a page of command cards to cut out (`/teach/cards`).
- **Who needs help** (`/classes/<id>/help`): a student is shown after three runs of a level that did not work, with their
  program and what to say, and disappears when the level is solved. It also lists levels that two or more students are stuck
  on, students who are ready for more, and students with no work for a week. The page updates every 20 seconds.

The game sends each failed run of an unsolved level to `/api/play/try`, which keeps the count and the latest program (table
`level_tries`). Text: `src/data/teach/`. Plan and worksheet builder: `src/lib/teach.ts`. Help page: `src/lib/stuck.ts`.
`npm run check:teach` checks every plan and worksheet, and proves the exit answers that a computer can check.

## CBSE pack: Think Lab and class record

Follows the CBSE CT and AI curriculum framework for Classes 3 to 8 (2026-27). VINC Code is **not affiliated with or
approved by CBSE**: the skills, hours, chapter names and module names follow the published framework and handbooks, and all
puzzles, labs, activities and projects are VINC's own (the handbooks are copyrighted, so do not copy exercises from them).

| Part | Where | Data |
|---|---|---|
| 297 thinking puzzles, one set for each of the 68 Maths chapters | `/learn`, `/learn/ct/<class>-<chapter>` | `src/data/ct/` |
| 12 AI modules for Classes 6 to 8: ideas, lab, class activity, quiz, journal, lesson plan | `/learn/ai/<id>` | `src/data/ai.ts` |
| 9 guided projects (schools do 2 a year) with a 20-mark rubric | `/learn/project/<id>` | `src/data/projects.ts` |
| Curriculum map with answers and lesson plans, for staff | `/cbse` | |
| Class record: hours, skills, AI modules, projects, observation journal, print and CSV | `/classes/<id>/cbse` | `src/lib/cbse.ts` |

- **Answers never reach the student's browser.** `/api/learn/answer` checks each try, gives a hint after a wrong one, and
  the explanation once it is solved or after three wrong tries. Stars: 3, 2 or 1 for the first, second or a later try.
- **Skills** are stars earned out of all possible, from puzzles and passed game levels (every level is tagged in
  `src/data/ct/index.ts`), shown from three tasks on.
- **Hours taught** come only from the teacher's lesson log. Active time on VINC Code is shown beside them and never added.
- **Active time** is counted only while the page is in front and in use. The server credits at most the time that really
  passed and stores one total per student, day and strand. What students type or draw in a lab is never sent.
- `npm run check:cbse` compares every answer with its explanation and checks hours, modules, projects and links. Run it
  after any change to the content.
- The puzzles of Classes 3 and 4 are read aloud in recorded voices: Hoot (abstract thinking), Loopa (patterns), Pocket
  (decomposition) and Pip (algorithms). To record another class, add it to `PUZZLE_VOICE_GRADES` in `src/lib/voice.ts` and
  run `npm run voice` (uses ElevenLabs credits). The read-aloud button appears only on puzzles that have a recording.

## AI Lab (`/ai-lab`)

Ten missions in which a student trains a small, real model (softmax regression, written from scratch in
`src/lib/ailab/`), tests it on examples it has never seen, and repairs it by changing the data. Then "My own AI":
photos from a camera or files, drawings, or sounds, in two to four groups.

| Mission | What goes wrong | What the student does |
| --- | --- | --- |
| The two bins | nothing: this is how learning from examples works | gives 12 photos a label |
| Good ears | nothing: sounds become pictures of numbers | gives 12 sounds a label |
| Glitch and the labels | 6 of 16 labels are wrong | finds and corrects them |
| The exam with the same questions | four photos, tested with the same four photos | adds photos and tests with new ones |
| The blue sky trick | the model learned the background | mixes the places |
| What is this thing? | it only knows two words, and is sure of them | adds a "Something else" group |
| The bell in the noise | it learned in a quiet room and works in a playground | records in the playground too |
| The elephant alarm | two kinds of mistakes: a missed elephant, a bell for a cow | decides how sure it must be to ring |
| Nobody wrote labels | without labels (k-means) it sorts by the colour of the table cloth | chooses what it looks at and how many boxes |
| The unfair school gate | nobody in a wheelchair is in the photos | shares 12 photos better |

- The mission photos are drawn by the program and the sounds are made by it, so there are no pictures of real people.
- Training runs in the browser. **Photos, drawings, sounds and trained models are never sent.** Group names are sent only
  when a student uses the AI in a Studio game: they become the names of its signs. From the lab itself the server only learns that
  a mission was finished and how many answers its question took (`learn_results`, `lab-<id>`), and trusts the browser
  for that.
- "My own AI" is gone when the page closes, unless the student presses "Keep on this computer". Then it is stored in that
  browser only (IndexedDB `vinc-ailab`, `src/lib/ailab/keep.ts`): up to 6 for each account, removed after 90 days without
  opening. A student can make a Studio game with a kept AI ("Make a game"). It is listed only for the account that made it, but it is not encrypted: on a shared computer, delete it.
- **No activity needs a camera, a microphone or a picture upload.** The missions make their own pictures and sounds. In "My
  own AI" and in Studio games with an AI, drawings come first and always work, and games can also be played with cards. The
  page finds out if a camera or microphone is missing or blocked (`useDevices` in `src/components/ailab/media.ts`) and offers
  the other ways; if it stops during a game, the cards take its place and the game goes on. Keep this rule for new activities.
- Camera and microphone are allowed on `/ai-lab/own` and in the Studio only (`Permissions-Policy` in `next.config.ts`).
  The browser reads the header when a page is loaded, not when Next.js swaps it. So use plain `<a>` links to
  `/ai-lab/own`; the Studio loads its page once more when it was opened from another part of the site (`mediaAllowed`).
  They also need HTTPS, or `localhost`.
- Teachers see who has finished what, and which mission is worth a talk, on the class page and at the bottom of
  `/ai-lab`. Parents see it for their child, with a question to ask at home. Time in the lab counts as AI hours in the CBSE record.
- Every story, hint, question and explanation has a read-aloud button: the narrator tells the stories and Hoot does the
  rest. The lines are in `src/lib/ailab/voice.ts`. After changing one, run `npm run voice` (uses ElevenLabs credits):
  a line without a recording has no button.
- `npm run check:ailab` trains every mission and proves that the surprise and the repair both really happen.

## VINC League (`/league`)

Every class is a team. Each Monday (Indian time) there is a new challenge for each class level: five thinking questions
and three boards. Students of Classes 5 to 8 build in blocks or in code, for the same points.

| Rule | Why |
| --- | --- |
| The team score is the class average (0 to 100); one in ten may be away | big and small classes are equal, and every student counts |
| A question gives 10, 8 or 6 points on the 1st, 2nd or 3rd try, and 4 after the answer was shown; boards give 15, 15 and 20 in any number of tries | whoever finishes has at least 70 points, however hard it was |
| Medals at 30, 50 and 70 points, not by place | every team can win gold |
| A season has 8 weeks and the best 6 count | holidays and exams do no harm |
| Own points are seen by the student and the class teacher only | tables show teams, never children |

- **Between schools**: only if the school admin switches it on at `/league`. Others then see the school's name and city,
  and each team's name and score. Teams with fewer than 5 students are not shown to others. Team names come from two word
  lists (the class teacher picks), so no name can be rude or give a child away.
- **The challenge** is made from the week's date (`src/lib/league/challenge.ts`), so it needs no editing and all schools get
  the same one. Answers are checked on the server and are not in the page. Because all schools share the questions, a class
  that plays on Monday could tell one that plays on Friday; points for trying again make that hardly worth it.
- **Seasons** run without a break from Monday 1 June 2026, eight weeks each (`ANCHOR` in `src/lib/league/rules.ts`). Weeks
  before a class existed stay empty.
- A finished week is written down once (`league_weeks`), so later changes in the class do not change old results.
- A finished challenge gives the student 20 XP. In the demo school answers are checked but nothing is saved, and its
  rival "Example Schools" are invented and say so. Demo and real schools never share a table.
- `npm run check:league` makes and solves three years of challenges for all classes. Run it after any change there:
  a change to the generator also changes the challenge of the week that is running.

## Vinc Studio (`/studio`)

Students make their own **levels**, **stories** and **games** and share them with their class.

- **Level**: paint a board (up to 9 × 7), choose the blocks players may use, or typed code from Class 5 (up to three
  boards for one program). The maker's own solution sets the 3-star target.
- **Story**: up to 8 scenes with characters, props, movements, effects, captions and music. Student stories play with
  music and captions; they have no recorded voice.
- **Game**: a 12 × 8 map, a hero, up to three kinds of characters, and up to 12 rules ("When Vinc touches Glitch, lose a
  life"). Arrow keys, WASD or on-screen buttons.
- **Game with an AI**: the maker chooses what Vinc looks at (camera, drawings or sounds), names 2 to 4 signs, and writes
  rules for them ("When Vinc sees “Thumb up”, jump over one square"). The arrow keys can be switched off.
  - The game holds **only the names of the signs**, how sure Vinc must be, and the rules. Every player brings their own AI:
    one they kept on this computer that knows the same names, one they teach before playing (5 examples for each sign; for
    the camera also "Nothing"), or **cards**, which are plain buttons (keys 1 to 4) for computers without a camera or
    microphone, for parents and for the teacher's check.
  - The camera is read about 9 times a second; a sign counts after 3 looks in a row, and again only after something else
    was seen. A sound counts when it is clearly louder than the room, and the game has no music or effects while it listens.
  - Signs are part of the recorded moves (10 to 13), so the server plays such a win again like any other. It trusts the
    browser about which sign was seen. The names of the signs go through the same word check and to the teacher.
  - Code: `src/components/studio/AiGame.tsx`, `src/lib/ailab/senses.ts`, `src/components/ailab/media.ts`, `public/ear.js`.
- **Sharing**: work saves by itself and stays private until the student sends it. The server first checks that the level
  is really solved or the game really won (it plays the recorded moves again) and looks for phone numbers, email
  addresses, links and rude words. Then the class teacher (or school admin) opens it, reads every word in one list, and
  shares it, or sends it back with a note. Classmates always get the approved copy: a changed version needs a new yes.
- **Who can see it**: the maker, their class, the class teacher, the school, VINC admin and the maker's linked parents.
  Moving a student to another class hides their work until the new teacher approves it.
- **Classmates** can play, pick one of four reactions, and remix (copy it and change it). There are no comments.
  Stars from classmates' work do not count as XP, so nobody can collect points from easy levels.
- `npm run check:studio` solves every example level, wins every example game with a small robot player and tests the
  cleaning and safety rules. Run it after changing `src/lib/gamekit.ts`, `src/lib/studio.ts` or the ideas.

Code: `src/lib/studio.ts` (formats, limits, checks), `src/lib/gamekit.ts` (game engine), `src/lib/studio-db.ts` (who sees
what), `src/components/studio/`, `src/data/studioIdeas.ts`.

## Logging in and signing up

`/login` and `/signup` are one page with two tabs, **Log in** and **Create account**.
People log in with a User ID and password. To sign up, they choose who they are:

| Role | Needs | Gets |
|---|---|---|
| Student | The school's **student joining code** (from their teacher), then picks class and section | A **family code** for their parent |
| Teacher | The school's **teacher joining code** (from the coordinator); can pick sections that have no teacher yet | Their sections on the teacher dashboard |
| Parent | Their child's **family code** (on the child's dashboard) | A dashboard with each linked child's progress and results |
| School | A **School ID** issued by VINC (Admin → Add a school; the school gets an onboarding email with the ID and a sign-up link) | The school, its coordinator account, and its two joining codes |

Students are never asked for an email address, phone number or date of birth. The User ID is
suggested from the name and checked live; passwords need 8+ characters and show a strength meter.
Code lookups and sign-ups are rate-limited per network. School coordinators can replace a leaked
joining code from their dashboard.

## Who can do what

| | VINC admin | School admin | Teacher | Student |
|---|---|---|---|---|
| Add schools, switch a school off | ✓ | | | |
| Reset a school admin's password, change the sales login's password | ✓ | | | |
| Choose the school's name, logo and colours | ✓ | ✓ | | |
| Give teachers a login and their classes, new passwords, remove a teacher | | ✓ | | |
| Create sections (Class 3–8) and choose their teacher | | ✓ | | |
| Add students (one class or many) and print login cards | | ✓ (any section) | ✓ (own sections) | |
| Reset a student's password, remove a student | | ✓ | ✓ | |
| Assign assessments, see results, allow a retake | | ✓ | ✓ | |
| Check, share and take down students' Studio work | | ✓ | ✓ (own sections) | |
| See every school's numbers | ✓ | own school | own sections | own work |
| Play the game, take assessments | | | | ✓ |
| Issue School IDs for self-registration | ✓ | | | |
| See and replace joining codes | | ✓ | | |

Every page and every server action checks the signed-in role **and** ownership (a teacher only
reaches their own sections, a school admin only their own school).

## A school's own look

Every school can use its own name, logo and two colour codes (**Our brand**, `/school/brand`; VINC staff:
`/admin/schools/<id>/brand`). Teachers, students and their parents then see the school at the top of the menu, in the
game bar, on login cards, worksheets and certificates, with "Powered by VINC Lab" in the bottom corner.
Each school also has its own sign-in address, `/s/<school code>`, which opens the sign-in page in the school's look.

- Each browser keeps the code of the school that was last used there (cookie `vinc_school`, 180 days). The sign-in page then
  says "Welcome back to <school>!", so every school sees itself. The demo school and VINC staff are never remembered.
- `src/lib/brand.ts` works out all other shades from the two colours, for light and dark, so that text always has a
  contrast of at least 4.5 whatever a school picks. `npm run check:roster` proves it for 4,096 colours.
- The logo is drawn again as a small PNG in the browser. The server accepts only a real PNG of at most 200 KB and
  512 x 512 pixels, keeps it in the database (`school_brands`) and serves it at `/api/brand/<code>`.
- VINC admin and sales pages always keep the VINC look.

## Logins in one click

Lists are pasted from Excel or Google Sheets, typed, or opened as a CSV file. `src/lib/roster.ts` reads them, and the page
shows what will happen before anything is made. If the first row has headings (Name, Class, Section), other columns such as a
phone number are left out. `npm run check:roster` tests the reader.

| Who | Where | Example | One click makes |
|---|---|---|---|
| School | Teachers | `Meera Iyer, 3-A, 4-A` | The login, missing sections, and the teacher of each section |
| School | Classes → Add students | `Aarav Kumar, 3-A` | Logins for many classes at once, and missing sections |
| Teacher | My classes → + Students | `Aarav Kumar` | Logins for that class |

Names that are already there are left out, so pressing twice does no harm. New logins are shown once, as cards to print or a
list for Excel. Passwords are stored only as hashes.

## Assessments

`src/data/assessments.ts` holds **18 auto-graded assessments, three per class (Classes 3–8), 144 questions**: a checkpoint,
an end-of-class test and a harder practice challenge. Every question is tagged with a **skill** and a **level** (Easy, Medium, Hard),
and every assessment lists its learning objectives. The bank page shows skill coverage, the difficulty mix and question formats per class:

| Class | Topic | Assessments |
|---|---|---|
| 3 | Sequencing and debugging | Checkpoint · End of class · Pip's obstacle course |
| 4 | Loops and jump() | Checkpoint · End of class · Loopa's loop lab |
| 5 | if / else, conditions | Checkpoint · End of class · Hoot's decision maze |
| 6 | Variables in Python | Checkpoint · End of class · Pocket's Python workshop |
| 7 | Functions | Checkpoint · End of class · Chef Tadka's function kitchen |
| 8 | Events, lists, AI basics | Checkpoint · End of class · Nova's data lab |

Classes 3 and 4 include board questions ("Where does Vinc stop?"). Run `npm run check:content`
to prove those answers by running the code on the board, and to check answer positions are spread out.
Answers are graded on the server and never sent to the browser before a student submits.

## Lessons (Classes 3 to 8)

**72 lessons, 12 per class.** Every Vinc lesson plays on a 3D board (the same Three.js engine as the game, with a flat
board as a fallback), and finishing one opens a celebration with stars, XP and the crew.

**Classes 3 and 4 use blocks** (`src/data/blockLessons.ts`): students tap or drag `step`, `turn left`, `turn right`, `jump` and
`repeat` blocks into a program. `src/lib/blocks.ts` runs them in the browser, on the server (so passes and stars cannot be faked)
and in `npm run check:lessons`. Fewer blocks earn more stars: the model solution's size is par.

| Class | Topic | Highlights |
|---|---|---|
| 3 | Sequencing | steps and turns, crates, one program for two rooms, Glitch's wrong-order bugs, crate-maze boss |
| 4 | Loops and jumps | repeat, patterns, nested loops, jump over crates, hurdle-stairs boss |

**Stars and XP.** Block lessons: 3 stars at par, 2 within two blocks, 1 otherwise. Python lessons: 3 stars with no hints, 2 with one.
XP = 10–40 by lesson type + 5 per star; ranks run from Spark Rookie to Vinc Legend (`src/lib/xp.ts`).

**The crew** (`src/lib/crew.ts`, art in `src/components/CrewArt.tsx`; `hear` is the recorded line that plays on the landing page). A new friend joins each class and explains its idea:
Pip (sequencing, Class 3), Loopa (loops, 4), Hoot (if/else, 5), Pocket (variables, 6), Chef Tadka (functions, 7) and Nova
(data and AI, 8), alongside Vinc and Glitch.

### Python lessons (Classes 5 to 8)

`src/data/lessons.ts` holds **48 Python lessons, 12 per class**, each with an explanation, an example, a task,
starter code, hints, a model solution and an automatic check. Students write real Python, run in the
browser by Pyodide (`public/lessons/worker.js`, loaded from cdn.jsdelivr.net), so the server needs no Python.

| Class | Topic | Highlights |
|---|---|---|
| 5 | if / else | Vinc's sensors (`blocked()`, `at_spark()`, `tile()`); one program must solve several boards; wall-follower mazes |
| 6 | Variables | print, maths, `input()`, `while` countdowns, Vinc's step counter, metro fares |
| 7 | Functions | `def`, parameters, `return`, Vinc moves like `stair()` and `walk(n)`, scope |
| 8 | Lists, events, AI | lists, dictionaries, a keyboard-driven Vinc, nearest-neighbour classifier, accuracy, bad data, GreenBin sorter |

Every class has Glitch debug lessons and a boss lesson. `public/lessons/harness.py` runs and checks the code
(boards, expected output, hidden tests, required structures, and a guard that stops endless loops). The
same file is used by `npm run check:lessons` (needs `python3`), which proves every model solution passes and
every starter does not. Students see their own class and earlier ones; teachers see progress per student and
can preview every lesson with its model solution at `/lessons`.

## The game

`game/vinc-game.html` is the stand-alone prototype. `scripts/build-game.mjs` turns it into
`public/game/index.html` for the platform (runs automatically before `dev` and `build`):
progress is saved to the student's account through `/api/progress`, the student's own class
opens first, and the server re-checks stars and spark spending so they cannot be faked.

## Project layout

```
src/app/login, account        sign in, sign out, change password
src/app/admin, school,        role dashboards
        teacher, student
src/app/classes/[id]          a section: students, assessments, add students, passwords
src/app/results/[id]          one assessment's results, student by student and question by question
src/app/assessments           the assessment bank (staff preview with answers)
src/app/api/progress          game progress for students
src/lib/db.ts                 SQLite schema and helpers (the only file that talks to the database)
src/lib/auth.ts               sessions and role checks
src/lib/data.ts               queries used by the dashboards
src/data/assessments.ts       the assessment bank
scripts/                      seed, content checks, game build
```

## Security and privacy

- Passwords are hashed with scrypt. Sessions are random tokens; only their SHA-256 hash is stored.
- Session cookies are `httpOnly`, `SameSite=Lax`, and `Secure` in production. Students are signed
  out after 12 hours (shared school computers), staff after 7 days.
- 5 wrong passwords lock a username for 10 minutes.
- Schools, teachers and school admins get temporary passwords and must choose their own at first sign-in.
- Students have no email address or personal data beyond their name and their work, which includes what they write in
  projects, journals and Vinc Studio. India's DPDP Act requires
  verifiable parental consent for children's data, so collect consent through the school before go-live.

## Deploying

Production runs in Docker behind Caddy. Step-by-step instructions for code.vinc-lab.com are in
**[deploy/DEPLOY.md](deploy/DEPLOY.md)**. In short:

```bash
echo "ADMIN_PASSWORD=$(openssl rand -base64 24)" > .env   # first admin, created on first start
docker compose up -d --build                             # app on 127.0.0.1:3100
# Caddyfile:  code.vinc-lab.com { reverse_proxy 127.0.0.1:3100 }
```

The data lives in one SQLite file in the `vinc-data` Docker volume, so the app needs a server with a
persistent disk. It will not work on serverless hosting such as Vercel without moving to PostgreSQL
first. All database code lives in `src/lib/db.ts` and `src/lib/data.ts` to make that move easier.

## Not built yet

- Game levels for Classes 5–8 (their students practise on the Class 3–4 levels for now; their lessons have 3D boards).
- Editing the assessment bank from the admin screen (it is edited in `src/data/assessments.ts`).
- Timed assessments, bulk import of students from a spreadsheet, and parent accounts.
