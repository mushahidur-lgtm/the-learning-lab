In a pipeline, nobody is there to answer a question. So Claude Code must run without one, return data, and stop by itself.

## What to know

| Need | Use |
|---|---|
| Run without interaction | `-p` (or `--print`) |
| Results that a script can read | `--output-format json` with `--json-schema` |
| An end to a run that goes on and on | `--max-turns`, `--max-budget-usd` |
| Add to the normal system prompt | `--append-system-prompt` |
| Replace the normal system prompt | `--system-prompt` |

**What Claude should know**

- **CLAUDE.md** gives the context of the project: how you test, which fixtures exist, what makes a test valuable.
- **`REVIEW.md`** holds instructions for reviews only: what to flag, how serious it is, what to skip.
- **Earlier findings**, when a review runs again. Ask only for new problems and for those that are still open.
- **Existing tests**, when Claude writes new ones. Otherwise it suggests cases that you already have.

**Who reviews:** a new session. The one that wrote the code still holds the reasons for its decisions, and questions them less.

A run with `--bare` starts faster, but it doesn't load CLAUDE.md by itself.

## Worked example

A team reviews each pull request:

```bash
claude -p "Review the changes on this branch. Earlier findings
are in findings.json. Report only new or open problems." \
  --output-format json \
  --json-schema "$(cat review-schema.json)" \
  --max-turns 20 \
  --max-budget-usd 2
```

The schema asks for file, line, severity and message. A script reads the result and writes each finding next to its line.

What they learned in the first week:

| Problem | Cause | Fix |
|---|---|---|
| The job hung for an hour | `-p` was missing | Added it |
| The same comment came after each push | No earlier findings | Passed `findings.json` |
| Many comments about spaces | No rule about it | "Skip formatting" in `REVIEW.md` |
| Generated tests checked simple getters | No standard | "Test behaviour, not getters" in CLAUDE.md |

## How to decide

> Review with a fresh instance. Return data, not prose. Limit every run.

## Common trap

Using `--system-prompt` to add one rule. It replaces the whole default prompt, and Claude loses useful instructions. To add something, use `--append-system-prompt`.

## Try it

Write the command for a review in your pipeline, with a schema, a limit on turns and a budget.
