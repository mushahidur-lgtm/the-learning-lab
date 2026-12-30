Long-running agents need a policy for what stays in context, what is summarised and what is stored.

## What to know

- Compaction for long history. Context editing for old tool results. Memory files for facts that must last.
- Any change to an early part of the prompt invalidates the cache after it. Add new instructions late in the conversation when you can.
- Tool search keeps a large catalogue out of the context and loads only what is needed.
- Decide who may write to memory, and how wrong entries are corrected.

## How to decide

> Near the context limit: compact. Near the cost limit: check the cache first, then prune.

## Common trap

Editing the system prompt during a session and paying to write the whole cache again.

## Try it

Write a context policy with a trigger, an action and what must be preserved.
