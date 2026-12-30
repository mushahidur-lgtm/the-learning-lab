A generative model predicts the next token from the tokens before it. Knowing this explains most of its settings.

## What to know

- Text is split into tokens. Embeddings turn tokens into numbers that capture meaning. Attention weighs which earlier tokens matter.
- Large models handle complex tasks. Small models are cheaper and faster. Multimodal models take images or audio as well as text.
- Temperature and top-p control variety: low for facts, higher for ideas. Change one, not both.
- The maximum token setting limits the length of the answer.
- Deployment types include Global Standard (pay per token), provisioned (reserved capacity) and batch (cheaper, not immediate).

## How to decide

> Start with Global Standard. Move if you need data kept in one area, steady high volume, or low-cost bulk work.

## Common trap

Raising the temperature to get more accurate answers. It gives more varied answers.

## Try it

Run the same prompt at a low and a high temperature, three times each. Note what changes.
