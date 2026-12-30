Choose the permission mode for the situation, then add rules and hooks for the exceptions.

## What to know

- `default` asks. `plan` explores without editing. `acceptEdits` allows file edits.
- `auto` lets a classifier review actions, for long tasks with fewer prompts.
- `dontAsk` denies anything not approved beforehand, which suits CI.
- `bypassPermissions` skips checks, so use it only in an isolated container.
- Deny rules apply in every mode. Headless runs also need turn and budget limits.

## How to decide

> Who can answer a prompt? A person: a mode that asks. Nobody: `dontAsk` with a short allow list.

## Common trap

Using bypass in CI to stop a job from hanging. Approve the few tools it needs.

## Try it

Configure a nightly job that updates dependencies and opens a pull request.
