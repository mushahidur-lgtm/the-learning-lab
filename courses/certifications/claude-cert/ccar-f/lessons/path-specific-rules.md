A rule file can load only when Claude works with matching files. That keeps irrelevant instructions out of context.

## What to know

- Put the file in `.claude/rules/` and add a `paths` list of glob patterns in its frontmatter.
- `**/*.test.tsx` reaches every test file, wherever it sits.
- A CLAUDE.md in a folder covers only that folder, so it can't cover test files spread across the project.

## How to decide

> Convention tied to a folder: CLAUDE.md there. Convention tied to a file type across folders: path rule.

## Common trap

Putting every convention in the root CLAUDE.md and hoping Claude works out which section applies.

## Try it

Write a rule file for Terraform code, with its `paths` line and three conventions.
