More tools make choosing harder. An agent with 4 or 5 relevant tools is more reliable than one with 18.

## What to know

- Give each subagent only the tools its role needs. A synthesis agent with web search will start searching.
- For a frequent small need, add one narrow tool, such as `verify_fact`, and send harder cases through the coordinator.
- Replace broad tools with limited ones: `load_document` that checks the address, not `fetch_url`.
- `tool_choice`: `auto` lets Claude answer in text, `any` forces some tool, and naming a tool forces that one.

## How to decide

> Need a tool call but not a particular one: `any`. Need a set first step: force that tool, then continue in later turns.

## Common trap

Leaving `auto` on and wondering why Claude sometimes replies in prose instead of calling the tool.

## Try it

List the tools of an agent you use. Cross out each one its role doesn't need.
