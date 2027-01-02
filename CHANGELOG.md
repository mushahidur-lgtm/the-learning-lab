# Changelog

## Not published yet: practice for CCDV-P

### Added
- **CCDV-P has a practice page:** 163 questions, a daily five, 4 sorting drills, and a mock exam with 60 questions of its own. The mock keeps the pace of the real exam: 60 questions in 103 minutes.
- Its 25 lessons are longer, each with a worked example.

### Changed
- CCDV-P shows more trade-offs, with numbers: when a cascade saves money, what a filter's false alarms mean, and how many good runs prove a fix.

### Fixed
- Corrected in CCDV-P: waiting doesn't solve every 429, because a spend limit needs a person. An answer that stops at `max_tokens` needs its own handling.

### After publishing
- Import the courses again to get it. Progress, notes and review dates stay.

## 2 January 2027: practice for CCAR-F

### Added
- **CCAR-F has a practice page:** 171 questions, a daily five, 4 sorting drills, and a mock exam with 60 questions of its own in 120 minutes.
- Its 30 lessons are longer, each with a worked example.

### Changed
- CCAR-F names the points where the exam guide and today's documentation differ, and gives both.

### Fixed
- Corrected in CCAR-F: some of the newest Claude models refuse a forced tool call, so the lessons name other ways.

### After publishing
- Import the courses again to get it. Progress, notes and review dates stay.

## 1 January 2027: practice for AB-100

### Added
- **AB-100 has a practice page:** 102 questions, a daily five, 4 sorting drills, and a mock exam with 50 questions of its own. Microsoft doesn't publish the length of this exam, so the time of the mock is our own choice.
- Its 10 lessons are longer, each with a worked example.

### Changed
- AB-100 follows Microsoft's current documentation: testing agents with evaluation methods, Agent 365, identities for agents, and the three harnesses of Copilot Studio.

### Fixed
- Corrected in AB-100: a change made directly in production hides later releases, and isn't overwritten by them. Computer use copes with a changed screen better than a script does.

### After publishing
- Import the courses again to get it. Progress, notes and review dates stay.

## 1 January 2027: practice for AI-300

### Added
- **AI-300 has a practice page:** 88 questions, a daily five, 4 sorting drills, and a mock exam with 50 questions of its own.
- Its 14 lessons are longer, each with a worked example. Most show code, a command or a prompt.

### Changed
- AI-300 follows Microsoft's current documentation: Spot machines in place of low-priority ones, and versions of prompts and agents in place of prompt flow, which retires on 20 April 2027.

### Fixed
- Corrected in AI-300: low-priority machines are retired, and a tuned model has an end date of its own, not that of its base model.

### After publishing
- Import the courses again to get it. Progress, notes and review dates stay.

## 1 January 2027: practice for AI-200

### Added
- **AI-200 has a practice page:** 86 questions, a daily five, 4 sorting drills, and a mock exam with 50 questions of its own.
- Its 9 lessons are longer, each with a worked example in code.

### Changed
- AI-200 follows Microsoft's current documentation: the newer permission mode of the container registry, Flex Consumption for Functions, and the Microsoft OpenTelemetry Distro.

### Fixed
- On a narrow phone, long names in a practice page's lessons are no longer cut off, and wide tables scroll sideways. CCDV-F had this too.
- Corrected in AI-200: how a changed secret reaches an app, how long a function may run, when Event Grid stops trying, and which languages have the change feed library.

### After publishing
- Import the courses again to get it. Progress, notes and review dates stay.

## 1 January 2027: practice for AI-103

### Added
- **AI-103 has a practice page:** 89 questions, a daily five, 4 sorting drills, and a mock exam with 50 questions of its own.
- Its 14 lessons are longer, each with a worked example. Four show Python or a pipeline file.

### Changed
- AI-103 uses today's names and advice. Azure AI Search is now Foundry IQ, Foundry's visual workflows are retired, and Image Analysis shuts down in 2028.

