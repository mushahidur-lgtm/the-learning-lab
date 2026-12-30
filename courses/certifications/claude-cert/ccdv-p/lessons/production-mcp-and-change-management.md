Servers, models and prompts all change. Each change needs a version, a test and a way back.

## What to know

- Remote MCP servers need authentication, monitoring and an owner.
- Adding an optional field is safe. Renaming or removing one breaks clients, so publish a new version first.
- A changed tool description can change behaviour even if the code is the same.
- Release prompts and models gradually: a small share of traffic, compare, then expand.
- Keep a record of settings that differ between platforms.

## How to decide

> Could you undo this change in five minutes? If not, it isn't ready.

## Common trap

Changing the model and the prompt in one release. You can't tell which one caused the drop.

## Try it

Write a rollout plan for a new prompt: stages, metrics and the rollback trigger.
