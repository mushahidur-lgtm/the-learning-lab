A guardrail is deterministic when it gives the same answer every time, whatever the model says. Prompts persuade. Code, permissions and missing rights prevent. Destructive actions need the second kind.

## What to know

- **Least privilege:** give each agent only the tools, data and time that its task needs. Start with read-only. Use credentials that are narrow and expire soon.
- The strongest control is absence. A tool that isn't there can't be misused, and a database user without the delete right can't delete.
- **Deny rules** in Claude Code are enforced by the program, not by the model. A hook that answers `allow` can't override them.
- **`PreToolUse` hooks** can look at the exact input and block it before it runs. Set `onFailure` to `block` for the important ones, so that a broken hook stops the action and doesn't let it through.
- **Sandbox:** limits which files and network addresses shell commands can reach. Treat it as one layer, not as the whole wall. Claude Code's own file tools are governed by permission rules instead.
- **Approval:** a person confirms what can't be undone. Show exactly what will happen.
- **The service itself** must check every request too. Don't trust the agent to do it.
- Logs don't prevent anything, but they show what happened and let you improve the other layers.

## Worked example

An agent cleans up old test databases. What if someone convinces it to delete production?

1. Its database user has rights on the test server only.
2. A hook checks the name in each delete command and blocks everything that doesn't start with `test_`.
3. Deleting more than five at once needs a person's approval.
4. Production has backups, and its own protection against deletion.

Each layer works even if the prompt, the model and the other layers fail.

## How to decide

> If the action can't be undone, block it in code or require a person's approval. Never leave it to an instruction.

## Common trap

Giving an agent an admin key "for now", with a request to be careful. The key's rights are what an attacker gets, not the request.

## Try it

Pick one destructive action that an agent of yours could take. Describe three layers that would stop it, and check that they are independent: if one fails, do the others still hold?
