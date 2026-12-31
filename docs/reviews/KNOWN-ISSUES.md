# Known issues

31 December 2026.

## To do by the owner, in this order

1. On the site as it is now, choose Settings, Download my data. It is your safety copy, and the new version can restore it.
2. Done on 30 December 2026: `supabase/migrations/20261231043611_recovery_and_study.sql` was run on the live database. Every existing row and file was the same afterwards.
3. Done on 31 December 2026. In Supabase, Authentication, URL Configuration: add `https://mushahidur-lgtm.github.io/the-learning-lab/` to the redirect URLs. Without it, password links don't lead back to the site.
4. Done on 30 December 2026: published.
5. Download a first backup in the new format.
6. If you turn two-step sign-in on, add a second authenticator app as a spare.
7. Optional: turn on leaked password protection. It needs the Pro plan.
8. Go through the [dashboard checklist](../production-readiness/05-supabase-dashboard-checklist.md).

If the site is published before step 2, studying still works. Backup, restore, import, revision, objectives and two-step sign-in say that the database needs its update.

## Limits

- **Offline** means a page that is already open. Opening the site needs a connection. Finished lessons, notes, bookmarks, practice, ratings and sessions wait in the browser. Objectives and changes to the library need a connection.
- **Weak topics** come from practice answers, which only CCAO-F has, and from choosing "Need more work". Other courses show none until you rate them.
- **Study sessions** run from the first to the last thing you did. Reading for more than half an hour without marking or writing anything splits a session.
- **Two devices, one note:** both texts are kept in the note, with a line between them. If they are over 100,000 letters together, the later one is refused and the app says so.
- **First import after the update:** courses imported earlier have no record of their original text, so the preview can say a lesson differs, but not that you edited it. It says so next to those lessons.
- **Earlier versions** are kept until the course is deleted for good. There is no button to delete just one, and they use storage.
- **Text saved in the app** on a second device that hasn't reloaded since an import goes to the version it was showing.

## Not tested

- The hosted Supabase service: its sign-in, emails, codes, API and file store are stood in for in the tests. The database rules run on a real Postgres.
- Firefox, real phones and tablets, and screen readers. Sizes were tested in Chromium.
- "Use your own database" in the README, from start to finish.
- The new publishing steps, with browser tests before every publish, haven't run on GitHub yet.
