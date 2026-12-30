Skills and commands package work that you repeat. They load when needed, unlike CLAUDE.md, which is always there.

## What to know

- Project ones live in `.claude/skills/` or `.claude/commands/` and are shared. Personal ones live under `~/.claude/`.
- `context: fork` runs a skill in a separate subagent, which keeps long output out of your conversation.
- The exam guide describes `allowed-tools` as limiting a skill's tools. Current documentation says it pre-approves them, and `disallowed-tools` blocks them.
- `argument-hint` shows which arguments to type.
- Current documentation says custom commands are now part of skills. Existing command files still work.

## How to decide

> Always relevant: CLAUDE.md. Relevant for one kind of task: skill. Produces pages of output: skill with `context: fork`.

## Common trap

Changing a shared skill to suit yourself. Make a personal one with a different name.

## Try it

Write the frontmatter for a skill that analyses a codebase and returns only a summary.
