Claude reads and writes tokens, which are pieces of words. It produces the answer one token at a time, and each choice involves probability. That explains three things you will see in every project: cost follows length, limits are counted in tokens, and the same prompt can give different answers.

## What to know

- The **context window** holds everything: the system prompt, tools, conversation, thinking and answer. Current models offer up to 1 million tokens. More context isn't always better, because unhelpful text distracts.
- **`max_tokens`** is a hard limit on the output. Claude doesn't plan for it. When it is reached, the answer simply stops, and the stop reason is `max_tokens`.
- **Effort** sets how much work Claude puts in, from `low` to `max`. It affects all output: text, tool calls and thinking. The default isn't the same on every model.
- **Adaptive thinking** lets Claude decide when to think and for how long. Current models use it in place of a fixed thinking budget. Not every model lets you switch it off, so check the model's page.
- Thinking tokens are output tokens. They cost money, even when you don't see the text.
- **Sampling:** `temperature`, `top_p` and `top_k` used to control randomness. The newest API version rejects them. Steer with instructions, examples, schemas and effort.
- Nothing promises identical output. Even a low temperature, on models that accepted it, never did.
- Count tokens before you send, with the token counting endpoint. It is free, and gives an estimate.

## Worked example

A summary tool sets `max_tokens` to 300 to get short summaries. Many of them end in the middle of a sentence.

The limit cuts the text. It doesn't tell Claude to be brief. The team changes two things: the prompt asks for three sentences, and the limit goes up to 1,000 as a safety net. Summaries are now shorter than before, and complete. If one still stops at the limit, the code sees the stop reason and reports it.

## How to decide

> Shallow answers: raise effort. Slow, costly answers to simple tasks: lower it. Cut off: raise `max_tokens`. Too long: ask for less.

## Common trap

Expecting the same text every time, and writing tests that compare it letter by letter. Test whether the answer is acceptable: the right facts, the right shape, the right length.

## Try it

Run one prompt at low and at high effort, three times each. Compare the quality, the output tokens and the time. Decide which level your task really needs.
