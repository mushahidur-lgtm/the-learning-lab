# Verify everything

Paste this into Claude Code, in this repository.

```text
Read docs/production-readiness/07-final-production-readiness-report.md first.
Check every line of it again. Run what can be run, read the live settings that can be read, and compare the published site with main. Give each line PASS, FAIL, NEEDS MANUAL VERIFICATION or NOT APPLICABLE, with today's evidence. Don't copy an old PASS.
Then go through 05-supabase-dashboard-checklist.md with me, one item at a time. Finish with what got worse, what got better, and the three things most worth doing.

Rules: the live Supabase project may only be read. No migration, setting, account or push without my yes. Never weaken an access rule or the frame's sandbox. Never ask for or print a secret. Say what you ran and what you didn't.
```
