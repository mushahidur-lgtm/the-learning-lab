The Messages API is stateless. Each request carries the model, the token limit, the system prompt, the tools and the whole conversation.

## What to know

- A tool call arrives as a `tool_use` block. You reply with a `tool_result` that has the same ID.
- Read `stop_reason` every time: `end_turn`, `tool_use`, `max_tokens`, `pause_turn`, `refusal` and others need different handling.
- Streaming makes the answer appear sooner. It doesn't shorten the total time.
- Current models use adaptive thinking, steered with the effort setting.
- Batches cost half as much and may take up to 24 hours.

## How to decide

> Person waiting: real time, usually streamed. Nobody waiting: batch.

## Common trap

Reading `content[0].text`. The first block may be thinking or a tool call.

## Try it

Write the message list for one full tool call, from the question to the final answer.
