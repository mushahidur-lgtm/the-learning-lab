In a hub-and-spoke design, one coordinator splits the work, chooses the subagents, passes each one what it needs, and combines the results. Subagents don't talk to each other directly.

## What to know

- **Everything passes through the coordinator.** You can see every message in one place, errors are handled one way, and you control who learns what.
- **A subagent has its own context.** It doesn't see the coordinator's conversation.
- **Choose subagents for each request.** A simple question needs one, or none. Sending everything through the full pipeline costs time and money.
- **Give each subagent its own part**: a different subtopic, or a different kind of source. Otherwise two of them do the same search.
- **Check, then go back.** The coordinator reads the combined result, looks for gaps, sends out targeted follow-up tasks, and combines again until the coverage is good enough.
- **A split that is too narrow leaves gaps** that no subagent can notice. Each one sees only its own task.

## Worked example

The request: "How does remote work affect cities?"

| | First plan | Better plan |
|---|---|---|
| Subtasks | Office rents, office vacancies, office construction | Offices, housing, public transport, local shops, city taxes |
| Result | Three good reports, all about offices | The whole topic |

With the first plan, every subagent succeeds and the report is still poor. The log of the coordinator shows why: all three subtasks are about offices.

After the better plan, the coordinator reads the draft and finds nothing about small cities. It sends one search with exactly that question, and then runs the synthesis again. It doesn't start from zero.

Later, someone asks: "What year did our report say vacancies peaked?" That needs one lookup, not five subagents.

## How to decide

> If a report misses whole areas though each subagent did its job, look at how the coordinator split the topic.

## Common trap

Letting subagents pass findings straight to each other because it seems faster. Then nobody sees what was lost or repeated, and each pair handles errors in its own way.

## Try it

Split "electric cars in the next ten years" into four subtasks that don't overlap. Then name one area your split still misses.
