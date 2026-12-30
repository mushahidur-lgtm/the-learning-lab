First decide where the failure began: in your code, or in the model's output.

## What to know

- Hallucination: a claim that the sources don't support. Ground it, and allow "not found".
- Refusal: read the stop reason and its details. Sending the same request again rarely helps, but a fallback model often answers.
- Under-acting: it describes the action and doesn't take it. Make the instruction and tool explicit.
- Context loss: the fact was dropped or cut before the request was sent.
- Format drift: use structured outputs or examples.

## How to decide

> Look at the exact request that was sent. If the information wasn't there, it is an integration fault.

## Common trap

Rewriting the prompt when the retrieval step returned nothing.

## Try it

Take one bad answer and write down the evidence that would separate a prompt fault from a data fault.
