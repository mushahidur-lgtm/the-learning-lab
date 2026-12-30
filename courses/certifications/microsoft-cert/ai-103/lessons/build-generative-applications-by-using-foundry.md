Most generative apps combine a deployed model, your data and a few fixed steps.

## What to know

- Connect with the project endpoint and Entra ID, then call the deployment through the SDK.
- RAG: split documents, embed and index them, retrieve the best passages, then answer from them with citations.
- Break complex work into steps: classify, retrieve, answer, check.
- Function calling: the model asks for a function, and your code runs it and returns the result.
- Evaluate for groundedness, relevance, fluency and safety, with a fixed test set.

## How to decide

> Missing knowledge: RAG. Wrong style or format every time: prompt first, then fine-tuning. Needs to act: tools.

## Common trap

Fine-tuning a model to teach it facts that change every month.

## Try it

Build a small RAG test: ten questions, the correct source for each, and two with no answer.
