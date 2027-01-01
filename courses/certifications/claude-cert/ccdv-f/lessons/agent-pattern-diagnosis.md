A misbehaving agent usually lacks one design pattern. The trace, which is the record of every message, tool call and result, shows which one. Read it before you change the model or the prompt.

## What to know

| What you see | Likely cause | What corrects it |
|---|---|---|
| The same call, over and over | The result isn't returned, or the error gives no way forward | Return every result, write helpful errors, limit the turns |
| It stops halfway | The loop ends when it sees text, not by the stop reason | Continue while `stop_reason` is `tool_use` |
| It never stops | There is no limit and no clear definition of done | A turn or spending limit, and a check for "finished" |
| It forgets early instructions | The context is full of old material | Compaction, pruning, or a short block of facts that is always sent |
| Search output fills the main context | Exploration runs in the main loop | A subagent that returns only a summary |
| A subagent does the wrong task | It never saw the parent's conversation | Put the goal, the facts and the expected output in its task |
| Each session starts from zero | Nothing is stored outside the conversation | Memory files or a database |

- Claude can write a sentence and call a tool in the same reply. Text alone doesn't mean that it has finished.
- Look for the first step that went wrong. Later errors are often only its results.

## Worked example

A support agent answers "Let me look that up for you" and the chat ends. The team blames the model.

In the trace, the last reply has two blocks: that sentence, and a `tool_use` block. Its stop reason is `tool_use`. The code returns as soon as it finds text, so the tool never runs. The fix is one condition in the loop. A new prompt or a larger model would have changed nothing.

## How to decide

> Find the first step that went wrong in the trace. Then ask what the agent could see at that moment, and what your code did next.

## Common trap

Changing the model or prompt before reading the trace. It can hide the symptom for a while, and the missing pattern is still missing.

## Try it

Write down three agent failures that you have seen or can imagine. For each, give the symptom, the line in the trace that would prove the cause, and the pattern that corrects it.
