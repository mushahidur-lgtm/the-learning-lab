# Tests and publishing

## Run them

| Command | What it does | On this computer |
|---|---|---|
| `npm run typecheck` | Types of the app and of the tests | Passed |
| `npm test` | Unit tests, with a real Postgres in memory | 90 passed |
| `npm run test:e2e` | The built site in browsers, with accessibility checks | 32 passed, 3 skipped (Firefox can't start here) |

Browsers have to be installed once: `npx playwright install`. Set `E2E_TRACE=test-results` to keep a recording of every page. Open one at [trace.playwright.dev](https://trace.playwright.dev).

## Test data

No test reaches the live project. Each file makes its own database in memory from the project's migrations, with made-up users. Sign-in, email and the file store are stood in for, so CI needs no secret and no test project.

## What the browsers cover

| Journey | File in `tests/e2e/` |
|---|---|
| Wrong password, two-step sign-in, recovery, signing out here and everywhere | `manage` |
| Every page at three sizes, light and dark, keyboard, WCAG A and AA | `app` |
| Offline and back, lessons on two devices | `app` |
| Bookmarks, notes, one note on two devices, learning paths | `study` |
| A broken package, import, update, earlier versions | `study`, `manage` |
| Backup, restore, a lost connection, a backup with a password | `study`, `manage` |
| A hostile course page, the frame used by another site, messages from other windows | `frame`, `study` |

Checked that they can fail: the frame attack, sign-out, file names, notes and messages tests all failed without their fix.

## On GitHub

`.github/workflows/pages.yml` runs for every push to `main`, every pull request, every Monday, and by hand.

| Job | Does | Rights |
|---|---|---|
| `checks` | Locked install, types, build, unit tests. On Mondays also `npm audit` | Read |
| `browsers` | Chromium, Firefox and WebKit. A browser that can't start fails here | Read |
| `publish` | Puts the site online. Only from `main`, only after both others passed, never on the Monday run or a pull request | Publish only. It installs no packages |

If a browser test fails, its recordings are kept for 7 days under the run's Artifacts.

**Not verified:** the new workflow hasn't run on GitHub yet. A pull request runs both checks without publishing anything.

## Limits

- The Postgres in the tests is version 19. The live database is 17.12.
- Supabase's own sign-in, email and file store are not tested.
- `main` isn't protected on GitHub, so a direct push is possible. It still can't publish if a test fails.
