The Agent SDK is Claude Code's agent loop as a library for Python and TypeScript. You supply the prompt, tools, permissions and hooks.

## What to know

- Subagent definitions need a clear description, because that is how Claude decides when to use one.
- `PreToolUse` hooks can allow, deny, ask or change the input. If hooks disagree, deny wins.
- `PostToolUse` hooks can add context or replace a tool's output before Claude sees it.
- A custom loop must append every tool result and act on the stop reason.

## How to decide

> Must it happen every time? Use a hook. Should it usually happen? Use the prompt.

## Common trap

A matcher that doesn't match the tool's real name. The hook never runs and nothing warns you.

## Try it

Describe a hook that stops writes to `.env` files: its event, matcher and decision.
