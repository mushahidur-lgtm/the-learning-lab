A model doesn't change, but the world does. **Monitoring** shows when they no longer fit. Retraining is one answer, and not always the right one.

## What to know

**Signals in Azure Machine Learning**

| Signal | Question | Compare with |
|---|---|---|
| Data drift | Do the inputs look different? | Training data, or a recent period |
| Prediction drift | Do the outputs look different? | Validation data, or a recent period |
| Data quality | Empty, wrong type, out of range? | Training data, or a recent period |
| Feature attribution drift | Do other features matter now? | Training data |
| Model performance | Is it still right? | The true results |

- Only **model performance** measures if the answers are right. It needs the true results, which may come weeks later. Drift is the early sign.
- Turn on **data collection** for the deployment. This works for online endpoints. For batch endpoints, or models that run elsewhere, you must collect the data yourself.
- A monitor runs on a schedule. By default it compares with recent production data. The two periods must not overlap.
- Use several signals, and set limits with someone who knows the model. Too many alarms are soon ignored.

**The endpoint itself**

Azure Monitor shows latency, requests and errors for each deployment. This tells you that the service works, not that the answers are good.

**Act on a limit**

- By default, the person who made the monitor gets an email.
- For an automatic reaction, use **Event Grid**. The event type is *run status changed*, with a filter on the tag that says a limit was passed. *Dataset drift detected* belongs to the old version.
- The handler can be a function or a Logic App that starts a retraining pipeline.

## Worked example

A taxi company predicts travel times. The event subscription listens for the monitor:

```bash
az eventgrid event-subscription create --name drift \
  --source-resource-id $WORKSPACE_ID --endpoint $FUNCTION_ID \
  --endpoint-type azurefunction \
  --included-event-types Microsoft.MachineLearningServices.RunStatusChanged \
  --advanced-filter data.RunTags.azureml_modelmonitor_threshold_breached \
    StringContains "has failed due to one or more features"
```

One Monday, the data quality signal passes its limit: 30% of the distances are empty. The function starts no training. It opens a ticket, because new training would teach the model from broken data. In March, data drift comes together with larger errors. Now the function starts the pipeline. The new model is compared with the old one on recent trips, and a person approves it.

## How to decide

> Bad data: repair the source. Drift, but the results are still right: watch. Results are worse: look for the cause, then retrain.

## Common trap

Retraining and releasing without a check. A new model must pass the same tests as the first one, and beat the model that is running.

## Try it

Choose three signals for a model that predicts prices. Write a limit and an action for each.
