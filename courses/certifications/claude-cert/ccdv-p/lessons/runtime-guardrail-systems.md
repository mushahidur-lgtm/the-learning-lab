Guardrails check what goes in, what comes out, and what the agent does. The most important ones don't depend on the model's good will.

## What to know

- **Input:** block obvious abuse, hide personal data, mark text from outside as untrusted.
- **Output:** check format, policy and secrets before anything is shown or executed.
- **Actions:** decide in code. A hook or the tool itself can refuse, whatever the model was persuaded to do.
- **Sandbox:** allow the files and sites that the task needs, and no production credentials. It needs limits for both files and network. Claude Code's own Bash sandboxing helps, but its documentation says that it isn't a security boundary. Use a container or a virtual machine for that.
- **Approval:** a person sees the real action, with amount and recipient, before it happens. If people approve 200 a day, they stop reading.
- **Refusals:** have a prepared answer and a route to a person.
- **Two kinds of error.** A filter that is too strict annoys good users. One that is too loose lets harm through. Choose the balance for each risk.

## Worked example

A forum checks 100,000 messages a day. About 100 are really harmful. A filter finds 95% of them, and blocks 1% of the harmless ones by mistake. That sounds good.

- Found: 95
- Blocked by mistake: 1% of 99,900, or 999

More than nine of ten blocked messages are harmless. Simply making the filter stricter would make this worse.

The team adds a second step. The quick filter only marks messages. A more careful check looks at the 1,094 marked ones. Clear cases are blocked, and unclear ones go to a moderator. The costly check runs on about 1% of the traffic.

Deleting an account is another matter. There, no filter decides. The delete function accepts only a request with a moderator's approval id, and the agent can't create such an id. Even a perfect attack on the prompt can't get past that.

## How to decide

> Can it be undone? If yes, a filter and a log may be enough. If not, let code or a person decide, and not a probability.

## Common trap

Writing "never delete without approval" into the prompt and calling it a guardrail. It is a request.

## Try it

For one action of your agent, write the rule in code: who may do it, up to which limit, and who approves above it.
