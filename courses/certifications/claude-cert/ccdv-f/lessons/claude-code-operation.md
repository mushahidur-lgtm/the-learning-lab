Claude Code runs in the terminal, IDE, desktop, web and mobile. The same project files guide it, but sessions and permissions vary.

## What to know

- Settings run from broad to specific: user, project, project local. Managed settings from an organisation sit on top.
- Permission modes run from `default` and `plan` to `acceptEdits`, `auto`, `dontAsk` and `bypassPermissions`.
- Rules are checked in the order deny, ask, allow. An allow rule can't make an exception to a deny rule.
- `-p` runs without interaction, and `--output-format stream-json` gives events as they happen.
- `--continue` returns to the latest session. `--resume` picks a particular one.

## How to decide

> Unfamiliar code: `plan`. Locked-down CI: `dontAsk` with a short allow list. Bypass: only in an isolated container.

## Common trap

Expecting a narrow allow rule to override a broad deny rule.

## Try it

Write the settings for a CI job that may read files and run tests, and nothing else.
