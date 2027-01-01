Improving an AI app means changing one thing, measuring it on the same test set and keeping it only if it helps. Start with the cheapest change, which is nearly always the prompt.

## What to know

**Prompt and parameters**

- Give clear steps, the wanted format and one or two **examples**.
- **Temperature** and **top-p** control variety. Lower them for repeatable answers, and change only one at a time. Reasoning models don't take them. There you set the **reasoning effort**.
- Keep fixed text at the start of the prompt. A repeated start can be **cached**, which saves money and time.

**Letting a model check**

- **Reflection:** the model reviews its draft against a list of rules and corrects it. It costs at least one more call.
- **A judge:** another prompt or model scores the answer. Test the judge against people's scores first.
- A rule that code can check, such as a date or a sum, belongs in code.

**Seeing what happens**

A **trace** is one request. Its **spans** are the steps: search, model, tool. Each has a time and a token count, so you can see which one is slow or expensive. Safety results show what was blocked.

**Several parts together**

- **Hybrid:** fixed rules handle the clear cases, and a model handles the rest.
- **Routing:** a small model takes easy requests, and a large one takes hard ones.
- **Fine-tuning** teaches a style, a format or a narrow task from examples. It doesn't keep facts up to date. That's the job of retrieval.

## Worked example

An assistant for spare parts takes 14 seconds per answer. Everybody wants a faster model. The trace of a typical request says something else:

| Step | Time | Tokens |
|---|---|---|
| Rewrite the question | 1.1 s | 400 |
| Search | 0.6 s | 0 |
| Call the stock service | 8.9 s | 0 |
| Write the answer | 3.4 s | 9,200 |

1. The stock service takes nearly two thirds of the time. The team asks it for all parts in one call, and not one by one. That saves seven seconds.
2. The last step reads 20 search results. With the best five, the tokens fall by more than half, and the test scores stay the same.
3. Order numbers always look alike, so a rule now sends them straight to the stock service. No model is needed.

The model itself never changed. Each step was tested on the same 150 questions, one after the other.

## How to decide

> Try in this order: prompt, retrieval, another model, fine-tuning. Stop as soon as the test meets the target.

## Common trap

Changing the prompt, the model and the search at once. The score moves, and nobody knows why. If it falls later, you can't tell which change to take back.

## Try it

Draw the steps of an AI feature that you know, and guess the time of each. Then name one step that a simple rule could do without a model.
