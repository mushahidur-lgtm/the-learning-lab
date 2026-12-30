In a pipeline nobody is there to answer a prompt, so Claude Code must run without one, return data and stop by itself.

## What to know

- `-p` (or `--print`) runs without interaction. Without it, the job can hang.
- `--output-format json` with `--json-schema` gives findings that a script can post as comments.
- `--max-turns` and `--max-budget-usd` limit a run's length and cost.
- CLAUDE.md gives project context. `REVIEW.md` is for review instructions only.
- `--append-system-prompt` adds to the default prompt. `--system-prompt` replaces it.

## How to decide

> Review with a fresh instance. The session that wrote the code still holds the reasoning that led to its mistakes.

## Common trap

Repeating old comments after each push. Pass in the earlier findings and ask only for new or unresolved ones.

## Try it

Write the command for a CI review with a schema, a turn limit and a budget.
