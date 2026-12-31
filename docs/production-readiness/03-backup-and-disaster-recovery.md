# Backup and disaster recovery

How backups work in detail: [Backup and restore](../BACKUP-AND-RESTORE.md).

## What you have

The free Supabase plan offers no backup you can download. The file from Settings is the only copy you control. **You lose whatever you did since the last one**, so make one each week you study, and before a large import.

## A password on a backup

Optional. Tick **Protect it with a password** before you download. The file then ends in `.lab` and can't be opened without the password. Nobody can reset it. Keep it in a password manager, not beside the file.

| Detail | |
|---|---|
| Encryption | AES-GCM, 256 bits, by the browser itself. Any change to the file is noticed |
| Key | PBKDF2 with SHA-256, 600,000 rounds, and a new random salt for each file |
| Password | At least 12 characters. It never leaves the browser and isn't saved |
| Old backups | Plain zip files still open as before |

## When something goes wrong

| What happened | Do this |
|---|---|
| A course was removed | Settings, Removed, put it back |
| An import replaced text you want | Edit course, Earlier versions |
| Notes or progress are gone | Restore a backup. It adds what is missing and never overwrites |
| The project is paused | Supabase pauses free projects after about a week with little use. It emails you first. Open the dashboard and resume it. It can be resumed for a year |
| The project is gone | The exercise below, with your real site afterwards |
| Someone may have your sign-in | If they have your only authenticator app too, first add another app in Settings, on a device that is still signed in, and remove the old one. Then Settings, Sign out on all devices. Then change your password, then sign out on all devices again. A sign-in that is already open can last up to about an hour |
| A bad version was published | On GitHub, open the last good run of the workflow and re-run it, or revert the commit |

## Recovery exercise

**Automated, passed on 31 December 2026:** a backup with a password is made in one library, and restored into an empty one with its own database. Courses, notes and categories are counted on both sides. Another test compares every record and file. Both run with the other tests.

**By hand, once a year. Not done yet.** Use a new, free project, never the live one.

1. In Supabase, create a project called "recovery test".
2. Run every file in `supabase/migrations`, in order.
3. Add a user under Authentication, Users.
4. In the project folder, create `.env.local` with the new project's address and publishable key:
   ```text
   VITE_SUPABASE_URL=https://<new project>.supabase.co
   VITE_SUPABASE_KEY=<its publishable key>
   ```
5. Run `npm run dev` and sign in with the new user. **The library must be empty. If it isn't, stop: this is the wrong project.**
6. Settings, Restore a backup. Choose your latest file.
7. Compare the numbers in the report with the preview. Open a lesson, a note and the CCAO-F practice page.
8. Write down the date and how long it took. Delete `.env.local`, then the test project.

## Limits

- By hand only. Nothing makes backups on a schedule.
- Earlier versions of courses aren't included.
- 500 MB at most, unpacked.
- Closing the page during an import or restore can leave unused files behind. They are never shown and do no harm, but they use space.
