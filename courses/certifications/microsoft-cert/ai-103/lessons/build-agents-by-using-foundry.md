An agent is a model with a goal, instructions, tools and state. Clear limits matter as much as ability.

## What to know

- Write its role, goal, limits and what to do when stuck.
- Tool schemas need clear names, descriptions and types. The model chooses by reading them.
- Tools can include search, code, APIs, MCP servers and your own functions.
- Keep the conversation for context, and store lasting facts separately.
- For several agents, use one to coordinate and give each other agent a narrow job.
- Add approval before payments, messages or deletions.
- Trace runs and evaluate the steps: right tool, right inputs, task finished.

## How to decide

> One agent with a few good tools first. Split when the roles need different tools or permissions.

## Common trap

Judging only the final answer. An agent can be right by luck after calling the wrong tool.

## Try it

Write the instructions and two tool schemas for an agent that changes delivery dates.
