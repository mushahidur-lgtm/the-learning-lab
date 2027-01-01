# Improvement plan

Agreed with the owner, one step at a time on the branch `improvements`. Each step ends with its own commit and a report, then waits for "next". Nothing is pushed to `main` or merged without a clear yes.

After each step: `npm run typecheck`, `npm test`, `npm run build`. After steps that change screens, also `npm run test:e2e`. A bug gets a failing test first. No new package and no database migration without a yes.

"Note" marks where the brief and the code differ, or what is easy to break.

## Step 1. Stop losing data

- [x] a) Keep the text of a refused change in this browser, across reloads, until it is copied or discarded. Give the real reason.
- [x] b) One failing change no longer holds back the others. It is tried again later.
- [x] c) Before saving lesson text or a study guide, compare with the stored file. If it changed, show both versions and let the owner choose.

Notes:
- The note box was taken out on 31 December 2026, so only notes still waiting in a browser can be refused. They still deserve this. The message goes in the app's alert area.
- The queue holds one entry per record, so two changes to one record are never both waiting. A test will guard that order.
- `flush()` runs again after 0.3 seconds while anything is left. A failed change needs the 15 second wait, or it would be sent without pause. New changes must not wait behind it, and the message must not blame the connection.
- Refused text needs a storage key of its own. Under the queue's key it would be sent again after a reload.
- The comparison must first read which folder the course uses now, because another device may have imported it again.
- Drafts kept before this change have no starting text. If one differs from the stored file, it counts as a clash.
- A gap remains between the check and the upload, because the file store can't do both at once.

## Step 2. Small fixes

- [x] a) "On this page" and the headings take their ids from the same plain text. Repeated headings work, and `##` inside code is ignored.
- [x] b) A course counts as started only when a lesson is finished or a practice answer is saved. The last lesson opened is still remembered.

Notes:
- No course in the repository has a formatted heading today, so a) concerns text written in the app.
- Setting an exam date also saves practice data. Only real answers, drills and mocks may count.
- Courses that were only opened will change from "In progress" to "Not started". No saved data changes.

## Step 3. Make it easy to start

- [x] a) "Get started" card with four steps, ticked from real data where possible. It can be hidden, and brought back from Settings.
- [x] b) An empty library shows the card and one main button.
- [x] c) "Add a course" becomes three choices: Claude Code, import a folder, start by hand.
- [x] d) After an import: "Open course" and "Plan study time".
- [x] e) A short Help page, linked from the menu.

Notes:
- "Plan study time" arrives in step 6, and the check command in step 4. Their buttons and lines are added when they work, so there are no dead buttons.
- The app doesn't record backups or plans. Without a database change, those two ticks and hiding the card are remembered in each browser separately.
- An empty library has no category, and a single course folder needs one. Importing and starting by hand now ask for its name and make it.
- Done now without "Plan study time": the card has three of its four steps, and Help has no calendar part. Step 6 adds them.
- The prompt comes from `.claude/skills/add-course/SKILL.md`, so step 4d only extends it. Until then Claude checks its own work, and the prompt asks for no drills or mock exam, because a course without a practice page can't hold them.

## Step 4. Make courses easy to build

- [x] a) One shared practice template, and one data file for each course. Lesson text comes from the lesson files.
- [x] b) `npm run course:build` and `npm run course:check`.
- [x] c) CCAO-F looks and works as before. A test proves that results saved by the old page still load.
- [x] d) The `/add-course` skill (started in step 3: add both commands, `library.json`, drills and the mock exam). The prompt on "Add a course" is made from the same text.

Notes:
- The built `index.html` still holds a copy of the lesson text, because the sandbox can't load other files. It is generated, so there is one source to edit.
- Question ids come from their order today (`s1-1`, `s1-2`). They are written out without changing any. Saved sets refer to answers by position, so answers keep their positions in the data.
- Question text goes into the page as HTML. It must be escaped before other courses use the template.
- CCAO-F fails the 35% rule until step 5: the right answer is the single longest in 29 of 60 questions, 48%. The check isn't added to the GitHub workflow before then.
- The nine other certification courses have no practice questions, and their lessons average 130 to 190 words. In CCAO-F, s14 to s17 have two questions each.
- `tools/docs.ts` reads the questions from `index.html` and must follow.
- Done: `tools/practice.html` is the template, `practice.json` in the course folder holds the data. Domains, weights and lesson names come from `course.json`, so they exist once.
- Old and new page were compared in a browser: 641 steps and 298 messages were identical, and so were 43 pictures (computer, phone, dark). The test for old results is in `tests/e2e/practice.e2e.ts`.
- The eleven courses made before these rules get warnings where a new course gets errors.
- The template already supports mock questions of their own. Step 5 only adds them to `practice.json`.

## Step 5. Fix the CCAO-F questions

- [x] a) Rewrite options so length gives nothing away. Meaning, ids and right answers stay.
- [x] c) Ten new mock questions for approval, before the rest.
- [x] b) 60 original mock questions, weighted by domain, never shown in Practice.

Notes:
- Confirmed: the right answer is the longest in 29 questions and tied for longest in 9, so 38 of 60.
- Mock answers now count as practice results, and "Practise missed questions" opens them in Practice. Both must change. A mock saved with the old questions must still open.
- The short mock draws on the same new questions, so taking it first shows some of the full mock.
- The app reads courses from the owner's library. CCAO-F changes there only after its folder is imported again.
- Done for a): 23 questions got new wording in 37 options. By length, the right answer is now 1st, 2nd, 3rd and 4th in 15, 17, 16 and 12 questions. A test keeps both the longest and the shortest at 35% or less, ties included.
- The owner approved the ten drafts on 31 December 2026. The other 50 follow the same pattern: 9, 12, 9, 11, 9 and 10 questions for the six domains.
- Exam guide 1.1 says that each question states how many answers to select. This page only has questions with one right answer.

