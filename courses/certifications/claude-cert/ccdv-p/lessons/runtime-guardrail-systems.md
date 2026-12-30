Production guardrails work in layers, because each one misses something. Match their strength to the risk.

## What to know

- Input filters, output filters and personal-data redaction protect content.
- Hooks and permissions protect actions.
- Sandboxes limit damage by restricting files and network access.
- Approval gates protect irreversible steps.
- Plan what the user sees when something is blocked or refused.
- Tune with data: a strict filter blocks good users, and a loose one misses attacks.

## How to decide

> Low risk: filter and log. Irreversible: a deterministic block or a person.

## Common trap

Using a model classifier as the only barrier before a destructive action.

## Try it

For one agent, list the layers, what each one catches and what it misses.
