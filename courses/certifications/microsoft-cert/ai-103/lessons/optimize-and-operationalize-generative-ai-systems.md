Improve in order of cost: prompt, settings, retrieval, then model or fine-tuning. Measure after each change.

## What to know

- Prompts: clear instructions, examples, a defined format.
- Settings: temperature or top-p, maximum tokens, and reasoning effort where the model has it.
- Reflection: the model reviews its answer against criteria and revises it. It costs an extra call.
- Observability: traces, tokens for each step, time for each step and safety events.
- Combine rules and models. Code handles fixed rules, and models handle language.

## How to decide

> If a rule can be written down exactly, put it in code. Use the model for the rest.

## Common trap

Adding self-critique to every request. Use it where mistakes are costly.

## Try it

Take a slow request, break its time into steps and choose the first thing to change.
