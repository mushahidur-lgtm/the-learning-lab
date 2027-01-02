A rule file can load only when Claude works with files that match it. That keeps instructions that don't matter out of the context.

## What to know

- Put the file in `.claude/rules/`, and give it a `paths` list with patterns at the top.
- **The rule loads when Claude works with a matching file.** In other sessions, it costs no tokens.
- **Patterns match by type, in any folder.** `**/*.test.tsx` reaches every test file, wherever it is. `terraform/**/*` reaches everything in one folder.
- **A CLAUDE.md in a folder covers only that folder.** For files spread across the project, you would need a copy in each folder.
- A rule **without** `paths` loads in every session, like the project's CLAUDE.md.

## Worked example

A project has three sets of conventions:

| Convention | Where the files are | Best place |
|---|---|---|
| Email templates use tables for layout | All in `emails/` | `emails/CLAUDE.md`, or a rule with `emails/**/*` |
| Translation files keep their keys in order | `*.lang.json`, next to each component | A rule with `**/*.lang.json` |
| Commit messages are in English | Everywhere | The project's CLAUDE.md |

The second one is the interesting case. There are 60 translation files in 60 folders. Nobody wants 60 copies of CLAUDE.md. One rule does it:

```yaml
---
paths:
  - "**/*.lang.json"
---
Keep the keys in alphabetical order.
Never translate the names of products.
If a text is missing, write TODO and not the English text.
```

Claude opens `Cart.lang.json`, and the rule loads. In a session about the database, it never appears.

A skill wouldn't do the same job. Somebody must start it, or Claude must decide to use it. A rule with `paths` loads because of the file.

## How to decide

> Convention for one folder: a CLAUDE.md there. Convention for a type of file in many folders: a rule with `paths`.

## Common trap

Putting all conventions in the project's CLAUDE.md, with a heading for each area. Every session loads all of them, and Claude has to work out which part applies.

## Try it

Write a rule file for one type of file in your project, with its `paths` and three conventions.
