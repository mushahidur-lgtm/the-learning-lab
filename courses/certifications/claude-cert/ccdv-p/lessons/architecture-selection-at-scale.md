Once a system runs, you no longer have to guess. Its own data shows whether it should become more fixed or more flexible.

## What to know

- **Look at how much the paths vary.** If nearly every run takes the same steps, a workflow is cheaper and easier to test. If many runs leave the planned path, a fixed workflow is fighting the work.
- **Compare the cost of a successful task,** not the cost of a call. A cheap design that fails often is expensive.
- **Read cost, reliability and quality together.** One of them can improve while another falls.
- **Change one part first.** The steps of a system don't all need the same design.
- **Choose a harness by what you must own.** The Messages API gives full control and all the work. The Agent SDK brings a ready loop and tools, and you host it. Managed Agents hosts the loop for you, and is in beta.
- **Standardise the base.** Tracing, evaluation, permissions and error formats should be the same for all teams. Business rules belong to each team.

## Worked example

A company runs an agent that handles returned parcels. After a month, the numbers look like this:

| | Standard returns | Damaged goods |
|---|---|---|
| Share of cases | 80% | 20% |
| Same path | 97% | 31% |
| Solved without help | 98% | 84% |
| Model calls per case | 9 | 14 |

The first idea is to rebuild the whole system as a workflow, because it would cost less. The data says something else. Standard returns follow one path, so a workflow with two model calls can handle them. Damaged goods need a different path nearly every time, and should stay with the agent.

The team converts standard returns only. It runs both versions side by side for two weeks, and compares cost per solved case, complaints and time. Then it switches.

The reverse also happens. A workflow with 40 special cases and daily manual rescues is a sign that one of its steps needs an agent.

## How to decide

> Little variation: fix the steps. Much variation: allow choice. Move the most predictable step first, and measure before you move the next.

## Common trap

Rewriting everything because one number looks bad. You lose the parts that worked, and can't tell what helped.

## Try it

For one agent, name three signals in its traces that would make you turn a part of it into a workflow.
