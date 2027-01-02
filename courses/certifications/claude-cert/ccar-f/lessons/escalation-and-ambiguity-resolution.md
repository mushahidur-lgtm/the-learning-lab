Good escalation follows clear rules. The customer's mood and the model's own feeling of certainty are poor guides.

## What to know

**Pass the case to a person when**

- the customer asks for one,
- the policy says nothing about the case, or needs an exception,
- the agent makes no progress.

**How to react**

| Situation | Do this |
|---|---|
| "I want to talk to a human." | Hand over at once. Don't investigate first |
| Angry, but the problem is easy | Show that you understand, and offer the solution. Hand over if the customer asks for a person again |
| Difficult, but within the policy | Work on it |
| The search returns several customers | Ask for one more detail, such as a postcode. Don't guess |

- Write these rules in the system prompt, with a few examples of both kinds: hand over, and solve it yourself.
- **Anger doesn't measure difficulty.** An angry customer may have a simple problem, and a polite one a serious one.
- **The model's own score doesn't either.** It is often sure about the very cases it gets wrong. Such scores can help to sort work for people, if you have compared them with real results. They shouldn't decide alone who gets a person.

## Worked example

An online shop's policy says: "We match our own lower prices within 14 days."

| Message | Decision | Why |
|---|---|---|
| "It's 20 euros cheaper on your site since yesterday!!! Unbelievable!" | Solve it | Angry, but the policy is clear |
| "Another shop sells it for less. Will you match that?" | Hand over | The policy says nothing about other shops |
| "Please connect me with an employee." | Hand over at once | The customer asked for it |
| "My name is Maria Silva, where is my parcel?" Five results | Ask for the order number or postcode | Guessing could show a stranger's data |

The second one is the trap. It is a friendly question, and the agent could invent an answer that sounds sensible. But then the agent would make a new policy.

The first customer writes again: "No, I want a person." Now the agent hands over, although it could have solved the case.

## How to decide

> Is it difficult, or is it outside the policy? Difficult cases can be worked on. A gap in the policy needs a person.

## Common trap

Asking three questions before a handover that the customer has clearly asked for. Each one makes the customer angrier.

## Try it

Write three rules for a handover, with one example each. Add one case that should **not** be handed over.
