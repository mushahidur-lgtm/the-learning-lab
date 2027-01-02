# Known issues

1 January 2027.

## To do by the owner, in this order

1. In Settings, under Your data, choose **Download a backup**, with a password. Do it each week you study.
2. Turn on two-step sign-in in the app, with **two** authenticator apps, because there are no recovery codes. Turn it on for your GitHub and Supabase accounts too.
3. Choose **Sign out on all devices** once, if you haven't since 31 December 2026. It ends sign-ins from before the frame was fixed.
4. In Supabase, set the minimum password length to 12, and the Site URL. The steps are in [Supabase and GitHub settings](../SUPABASE-AND-GITHUB-SETTINGS.md).
5. On GitHub, protect `main` so that `checks` and `browsers` have to pass, and turn on Dependabot security updates.
6. Give the app an address of its own, because your other sites share this one. A free GitHub organisation only for this site would do. Send all changes and sign out at the old address first, then change the redirect address in Supabase.
7. Decide about the file type limit. The steps are in the [remediation report](../security-audit/03-REMEDIATION-REPORT.md#before-running-the-file-type-migration).
8. In Supabase, under Authentication, Users, look whether every account is one you made.
9. Once a year, do the [recovery exercise](../BACKUP-AND-RESTORE.md#recovery-exercise). Twice a year, go through the settings in number 4.
10. Optional: leaked password protection, if you ever have Supabase's Pro plan.

## Limits

- **Offline** means a page that is already open. Opening the site needs a connection. Finished lessons, practice, ratings and sessions wait in the browser. Objectives and changes to the library need a connection.
- **Weak topics** come from practice answers, which only CCAO-F, CCDV-F, CCAR-F, CCDV-P, AI-901, AI-103, AI-200, AI-300 and AB-100 have, and from choosing "Need more work". Other courses show none until you rate them.
- **Study sessions** run from the first to the last thing you did. Reading for more than half an hour without marking or writing anything splits a session.
- **Notes and bookmarks** have no screens any more. The ones saved before stay in the account and in backups.
- **First import after the update:** courses imported earlier have no record of their original text, so the preview can say a lesson differs, but not that you edited it. It says so next to those lessons.
- **Eight of the ten certification courses** have no practice questions, and ten packages have lessons under the 300 words that new courses aim for. `npm run course:check` remarks on it and doesn't stop the publishing.
- **A backup without a password** shows damage, but not a change made on purpose, because the list of checksums is in the same file. One with a password shows both.
- **Earlier versions** are kept until the course is deleted for good. There is no button to delete just one, and they use storage.
- **Three indexes** are reported as unused. Each supports a foreign key, and without them deleting a course gets slower. Keep them.
- **Text saved in the app** on a second device that hasn't reloaded since an import goes to the version it was showing.

## Not tested

- The hosted Supabase service: its sign-in, emails, codes, API and file store are stood in for in the tests. The database rules run on a real Postgres.
- Real phones and tablets, and screen readers. Sizes were tested in Chromium. Firefox runs on GitHub's computers only.
- Importing the study plan's file into a real Google, Outlook or Apple calendar.
- "Use your own database" in the README, from start to finish.
