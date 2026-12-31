# Final production readiness report

31 December 2026. **PASS** means it was run and worked. Anything only read or assumed isn't a PASS.

## 1. Verdict

Ready for its one owner. The one serious hole is closed on the live site. The other improvements are finished and tested on this computer, and **not published**. The largest risk left is that two other sites share the app's address.

## 2. Security

| Item | Status | Evidence |
|---|---|---|
| Course frame can't be used by other sites | PASS | Attack repeated on the live site, Chromium and WebKit |
| Rows and files of one account hidden from others | PASS | `schema.test.ts`. Live rules had the same fingerprint as the repo |
| Course pages can't reach the app or the web | PASS | Hostile page in Chromium and WebKit |
| Unsafe file names refused | PASS | Unit and browser tests. Not published |
| No secret in the repo | PASS | Files and history searched today for secret keys and tokens. GitHub's secret scanning is on |
| Leaked password protection | FAIL | Off. Needs the Pro plan |
| An address of its own | FAIL | Shared with two other sites |
| File types limited in the live bucket | FAIL | Migration ready, not run |

## 3. Sign-in

| Item | Status | Evidence |
|---|---|---|
| Sign-in, recovery, password change, two-step sign-in in the app | PASS | Browser tests with a stand-in for Supabase's sign-in |
| Sign-up closed | PASS | Live public settings |
| Real emails, real codes, sign-out on all devices on the hosted service | NEEDS MANUAL VERIFICATION | |
| Site URL, password length on the server | NEEDS MANUAL VERIFICATION | Site URL was localhost earlier today |

## 4. Database

| Item | Status | Evidence |
|---|---|---|
| Schema equal to the repo | PASS | Compared today |
| Row security on all 14 tables | PASS | Live advisor and tests |
| Migration names match | PASS | Live list read today |

## 5. Backup and recovery

| Item | Status | Evidence |
|---|---|---|
| Backup and restore into an empty library | PASS | Every record and file compared |
| Backup with a password | PASS | Wrong password, changed bytes, and a file made by other code. Not published |
| Recovery in a real, separate project | NEEDS MANUAL VERIFICATION | Steps are written, nobody has done them |
| Automatic backups | FAIL | None. The free plan has none, and the app can't make them by itself |

## 6. Reliability

| Item | Status | Evidence |
|---|---|---|
| Offline changes arrive later | PASS | Browser test |
| Typing during a read, notes from two devices | PASS | Both failed before. Not published |
| Import and restore, all or nothing | PASS | Lost connections and replies tested |

## 7. Tests and publishing

| Item | Status | Evidence |
|---|---|---|
| Types, build, 92 unit tests, 32 browser tests | PASS | Run today |
| Firefox | NEEDS MANUAL VERIFICATION | Can't start here. GitHub will run it |
| Publishing waits for every test | NEEDS MANUAL VERIFICATION | Written, hasn't run on GitHub |
| `main` protected | FAIL | Not protected |

## 8. Accessibility and devices

| Item | Status | Evidence |
|---|---|---|
| WCAG A and AA rules, three sizes, light and dark, keyboard | PASS | Automated checks. They find only part of all problems |
| Screen readers, real phones | NEEDS MANUAL VERIFICATION | |

## 9. Performance

| Item | Status | Evidence |
|---|---|---|
| Loading, typing and memory, also with 2,000 notes | PASS | [Measured](04-performance-and-maintainability.md) |
| Many users at once | NOT APPLICABLE | One owner |

## 10. What to do next

1. Send the changes to GitHub as a pull request, which runs every check there, Firefox too, and publishes nothing.
2. If all is green, publish.
3. Download a backup with a password.
4. Set the Site URL and the password length in Supabase.
5. Decide about an address of its own, then the file type limit.
6. Do the recovery exercise.
