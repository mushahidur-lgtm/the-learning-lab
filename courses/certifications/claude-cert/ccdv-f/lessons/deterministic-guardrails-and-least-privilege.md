A guardrail is deterministic if the model can't talk its way past it. Destructive actions need that kind.

## What to know

- Least privilege: read-only by default, with narrow scopes and short-lived credentials.
- Deny rules and `PreToolUse` hooks stop a call before it runs.
- Layer the controls: permissions, hook, sandbox, approval, log.
- The tool or service should enforce its own rules too, not rely on the agent.

## How to decide

> If the action can't be undone, block it in code or require a person's approval.

## Common trap

Giving an agent an admin key "for now" with a prompt asking it to be careful.

## Try it

Pick one destructive action and describe three independent layers that would stop it.
