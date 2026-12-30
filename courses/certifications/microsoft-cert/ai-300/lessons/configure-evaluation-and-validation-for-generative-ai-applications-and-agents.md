Evaluation turns "it seems good" into numbers that can block a bad release.

## What to know

- The test set needs real questions, edge cases, expected answers and unanswerable questions.
- Data mapping links your columns to what the evaluator expects: query, response, context, ground truth.
- Groundedness: is it supported by the context? Relevance: does it answer the question? Coherence: does it make sense? Fluency: is it well written?
- Safety evaluators look for harmful content and protected material, and test resistance to attacks.
- For agents, also check tool choice and task completion.
- Write custom evaluators for your own rules, and run them all in CI.

## How to decide

> Invented facts: groundedness. True but off the point: relevance.

## Common trap

A groundedness score with no context mapped. The result means nothing.

## Try it

Map the columns and choose the evaluators and pass marks for a policy assistant.
