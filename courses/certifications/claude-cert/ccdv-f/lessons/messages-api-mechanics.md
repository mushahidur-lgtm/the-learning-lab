The Messages API is stateless: it remembers nothing between requests. Each request carries the model, the token limit, the system prompt, the tools and the whole conversation so far. Most integration faults come from getting one of these parts wrong.

## What to know

- A reply's `content` is a list of blocks: text, thinking, tool calls. Look at each block's type. Don't assume that the first one is text.
- **Tool use:** Claude sends a `tool_use` block with an `id`. Add its whole reply to the conversation, then send one user message with a `tool_result` for every call, each with the matching `tool_use_id`. Results come before any text.
- **Stop reasons:**
  - `end_turn`: finished.
  - `tool_use`: run the tools and continue.
  - `max_tokens` and `model_context_window_exceeded`: the answer was cut off.
  - `pause_turn`: a server tool needs more time, so send the reply back unchanged.
  - `refusal`: Claude declined. It arrives as a normal 200 response.
- **Streaming:** text arrives in `content_block_delta` events. The stop reason is in `message_delta`. Only `message_stop` ends the message.
- **Images** go in the user message as blocks, by file ID, URL or base64 data.
- **Thinking:** current models use adaptive thinking, steered by effort. Send thinking blocks back unchanged.
- **Sampling:** the newest API version rejects `temperature`, `top_p` and `top_k`.
- **Prompt caching** makes a repeated beginning cheaper, and **structured outputs** fix the shape of an answer. Both have a lesson of their own, in domains 5 and 6.
- **Batches:** half price. Most finish within an hour, and all end within 24. Results can come in any order, so match them by `custom_id`.

## Worked example

Claude asks for the weather in Oslo and in Rome in one reply, as two `tool_use` blocks. The Oslo lookup works. The Rome lookup fails, so the code sends back only the result for Oslo. The API answers with a 400 error, because one call has no result.

The correction: one user message with two `tool_result` blocks. Rome gets a result too, with `is_error` set to true and a short reason. Claude can then give the weather for Oslo and say what went wrong with Rome.

## How to decide

> Is a person waiting? Use a normal request, usually streamed. Is nobody waiting? Use a batch. Either way, read the stop reason before you use the answer.

## Common trap

Reading `content[0].text`. It works in the first test and fails when the first block is thinking or a tool call.

## Try it

Write the full message list for one tool call, from the user's question to the final answer. Mark who sends each message, and where the two IDs must match.
