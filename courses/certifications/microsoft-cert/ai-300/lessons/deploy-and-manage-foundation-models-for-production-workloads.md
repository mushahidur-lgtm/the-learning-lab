Three choices decide how a model runs in production: **which model**, **which kind of deployment**, and **how you change it later**.

## What to know

**Choose the model**

- The leaderboards in Foundry compare quality, safety, speed and cost on public tests. Use them for a short list.
- Then compare two or three models on **your own data**.
- The **model router** sends each request to a suitable model, which saves money on simple questions.

**Choose the deployment**

| Deployment | Pay | Good for |
|---|---|---|
| Standard (serverless API) | Per token | Most apps, and traffic that varies |
| Provisioned (PTU) | Per hour, used or not | High, steady traffic; even response times |
| Batch | Per token, cheaper | Large jobs that can wait |
| Managed compute | Per hour and GPU | Open or own models |

- Start with **Global Standard**. Choose a **data zone** or a region only if the data must stay there.
- Managed compute in Foundry has **no content filter** of its own. The app must call Azure AI Content Safety.

**Provisioned throughput**

- Work out the size from the **peak**: requests per minute, input tokens and output tokens. Output costs more capacity than input.
- **Quota is not capacity.** Quota is what you may use. Capacity is what is free now. So create the deployment first, and buy the **reservation** after.
- You can't pause a provisioned deployment. Only deleting it stops the cost.
- **Spillover** sends requests that are too many to a standard deployment of the same model and version, in the same resource.

**Versions**

- Each standard deployment has an upgrade rule: when a new default appears, when the current version expires, or **never**.
- With *never*, nothing changes until the model retires. Then the deployment **stops working**.
- Generally available models get at least 60 days' notice before they retire. Previews get less.

## Worked example

A bank's chat has 20 requests a minute at night and 600 at midday, every working day.

```bash
az cognitiveservices account deployment create -g chat-rg -n bank-foundry \
  --deployment-name chat-next --model-format OpenAI \
  --model-name "$MODEL" --model-version "$NEW_VERSION" \
  --sku-name GlobalStandard --sku-capacity 100
```

The team runs the main chat on PTUs for the normal midday load, with spillover for rare peaks. The command above makes a second deployment, with the **new** version. The same 200 test questions go to both. The new one is better, but its answers are longer, which needs more capacity. So the team changes the instruction about length first. Then the app sends 10% of the users to `chat-next`, later everyone.

## How to decide

> Traffic varies, or is unknown: standard. High and steady, and speed matters: PTU. Nobody is waiting: batch. Not offered as serverless, or your own weights: managed compute.

## Common trap

Choosing "never upgrade" for safety and forgetting it. Write the retirement date in the team's calendar.

## Try it

Estimate the peak of an app with 200 users. Choose the deployment, and say what happens to request number 201.
