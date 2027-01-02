A function is a piece of code that runs when something happens. **Triggers** start it, and **bindings** connect it to other services with little code.

## What to know

**Triggers and bindings**

- A function has exactly **one trigger**: HTTP, timer, queue, blob, Event Grid or Cosmos DB change feed.
- It can have many bindings, or none. An **input** binding reads data, and an **output** binding writes it.
- You can't catch an error from an output binding in your code. If you must handle it, use the SDK.

**HTTP functions**

| Level | Who can call |
|---|---|
| Anonymous | Everybody |
| Function | Callers with a key for the function or the app |
| Admin | Callers with the master key |

- Keys are simple protection. For users, sign-in is better.
- An HTTP function must answer within **230 seconds**, whatever its own time limit is. For longer work, return 202 and a status address, and do the work from a queue or with **Durable Functions**.

**Plans**

- **Flex Consumption** is the serverless plan for new apps. It scales each function on its own, goes to zero, reaches a virtual network, and can keep **always ready** instances against slow starts. It has no deployment slots.
- The older **Consumption** plan stops a function after 10 minutes at most. On Linux it retires on 30 September 2028.
- **Premium** keeps warm instances and has slots. **Dedicated** uses an App Service plan. **Container Apps** can run functions in your own container.

**Settings and deployment**

- App settings are environment variables. On your computer they are in `local.settings.json`, which doesn't go to Azure or into Git.
- `host.json` holds settings for the whole app, such as `functionTimeout`.
- With an identity instead of a connection string, the setting is `<name>__fullyQualifiedNamespace`.
- Python apps should use a **remote build**, so that packages fit Linux.

## Worked example

An API takes a text to summarise. The model can need five minutes, so the HTTP function only puts the job in a queue.

```python
import azure.functions as func

app = func.FunctionApp()

@app.route(route="summaries", methods=["POST"],
           auth_level=func.AuthLevel.FUNCTION)
@app.queue_output(arg_name="job", queue_name="summaries",
                  connection="AzureWebJobsStorage")
def start(req: func.HttpRequest, job: func.Out[str]):
    job.set(req.get_body().decode())
    return func.HttpResponse("Accepted", status_code=202)
```

A second function has the queue trigger. It calls the model and saves the result. If it fails, the queue gives the message out again, so it first checks whether the result is already there. In a real API, the 202 answer also carries the address where the caller can ask for the result.

## How to decide

> Short reaction to one event: a function. Several steps that wait or must remember: Durable Functions. A service that always runs: Container Apps or App Service.

## Common trap

Raising `functionTimeout` to save a slow HTTP function. The caller still gets an error after 230 seconds. The answer must come early, and the work later.

## Try it

Write the trigger and the bindings for a function that reads a queue and saves to Cosmos DB. Then say what happens if the same message comes twice.
