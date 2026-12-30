A workflow that works for one team needs packaging before others can depend on it.

## What to know

- A plugin can hold skills, hooks, subagents, commands and MCP configuration together.
- A marketplace lists plugins, so teams can install and update them.
- Managed settings enforce rules for the whole organisation. Users can't simply override them.
- Enforce safety centrally: permissions, allowed servers, hooks. Leave style and tooling to teams.
- Check that it is safe when nobody is watching the run.

## How to decide

> Would one team breaking this rule harm others? Enforce it. If not, recommend it.

## Common trap

Sharing by copying files. Versions drift apart and fixes never arrive.

## Try it

Split a proven workflow into plugin contents, enforced settings and team choices.
