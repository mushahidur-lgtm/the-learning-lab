Several agents can work on one codebase if their changes don't collide.

## What to know

- Give each agent its own git worktree and branch.
- Split by files or modules that don't overlap. Do shared changes first, on their own.
- Merge in small steps and run the tests after each one.
- Watch the fleet: stuck agents, repeated failures, conflicts, cost per merged change.
- Reviewing is usually the real limit, not generating.

## How to decide

> Can these two tasks touch the same file? Then run them one after the other.

## Common trap

Launching 20 agents when two people must review everything.

## Try it

Split a library upgrade across four agents: order, boundaries and merge plan.
