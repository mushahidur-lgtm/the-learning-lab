Many coding agents can work at once if their tasks don't touch each other. Splitting well matters more than the number of agents.

## What to know

- **One worktree for each agent.** Each works in its own copy of the files, on its own branch. A fresh copy has no installed packages or local settings, so prepare it.
- **A worktree separates files only.** Two agents can still share a port, a database or a test account.
- **Split by ownership,** not by step. "You own `billing/`" works. "You write the code, you write the tests" makes both wait and guess.
- **Agree on the shared parts first.** Merge the common interface, then start the others.
- **Merge often and in a planned order.** Run all tests after each merge, because two correct changes can break each other.
- **Choose the tool by size.** Subagents for a few tasks, and a scripted workflow for dozens of equal ones. Agent teams can talk to each other. They are experimental, and their members don't get worktrees of their own, so give each its own files.
- **Read the data of the fleet:** share of changes merged, repairs for each change, tokens for each merged change. Repeated failures of the same kind point to the instructions.

## Worked example

A team wants to move 60 screens to a new date library. The first try uses 12 agents at once. Each of them also "improves" the shared file `dates.ts`. Result: 12 versions of one file, and two days of merging.

The second try has an order:

1. One agent changes `dates.ts`, with tests. A person reviews it, and it is merged.
2. Two agents do one screen each, as a trial. Both fail in the same way: the fresh worktree lacks a settings file. The setup is fixed once.
3. A script gives ten agents five or six screens each. They may not edit anything outside their screens.
4. Finished changes are merged one at a time, with all tests.

Three of the 58 remaining changes fail. All three are screens with time zones, which the instructions never mentioned. That is one missing rule, and not three bad agents.

## How to decide

> Could two people do these tasks on the same day without talking? Then run them in parallel. If not, do the shared part first.

## Common trap

Adding agents when merging is already the slowest step. The queue grows, and nothing is finished sooner.

## Try it

Split one large change into four independent tasks. For each, name the files that it may not touch.
