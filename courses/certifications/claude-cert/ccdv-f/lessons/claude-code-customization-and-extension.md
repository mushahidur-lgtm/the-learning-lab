Claude Code can be extended in several ways, and each answers a different need. Choose by three questions: when should it act, must it always happen, and who else needs it?

## What to know

- **`CLAUDE.md`:** facts and habits for every session. It costs context each time, so keep it short.
- **Rules:** files in `.claude/rules/`. With `paths` at the top, a rule loads only when Claude works on matching files.
- **Skill:** a folder with a `SKILL.md`. Its description is always in view, and the full text loads when it is relevant. You can also start it by typing `/name`.
- **Slash command:** older files in `.claude/commands/` still work, but custom commands are now part of skills.
- **Hook:** code that runs at a fixed event, every time. It needs no context unless it returns something.
- **Subagent:** a file in `.claude/agents/` with its own prompt, tools and context. It returns a summary.
- **Plugin:** a package of skills, agents, hooks and MCP servers, with a manifest in `.claude-plugin/plugin.json`. Its skills get the plugin's name in front, such as `/my-plugin:review`.
- **Marketplace:** a catalogue, often a Git repository, from which others install plugins.
- To keep a risky skill for people only, set `disable-model-invocation: true`. Claude then never starts it by itself.

## Worked example

A team repeats one routine for every release: write the change notes, check the version number, never touch the `legacy/` folder. They want five other teams to use it.

- The steps for the notes are a **skill**, because they are know-how.
- "Never touch `legacy/`" is a `PreToolUse` **hook**, because it must always hold.
- Reading 200 commits goes to a **subagent**, which returns ten lines.
- All three go in one **plugin** in the company's marketplace, so that every team gets the same version.

## How to decide

> Knowledge: skill. Guarantee: hook. Isolation: subagent. Sharing with other teams: plugin.

## Common trap

Putting a guarantee in a skill or in `CLAUDE.md`. Claude reads both as guidance. It may not load the skill, and may not follow every line.

## Try it

Choose a routine that your team repeats. Split it into parts and give each part a mechanism. Then write the skill's description in one sentence that says what it does and when to use it.
