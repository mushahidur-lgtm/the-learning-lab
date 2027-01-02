# Tests and publishing

## Run them

| Command | What it does | On this computer |
|---|---|---|
| `npm run typecheck` | Types of the app and of the tests | Passed |
| `npm run lint`, `npm run format:check` | Likely mistakes, and the layout of the code | Passed |
| `npm run course:check` | `library.json` and every course package | Passed |
| `npm test` | Unit tests, with a real Postgres in memory | 140 passed |
| `npm run test:e2e` | The built site in browsers, with accessibility checks | 55 passed, 3 skipped (Firefox can't start here) |

Browsers have to be installed once: `npx playwright install`. Set `E2E_TRACE=test-results` to keep a recording of every page. Open one at [trace.playwright.dev](https://trace.playwright.dev).

## Test data

No test reaches the live project. Each file makes its own database in memory from the project's migrations, with made-up users. Sign-in, email and the file store are stood in for, so CI needs no secret and no test project.

## What the browsers cover

| Journey | File in `tests/e2e/` |
|---|---|
| Wrong password, two-step sign-in, recovery, signing out here and everywhere | `manage` |
| Every page at three sizes, light and dark, keyboard, WCAG A and AA | `app` |
| Offline and back, lessons on two devices, the course map | `app` |
| First steps, adding a course, Help, the study plan and its calendar file | `start` |
| Pip's reactions, the celebration, the setting, reduced motion | `pip` |
| The practice page of CCAO-F and of a small made-up course: older results, mock exam, daily five, reset | `practice` |
| Learning paths, the tutor page. Notes and bookmarks have no screens, and saved ones stay | `study` |
| A broken package, import, update, earlier versions | `study`, `manage` |
| Backup, restore, a lost connection, a backup with a password | `study`, `manage` |
| A hostile course page, the frame used by another site, messages from other windows | `frame`, `study` |

Checked that they can fail: the frame attack, sign-out, file names, notes and messages tests all failed without their fix.

## On GitHub

`.github/workflows/pages.yml` runs for every push to `main`, every pull request, every Monday, and by hand.

| Job | Does | Rights |
|---|---|---|
| `checks` | Locked install, layout, lint, every course package, types, build, unit tests. On Mondays and for pull requests also `npm audit` | Read |
| `browsers` | Chromium, Firefox and WebKit. A browser that can't start fails here | Read |
| `publish` | Puts the site online. Only from `main`, only after both others passed, never on the Monday run or a pull request | Publish only. It installs no packages |

If a browser test fails, its recordings are kept for 7 days under the run's Artifacts.

**Last release, 1 January 2027:** [run 53247467107](https://github.com/mushahidur-lgtm/the-learning-lab/actions/runs/53247467107) passed 148 unit tests and 60 browser tests, Firefox included and none skipped, and then published. The Monday run hasn't come round yet.

## What the course check finds

It reads `courses/library.json`, so a course you add there is checked without changing anything else. It names the course and the file.

- Registered courses without a folder, folders that aren't registered, and ids used twice
- Files that aren't valid JSON, a wrong `format` or `type`, missing titles, sources and modules, exam weights that don't add up
- Missing lesson files, empty lessons, links and pictures that lead nowhere
- Questions, drills and mock exams that are incomplete, point to a lesson that doesn't exist, or give the answer away by its length
- A practice page older than its questions
- File types and names that a course can't hold, and files over 20 MB. From 2 MB there is a remark

A folder can be given to it, such as `npm run course:check -- courses/certifications/claude-cert/ccdv-f`, to see remarks as well.

## Limits

- Supabase's own library is replaced in the tests, except for the request that saves a note, which is checked against the real one.
- The Postgres in the tests is version 19. The live database is 17.12.
- Supabase's own sign-in, email and file store are not tested.
- `main` isn't protected on GitHub, so a direct push is possible. It still can't publish if a test fails.
