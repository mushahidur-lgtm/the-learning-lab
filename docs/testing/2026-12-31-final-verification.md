# Final verification of the live site

31 December 2026, after [run 53026114933](https://github.com/mushahidur-lgtm/the-learning-lab/actions/runs/53026114933) had published commit `854ed18`. The checks used clean browsers and **didn't sign in**. No data was read or changed.

## Live deployment

| Check | Chromium | WebKit |
|---|---|---|
| The sign-in page opens, without errors | Passed | Passed |
| A direct link to a lesson opens the site | Passed, see below | Passed, see below |
| The published code holds the new note, backup password and sign-out texts | Passed | Passed |
| Another website tries to run its own code through `frame.html` | Blocked | Blocked |

`frame.html` on the site is the same as in the repository.

## Two things that look like errors

1. **Status 404 on direct links.** GitHub Pages answers every address except the first page with 404, and sends the app with it. The page opens, and the browser notes a 404 in its console.
2. **A font that didn't load, once.** In the first WebKit check, one font file failed on the lesson link. The file itself answers normally, and three further loads of a direct link in each browser had no failure. The cause isn't known. Without the font, the page shows in a standard one.

## Not verified on the live site

| What | Why |
|---|---|
| Signing in, saving, importing, backup | It would need the owner's account |
| Password email and authenticator codes | The same |
| Sign out on all devices | The same |

The owner can check these in ten minutes with the first week of the [trial plan](../pilot/TRIAL-PLAN.md).

## Why the site can look older

The host lets browsers keep a page for up to ten minutes. Close every tab of the site and open it again. To see that you have this version, open Settings: under **Your data** there is **Protect it with a password**.
