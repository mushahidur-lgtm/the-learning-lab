More tools make choosing harder. An agent with 4 or 5 tools that fit its job is more reliable than one with 18.

## What to know

**Who gets which tool**

- Give each subagent **only the tools of its role**. A writing agent that has web search will start searching.
- For a small need that comes often, add **one narrow tool**, such as `verify_fact`. Harder cases go through the coordinator.
- **Replace broad tools with limited ones.** `load_document` checks that the address is a document. `fetch_url` opens anything.
- The guide uses 18 tools as an example of too many. Current documentation says that choosing gets worse above 30 to 50, and offers **tool search**, which loads tools only when they are needed. The idea is the same: show Claude few tools at a time.

**`tool_choice`**

| Value | Claude | Use it when |
|---|---|---|
| `auto` | May answer in text | Normal conversation |
| `any` | Must call some tool | You need a call, but not a certain one |
| `{"type": "tool", "name": "..."}` | Must call this tool | One step has to come first |

After a forced first step, go back to `auto` or `any` for the next turns.

Several of the newest Claude models reject `any` and forced tools with an error. There, keep `auto`, ask for the tool in the message and check that it was called, or use structured outputs. The exam guide doesn't mention this.

## Worked example

A news team has a writing agent. It often needs to check a name or a date.

| Design | Result |
|---|---|
| No tool for checking | Each small check goes through the coordinator, and the work is slow |
| All search tools | It starts to research, and forgets to write |
| `verify_fact` only | Quick checks for names and dates. Doubts about a whole story go back to the coordinator |

The third design wins. The agent keeps its role and gets the one thing it needs daily.

Its first step must always be `extract_metadata`, so the first request forces that tool. From the second request on, `tool_choice` is `auto`.

## How to decide

> Any tool call will do: `any`. One tool must come first: force it once, then go on normally. Text is fine too: `auto`.

## Common trap

Leaving `auto` on and wondering why Claude sometimes answers in prose. With `auto`, that is allowed.

## Try it

List the tools of an agent that you use. Cross out each one that its role doesn't need.
