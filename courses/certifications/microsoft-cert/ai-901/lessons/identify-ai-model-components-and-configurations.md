A generative model predicts the next token from the tokens before it, again and again. This explains most of what you will see: why length costs money, why answers vary, and why a wrong answer can sound sure.

## What to know

How a model works:

- Text is split into **tokens**, which are words or parts of words.
- **Embeddings** turn tokens into numbers that capture meaning, so related words lie close together.
- **Attention** weighs which earlier tokens matter most for the next one.

Choosing a model:

- **Large** models handle complex tasks. **Small** ones are faster and cheaper.
- **Multimodal** models take images or audio as well as text. **Reasoning** models work through a problem first, which takes longer.
- An **embedding** model doesn't write text. It makes numbers for search.

Settings:

- **Temperature** and **top-p** control variety. Low suits facts, higher suits ideas. Change one, not both. Most reasoning models don't accept either.
- The **output limit** is a hard stop. In the Responses API it is `max_output_tokens`. It cuts the answer off and doesn't make it concise.

Deployment types set where data is processed and how you pay:

| Type | Suits |
|---|---|
| **Global Standard** | Most projects. Pay per token, processed in any Azure region |
| **Data Zone Standard** | The same, but processed inside the US, the EU or Asia Pacific |
| **Standard** | Processed inside one Azure geography |
| **Provisioned** | Steady, high volume. You reserve capacity |
| **Batch** | Large jobs that can wait up to 24 hours, at half the price |

## Worked example

A shop has three needs.

1. A chat on its website, with busy and quiet hours. **Global Standard**, because it pays only for what it uses.
2. 200,000 product texts to translate by tomorrow. **Global Batch**, because nobody is waiting, and it costs half.
3. A service for EU customers whose data must be processed in the EU. **Data Zone Standard**, in a region inside that zone.

For the chat, a small model passes the shop's own tests as well as the large one. So the shop takes the small one.

## How to decide

> Start with Global Standard and the smallest model that passes your own tests. Move only for a reason: where data is processed, steady high volume, or bulk work that can wait.

## Common trap

Changing the temperature to make answers more correct. It changes how varied they are, not what the model knows. For correct facts, give the model the right source.

## Try it

Choose a model that accepts temperature. Run one prompt three times at a low value and three times at a high one. Note what changes, and whether any answer became more correct.
