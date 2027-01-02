The **model registry** answers three questions: which models exist, where each one came from, and which one may be used.

## What to know

**Register**

- An **MLflow model** is a folder with a file named `MLmodel`. It says how to load the model, which packages it needs, and what its inputs and outputs look like (the **signature**).
- So it can be deployed **without a scoring script or an environment**. Other types are *custom* and *Triton*.
- Register from the **output of a job**. The link to the code, data and metrics stays.
- The same name again gives a new **version**.

**Features that match**

A managed **feature store** holds ready-made features for training and for serving. The **feature retrieval specification** is a file that lists the features a model uses.

1. Create it when you choose the features.
2. Training uses it to collect the values. A **point-in-time join** takes only what was known at that moment, so no future data leaks in.
3. Save it **in the model's folder**.
4. The scoring script reads it there, and looks up the same features.

**Responsible AI dashboard**

| Question | Part |
|---|---|
| Where are the errors? | Error analysis |
| Is one group treated worse? | Fairness, in the model overview |
| Which features led to this result? | Interpretability |
| What small change gives another result? | Counterfactuals |
| What would happen if we changed this? | Causal analysis |

It works for classification and regression on tables, with MLflow models made with scikit-learn. A PDF **scorecard** tells people outside the team what was found.

**Life and end of a model**

- Tags can hold the approval state. MLflow also has **stages**, such as Staging. You see them only through the MLflow SDK, and you can't deploy from a stage.
- **Archiving** hides a model from lists. It still works where it is used, and it can be restored.

## Worked example

A loan model is ready. The pipeline registers it from the training job:

```bash
az ml model create --name loan-risk --type mlflow_model \
  --path azureml://jobs/$JOB/outputs/artifacts/paths/model/

az ml model archive --name loan-risk --version 4
```

Before the release, the team opens the dashboard. In total, 92% of the answers are right. Error analysis finds a group with only 71%: people under 25 with a short credit history. The data analysis shows why. There were few of them in the training data. The team adds examples and trains again. Version 4 is archived, but the application that still calls it goes on working until it has moved.

## How to decide

> Before you register: can you name the job, the data and the code? Before you promote: is it good enough for **each** important group, not only on average?

## Common trap

Archiving a model to switch it off. Archiving only hides it. Delete the deployment to stop it.

## Try it

Write the tags and checks that a model needs before production. Who sets each one: a person or the pipeline?
