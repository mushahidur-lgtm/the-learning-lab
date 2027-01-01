# Learning quality project: findings and plan

1 January 2027. Work happens on the branch `learning-quality-2027-01`, which starts from `main` at `2b3f70b`. Nothing here is published until the owner says so.

## Where we start

- Checks on that commit: formatting, lint, course check, build and 140 unit tests pass. `npm audit` finds nothing. The browser tests last passed on GitHub (58 passed, none skipped).
- Eleven courses. CCAO-F and CCDV-F have a practice page. The other eight certifications have lessons only.
- The practice page comes from one template (`tools/practice.html`) and one file per course (`practice.json`). `tools/course.ts` builds and checks it. The app shows it in a locked frame (`src/course/PracticeFrame.tsx`). That is enough for all eight courses, so no second engine is needed.
- Backup, restore, import preview, revision dates, weak topics, course maps and planned sessions exist and have tests.

## Rules for every phase

- Course, module, lesson and question ids stay, so progress, exam results and study history stay.
- No new package, database change, paid service or changed GitHub or Supabase setting without the owner's yes.
- Tests use made-up data, never the live database.
- Course text is our own wording. It says what was checked, and never claims a review that didn't happen.
- Each phase ends with the full checks and its own commits. Publishing is a separate yes.

## The six phases

| Phase | What changes | Files | Main risk | Done when |
|---|---|---|---|---|
| 1. Course accuracy | Sources checked, wrong facts corrected, review state recorded | `courses/`, `docs/content-quality/` | Calling something checked that wasn't | Every course has an audit entry, and every open point is named |
| 2. Practice for eight courses | Questions, drills, a daily five and mock exams. AI-901 first, then the other seven | `practice.json`, `course.json`, `index.html` and lessons of each course, `library.json` if needed, tests | Weak questions. Changing a course from standard to interactive | Each page passes `course:check`, an update keeps progress in a test, and the questions have been read a second time |
| 3. Revision and study | First a written review. Then only the changes it supports | `src/revise.ts`, `src/Revision.tsx`, `src/Study.tsx`, `docs/product-improvements/` | Numbers that look exact but aren't | Overdue, hard and weak in practice can be told apart, with tests |
| 4. Security settings | Owner checklist, storage migration readiness, GitHub guide, test matrix | `docs/security/`, tests only for real gaps | Calling a setting done without seeing it | Each setting is marked verified, not verified or waiting for the owner |
| 5. Recovery | Test plan, validation report, owner checklist | `docs/recovery/`, tests only for real gaps | Touching live data | The plan uses a separate project, and the tests that exist are run again |
| 6. Final review | Documents agree with the product, six user journeys, full test run | `docs/final-review/`, `CHANGELOG.md`, existing documents | Overwriting old reports | The full run on GitHub passes, and every open point has an owner |

Database structures touched: none planned. `supabase/migrations/20261231200000_course_file_types.sql` stays unapplied until the owner decides.

## Decisions already made

- **Worked examples.** Nine of the ten certification courses have none. They are added course by course in phase 2, with that course's questions, and not all at once in phase 1.
- **Single answer only.** Four of the five Claude guides say that each item states how many answers to choose. The practice page supports one right answer. It stays that way for now, and each course says so. Changing it would touch saved answers and results.
- **Independent review.** Nobody with one of these certificates has reviewed the courses. Until a named person does, no course is marked as independently reviewed.
