Every connected tool is both a risk and a context cost. Keep the ones the job needs.

## What to know

- Remove tools that the task never uses.
- Scope down: read-only access, one folder, one project.
- Replace broad tools with narrow ones, such as `issue_refund_under_50` in place of a payment API.
- With large catalogues, use tool search so that definitions load only when needed.
- Subagents should get fewer tools than the parent, not the same set.

## How to decide

> For each tool: remove, reduce, replace or keep. "Might be useful" means remove.

## Common trap

Reviewing tools one at a time. Two harmless ones, read email and send web requests, are dangerous together.

## Try it

Audit an agent's tools with those four verbs.
