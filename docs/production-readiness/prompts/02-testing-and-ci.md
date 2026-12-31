# Check the tests and publishing

Paste this into Claude Code, in this repository.

```text
Read docs/production-readiness/02-testing-and-ci.md first.
1. Run npm run typecheck, npm test, npm run build and npm run test:e2e. List every skipped test and why.
2. Look at the last runs of .github/workflows/pages.yml. Explain any failure from its recordings.
3. List what changed since the last check and has no test. Break one important line on purpose to see that a test notices, then put it back.
4. Update outdated packages only after showing me the list.
Don't make a failing test pass by loosening it.

Rules: the live Supabase project may only be read. No migration, setting, account or push without my yes. Never weaken an access rule or the frame's sandbox. Never ask for or print a secret. Say what you ran and what you didn't.
```
