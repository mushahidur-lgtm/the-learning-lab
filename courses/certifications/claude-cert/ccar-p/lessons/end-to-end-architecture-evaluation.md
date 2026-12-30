Follow one request from input to feedback and ask where it breaks first under the stated load or trust condition.

## What to know

- Input: validation, size limits, untrusted content.
- Processing: rate limits, context growth, slow tools, shared state.
- Output: checks, access control, where results are stored.
- Feedback: is quality measured, and does anyone act on it?

## How to decide

> Compare each component's limit with the stated requirement. The one with the least headroom fails first.

## Common trap

Naming the most complicated component as the weak point. It is often a simple one, such as a synchronous call with no queue.

## Try it

Take a design you know, multiply its load by ten and name the first thing to fail.
