Some steps must happen in order every time, such as checking who someone is before a refund. A prompt makes that likely. Code makes it certain.

## What to know

- **A prerequisite gate** blocks a later tool until an earlier one has returned what it needs, for example a verified customer ID.
- **Instructions in a prompt always fail sometimes**, however firmly they are worded. That is fine for style, and not fine for money, safety or law.
- **Several problems in one message:** separate them, look into each one in parallel with the shared facts, then give one joined-up answer.
- **A handoff to a person** needs the customer ID, the cause, the amount and the recommended action. That person often can't see the conversation.

## Worked example

An agent for a phone company can change a contract. The rule: first `verify_identity`, then `change_contract`. The logs show that the agent skips the check in 3 of 100 cases.

| Change | Result |
|---|---|
| "ALWAYS verify first" in the prompt | Maybe 1 in 100. Still not zero |
| More examples in the prompt | Better, still not zero |
| Code refuses `change_contract` until `verify_identity` has returned a verified ID | Zero |

When the gate blocks a call, it tells Claude why: "Verify the customer first." Claude then does that and tries again.

Later, a customer writes: "My bill is wrong, I want to cancel my second line, and where is my new SIM?" That is three cases with one customer record. The agent looks into all three, then answers once.

The bill needs a person. The handoff says:

```text
Customer: C-20417, identity verified
Problem: charged twice for March, 39 euros each
Cause: contract change on 2 March created a second invoice
Asked by the customer: refund within a week
Recommended: refund 39 euros, close invoice 88-113
```

## How to decide

> If a wrong order costs money, safety or compliance, enforce it in code. If it only costs polish, a prompt is enough.

## Common trap

Handing over with "Customer is unhappy about a bill, please help." The next person has to ask everything again, and the customer tells the story twice.

## Try it

Choose two steps in your own work that must never change places. Write what the gate checks, and what it says when it blocks.
