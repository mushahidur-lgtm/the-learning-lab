An agentic loop is a request, a check and a repeat. Your code sends the conversation to Claude, reads `stop_reason`, runs any tool Claude asked for, adds the result to the history and sends it all again.

## What to know

- `tool_use` means run the tool and continue. `end_turn` means Claude has finished.
- Every tool result goes back in the conversation. Without it, Claude can't reason about what just happened.
- In a loop, Claude picks the next tool from context. In a fixed sequence, your code has already decided.
- Production code also handles `max_tokens`, `pause_turn` and `refusal`, which are neither success nor a tool call.

## How to decide

> Let `stop_reason` control the loop. Keep an iteration cap as a safety net, never as the normal way to finish.

## Common trap

Looking for words like "done" in the reply, or treating any text as the end. Claude can write text and call a tool in the same response.

## Try it

Sketch the loop in ten lines of pseudocode. Mark where the tool result is appended and which value ends the loop.
