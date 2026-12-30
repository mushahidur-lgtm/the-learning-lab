The model registry records which model exists, where it came from and whether it may be used.

## What to know

- MLflow models include their environment and signature, so they can be deployed without a scoring script.
- Register from a job's output, so the link to code, data and metrics is kept.
- A feature retrieval specification stored with the model makes serving use the same features as training.
- The Responsible AI dashboard shows error groups, fairness, explanations and what-if cases.
- Use tags for stage and approval. Archive old models. This hides them but keeps the record.

## How to decide

> Before you register: can you trace it to its data and code? Before you promote: has it passed on every important group?

## Common trap

Uploading a model file by hand. Nobody can say later how it was made.

## Try it

List the tags and checks a model needs before it can go to production.
