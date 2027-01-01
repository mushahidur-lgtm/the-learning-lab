# 4. Backup and recovery review

1 January 2027. Code read, existing tests mapped to the questions, missing ones added. No backup of a real account was made or opened, and nothing was restored into the live project.

## Result

No fault was found, so the app's code didn't change. Three tests were added for cases that had none.

## How it works

| Question | Answer | Where |
|---|---|---|
| What makes the file | The browser. Waiting changes are sent first, then everything is read again. If anything can't be read, there is no file | `makeBackup` in `src/restore.ts` |
| Encryption | AES-GCM with a 256-bit key, by the browser's own cryptography. A new salt (16 bytes) and starting value (12 bytes) for each file | `src/lock.ts` |
| Key from the password | PBKDF2, SHA-256, 600,000 rounds. At least 12 characters | `src/lock.ts`, `src/Backup.tsx` |
| Where the password goes | Nowhere. It is held in the form while the page is open, and cleared once the file is made or opened. It isn't logged, stored in the browser, sent, or put in an address. The code has no `console` call | Searched in `src/` |
| Is the encryption optional? | Yes. A plain zip is the default | `src/Backup.tsx` |
| Changed files | Locked: any change is refused. Plain: damage and missing files are found by checksums | `unlock`, `readBackup` |
| Versions | Format 2, and the older format 1. A newer one is refused with a reason | `readBackup` |
| Before restoring | A preview of what would be added, is here already, differs, or can't be used | `previewRestore` |
| Overwriting | Never. What is here wins. A course without practice results receives them, and lost files come back. The preview says so | `planRestore`, and `on conflict do nothing` in the database |
| Half a restore | Files first, then all records in one database step. If either fails, the uploaded files are removed | `runRestore` |
| Content that tries to run | Lesson text is shown without its HTML. Course pages run in the sandboxed frame. Addresses must start with `https://`. File names that lead elsewhere are refused | `src/backup.ts`, `badFile`, `public/frame.html` |
| Someone else's rows | The owner is never read from the file, and every record gets a new id | `planRestore` |

## Scenarios

| Scenario | Result | Test |
|---|---|---|
| A valid backup into an empty library | Passed. Every record and file compared | "restored into an empty library gives the same library" |
| With a password, in a browser | Passed | `study.e2e.ts`, "a backup with a password" |
| A wrong password | Refused with a reason | `lock.test.ts`, `study.e2e.ts` |
| A corrupted file, plain and locked | Refused | "damaged, foreign and newer files", `lock.test.ts` |
| An unsupported version | Refused, with what to do | "damaged, foreign and newer files" |
| Missing files | Refused as incomplete | The same |
| The same file twice, and records listed twice | Nothing is added twice | "restoring twice", "bad records are reported" |
| A connection lost while uploading | Nothing is left behind | "when the connection drops", `study.e2e.ts` |
| A failure in the database half way | Nothing is left behind, and it can be run again | "when the database fails half way" |
| Only the answer is lost | The app looks whether the records arrived | "when only the reply is lost" |
| **A course updated by an import** | Comes back with today's files only. An older backup doesn't undo the update | **New.** With the real CCDV-F |
| **A large backup** | 40 MB in 2,000 files, locked, comes back whole | **New** |
| **A file that claims to hold over 500 MB** | Refused before anything is unpacked | **New** |
| A backup from an older version of the app | Passed | "made by the app before this version", "before formats existed" |

The new tests passed the first time, because the code was already right. They guard it from now on.

## Findings

| Level | Finding | Advice |
|---|---|---|
| Low | A plain backup shows damage, but not a change made on purpose: the checksums are in the same file. Nobody gains access that way, but text could be swapped | Use the password if others can reach the file. Now in the backup guide |
| Low | Closing the page during a restore can leave files behind that nothing points at. They are never shown | Known and documented. A cleaner isn't worth its risk to real files |
| Low | Backups are made by hand, and the Free plan keeps none | Download one each week you study |
| Informational | Earlier versions of a course aren't in a backup | Documented, and said on the page |
| Informational | The backup is built in the browser's memory | A phone may fail long before 500 MB. Your library is far smaller |

## Not verified

- Restoring into a real second Supabase project. The steps are in the [recovery exercise](../BACKUP-AND-RESTORE.md#recovery-exercise). Never use the live project for it.
- A backup of the live library. Only you can make one.
