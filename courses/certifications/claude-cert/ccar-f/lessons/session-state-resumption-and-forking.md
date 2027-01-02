A saved session keeps its whole history. That is useful while the history is still true.

## What to know

- **Resume.** `--resume <session-name>` continues one particular conversation. Give a session a clear name, and you will find it tomorrow.
- **Fork.** `fork_session` (on the command line `--fork-session`) copies the history so far into a new, independent session. The original stays as it was. Use it to try two approaches from the same analysis.
- **Tell a resumed session what changed.** It still holds the old contents of your files. Name the files that changed, and Claude reads those again, not everything.
- **Start fresh with a summary** when most of the old tool results are out of date. A short, structured summary is more reliable than a long history full of old facts.
- A fork copies the **conversation, not the files**. Two forks that edit the same folder get in each other's way. Give each one its own working copy.

## Worked example

On Monday, Claude analyses how an online shop handles payments. The session is called `payments-review`.

| Later | Best choice | Why |
|---|---|---|
| Tuesday: nothing changed | `--resume payments-review` | The analysis still holds |
| Wednesday: a colleague changed two files | Resume, and name the two files | Only a small part is stale |
| Thursday: should we split the module, or wrap it? | Fork twice, one idea in each | Same start, separate paths |
| Two weeks later: the module was rewritten | New session with a summary | Most of what it read is gone |

The summary for the new session has five lines: the goal, what was decided and why, what still holds, what was replaced, and the next step. It doesn't contain the old code.

## How to decide

> Mostly still true: resume. Two ideas to compare: fork. Mostly out of date: new session with a summary.

## Common trap

Resuming after a big change and trusting the answers. Claude sees old file contents in its history and has no reason to doubt them, so it sounds sure and is wrong.

## Try it

Write the five-line summary that would let a new session continue your current work.
