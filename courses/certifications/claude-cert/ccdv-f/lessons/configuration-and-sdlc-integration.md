Prompts, model versions and settings change behaviour, so treat them like code: versioned, reviewed and tested.

## What to know

- Use an explicit model ID in production, and upgrade on purpose.
- Keep prompts in version control and record which version made each output.
- Commit `CLAUDE.md` and `.claude/settings.json` for the team. `.claude/settings.local.json` is for you.
- Run evaluations in CI when a prompt, model or tool changes.
- Plugins and MCP servers are dependencies too. Check what each environment really loads.

## How to decide

> Before changing a setting, name every environment that reads it.

## Common trap

"It works on my machine" because your local settings allow a tool that CI denies.

## Try it

List the configuration files in one Claude project. Say who each affects and whether it is committed.
