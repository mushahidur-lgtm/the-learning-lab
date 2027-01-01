Grounding means answering from the documents that you supply, showing where each claim comes from, and saying so when the answer isn't there. Without it, Claude fills gaps from general knowledge, and that may be wrong for your case.

## What to know

- Tell Claude to use only the supplied documents. Give the exact reply for a missing answer, such as "Not found in the documents".
- For long documents, ask for the relevant quotes first, and for the answer based on them. Put the documents before the question.
- **Citations** is an API feature. Switch it on with `citations: {"enabled": true}` on each document. Claude then returns the passages that support its claims, with their place in the source.
- In one request, switch it on for all documents or for none. It doesn't work together with JSON outputs.
- **Search results** have their own block type, with a source and a title. Use it when your own search finds the passages.
- **Everything in context:** simple, and nothing is missed. Good for a small set that rarely changes. Cache it.
- **Retrieval:** finds only the relevant passages. Right for a large set, or one that changes often. It adds a part that can fail, because a passage that isn't found can't be used.
- Test both halves: did the search find the right passage, and did the answer stick to it?

## Worked example

A company has a staff handbook of 60 pages, about 40,000 tokens, changed twice a year. Its support team also has 200,000 tickets, with hundreds added each day.

The handbook goes into the context in full, with a cache breakpoint after it. No search is needed. The tickets can't fit, and change all the time, so a search picks the ten best matches for each question. Both prompts say what to answer when nothing fits, and both are tested with questions that have no answer.

## How to decide

> Compare size, cost and freshness. If the documents fit comfortably and rarely change, send them all. If not, retrieve.

## Common trap

Asking for sources without supplying any. Claude may produce titles and links that look right and don't exist.

## Try it

Write a grounded prompt for a document that you know well. Test it with three questions: one with a clear answer, one with half an answer, and one that the document can't answer at all.
