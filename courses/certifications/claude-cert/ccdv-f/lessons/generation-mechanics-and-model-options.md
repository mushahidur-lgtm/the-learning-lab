Models read and write tokens, which are pieces of words. Output is chosen by probability, so the same prompt can give different answers.

## What to know

- The context window covers input and output. Current models offer up to 1M tokens, but more context isn't always better.
- `max_tokens` is a hard limit. It cuts the answer off and doesn't make Claude more concise.
- Effort affects every output token: text, tool calls and thinking.
- With adaptive thinking, Claude decides whether to think and for how long. You don't set a token budget.

## How to decide

> Shallow answers: raise effort. Slow, costly simple tasks: lower it. Cut off: raise `max_tokens`.

## Common trap

Expecting identical output every time. Test for acceptable results, not for matching text.

## Try it

Run one prompt at low and high effort. Compare quality, output tokens and time.
