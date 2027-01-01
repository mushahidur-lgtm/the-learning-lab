# 1. Where things stood before the work

1 January 2027. Commit `e009083` on `main`, which is also the published version. Nothing in the app was changed for this report.

**Confirmed** means seen today, by running it or by a read-only look at the live service. Anything else says so.

## Architecture

| Part | What it is |
|---|---|
| App | React 19 and TypeScript, built by Vite 8 into static files |
| Hosting | GitHub Pages, published by GitHub Actions |
| Data | Supabase: sign-in, a Postgres database and a private file store. The browser talks to it directly with the public (publishable) key. Row security decides who sees what |
| Course pages | HTML from a course package, shown in a sandboxed frame without access to the app |
| Courses | Folders of Markdown and JSON in `courses/`, imported into the library by the owner |
| Tests | Node's own test runner. The brief names Vitest, which this project doesn't use. The database tests run the real migrations on PGlite, a Postgres in memory. The browser tests use Playwright's library |

## Code and publishing

| Check | Result |
|---|---|
| Published commit | `e009083`, the merge of pull request 8. **Confirmed** |
| Work branch | `production-readiness-2027-01`, made from that commit. No tracked file was changed |
| Last run on `main` | [Run 53100516367](https://github.com/mushahidur-lgtm/the-learning-lab/actions/runs/53100516367), passed, 2m34s. **Confirmed** |
| The four runs before it | Passed. **Confirmed** |
| Types, build, lint, formatting | Passed on this computer. **Confirmed** |
| Unit tests | 132 passed, none failed or skipped, on this computer and on GitHub. **Confirmed** |
| Browser tests | 58 passed, none skipped, in Chromium, Firefox and WebKit on GitHub, for this same commit. Not run again here for this report |
| `npm audit` | No known vulnerabilities. **Confirmed** |
| Publishing | Waits for the jobs `checks` and `browsers`. Only from `main`. **Confirmed** in `pages.yml` |

The browser tests were already required for publishing, so nothing was added for them.

## Courses

All 11 courses in `courses/library.json` have a folder, and `npm run course:check` finds nothing to fix in any of them. **Confirmed**

| Course | Group | Type | Modules | Lessons | Practice questions | Mock questions | Drills |
|---|---|---|---|---|---|---|---|
| CCAO-F | Claude Cert | interactive | 6 | 21 | 60 | 60 | 4 |
| CCDV-F | Claude Cert | interactive | 8 | 24 | 72 | 60 | 4 |
| CCAR-F | Claude Cert | standard | 5 | 30 | 0 | 0 | 0 |
| CCDV-P | Claude Cert | standard | 8 | 25 | 0 | 0 | 0 |
| CCAR-P | Claude Cert | standard | 7 | 39 | 0 | 0 | 0 |
| AI-901 | Microsoft Cert | standard | 2 | 7 | 0 | 0 | 0 |
| AI-103 | Microsoft Cert | standard | 5 | 14 | 0 | 0 | 0 |
| AI-200 | Microsoft Cert | standard | 4 | 9 | 0 | 0 | 0 |
| AI-300 | Microsoft Cert | standard | 5 | 14 | 0 | 0 | 0 |
| AB-100 | Microsoft Cert | standard | 3 | 10 | 0 | 0 | 0 |
| UDEMY | Udemy Courses | standard | 10 | 23 | 0 | 0 | 0 |

Ten of them pass with remarks, such as lessons shorter than 300 words. CCDV-F passes without any.

## Database and file store

| Item | Live | Repository |
|---|---|---|
| `20261230022027_learning_lab` | Applied | Same SQL. The file has two comment lines more at the top |
| `20261231043611_recovery_and_study` | Applied | The same |
| `20261231200000_course_file_types` | **Not applied** | Waits for the owner |
| Row security | On for all 14 tables | The same |
| Bucket `courses` | Private, 20 MB a file, any file type | The same until the third migration |

All **confirmed** today, read-only.

## Security, seen in passing

- Supabase's security advisor has one remark: leaked password protection is off. The project is on the Free plan, where it isn't available.
- Supabase's performance advisor reports three unused indexes.
- `main` isn't protected on GitHub, and Dependabot is off.
- The Site URL in Supabase was `http://localhost:3000` on 31 December. It can't be read again from here.

## Already done, so not done again

- Browser tests in three engines before every publish.
- Restore with a preview, all or nothing. Backups with a password. Imports that are all or nothing, with the version before kept.
- Two-step sign-in enforced by the database for everyone who turns it on.
- The frame's sandbox and content security policy, with tests that attack them.
- A check of every course folder inside `npm test`.

## Outstanding, and what doesn't match

1. The course check can only be run for one folder. It doesn't notice a registered course without a folder, a course registered twice, or a link in a lesson that leads nowhere. Its list of older courses is written into the code.
2. `PRODUCT.md` and `KNOWN-ISSUES.md` say that only CCAO-F is interactive. CCDV-F is too.
3. `TESTS-AND-PUBLISHING.md` gives the test numbers of 31 December.
4. `CHANGELOG.md` calls the owl release the next one. It is published, and CCDV-F's practice isn't mentioned.
5. `KNOWN-ISSUES.md` is in `docs/reviews`, not at the top as the brief assumes.
6. Owner's settings: the Site URL, the minimum password length, protection of `main`, Dependabot, the file type migration.

## Order of work

1. Check all courses, in a step of its own before publishing.
2. Review Supabase, read-only.
3. Correct the documents.
4. Review backups, and test what isn't tested.
5. Dependencies and GitHub Actions.
6. Regression, then everything once more from a clean copy.