### After publishing
- Import the courses again to get it. Progress, notes and review dates stay.

## 1 January 2027: practice for AI-901

### Added
- **AI-901 has a practice page:** 56 questions, a daily five, 4 sorting drills, and a mock exam with 40 questions of its own.
- Its 7 lessons are longer, each with a worked example. Four show a little Python.

### Changed
- AI-901 follows Microsoft's current advice. New apps use a Foundry model for sentiment and summaries, because those features of Azure Language retire in 2029.

### Fixed
- **Daily five:** once every question is right, the ones you answered longest ago come back first. Until now they were chosen without looking at the date.

### After publishing
- Import the courses again. CCAO-F and CCDV-F get the new daily five, and AI-901 its practice. Progress, notes and review dates stay.

## 1 January 2027: courses checked against their sources

### Changed
- Ten study guides give more about the exam: pass mark, time, retakes and renewal. AB-100 says that you also need an associate certification.
- Five lessons were corrected, in CCAR-F, CCDV-P, AI-103 and AI-200.
- Two Udemy entries have a newer date.

### After publishing
- Import the courses again to see the changes. Progress stays.

### For developers
- `docs/content-quality` holds the audit, its sources and the rules for a review. The plan for the whole project is `docs/QUALITY-PROJECT-PLAN.md`.

## 1 January 2027: checks before publishing

### For developers
- `npm run course:check` without a folder checks `library.json` and every course in it. GitHub runs it before publishing, and one broken course stops the publishing.
- It also finds courses without a folder, folders that aren't registered, ids used twice, links and pictures that lead nowhere, and a wrong type or format.
- The instructions to copy under **Add course** mention the new check.
- Once a month, Dependabot opens pull requests for new package versions. Pull requests also run `npm audit`.
- Reports of a production readiness review are in `docs/production-readiness`.

## 1 January 2027: practice for CCDV-F

### Added
- **CCDV-F has a practice page:** 72 questions, a daily five, 4 sorting drills, and a mock exam with 60 questions of its own.
- Its 24 lessons are longer, each with a worked example. Progress stays.

## 31 December 2026: Pip the owl

### Changed
- **A new look.** Courses are books on a shelf, and their bands fill with gold as you finish lessons. New colours and typefaces, in light and dark.
- The dashboard opens with your next lesson. Courses in progress take one line each.
- Lesson text is larger, on a plain page.
- Revision shows the day each lesson was due back, like a stamp in a library book. Its list is called **Due back**.
- CCAO-F's practice page has the same look.
- The library no longer shows a course's short description. It is on the course's own page.

### Added
- **Pip**, an owl who says what is next and is glad when you finish something. Choose **Lively**, **Quiet** or **Hidden** in Settings.
- A reaction for a finished lesson and a finished module, and one celebration for a finished course. Nothing moves if your device asks for less motion.

### After publishing
- Import CCAO-F again for its new practice page. Progress stays. Until then it works as before.

### For developers
- `src/tokens.css` has one meaning for each colour. New tests check contrast in both themes, and that colours are typed nowhere else.
- Corben and Atkinson Hyperlegible Next replace Inter. Older course pages that ask for Inter get Atkinson.
- Everything Pip says is in `src/pip.ts`, and the pictures are in `src/mascot/`.

## 31 December 2026: import preview

### Fixed
- The import preview names every part that changes, also the practice page, the mock exams and a study guide you edited in the app. Its list could open empty.

## 31 December 2026: a study plan, and courses made with Claude Code

### Added
- **Tutor page:** pick a course or one part of it, and copy instructions that make Claude teach it to you with questions. The session runs in Claude, not in this site.

- **Get started** card, **Help** page, and a clearer **Add a course** page with three ways.
- **Make a course with Claude Code:** a prompt to copy, and the `/add-course` skill behind it.
- **Plan study time:** choose days and times, see every session, and put them in Google Calendar, Outlook or Apple Calendar.
- **Course map** on each course overview.
- **Daily five** in CCAO-F's practice: five questions a day, missed ones first.
- **A mock exam with its own questions** in CCAO-F: 60 that Practice never shows.

