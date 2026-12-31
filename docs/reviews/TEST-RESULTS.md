# Test results

30 December 2026, commit `316eb26`, on Windows 11 with Node 26.14. GitHub publishes with Node 24.

This is a record of that day. For the present state see the [test report of 31 December](../testing/2026-12-31-browser-and-regression.md).

| Command | Result |
|---|---|
| `npm ci` | Done, 0 known vulnerabilities |
| `npm test` | 73 passed, 0 failed |
| `npm run build` | Done |
| `npm run test:e2e` | 21 passed, 0 failed, 2 skipped (Firefox) |
| 29 earlier checks of existing features, kept outside the repo | 29 passed |

## What was tested

| Area | How |
|---|---|
| Desktop, tablet, mobile | 14 pages at 1440, 768 and 390 px, light and dark: nothing too wide, no axe faults (WCAG A and AA), no errors in the console |
| Keyboard | Add, tick and remove an objective, rate a lesson, mark a lesson done, with the focus kept throughout |
| Offline and back | A note and a finished lesson wait, then arrive. A note survives closing the page while offline |
| Several devices | Lessons finished at the same time on two devices are both kept and shown on both |
| Backup and restore | Into an empty library, into another account with the same ids, twice, over newer data, after a failure half way, after a lost reply, from damaged, foreign and newer files, and from a file made by the version published before this |
| Import | Preview against result, failed upload, one bad course among good ones, two devices at once, earlier versions, and the whole `courses` folder |
| Interactive courses | A hostile page in Chromium and WebKit. The real CCAO-F page with its font, saved results, reset and Undo |
| Access rules | The project's own migrations on a real Postgres, with two users, an anonymous visitor, and two-step sign-in on and off |
| Sign-in | Two-step sign-in set up, asked for and removed. Password recovery, also with an expired link |

The browser tests use the built site with its security policy, under `/the-learning-lab/`.

## Found by the tests and fixed

- Ticking an objective or rating a lesson lost the keyboard focus.
- A backup could hold old lesson text after a change on another device.
- A backup could be made without course files when the sign-in still needed its code.

## Not tested

- **The hosted Supabase service.** Sign-in, emails, codes, API and file store were stood in for.
- **Firefox.** Playwright's copy doesn't start on this computer because Windows parts are missing.
- **Real phones and tablets, and screen readers.**
- **Node 24**, until the next publish.
