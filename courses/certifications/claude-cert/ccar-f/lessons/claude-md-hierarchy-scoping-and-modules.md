CLAUDE.md holds instructions that Claude reads at the start of a session. Its location decides who and what it applies to.

## What to know

- User level, `~/.claude/CLAUDE.md`, is yours alone. Project level, `CLAUDE.md` or `.claude/CLAUDE.md`, is shared with the team.
- A CLAUDE.md in a subdirectory covers that part of the code.
- `@path` imports other files. `.claude/rules/` splits a long file by topic.
- `/memory` shows which files are loaded, so check it first when behaviour differs between people.
- CLAUDE.md is guidance. Permission rules and hooks are enforced.

## How to decide

> Preference: CLAUDE.md. Prohibition: a deny rule. Something that must run every time: a hook.

## Common trap

Putting team standards in your user file. A new teammate never receives them.

## Try it

Sort six of your own rules into preference, prohibition and must-run.
