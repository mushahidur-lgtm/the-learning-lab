Skills and commands package work that you repeat. They load when they are needed, unlike CLAUDE.md, which is always there.

## What to know

| | Shared with the team | Only yours |
|---|---|---|
| Commands | `.claude/commands/` | `~/.claude/commands/` |
| Skills | `.claude/skills/<name>/SKILL.md` | `~/.claude/skills/<name>/SKILL.md` |

Current documentation says that commands are now part of skills. Existing command files still work, and you start both with `/name`.

A skill can have settings at the top of its `SKILL.md`:

- **`context: fork`** runs it in a separate subagent. Long output and experiments stay out of your conversation, and only the result comes back.
- **`allowed-tools`**: the exam guide says that it limits which tools the skill may use. Current documentation says that it approves these tools in advance, and that `disallowed-tools` blocks others.
- **`argument-hint`** shows what to type after the name, for example `[issue-number]`.

To change a shared skill only for yourself, make a copy **with another name** in your home folder. Your colleagues keep the original.

## Worked example

A team checks database changes in the same way each time: read the change, look for locks on large tables, and check that there is a way back.

At first, these twelve steps are in CLAUDE.md. Every session loads them, although most sessions have nothing to do with databases. So they become a skill:

```yaml
---
name: check-migration
description: Checks a database change for locks and for a
  way back. Use it before a migration is merged.
argument-hint: "[migration-file]"
context: fork
allowed-tools: Read Grep
---
```

- It lies in `.claude/skills/check-migration/`, so everyone gets it with the next pull.
- The check reads many files. With `context: fork`, the conversation gets only the findings.
- Somebody who types `/check-migration` sees that a file name belongs there.

Mira wants the result in Polish. She makes `check-migration-pl` in her own `~/.claude/skills/`, and the shared one stays as it is.

## How to decide

> Always relevant: CLAUDE.md. Relevant for one kind of task: a skill. Pages of output: a skill with `context: fork`.

## Common trap

Changing a shared skill to suit yourself. The next pull gives your taste to the whole team.

## Try it

Write the settings for a skill that analyses a codebase and returns only a summary.
