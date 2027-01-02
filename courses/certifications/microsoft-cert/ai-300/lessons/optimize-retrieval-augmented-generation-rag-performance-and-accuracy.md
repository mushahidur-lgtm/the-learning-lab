In **retrieval-augmented generation (RAG)**, the model answers from texts that a search has found. If the right text isn't found, no prompt can help. So measure the search by itself first.

## What to know

**Chunks**

- Small chunks are exact, but lose what stands around them. Large chunks keep it, and bring noise.
- About 512 tokens with some **overlap** is a usual start. Then test with your own questions.
- For documents with a clear structure, divide at the **headings**, not after a fixed length.

**Embedding model**

- Does your field use words that a general model doesn't know? Look for a model made for that field. If there is none, **fine-tune** a general one.
- A new embedding model means that every document must be embedded **again**. Vectors from two models can't be compared.

**Search**

- **Keyword** search finds exact words: codes, names, paragraph numbers. **Vector** search finds the meaning.
- **Hybrid** search does both, and joins the two lists by **rank** (Reciprocal Rank Fusion).
- A **semantic ranker** then reads the best 50 and puts them in a better order. This takes a little more time.
- A vector search always returns its *k* nearest texts, even if none fits. A **minimum score** removes weak ones. It works for a single vector search. Don't set one on the joined score of a hybrid search, because those scores are small and change a lot.
- **Filters** remove what can't be right, such as old rules.

**Measure**

| Metric | Question |
|---|---|
| Recall@k | How much of what fits was found? |
| Precision@k | How much of what was found fits? |
| MRR | How far up is the first good one? |
| NDCG | Is the whole order good? |

Then confirm with an **A/B test**: two groups of users get two versions at the same time. **Variant feature flags** in Azure App Configuration divide the users, and show if the difference is real.

## Worked example

Technicians ask about machine faults. The team has 60 questions, and knows which text answers each one. It changes one thing at a time:

| Step | Recall@5 | MRR |
|---|---|---|
| Vector search only | 0.62 | 0.48 |
| + keywords (hybrid) | 0.85 | 0.55 |
| + semantic ranker | 0.85 | 0.79 |

Hybrid search brought the error codes, such as `E-4071`. A vector hardly tells them apart. The ranker found nothing new, but it put the right text at the top. Then an A/B test ran for two weeks. The new group asked 20% fewer second questions.

## How to decide

> Right text **not found**: chunks, hybrid search, embeddings. Found, but **too far down**: ranker. Found and at the top, but **not used**: the prompt.

## Common trap

Changing the chunk size and the embedding model at once. The number moves, and nobody knows why.

## Try it

Plan three tests for your own documents. Each has one change and one metric.
