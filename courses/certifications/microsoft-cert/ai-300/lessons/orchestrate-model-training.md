Training at scale means tracked experiments, automatic searches and repeatable pipelines.

## What to know

- MLflow records parameters, metrics and files. `mlflow.autolog()` covers many libraries.
- Automated ML tries algorithms and features for you, and makes a good baseline.
- Sweep jobs tune hyperparameters. Grid tries everything, random samples, and Bayesian learns from earlier results.
- Early termination, such as the bandit policy, stops weak runs.
- Distributed training: data parallel splits the data across GPUs. Model parallel splits a model too large for one GPU.
- Pipelines join steps, reuse unchanged results and can run on a schedule.
- Notebooks are for exploring. Move finished code into scripts.

## How to decide

> Know little about the problem: automated ML. Know the model and need the best settings: a sweep.

## Common trap

Comparing runs that used different test data.

## Try it

Define a sweep: parameters, method, main metric and early termination.
