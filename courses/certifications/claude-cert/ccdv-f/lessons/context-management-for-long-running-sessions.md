A long session collects old tool results, wrong turns and settled questions. Claude still reads all of it. Answers become slower, dearer and less accurate, and early instructions lose their grip. Good context management removes what no longer helps.

## What to know

- **Compaction** replaces older turns with a summary. It is the main tool for a long conversation. The API offers it in beta, and Claude Code does it by itself when the window fills.
- **Pruning,** called context editing in the API, clears old tool results and leaves the conversation alone. It suits agents that read many files or pages.
- **Subagents** keep noisy work out of the main context. They read a lot and return a little.
- **Memory** is stored outside the conversation, so it survives a new session. With the API's memory tool, your application keeps the files.
- **A fresh session** is right when the task changes, or when most of the history is wrong turns. Carry over a short summary of what matters.
- The API has two kinds of compaction. The **automatic** kind starts at a token threshold, in the middle of a request: add the whole reply to your message list, with its compaction block. The **on-demand** kind runs when you ask: put the block first, and remove the messages that it replaces. Either way, without the block the summary is lost.
- Clearing old content also changes the prefix, so the next call writes a new cache. Do it in large, rare steps, not a little each turn.

## Worked example

A coding agent has worked for three hours. It now edits files that it was told to leave alone. The context is 85% old test output.

The team prunes tool results, and keeps the last three. That removes most of the weight, and the discussion stays. The protected files get a deny rule, because "must never" shouldn't depend on what the agent remembers. For the next feature, they start a new session with a half-page note: the decisions, the open points and the file names.

## How to decide

> Old tool output is the problem: prune it. Long discussion is the problem: compact it. New task, or a history full of mistakes: start again.

## Common trap

Compacting without protecting exact facts. Amounts, IDs, dates and decisions can become vague in a summary. Keep them in a file or in a fixed block that is always sent.

## Try it

Open a long session and use `/context` to see what fills it. Label each part keep, summarise or drop. Then write the five lines that a new session would need in order to go on.
