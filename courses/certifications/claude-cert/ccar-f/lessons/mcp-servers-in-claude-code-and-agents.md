MCP servers give Claude outside tools and data. Where you set one up decides who gets it.

## What to know

| Who needs it | Where | Shared? |
|---|---|---|
| The team | `.mcp.json` in the project | Yes, through version control |
| Only you, or an experiment | `~/.claude.json` in your home folder | No |

- **Keep secrets out of the file.** Write `${GITHUB_TOKEN}` in `.mcp.json`. Each person keeps the real token in their environment.
- **Tools from all connected servers are available together.** Current versions load the full descriptions only when they are needed.
- **Resources show what exists**: a list of issues, the structure of the documentation, or a database schema. The agent sees the catalogue and doesn't have to explore with many calls.
- **Describe MCP tools well.** If the description is thin, Claude uses a built-in tool such as Grep, which it knows.
- **Use an existing server** for a standard service such as Jira. Build your own only for what is special to your team.

Claude Code asks each person to approve a server from `.mcp.json` before the first use.

## Worked example

A team needs its issue tracker, its own release calendar, and one developer is testing a server for diagrams.

`.mcp.json`, in the repository:

```json
{
  "mcpServers": {
    "tracker": {
      "type": "http",
      "url": "https://tracker.example.com/mcp",
      "headers": { "Authorization": "Bearer ${TRACKER_TOKEN}" }
    },
    "releases": {
      "command": "node",
      "args": ["tools/releases-server.js"]
    }
  }
}
```

- The tracker is a standard service, so they use a server that exists.
- The release calendar is their own, so they build a small one. It offers the calendar as a resource, and Claude sees all releases at once.
- The diagram server stays in the developer's `~/.claude.json`.

At first, Claude searches the code with Grep instead of calling `find_symbol` on a third server. Its description says only "Finds symbols". The new text says: "Finds the definition and all uses of a function, also through renamed exports. More exact than a text search." Now Claude uses it.

## How to decide

> The team needs it: project. Only you need it: your user file. A standard service: take a server that exists.

## Common trap

Committing a token in `.mcp.json`. Removing it later doesn't help, because it stays in the history of the repository.

## Try it

Write a `.mcp.json` entry for one server, with its token from an environment variable.
