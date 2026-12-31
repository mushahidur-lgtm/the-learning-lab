# Check the security again

Paste this into Claude Code, in this repository.

```text
Read docs/production-readiness/01-security-hardening.md and 07-final-production-readiness-report.md first.
1. Compare the live tables, rules and functions with supabase/migrations, and read Supabase's security advisor.
2. Go through every place where something from outside comes in: course packages, backups, messages from the course frame, links in emails. Try to get past each one, also from another website.
3. Look for new tables without row security, new dependencies with known vulnerabilities, and secrets in the repo and its history.
Show me the findings with how sure you are of each. For what I approve, write a test that fails first, then the smallest fix.

Rules: the live Supabase project may only be read. No migration, setting, account or push without my yes. Never weaken an access rule or the frame's sandbox. Never ask for or print a secret. Say what you ran and what you didn't.
```
