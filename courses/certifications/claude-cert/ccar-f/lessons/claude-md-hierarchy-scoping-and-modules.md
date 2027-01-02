CLAUDE.md holds instructions that Claude reads at the start of a session. Its place decides who gets them, and when.

## What to know

| Level | Place | Who gets it |
|---|---|---|
| User | `~/.claude/CLAUDE.md` | Only you, in all your projects |
| Project | `CLAUDE.md` or `.claude/CLAUDE.md` | The team, through version control |
| Folder | `CLAUDE.md` in a subfolder | Whoever works there. It loads when Claude works with files in that folder |

- All the files that apply are **added together**. One doesn't replace the other, so avoid contradictions.
- **`@path` imports** another file. Each package can import only the standards that it needs.
- **`.claude/rules/`** splits a long file into topics, such as `testing.md` and `deployment.md`. Without `paths`, a rule loads in every session.
- **Check what is loaded** when Claude behaves differently for two people. The exam guide names `/memory` for this. Current documentation uses `/context all` to check, and `/memory` to open and edit the files.

CLAUDE.md is guidance. Two other places are enforced by Claude Code itself:

| Requirement | Place |
|---|---|
| A preference | CLAUDE.md |
| Something forbidden | A deny rule in the settings |
| Something that must run each time | A hook |

## Worked example

Ana's Claude writes tests for every change. Ben, who joined on Monday, gets none. Same project, same version.

Ben checks the loaded files. His list shows only the project's CLAUDE.md, and the rule about tests isn't in it. Ana's list shows a second file, her own `~/.claude/CLAUDE.md`. She wrote the rule there months ago.

They move it to the project. They also tidy the project file, which had grown to 600 lines:

```text
CLAUDE.md               short: what the project is, how to build
.claude/rules/
  testing.md
  api-conventions.md
  deployment.md
packages/shop/CLAUDE.md
  contains: @../../docs/standards/payments.md
packages/blog/CLAUDE.md
  contains: @../../docs/standards/images.md
```

One line said: "Never read the folder `secrets`." That is no preference, so it became a deny rule. Another said: "Always run the formatter after an edit." That became a hook.

## How to decide

> Preference: CLAUDE.md. Forbidden: a deny rule. Must run every time: a hook.

## Common trap

Putting team standards in your user file. It works for you, so you don't notice that a new colleague never receives them.

## Try it

Sort six of your own rules into preference, forbidden and must run.
