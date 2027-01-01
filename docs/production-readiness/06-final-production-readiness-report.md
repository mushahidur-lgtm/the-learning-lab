# 6. Production readiness: the result

1 January 2027. Work on the branch `production-readiness-2027-01`, from the published commit `e009083`. Nothing was pushed, published or changed in Supabase or GitHub.

## In short

**Ready with minor outstanding issues.**

- The published site keeps each person's data apart, checks itself before every release, and has backups that restore. No critical or serious fault was found.
- New: one command checks every course before publishing, and a broken course stops the publishing. Also new: monthly package updates as pull requests, and tests for backups that had none.
- The app's own code didn't change. One thing looks different: the instructions that **Add course** lets you copy for Claude Code have one line more, about the new check.
- What is left are settings that only the owner can change. The most useful: protect `main`, correct the Site URL, turn on two-step sign-in with two apps.

## Phase by phase

| Phase | Looked at | Changed | Result |
|---|---|---|---|
| [1. State](01-current-state-assessment.md) | Code, 11 courses, GitHub, live database | Nothing | The live database matches the repository. The file type migration waits |
| 2. Course check | `tools/course.ts`, `library.json`, the workflow | `tools/course.ts`, `courses/library.json`, `tests/course.test.ts`, `pages.yml`, README, the add-course skill | Five new tests, and seven new kinds of mistake. They failed first and pass now |
| [3. Supabase](02-supabase-security-review.md) | Sign-in, row security, two-step, functions, files, indexes | Nothing | Everything that can be seen from here passes, except the settings below |
| [4. Documents](03-documentation-reconciliation.md) | README, PRODUCT, known issues, changelog, tests, guides | Fourteen documents and three PDFs | They match the project. Records of 31 December are untouched |
| [5. Backups](04-backup-recovery-review.md) | Encryption, checks, restore, interruptions | `tests/backup.test.ts`, `tests/zip.test.ts` | No fault. Three cases had no test and have one now |
| [6. Packages and GitHub](05-ci-dependency-security.md) | Workflow, rights, packages, secrets in all commits | `dependabot.yml`, `npm audit` for pull requests | No known vulnerability, no secret |
| 7. Regression | Every browser test, and the frame's protection | `.gitattributes` | See below |
| 8. Verification | A fresh copy of the branch | Nothing | See below |

## Regression

`src/`, `public/`, the packages and the browser tests are the same as in the published version. Only the add-course skill, which the app shows as a text to copy, has a new line. The tests cover signing in and out, the library, lessons, practice, imports, backups, offline study, three screen sizes, light and dark, the keyboard and accessibility. The tests of the pages also fail on an error in the browser's console.

The protection of course pages was read again and is unchanged: `sandbox="allow-scripts"` without `allow-same-origin`, a policy that lets the page load nothing, and messages accepted only from the course's own frame, in a known form and size. A test attacks the frame with a hostile page.

## What was run

In a fresh copy of the branch, after `npm ci`. Lint, types, build, courses, unit tests and packages on commit `9abaf87`, layout and browser tests on `6178109`. Later commits change documents only.

| Check | Command | Result |
|---|---|---|
| Layout | `npm run format:check` | Passed, after a repair: see below |
| Likely mistakes | `npm run lint` | Passed |
| Types and build | `npm run build` | Passed |
| Courses | `npm run course:check` | Passed: `library.json` and 11 courses |
| Unit tests | `npm test` | 140 passed, none failed or skipped. There were 132 |
| Browser tests | `npm run test:e2e`, in two halves | 55 passed, none failed, 3 skipped: Firefox does not start on this computer |
| Packages | `npm audit` | No known vulnerabilities |

**Found by the fresh copy:** on Windows, Git changed the line endings, and the layout check refused 108 files. GitHub isn't affected. `.gitattributes` now keeps them the same everywhere.

**A first run that failed:** with four groups of browser tests at once, three tests ran out of time on this computer. Alone they passed, twice.

**Does a broken course stop the publishing?** In the fresh copy a course was removed, questions were pointed at a lesson that doesn't exist, and a file was broken. The check ended with a fault each time and named the course and the file. It is a step of the job `checks`, and `publish` needs that job. It wasn't tried on GitHub itself.

**Not run yet:** the complete run on GitHub for this branch, with Firefox. It starts with a pull request. The published version passed it: 58 browser tests, none skipped.

## Security findings

| Level | Finding | Who |
|---|---|---|
| Critical | None | |
| High | None | |
| Medium | `main` isn't protected on GitHub | Owner |
| Medium | The Site URL was `http://localhost:3000` on 31 December. Not visible today | Owner |
| Low | The server's minimum password length isn't known. The app asks for 12 | Owner |
| Low | The file store takes any type of file from a signed-in owner | Owner's yes |
| Low | Leaked password protection is off. It needs the Pro plan | Nothing to do on Free |
| Low | Dependabot alerts are off | Owner |
| Low | A plain backup doesn't show a change made on purpose | Use the password |
| Low | Closing the page during a restore or import can leave unused files behind | Known, harmless |
| Informational | New tables made by hand in the dashboard start open | Use migrations only |
| Informational | Commits carry the author's email address | Owner's choice |

## Supabase

| | |
|---|---|
| **Read live** | Row security and its rules on 14 tables, two-step sign-in in the database, functions, a private file store with 20 MB, sign-up closed |
| **Tried live** | Without signing in, every table and the file store refuse |
| **Tested on a stand-in only** | That signed-in people can't reach each other's data, and that the code is asked for |
| **In the repository** | Three migrations. Two are applied and the same as live |
| **Look up in the dashboard** | Site URL, redirect addresses, password length, TOTP, sessions, rate limits, emails, the list of accounts |
| **Waits for a yes** | `20261231200000_course_file_types.sql`. Recommended, not urgent. [How, and how to undo it](02-supabase-security-review.md#file-type-limit-a-proposal-that-waits-for-your-yes) |

## Still open

1. The owner's settings, in this order: protect `main`, Site URL, two-step sign-in with two apps, password length 12, the list of accounts, Dependabot. The steps are in the [Supabase review](02-supabase-security-review.md#for-you-to-look-up-or-change-in-the-dashboard) and the [GitHub report](05-ci-dependency-security.md#for-you-on-github).
2. A yes or no to the file type limit.
3. Never tried: a real phone, a screen reader, the hosted sign-in and emails in a test, and a restore into a second Supabase project.
4. Eight certification courses have no practice questions, and nobody with the certificate has checked the ones in the other two.

## Why this result

"Ready", because access, backups and publishing were checked on the real thing or in tests that can fail, and no serious fault came up. "With minor outstanding issues", because several settings can only be seen by the owner, and because this branch hasn't had its run on GitHub yet.
