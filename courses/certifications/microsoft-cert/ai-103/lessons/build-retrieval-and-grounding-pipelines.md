A grounded answer is only as good as the passages behind it. A pipeline cleans the content, cuts it up, stores it and finds the right pieces again.

Azure AI Search is now called **Foundry IQ**. The exam may use either name.

## What to know

**Bringing content in**

- An **indexer** reads a source on a schedule, as often as every five minutes. For faster changes, your app **pushes** the data itself.
- **Skills** enrich the content on the way. Built-in ones do OCR, read the layout, split text and make vectors. A **custom skill** calls your own code.
- Cut long texts into **chunks**. Start with a fixed size and 10 to 15% overlap. With headings or tables, cut by structure.
- Keep the title, the date, the source and the permissions with each chunk.
- Audio and video become transcripts first. Pictures are described in words or turned into vectors.

**Finding it again**

| Method | Good for |
|---|---|
| Keyword | Codes, names, exact words |
| Vector | The same meaning in other words |
| Hybrid | Both, run side by side and merged |
| Semantic ranker | A better order for the best 50 results |
| Agentic retrieval | Questions with several parts |

- The question must be turned into a vector by the **same embedding model** as the content.
- A **filter** limits results by date, language or permission.

**Connecting it**

- A **knowledge base** joins several sources and serves several agents. The answer comes back with its sources.
- Check permissions for each user when the question is asked, not only when the content is indexed.

## Worked example

A town has 12,000 documents: old scans, letters, maps and recordings of meetings. Staff should be able to ask questions.

1. Scans go through **OCR** and a layout step that keeps headings and tables. Recordings become transcripts with times.
2. The layout decides where to cut. A table stays in one chunk.
3. Maps and diagrams are described in a sentence, so that a question in words can find them.
4. Each chunk gets a vector, its date and the groups that may read it.
5. The search is **hybrid**, because staff use both file numbers and plain questions. The semantic ranker puts the best first.
6. The agent gets five passages and must name its sources.

Before going live, the team writes 60 questions with the document that holds each answer. For nine of them the search doesn't find it. Seven are tables that were cut in half. Fixing the chunks helps more than any change to the prompt.

## How to decide

> Wrong text found: work on chunks and search. Right text found, but in the wrong place on the list: the ranker. Right text in the prompt, wrong answer: work on the instructions.

## Common trap

Changing the embedding model and keeping the old vectors. The two don't fit together, and the results are nonsense. Make all the vectors again with the new model.

## Try it

Choose ten pages that you know well. Mark where you'd cut them, and what data each chunk should carry. Then write three questions, and check whether one chunk alone can answer each.
