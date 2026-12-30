In a long exploration, early findings fade. A warning sign is Claude describing "typical patterns" instead of the classes it found.

## What to know

- Keep a scratchpad file of key findings and read it again when needed.
- Send noisy searches to subagents and keep only their conclusions.
- Summarise one phase before starting the next, and put that summary in the new prompts.
- For crash recovery, each agent saves its state to a known place and the coordinator loads a manifest.
- `/compact` frees up space when discovery output fills the context.

## How to decide

> Will I need the details or only the conclusion? For a conclusion, use a subagent.

## Common trap

Relying on a bigger context window. More room doesn't stop attention from spreading thin.

## Try it

Write the headings of a scratchpad for exploring a codebase you don't know.
