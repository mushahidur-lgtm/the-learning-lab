A subagent knows only what its prompt and definition tell it. Passing context well is most of the job.

## What to know

- The exam guide calls the spawning tool `Task`, and the coordinator's `allowedTools` must include it. Current Claude Code documentation calls it the `Agent` tool.
- An `AgentDefinition` sets the description, system prompt and tool limits for each type of subagent.
- Put earlier findings in the prompt in full. Keep content apart from metadata such as URL, document name and page, so sources survive.
- To run subagents in parallel, emit several spawning calls in one response, not one per turn.

## How to decide

> Tell a subagent the goal and the quality bar. Leave the steps to it unless the order really matters.

## Common trap

Assuming a synthesis agent "remembers" the search results. It never saw them.

## Try it

Write a prompt for a synthesis subagent that carries two findings, each with its source and date.
