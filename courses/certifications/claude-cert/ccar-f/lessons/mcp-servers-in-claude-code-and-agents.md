MCP servers give Claude outside tools and data. Where you configure one decides who gets it.

## What to know

- Project servers go in `.mcp.json` and are shared through version control.
- Personal or experimental servers go in your user configuration, `~/.claude.json`.
- Write `${GITHUB_TOKEN}` in `.mcp.json` and keep the real token in the environment.
- MCP resources can list what exists, such as schemas or document titles, so the agent explores less.

## How to decide

> Team needs it: project scope. Only you need it: user scope. A standard service such as Jira: use an existing server before you build one.

## Common trap

Committing a token to `.mcp.json`. Another is a thin tool description, which leads Claude to use Grep instead of your better tool.

## Try it

Write a `.mcp.json` entry for one server with its token taken from an environment variable.
