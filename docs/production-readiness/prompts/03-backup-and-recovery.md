# Do the recovery exercise

Paste this into Claude Code, in this repository.

```text
Read docs/production-readiness/03-backup-and-disaster-recovery.md first, then guide me through the exercise by hand.
Use a new, separate Supabase project that I create. Before anything is restored, show me that the app points at that project and that its library is empty. If it isn't empty, stop.
Afterwards compare the number of each kind of record and open a lesson, a note and the CCAO-F practice page. Write the date, the time it took and any problem into the document. Remind me to delete .env.local and the test project.

Rules: the live Supabase project may only be read. No migration, setting, account or push without my yes. Never weaken an access rule or the frame's sandbox. Never ask for or print a secret. Say what you ran and what you didn't.
```
