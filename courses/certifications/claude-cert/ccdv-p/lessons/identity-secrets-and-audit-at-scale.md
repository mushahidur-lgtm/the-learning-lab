With many agents, you must be able to say who did what, with whose permission, and with which credential.

## What to know

- **Give each workload its own identity.** Never one shared key for everything. Then you can limit, trace and block one agent alone.
- **Workload identity federation** replaces stored keys. The platform proves who the workload is, and gets a token that expires soon. Anthropic accepts such tokens from identity providers that use OIDC.
- **Be exact in the rule.** A rule that accepts a whole organisation lets in every pipeline. Match the repository and the branch or environment.
- **Keep secrets away from the model:** out of prompts, files, logs and memory. A proxy or a vault can add them to a request after it has left the sandbox.
- **Act with the user's rights.** The system behind the tool must check whether this user may see this record. The model can't decide that.
- **Audit:** agent, user, action, object, decision, approver, time and trace id. Store it where the agent can't change it.
- **Plan for a leak:** who can block the key, how fast, and what else breaks?

## Worked example

A company moves its pipelines to federation. The setup works at once. A month later, security turns off the old static key, and half of the pipelines stop.

They had never used federation. An old environment variable, `ANTHROPIC_API_KEY`, was still set on these machines. It comes first, silently, so the new way was never tried.

The team switches the key back on for now, and repairs it in this order:

1. Remove the variable from one pipeline, and run it.
2. Check in the logs which identity was used.
3. Do the same for the rest, in groups.
4. Block the old key for one day, to find what was forgotten.
5. Delete it.

Each pipeline now has a service account in a workspace of its own. When one of them sends strange requests in spring, the team blocks that account. The other 40 pipelines keep working.

## How to decide

> If this credential leaks tonight, what can it do, for how long, and can I block only this one?

## Common trap

Setting up the new method and not proving that it is used. A fallback to the old key hides the mistake.

## Try it

Write the audit record for an agent that sends a refund. Could you answer "who approved it?" a year later?
