Three common ways to connect: MCP, a direct API or command line, and a handoff to another agent.

## What to know

- MCP: a standard connection that many applications can reuse. It adds a server to run.
- Direct API or CLI: quickest and simplest for one application or one fixed call.
- Agent to agent: the other side has its own reasoning, state and owner.
- Check each for speed, security and whether state must be kept between calls.

## How to decide

> Reused by many clients: MCP. One tight, fast path: direct. A whole task owned by another team: handoff.

## Common trap

Adding an agent handoff where a function call would do. You add delay and uncertainty.

## Try it

Give one example from your organisation for each mechanism.
