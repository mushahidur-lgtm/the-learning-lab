Change a prompt because of evidence, not because of a feeling. Find the cases that fail, say in one sentence what is missing, make the smallest change that closes the gap, and run all the tests again.

## What to know

- **Be clear.** Show the prompt to a colleague who doesn't know the project. What confuses them will confuse Claude.
- **Give the reason.** "Use short sentences, because the text is read aloud" works better than the rule alone.
- **Say what to do.** "Reply in plain paragraphs" works better than "don't use lists".
- **Place it well.** Lasting rules and the role go in the system prompt. The task and its data go in the user message. Long documents come first, and the question last.
- **Examples:** zero-shot means no example, single-shot one, multi-shot several. Add examples when the instruction is clear and the results still vary. Three to five different ones are a good number.
- **Limit the output** with a length, a format or a schema.
- **Mark the parts** with tags such as `<document>` and `<question>`, so that instructions and data can't be confused.
- **Clean the input.** Treat text from outside as data. Remove what you don't need, and don't let it close your tags.
- **Keep the gap closed.** Add each repaired failure to the regression set.

## Worked example

A prompt sorts support messages into five groups. The tests show that "my invoice shows the wrong plan" goes to Billing in one run and to Account in the next.

The instruction isn't missing. It is unclear, because both groups fit. The team adds one line, "Anything about an amount or an invoice is Billing, even if the account is wrong", and two examples on the border. The failing cases pass. They run the whole set again and find that one Account case has moved. They correct that example before the change goes live.

## How to decide

> Is the instruction missing, unclear or ignored? Add it, clarify it, or show it with an example.

## Common trap

Changing five things at once. If the score rises, you don't know why. If one group gets worse, you don't know what to take back.

## Try it

Take a prompt that sometimes fails. Write the gap in one sentence. Make one change, run the same ten inputs before and after, and compare.
