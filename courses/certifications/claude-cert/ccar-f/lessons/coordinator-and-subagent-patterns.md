In a hub-and-spoke design, one coordinator breaks up the work, chooses which subagents to use, passes them what they need and combines the results. Subagents don't talk to each other directly.

## What to know

- Each subagent has its own context. It doesn't see the coordinator's conversation.
- The coordinator should pick subagents to suit the question. A simple query doesn't need the full pipeline.
- Give each subagent a distinct topic or source type, so two don't do the same search.
- After synthesis, the coordinator checks for gaps and sends out targeted follow-ups until coverage is good enough.

## How to decide

> If a report misses whole areas though each subagent did its job, look at how the coordinator split the topic.

## Common trap

Blaming the search agent for poor coverage. A split that is too narrow leaves gaps that no subagent can see.

## Try it

Split "the effect of AI on creative industries" into subagent tasks. Check that music, writing and film are covered, not only visual art.
