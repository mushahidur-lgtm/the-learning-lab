# Security audit: verification

31 December 2026, commit `854ed18`. How each fix was shown to work. Test names are files in `tests/`.

## 1. Summary

| Check | Result |
|---|---|
| Unit tests | 92 of 92 passed |
| Browser tests on GitHub | 35 of 35 passed, in Chromium, Firefox and WebKit |
| Frame attack on the live site | Blocked in Chromium and WebKit |
| Known vulnerabilities in packages | None, `npm audit` |
| Secret keys in files and history | None found. GitHub's secret scanning is on |
| Supabase security advisor | One notice: leaked password protection |

## 2. Before and after

| ID | Test | Before | After | Test file |
|---|---|---|---|---|
| SL-01 | Another website loads the frame and sends it a page | Its code ran and read the stored value | Nothing runs | `e2e/frame` |
| SL-03 | A backup with a file name that leads to another course | The request went there | Refused and named, the rest restored | `backup`, `model` |
| SL-04 | Two devices write one note, the older text arrives last | The newer text was gone | Both texts kept | `notes`, `e2e/study` |
| SL-05 | Browser tests and publishing | Published without them | Publishing waited for them | Run on GitHub |
| SL-07 | Typing while the library is read | A paragraph was lost | Kept | `notes` |
| SL-08 | Asking twice for a password email | Another message the second time | The same message | `e2e/manage` |
| SL-13 | Opening a locked backup with a wrong password, or with changed bytes | No lock existed | Refused | `lock`, `e2e/study` |

The tests for the frame attack, sign-out, file names, notes and messages were also run without their fix, and failed. So they can detect the problem.

## 3. Access rules

`schema.test.ts` runs the project's own migrations on a real Postgres.

| Who | Expected | Result |
|---|---|---|
| Anonymous visitor | No rights on any table | Passed |
| Second account | Sees and changes only its own rows and files | Passed |
| Password only, while two-step sign-in is on | Reads and writes nothing | Passed |

On 31 December 2026, the live project's columns, rules and functions had the same fingerprint as the migrations, and the migration names match.

## 4. Not verified

| What | Why |
|---|---|
| Real emails, authenticator codes and sign-out on all devices | They need the owner's account on the hosted service |
| The frame attack in Firefox on the live site | Firefox can't start on this computer. It passed on GitHub against a copy |
| A failing check that stops publishing | No failing run on `main` has been seen |
| Password length on the server, session length, full list of redirect addresses | Visible in the dashboard only |
| The site in an outside expert's hands | Nobody was asked |

## 5. Run it again

```sh
npm test
npm run test:e2e
npm audit
```

Then open the security advisor in Supabase. To repeat only the frame tests, build first:

```sh
node tests/e2e/build.ts
node --test --test-force-exit tests/e2e/frame.e2e.ts
```
