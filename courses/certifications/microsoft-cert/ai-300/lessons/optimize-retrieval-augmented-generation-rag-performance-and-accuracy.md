Improve RAG one stage at a time, and measure retrieval separately from the answer.

## What to know

- Chunk size: small is precise but loses context. Large keeps context but adds noise. Overlap helps at the edges.
- Similarity limit: too high misses good passages, too low lets in noise.
- Hybrid search joins keywords and vectors. A reranker then improves the order.
- Choose the embedding model for your language and field. Fine-tune it only if tests show a gap. A new model means embedding everything again.
- Retrieval metrics: recall (was it found?), precision (how much was useful?), and NDCG (was it near the top?).
- Use A/B tests to confirm the gain with real users.

## How to decide

> Not found: chunks, hybrid search or embeddings. Found but too low: rerank. Found but unused: prompt.

## Common trap

Changing chunk size and embedding model together, then guessing which one helped.

## Try it

Plan three experiments, each with one change and one metric.
