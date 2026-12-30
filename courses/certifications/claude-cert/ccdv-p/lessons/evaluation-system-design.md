An evaluation system is a product: it needs maintenance, or its results stop meaning anything.

## What to know

- Layers: quick checks on each change, a fuller suite before release, and golden sets for key tasks.
- Measure retrieval and groundedness apart from the final answer.
- Set gates in advance: what blocks a release and what only warns.
- Contamination: test cases leak into prompts or examples.
- Saturation: every version scores near 100%, so the suite no longer separates them. Add harder cases.

## How to decide

> Does the suite still fail when something is really broken? Break it on purpose and see.

## Common trap

Tuning prompts on the same cases that you use to judge them.

## Try it

Review a suite for contamination, saturation and missing groups.
