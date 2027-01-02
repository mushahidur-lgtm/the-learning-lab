Good training is **tracked**, **repeatable** and no bigger than it must be. Azure Machine Learning runs it as jobs.

## What to know

**Track with MLflow**

- The workspace is the MLflow server. `mlflow.autolog()` records parameters, metrics and the model for many libraries. `mlflow.log_metric()` adds your own.
- The current SDK has no logging of its own. MLflow is the way.
- Compare runs in studio, or with `mlflow.search_runs()`. This is fair only when all runs used the same test data.

**Explore**

- **Notebooks** are for trying things. Move code that stays into a script, and run it as a job.
- **Automated ML** tries algorithms and settings for classification, regression, forecasting, images and text. It gives a strong first model.
- If one class is rare, accuracy misleads. Choose a metric such as AUC.
- For forecasts, the test period must come **after** the training period.

**Tune with a sweep job**

| Sampling | Good for |
|---|---|
| Grid | A few fixed choices, all tried |
| Random | A wide first look |
| Bayesian | A bigger budget; learns from earlier runs, so run few at the same time |

- The script must log the metric with **exactly** the name given as `primary_metric`.
- Early termination stops weak runs. **Median stopping** is careful. **Bandit** and **truncation** save more, but may stop a slow starter.

**Large models**

- **Data parallel:** each GPU has the whole model and a part of the data. It is simpler, and enough for most cases.
- **Model parallel:** the model itself is divided, because it doesn't fit on one GPU.

**Pipelines**

- Steps are components. Each one can have its own compute, and unchanged steps are reused.
- A schedule starts a pipeline by the clock. It can't start from an event. For that, put the pipeline behind a batch endpoint.

## Worked example

A team looks for the best settings of a model that predicts which customers will leave.

```yaml
type: sweep
trial:
  code: ./src
  command: python train.py --lr ${{search_space.lr}} --depth ${{search_space.depth}}
  environment: azureml:churn-env:3
compute: azureml:train-cpu
sampling_algorithm: random
search_space:
  lr: {type: uniform, min_value: 0.01, max_value: 0.3}
  depth: {type: choice, values: [3, 5, 7]}
objective: {goal: maximize, primary_metric: val_auc}
limits: {max_total_trials: 20, max_concurrent_trials: 4}
early_termination: {type: median_stopping, evaluation_interval: 1, delay_evaluation: 5}
```

Grid isn't possible here, because `lr` has no fixed list of values. The first try gave nothing useful. The script had logged `auc`, not `val_auc`. With the right name, the sweep could compare the runs, and weak ones stopped from the fifth report on.

## How to decide

> New problem, no favourite model: automated ML. Model chosen, settings unknown: sweep. Model too slow on one GPU: data parallel. Model too big for one GPU: model parallel.

## Common trap

Buying more GPUs when the slow part is something else. Look at the metrics of the job before you scale.

## Try it

Plan a sweep: two settings, the sampling, the metric, the limits and a rule for stopping early.
