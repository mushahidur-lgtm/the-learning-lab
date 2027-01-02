Examples show judgement that is hard to describe. They help most when clear instructions still give uneven results.

## What to know

- Use **a few examples, for the difficult cases**. The exam guide says 2 to 4, and Anthropic's documentation 3 to 5.
- **Show the reason.** Say why this choice was better than another sensible one. Then Claude can judge new cases, and doesn't only copy the old ones.
- **Examples fix the format:** place, problem, severity, proposed correction, always in this order.
- **Show both sides:** one real problem, and one that looks like a problem but is fine. This lowers the number of false alarms.
- **For extraction,** use documents that look different: a table, a plain text, a footnote. This lowers the number of invented or empty fields.

## Worked example

An agent sorts messages from tenants into "repair", "contract" and "emergency". Clear messages work. Mixed ones don't.

```text
<example>
Message: "Water is dripping from the ceiling onto the fuse box."
Answer: emergency
Reason: It sounds like a repair, but water near electricity is
a danger now.
</example>

<example>
Message: "Heating is broken. In my contract you promise 21 degrees!"
Answer: repair
Reason: The contract is mentioned, but the person needs a
working heater. Nobody has to read the contract for that.
</example>
```

Next, someone writes: "I smell gas, and who pays for the new cooker?" No example is about gas. Claude still answers "emergency", because it has seen the idea: danger now comes first.

**In extraction.** Recipes should be turned into data. Some have a list of ingredients, and others say "a good handful of rice" in the text. Claude leaves the amount empty or invents 200 grams. One example with such a text shows what to do: `amount: "a good handful"`, `grams: null`.

## How to decide

> Clear instructions, but uneven results: add examples. Unclear instructions: repair those first.

## Common trap

Five examples of the same easy case. They cost tokens in every request and teach nothing about the cases that go wrong.

## Try it

Write two examples for a task that you do often: one that should be flagged, and one that looks similar but is fine. Add the reason to each.
