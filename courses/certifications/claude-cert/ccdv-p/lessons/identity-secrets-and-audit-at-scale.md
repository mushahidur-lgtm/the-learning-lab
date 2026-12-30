Each agent should have its own identity, the fewest rights possible and a record of what it did.

## What to know

- Workload identity federation exchanges a token from your identity provider for a short-lived access token. No static key is stored.
- Use a separate service account for each workload, so one can be switched off alone.
- Keep other secrets in a manager and add them at run time. Never put them in prompts.
- Audit log: which agent, for which user, did what, to which resource, with what result.
- Protect the logs from the agents they describe.

## How to decide

> If this agent were compromised, could you identify, stop and trace it within minutes?

## Common trap

One shared key for every agent. You can't tell them apart or revoke one safely.

## Try it

Write an audit record for an agent that changed a customer's address.
