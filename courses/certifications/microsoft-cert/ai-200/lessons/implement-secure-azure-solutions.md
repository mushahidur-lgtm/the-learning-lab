**Key Vault** keeps secrets. **App Configuration** keeps ordinary settings and feature flags. An app reads both with its own identity, so that no password is needed to reach the passwords.

## What to know

**Key Vault**

- `DefaultAzureCredential` uses your sign-in on your computer and the **managed identity** in Azure, with the same code.
- Give an app only **Key Vault Secrets User**, which reads values. Key Vault Reader sees names but no values. Secrets Officer can also change them.
- Use one vault for each app and environment.
- A change makes a new **version**. Ask without a version to get the newest.
- Keep secrets in the app's memory. Read again when they stop working. Asking on every request leads to error 429.
- **Soft delete** keeps deleted secrets for 7 to 90 days. **Purge protection** stops anybody from removing them for good before that.

**Rotation**

- Thirty days before a secret runs out, Key Vault sends an event. A function can then make a new one and save it.
- With **two sets of credentials**, change the one that isn't in use, then switch. Nobody is locked out.
- Best of all is no secret: use a managed identity wherever the service allows it.

| Reference to Key Vault in | New version arrives |
|---|---|
| App Service | Within 24 hours, or at once after a change to the app's settings |
| Container Apps, without a version | Within 30 minutes |

A reference with a fixed version stays on that version.

**App Configuration**

- A **label** gives one key several values, such as one for each environment.
- A secret stays in Key Vault, and App Configuration holds only a **Key Vault reference**. The app needs rights to both.
- Apps can **refresh** settings without a restart. Watch one **sentinel key**, and change it last, when all other changes are in.
- A **feature flag** turns a function on or off without a deployment. A **snapshot** is a fixed set of settings, good for a safe release.

## Worked example

```python
from azure.appconfiguration.provider import load, WatchKey
from azure.identity import DefaultAzureCredential

credential = DefaultAzureCredential()
config = load(
    endpoint=endpoint,
    credential=credential,
    keyvault_credential=credential,
    refresh_on=[WatchKey("Sentinel")],
)

def handle(request):
    config.refresh()
    return answer(request, model=config["ModelName"])
```

The team wants a new model name and a new prompt to arrive together. They change both values first and the sentinel last. The next request calls `refresh()`, sees the new sentinel and loads everything. Without that call in the code, nothing would ever change.

The database password rotates with two users. While user A is in use, the function changes the password of user B and saves it as the new version. Apps that read the new version use B. A month later, it is A's turn.

## How to decide

> Would it do harm if somebody saw it? Key Vault. If not: App Configuration. Can an identity replace it? Then store nothing.

## Common trap

Reading a secret once at the start and never again. Everything works until the first rotation, and then the app fails until someone restarts it.

## Try it

Plan the rotation of an API key with two keys and no downtime. Write who changes what, in which order, and how you'd notice that one app still uses the old key.
