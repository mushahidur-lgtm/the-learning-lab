The options are to put everything in context, build an index, or let an agent search with tools.

## What to know

- Full context: small, stable collections. Simple, and cheap when cached.
- Indexed RAG: large collections with many similar questions and tight response times.
- Agentic search: complex questions, changing data or exact terms. Slower, but it can look again.
- When indexing, combine keyword and vector search, rerank the results, and add short context to each chunk.
- Decide what happens when nothing relevant is found.

## How to decide

> Size first, then rate of change, then type of question, then time limit.

## Common trap

Building a vector database for 50 pages that fit in the prompt.

## Try it

Choose an approach for a 40-page handbook, a million support tickets and a live codebase.
