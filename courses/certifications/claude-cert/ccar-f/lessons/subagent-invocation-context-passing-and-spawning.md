A subagent knows only what its definition and its prompt tell it. Passing context well is most of the job.

## What to know

**Starting one**

- The exam guide calls the tool that starts a subagent `Task`, and says that the coordinator's `allowedTools` must include it. Current documentation calls the tool `Agent`. There, `allowedTools` approves tools in advance, and `disallowedTools` takes them away.
- An **`AgentDefinition`** describes a type of subagent: a description that says when to use it, a system prompt, and the tools it may use.
- To run subagents **in parallel**, the coordinator makes several calls in **one** response. One call per turn makes them wait for each other.

**Giving it context**

- A subagent doesn't inherit the conversation, and it remembers nothing from an earlier call. Put the earlier findings into its prompt, in full.
- Keep **content apart from metadata**: the claim in one field, and the address, document name and page in others. Then the sources survive.
- Give **goals and quality criteria**, not a list of steps. The subagent can then adapt to what it finds.

**Forking**

- A fork copies the conversation so far, so that you can try different directions from the same analysis. It is the exception: a fork does know what was said before. Current documentation also lists it as a kind of subagent.

## Worked example

A synthesis subagent gets this prompt: "Write the report from the research." It has no findings, so it invents some. This works better:

```text
Goal: a one-page summary for a city council.
Quality: every figure has a source. Say where sources disagree.

Findings:
1. claim: "Bus trips fell 12% in 2024"
   source: City transport report, page 14
   date: March 2025
2. claim: "Two of five routes were cut"
   source: Local newspaper, online article
   date: June 2025
```

It names the goal, the standard, the full findings and their sources. It doesn't say "first read, then sort, then write".

## How to decide

> Could a stranger do this task with only this prompt? If not, the subagent can't either.

## Common trap

Assuming that a synthesis agent "remembers" the search results. It never saw them. A longer system prompt for the coordinator doesn't help either, because the subagent doesn't get that one.

## Try it

Write a prompt for a subagent that checks two claims. Give the goal, what counts as proof, and each claim with its source and date.
