CLAUDE.md holds instructions that Claude reads at the start of a session. Its location decides who and what it applies to.

## What to know

- User level, `~/.claude/CLAUDE.md`, is yours alone. Project level, `CLAUDE.md` or `.claude/CLAUDE.md`, is shared with the team.
- A CLAUDE.md in a subdirectory covers that part of the code.
- `@path` imports other files. `.claude/rules/` splits a long file by topic.
- When behaviour differs between people, first check which files are loaded. The exam guide names `/memory` for this. Current documentation uses `/context all` to check, and `/memory` to open and edit the files.
- CLAUDE.md is guidance. Permission rules and hooks are enforced.

## How to decide

> Preference: CLAUDE.md. Prohibition: a deny rule. Something that must run every time: a hook.

## Common trap

Putting team standards in your user file. A new teammate never receives them.

## Try it

Sort six of your own rules into preference, prohibition and must-run.
