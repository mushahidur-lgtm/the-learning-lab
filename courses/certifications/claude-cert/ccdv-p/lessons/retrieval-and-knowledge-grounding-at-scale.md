When a grounded answer is wrong, work out which stage failed: finding, ranking or using the passage.

## What to know

- Chunk by meaning, and keep titles and dates with each piece.
- Hybrid search joins exact terms and meaning. Reranking puts the best passages first.
- Agentic search suits complex or fast-changing sources. An index suits speed and volume.
- Require citations, and let Claude say that the evidence is weak or missing.
- Measure retrieval by itself: was the right passage in the results?

## How to decide

> Not retrieved: fix search. Retrieved but ranked low: rerank. Present but ignored: fix the prompt or reduce noise.

## Common trap

Changing the embedding model before checking whether the document was ever indexed.

## Try it

Build a ten-question test with the correct passage named for each question.
