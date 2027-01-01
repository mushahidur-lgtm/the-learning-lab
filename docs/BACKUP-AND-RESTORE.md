# Backup and restore

Settings, **Your data**. The free Supabase plan keeps no backups, so this file is the only copy you control. **You lose whatever you did since the last one**, so download one each week you study, and always before a big import.

## What a backup holds

| In the backup | Not in the backup |
|---|---|
| Courses, also removed ones, with their current text and files | Earlier versions of a course |
| Categories and subcategories | Your password and authenticator apps |
| Finished lessons, course progress and practice results | Unsaved drafts and the sidebar and appearance choices, which stay in the browser |
| Notes and bookmarks saved earlier. The app no longer shows them | |
| Udemy courses and lesson links | |
| Learning paths, objectives, study sessions and revision results | |

Anyone who has the plain file can read your notes. Tick **Protect it with a password** to lock it. The file then ends in `.lab`, and nobody can open it without the password, or reset it. The password needs at least 12 characters. Keep it in a password manager, not beside the file.

A plain file shows damage, but not a change that someone made on purpose, because its list of checksums can be changed too. A locked file shows both. Use a locked one if it will be anywhere that others can reach.

## Making one

The app first sends any waiting changes and reads everything again, so changes from your other devices are in it. If something can't be sent or read, no file is made and the reason is shown.

## Restoring one

1. Choose **Restore a backup** and pick the file. If it is locked, enter its password. The file is checked and compared with your library. Nothing changes yet.
2. Read the preview. For each kind of record it says how many will be added, are already here, are different here and stay as they are, or can't be restored. Names can be opened under each.
3. Choose **Restore**. At the end you get the same counts for what was really done.

**What is already here always wins.** A restore never changes or deletes a record. There are two additions to existing courses: a course with no practice results receives the ones in the backup, and files a course has lost are put back.

That also means a restore doesn't take you back in time. Lessons you marked as not done, and notes or bookmarks you deleted after the backup, come back.

### Into a new, empty database

Set the database up as the README describes, sign in, and restore. Every record gets a new id and the links between them are kept.

### How records are matched

By id first. If the id isn't there, by what the record is: a course by its short name, a category by its title and place, a path by its title, a Udemy course by course and address, a Udemy link by course, lesson and address, an objective by day and title, a session by course and start. So restoring the same file twice adds nothing.

### If it fails

Files are uploaded first, to places nothing points at. Then one database function adds all records or none. If either step fails, the uploaded files are removed and your library is as it was. You can run it again.

If the connection drops at the last moment, the app checks whether the records arrived. If it can't, it says so and leaves the files. Running it again is safe.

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
7. Compare the numbers in the report with the preview. Open a lesson and the CCAO-F practice page.
8. Write down the date and how long it took. Delete `.env.local`, then the test project.

## When a file is refused

| Message | Meaning |
|---|---|
| Can't be read as a zip | Not a zip, cut short or damaged |
| Isn't a Learning Lab backup, or is from another app | The wrong file |
| Damaged, or incomplete | A file inside was changed, or is missing |
| From a newer version of the app | Publish the current app first |

Single bad records don't stop a restore. They are left out, together with what belongs to them, and listed with the reason.

## The format

A locked file is the zip below, encrypted. It starts with `LABLOCK1`, then 16 bytes of salt, 12 bytes of starting value, and the AES-GCM content. The key comes from the password in Unicode form NFC, by PBKDF2 with SHA-256 and 600,000 rounds. So another program can open it if this app is ever gone.

A zip with:

- `backup.json`: `app`, `format` (now 2), `saved`, the number of rows of each kind, and the SHA-256 of every file
- `my-data.json`: the rows
- `courses/<short name>/`: a normal course package for each course. **Add course** can import this folder by itself
- `removed/<short name>/`: files of removed courses

Backups made before formats existed count as format 1 and still restore. They have no checksums and lack the files of removed courses, so those come back without lesson text.

`FORMAT` in `src/backup.ts` must go up when a change would make older versions of the app read a file wrongly.

## Limits

- 500 MB, unpacked. The zip is built in the browser's memory. 40 MB in 2,000 files is tested, with a password.
- It has to be downloaded by hand. Nothing makes backups on a schedule.
- Closing the page during an import or restore can leave unused files behind. They are never shown and do no harm, but they use space.
- Restoring was tested against a real Postgres with this project's own migrations, not against the hosted service.
