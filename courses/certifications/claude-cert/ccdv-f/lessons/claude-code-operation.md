Claude Code runs in the terminal, on the desktop, in an IDE, on the web and on mobile. The same project files can guide it everywhere. What differs is where the code runs, and which sessions and permissions apply.

## What to know

- **`CLAUDE.md`** can sit at organisation, user and project level. Files in the folders above you load at the start and are joined together. Those in subfolders load when Claude works there. Keep each one under about 200 lines.
- **Settings:** managed settings win, then the command line, project local, shared project and user.
- **Permission rules** are checked in the order deny, ask, allow. A specific allow rule can't make an exception to a deny rule.
- **Permission modes:**
  - `default` asks when it needs to.
  - `plan` explores and proposes before it changes anything.
  - `acceptEdits` approves file edits.
  - `auto` lets a classifier check actions.
  - `dontAsk` refuses whatever would need a question.
  - `bypassPermissions` skips the prompts.
- **Without a person:** `claude -p` runs once and ends. `--output-format json` returns one result. `stream-json` returns events as they happen, and needs `--verbose`. `--max-turns` limits the work.
- **Sessions:** `--continue` opens the latest one in this folder. `--resume` opens one that you choose.
- **Commands:** `/compact` summarises the conversation, `/clear` starts an empty one, `/context` shows what fills it, and `/rewind` returns to an earlier point.
- Rewind restores what Claude's edit tools changed. A file changed only by a shell command isn't tracked, so keep using Git.

## Worked example

A team wants a CI job that reads the code and runs the tests, and can do nothing else. They use `claude -p` with `--permission-mode dontAsk` and allow rules for `Read` and `Bash(npm test)`.

When Claude tries to install a package, no rule allows it, so the call is refused. `acceptEdits` would have let it change files. `bypassPermissions` would have let it install anything. `dontAsk` refuses whatever would need a question. Simple actions that never need one, such as reading files in the project, still run.

## How to decide

> Unfamiliar code: `plan`. Locked-down CI: `dontAsk` with a short allow list. Bypass: only in an isolated container with nothing to lose.

## Common trap

Expecting a narrow allow rule to beat a broad deny rule. With `Bash` denied, `Bash(npm test)` stays blocked.

## Try it

Write the settings for a CI job that may read files and run tests, and nothing else. Then name two commands that it must refuse, and try them.
