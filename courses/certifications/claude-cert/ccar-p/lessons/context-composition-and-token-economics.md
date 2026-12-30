Every call pays for its whole context. Know what is in it, and what each part earns.

## What to know

- Break the prompt into parts: tools, system prompt, documents, history, tool results, question.
- Multiply each part by the number of calls. Small repeated waste adds up.
- Cached reads are cheap, but they still take up the window.
- Cut duplicates, unused tools, raw tool responses and old turns first.

## How to decide

> For each part, ask whether the answer would get worse without it. Test that, don't guess.

## Common trap

Shortening the instructions to save 200 tokens while 30,000 tokens of tool output stay in.

## Try it

Build a token table for one real call and mark the two largest removable parts.
