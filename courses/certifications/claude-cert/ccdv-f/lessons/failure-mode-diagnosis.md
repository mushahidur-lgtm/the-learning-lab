When an answer is wrong, first decide where the failure began. Either your code sent the wrong thing, or handled the reply badly, or the model received everything it needed and still got it wrong. The two need different repairs.

## What to know

- **Hallucination:** a claim that the sources don't support. Supply the sources, ask for quotes, and allow "not found".
- **Refusal:** the stop reason is `refusal`. Read `stop_details`. Sending the same request again rarely helps. Make a legitimate purpose clear, or use a fallback model.
- **Under-acting:** Claude describes the action and doesn't take it. Ask for the action itself, and say in the tool's description when to use it.
- **Context loss:** a fact was there earlier, but was cut, summarised or never sent.
- **Format drift:** the shape changes after many turns. Use structured outputs, or show examples.
- **Inconsistent output:** some variation is normal. If it crosses a line that matters, the instruction leaves room for two readings.
- **Cut off:** the stop reason is `max_tokens`. That is a limit, not a bad answer.
- To separate the two origins, save the exact request and reply. Send the same request again outside your application. If the fault stays, look at the prompt and the model. If it goes away, look at your code.

## Worked example

A help bot tells a customer that returns take 60 days. The policy says 30. The team adds "Never invent facts" to the prompt, and it happens again.

The saved request shows an empty documents section. The search had timed out, and the code carried on without a word. Claude had no policy to read. The repair is in the integration: when the search fails, say so and stop. As a second layer, the prompt now says what to answer when no document is supplied.

## How to decide

> Look at the exact request that was sent. If the information wasn't there, it is an integration fault. If it was there and was ignored, work on the prompt or the model.

## Common trap

Treating the symptom. Retrying, trimming or repairing the output hides the cause, and it comes back in another form.

## Try it

Take one bad answer from your own work. Write down what you would expect to see in the request if the prompt were at fault, and what you would see if the data were.