## Step 6. Add study time to the calendar

- [x] a) "Plan study time" on the course overview, the dashboard and the page after an import.
- [x] b) The form, with sensible defaults.
- [x] c) A preview: lessons in order, then revision, then mocks. It says when the plan doesn't fit, and what would.
- [x] d) "Download calendar file", and "Add to Google Calendar" beside each session. Short import instructions.
- [x] e) Clear titles, lesson names, a link to the first lesson, and the reminder.
- [x] f) An `.ics` file that follows RFC 5545, made in the browser, with times in UTC.
- [x] g) A stable UID for each session, and a line on deleting old events first.
- [x] h) Settings kept in this browser only.
- [x] i) Tests: clock changes, commas and accents, long titles, a plan that doesn't fit, no lessons, a finished course.
- [x] j) Left from step 3: "Plan study time" on the Get started card and after an import, and the calendar part of Help.

Notes:
- Google's filled-in event page has no dependable way to carry a reminder, and Google says nothing official about reminders in an imported file. The screen says both.
- `course.json` has a new optional field, `mock`, with the name and minutes of each mock exam. `course:check` compares it with `practice.json`. No migration. A course imported earlier has no mock sessions until it is imported again.
- Not tested: a real import into Google Calendar, Outlook or Apple Calendar.

## Step 7. More fun to use

- [x] Suggest three small ideas. Build only the chosen ones: the course map and the daily five.
- [x] Course map on each course overview: done, next and due for revision, with a link to every lesson.
- [x] Daily five on the practice page: missed questions first, then unseen ones, the same all day, never from the mock exam.

Notes:
- "Your week" was not chosen. Streaks stay ruled out by `PRODUCT.md` and `docs/design/DESIGN.md`.
- The day's set is kept with the other open sets (`X.five`), so no migration. A course imported earlier has no daily five until it is imported again.

## Step 8. Tidy up

- [x] a) Prettier and ESLint, with the reformatting in a commit of its own, checked on GitHub.
- [x] b) Split `src/store.ts` and `src/Course.tsx`. No change in behaviour.
- [x] c) List documents that repeat each other, and propose what to merge or remove. Delete nothing before a yes.
- [x] d) Update `README.md`, the user guide and `CHANGELOG.md`.

Notes:
- `typescript-eslint` 8.79 supports TypeScript below 6.1, and this project uses 7.1.2. Both are installed the way Microsoft describes: `@typescript/native` is version 7 and gives `tsc`, and `typescript` is version 6, for ESLint only.
- The built site was compared before and after the reformatting. The only difference is where a space between two pieces of text is stored, which looks the same.

### Documents that repeat each other

A proposal. Nothing has been deleted or merged, and nothing will be before a yes. Everything removed stays in the Git history.

| Keep | Merge into it, then remove | Why |
|---|---|---|
| `docs/BACKUP-AND-RESTORE.md` | `production-readiness/03-backup-and-disaster-recovery.md` | Both explain the backup, its password and its limits. Only the "When something goes wrong" table and the recovery exercise are new, and move over |
| `production-readiness/supabase-auth-settings.md`, renamed to cover the whole dashboard | `production-readiness/05-supabase-dashboard-checklist.md` | Five settings are in both |
| `security-audit/` (four files) | `reviews/SECURITY-REVIEW.md`, `production-readiness/01-security-hardening.md` | The audit joins the earlier reviews, and covers the risks that remain and the message checks. The steps for the file type migration and the rules for file names move over |
| `reviews/KNOWN-ISSUES.md` | The to-do lists in `production-readiness/07-final-production-readiness-report.md` and `security-audit/03-REMEDIATION-REPORT.md` | The owner's tasks are in three places |
| `README.md`, Publishing and the commands | `production-readiness/02-testing-and-ci.md`, which could move to `docs/testing/` | Commands and the GitHub jobs are in both |

| Remove without merging | Why |
|---|---|
| `reviews/TEST-RESULTS.md` | It says itself that a later report replaces it |
| `production-readiness/00-baseline-assessment.md`, `06-implementation-log.md`, `07-final-production-readiness-report.md` and `prompts/` | Records of work that is finished. The audit and the known issues hold what still matters |
| `production-readiness/04-performance-and-maintainability.md` | It measured screens that are gone, and this step reversed two of its decisions: not to split `store.ts` and not to reformat. Its note to keep the three unused indexes moves to the known issues |
| `reviews/COMPREHENSIVE-ENGINEERING-REVIEW.md` | Findings of 30 December, all dealt with or listed in the known issues |
| `design/redesign/` and `design/DESIGN-REVIEW.md` | Records of the redesign. `DESIGN.md` and the guidelines hold the rules |

Links to these files would be corrected in the same change. The two dated reports in `docs/testing/` stay, as the record of the last release. The user guide, requirements, knowledge base, review pack, trial plan and the other design files don't repeat each other enough to change.

## Finish

- [ ] Every check again, a short summary, what couldn't be tested, and a five-minute list to try.
- [ ] Ask about a pull request.
- [ ] Reminders for the owner: two-step sign-in with two authenticator apps, protecting `main` and Dependabot security updates, and a domain of the app's own.
