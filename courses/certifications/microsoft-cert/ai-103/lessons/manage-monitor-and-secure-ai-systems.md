An AI system can be online and still be getting worse. So you watch more than uptime: limits, cost, the quality of the answers and the state of the index. And you close every door that the app doesn't need.

## What to know

**Limits and cost**

- Quota is counted in **tokens per minute** (TPM), for each subscription, region, model and deployment type. You divide it among your deployments. The requests per minute follow from it.
- Error **429** means that a limit was reached. Wait as long as the `Retry-After` header says, then try again with growing pauses.
- Cost follows tokens. Look at input and output tokens for each request before you look at the number of requests.

**Quality over time**

- The monitoring dashboard shows tokens, latency, the success rate and evaluation scores. It reads them from **Application Insights**.
- **Continuous evaluation** scores a sample of real traffic. **Scheduled evaluation** runs a fixed test set again and again, which shows **drift**.
- For search, watch the indexer's errors, the age of the content and the relevance of the results. An indexer run can end as a success although some documents failed.

**Security**

- Use **Microsoft Entra ID** and a **managed identity** instead of keys. A key gives full access, whatever the roles say.
- Give the smallest role. **Foundry Agent Consumer** may talk to an agent. **Foundry User** may build as well. It was called Azure AI User before.
- A **private endpoint** with public access turned off keeps the internet out. Roles say who may act. The network says from where. You need both.

## Worked example

On Monday a travel agency's assistant answers well. By Thursday it quotes old prices, and some users see errors. The team checks one layer at a time:

| Check | Finding | Fix |
|---|---|---|
| Errors | Many 429s at ten o'clock | Give the deployment unused TPM, and retry with growing pauses |
| Model | The scheduled test scores the same | Nothing to fix |
| Index | The run succeeded, but 212 price lists failed | Repair the files and run the indexer again |
| Access | The app uses a key | Managed identity with the smallest role |

The model was fine. Without the scheduled test, the team would have spent days on the prompt.

Afterwards they add three alerts: on the share of 429s, on failed documents and on the score of the scheduled test.

## How to decide

> The service refuses: look at quota. Answers get worse while nothing changed: look at scheduled tests and the index. Someone can reach too much: look at roles first, then the network.

## Common trap

Putting the key in Key Vault and calling the app keyless. The key is stored more safely, but it still exists and still gives full access. Keyless means that the app signs in with its own identity.

## Try it

Write down five signals that you would watch for a chat app with its own documents. For each one, give the value that should alert you and the first thing that you would check.