### Changed
- A course is in progress only once a lesson is finished or a practice question is answered. Opening a lesson isn't enough.
- CCAO-F's answers no longer give themselves away by their length. Question ids and saved results stay as they were.

### Fixed
- A text the database refuses is kept, with the real reason, until you copy or discard it. It used to be lost.
- One change that keeps failing no longer holds up the others.
- Saving a lesson or study guide no longer overwrites a newer text from another device. You see both and choose.
- "On this page" links work for headings with code in them, for repeated headings, and ignore ## inside code.

### After publishing
- Import CCAO-F again to get its new questions, mock exam, daily five and mock sessions in the study plan. Progress stays.

### Removed
- **Notes and bookmarks**, at the owner's request: both pages, the note box and the Bookmark button in lessons, and their lists on the dashboard. What was saved stays in the account and in backups.

### For developers
- A Socratic tutor skill for Claude Code, in `.claude/skills/`.
- `npm run course:build` and `npm run course:check`. Practice pages come from one template, `tools/practice.html`, and a `practice.json` in each course.
- Prettier and ESLint, checked on GitHub. ESLint needs TypeScript 6, so that is installed beside TypeScript 7, which still checks the types.
- `src/store.ts` and `src/Course.tsx` are split into smaller files in `src/store/` and `src/course/`.
- Documents that repeated each other are merged or removed. The older ones are in the Git history.
- The test site's build stops if the live database client is left in it.

## 31 December 2026: production readiness

### Added
- **A password on a backup**, if you want one. Without it nobody can open the file.

### Fixed
- Text typed while the app was reading the library could be lost.
- A note written on two devices keeps both texts. The later one used to replace the other.

### Security
- Every file in a package or backup has its name, type and size checked. What can't be used is named and left out.
- Asking for a password link gives the same answer for every address.

### For developers
- The site is published only after the types, unit tests and browser tests have passed.
- `VITE_SUPABASE_URL` needs `VITE_SUPABASE_KEY` beside it.
- The two migration files have the names the live database uses. A third, which limits file types, is optional and hasn't been run.

## 31 December 2026: frame fix

### Added
- **Sign out on all devices**, in Settings.

### Security
- The frame for course pages works only inside the app. Until now another website could load it and run its own page there. Sign out on all devices once, to end older sign-ins.

## 30 December 2026: engineering review

### Needs a database update
`supabase/migrations/20261231043611_recovery_and_study.sql`. It only adds. Existing rows stay as they are.

### Added
- **Restore a backup**, with a preview, a report, and all or nothing. Backups now have a format number, counts and checksums, and include removed courses' files.
- **Import preview:** new, changed and removed lessons, lessons you edited in the app, and a choice per course. Unchanged courses are skipped.
- **Earlier versions** of a course, kept at each import and usable again from Edit course.
- **Revision page:** finished lessons come back after 3 days, then 7, 21, 60 and 120. It also lists topics that need more work and past study sessions.
- **Today** on the dashboard: your own objectives, and a link when lessons are due.
- **Text checked:** the date and result of your last check of a course's text, in Edit course.
- **Forgot your password**, change password, and optional two-step sign-in.
- Undo after a course's practice page is reset.
- Tests with a real Postgres, and browser tests (`npm run test:e2e`).

### Changed
- Course pages run under a strict policy that blocks loading and sending over the web, and everything they send is checked.
- The published site has a content security policy.
- An import uploads to a new folder and switches all courses together, so a failure changes nothing.
- A backup reads everything again first, so it has changes from other devices.
- `src/db.ts` takes the project's address and key from `src/project.ts`.

### Fixed
- "Invalid Date" for an outline source without a date.
- File lists stopped at 1,000 files.
- Editing a course dropped outline fields the form didn't know.
- A damaged finished time from a practice page could stop saving.
- Changes waiting in the browser are kept when two-step sign-in is turned on from another device.
