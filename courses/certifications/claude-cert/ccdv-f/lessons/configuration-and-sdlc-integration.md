Prompts, model versions and settings change behaviour as much as code does. Treat them like code: keep them in version control, review them, test them, and know which environment uses which version.

## What to know

- **Model:** name an exact model ID in production. Every Claude model ID is a fixed snapshot. Some older, shorter names are pointers to a dated one. Upgrade on purpose, after your tests.
- **Prompts:** keep them in the repository. Record which prompt version and model made each output, so that you can trace a change in quality.
- **`CLAUDE.md`:** instructions for Claude Code. Commit the project's file. It is context, not enforcement.
- **Settings,** from strongest to weakest: managed, command line, project local, shared project, user. Lists such as permission rules are merged across files.
- Commit `.claude/settings.json` for the team. `.claude/settings.local.json` is only for you.
- **Plugins and MCP servers** are dependencies. Know where they come from and which version you load.
- **CI:** run evaluations when a prompt, model or tool changes. `claude -p` runs without a person. For scripts, `--bare` skips hooks, plugins, MCP servers and `CLAUDE.md` found on the machine, so each run starts the same.
- Without `--bare`, `claude -p` loads the project's hooks and MCP servers without asking. Be careful with code that you don't trust.

## Worked example

A review job works on Mia's laptop. In CI, the test command is refused, and the review comes back without test results.

Mia once chose "don't ask again" for `npm test`. Claude Code saved that in `.claude/settings.local.json`, which isn't committed. CI never saw it. The team adds `Bash(npm test)` to the allow rules that CI uses. Mia then deletes her local file and runs the job again, to prove that it no longer depends on it.

## How to decide

> Before you change a setting, name every environment that reads it: your machine, your colleagues', CI and production. Then put it in the narrowest file that reaches the right ones.

## Common trap

"It works on my machine." A local setting, a personal plugin or a user-level `CLAUDE.md` is helping you, and nobody else has it.

## Try it

List the configuration files in one of your Claude projects. For each, note who it affects, whether it is committed, and what would break if it disappeared.
