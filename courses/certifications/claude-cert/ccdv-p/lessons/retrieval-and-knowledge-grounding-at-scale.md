When a grounded answer is wrong, find the stage that failed: indexing, finding, ranking or using the passage.

## What to know

- **Small enough? Skip retrieval.** Anthropic's 2024 article suggests putting a knowledge base under about 200,000 tokens straight into the prompt, with caching.
- **Index or agentic search.** An index is fast and cheap for each question. An agent that searches step by step suits questions with several parts, and sources that change all the time. It takes longer and costs more.
- **Cut by meaning.** Keep the title, the product and the date with each piece. "Revenue grew by 3%" is useless without the company and the quarter.
- **Use both kinds of search.** Embeddings find meaning. Keyword search finds exact codes such as `TS-999`. Join both lists, then let a reranker put the best passages first.
- **Ground the answer.** Ask for a citation for each claim. Allow "the documents don't say". Show when sources are old or disagree.
- **Measure stages separately.** Was the right passage in the results? At which place? Did the answer use it?

## Worked example

A help desk answers questions about machines. Users report wrong answers about error `E-4471`. The team takes 50 failed questions, and a person names the right passage for each.

| What happened | Questions |
|---|---|
| The passage was never in the index | 6 |
| In the index, but not in the 20 results | 31 |
| In the results, but at place 12 to 20 | 9 |
| At the top, and the answer ignored it | 4 |

Most failures happen while finding. The questions contain codes, and the search uses embeddings only. Adding keyword search fixes 27 of the 31. A reranker is next, for the nine. The prompt is a problem in only four cases, although the whole team had wanted to rewrite it.

The six missing passages came from a folder that was added after the last indexing run. That needs an alert, not a better model.

## How to decide

> Not in the index: fix loading. Not found: fix search or chunks. Found too low: rerank. Found and ignored: fix the prompt, or send fewer passages.

## Common trap

Changing the embedding model first. It is the most work, and it can't find a document that was never indexed.

## Try it

Build a test of ten questions, and name the correct passage for each. At which stage do yours fail?
