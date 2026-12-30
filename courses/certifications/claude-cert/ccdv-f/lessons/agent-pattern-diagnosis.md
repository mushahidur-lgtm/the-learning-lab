A misbehaving agent usually has one missing pattern. The trace shows which.

## What to know

- Repeats the same call: the result isn't being returned, or the error gives no way forward.
- Stops early: the loop ends on text rather than on the stop reason.
- Forgets early instructions: the context is overloaded, so use compaction or a persistent facts block.
- Main context full of search output: that work belongs in a subagent.
- Starts from zero in each session: it needs memory stored outside the conversation.

## How to decide

> Find the first step that went wrong in the trace, then ask what the agent could see at that moment.

## Common trap

Changing model or prompt before reading the trace.

## Try it

Write a symptom, cause and fix for three agent failures you have seen or can imagine.
