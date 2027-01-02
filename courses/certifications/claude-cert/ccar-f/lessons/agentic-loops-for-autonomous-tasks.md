An agentic loop is a request, a check and a repeat. Your code sends the conversation to Claude, reads `stop_reason`, runs any tool that Claude asked for, adds the result to the history, and sends it all again.

## What to know

- **`tool_use`** means: run the tool and continue. **`end_turn`** means: Claude has finished.
- Every tool result goes back into the conversation. Without it, Claude can't reason about what just happened.
- If Claude asks for several tools in one response, run them all and return all the results together in the next message.
- In a loop, **Claude picks the next tool** from what it has learned. In a fixed sequence or a decision tree, your code has already decided. Use the loop when the path depends on what is found.

Other stop reasons are neither success nor a tool call:

| `stop_reason` | Meaning | What to do |
|---|---|---|
| `max_tokens` | The answer was cut off | Raise the limit or continue |
| `pause_turn` | A tool on Anthropic's side needs another round | Send the response back to go on |
| `refusal` | Claude declined | Don't treat it as an answer |

The Agent SDK runs this loop for you. You can cap its turns and its spending.

## Worked example

A customer writes: "Order 7741 arrived broken."

| Round | Claude's response | `stop_reason` | Your code |
|---|---|---|---|
| 1 | "Let me look at that order." and a call to `lookup_order` | `tool_use` | Runs it, appends the result |
| 2 | A call to `process_refund` | `tool_use` | Runs it, appends the result |
| 3 | "Your refund is on its way." | `end_turn` | Shows the answer and stops |

Round 1 holds text **and** a tool call. Code that stops as soon as it sees text would end here, and the customer would never get the refund.

In code:

```text
loop:
  response = send(messages, tools)
  append response to messages
  if stop_reason is "end_turn": return the answer
  if stop_reason is "tool_use": run the tools, append the results
  otherwise: handle that case
```

## How to decide

> Let `stop_reason` control the loop. Keep a limit on rounds as a safety net, never as the normal way to finish.

## Common trap

Looking for words such as "done" or "task complete" in the reply. Claude may write them while work remains, or finish without them. A low limit on rounds is a trap too: it cuts off long tasks in the middle.

## Try it

Write the loop for an agent of yours in ten lines. Mark where the results are appended, and say what happens on `max_tokens`.
