An image goes through three places: it is built, stored in **Azure Container Registry (ACR)**, and run. For one web app or API, **App Service** can run it without a cluster to look after.

## What to know

**Images in the registry**

- Give each build a **unique tag**, such as the commit ID, and deploy that tag. A tag that moves, such as `latest`, is fine for base images only.
- `az acr build` sends your code to Azure and builds there. You need no Docker on your computer.
- **ACR Tasks** start a build on a commit, on a schedule, or when the **base image** is updated. A task file in YAML can build, test and push in steps.
- You can lock an image so that nobody overwrites or deletes it.

**Who may pull**

| Registry's permission mode | Role for pulling |
|---|---|
| Registry permissions only (older) | AcrPull |
| Registry and repository permissions (ABAC) | Container Registry Repository Reader |

In the second mode, AcrPull has no effect. Microsoft plans to make that mode the default. Give the role to the app's **managed identity**. The admin user is for tests.

**App Service**

- App settings become **environment variables** in the container.
- App Service expects port 80. For another port, set `WEBSITES_PORT`.
- A secret stays in Key Vault. The setting holds a reference: `@Microsoft.KeyVault(SecretUri=...)`.
- Files outside `/home` are lost at a restart. For custom Linux containers, `/home` is kept only if you turn on `WEBSITES_ENABLE_APP_SERVICE_STORAGE`.
- A **deployment slot** runs the new version next to the old one. A swap exchanges them, and swapping again goes back. Mark a setting as a slot setting if it must stay where it is.

## Worked example

A team has a Python API that listens on port 8000 and needs a database password.

```bash
az acr build --registry labregistry --image api:3f9c2e1 .
az webapp config appsettings set --resource-group lab --name lab-api \
  --settings WEBSITES_PORT=8000 \
  "DB_PASSWORD=@Microsoft.KeyVault(SecretUri=https://labvault.vault.azure.net/secrets/db)"
```

1. The image gets the commit ID as its tag, so everybody can see which code is running.
2. The web app's identity gets two roles: one to pull the image and one to read secrets.
3. The new version goes to a staging slot. The team tests it there, then swaps.
4. An hour later, errors rise. The team swaps back and has the old version again in a moment.

## How to decide

> One web app or API, with slots and simple hosting: App Service. Several services, scaling on events, or scale to zero: Container Apps.

## Common trap

The container runs on your computer but never answers in App Service. Check the port first. If the app listens on 8000 and `WEBSITES_PORT` isn't set, App Service knocks on the wrong door.

## Try it

Write the steps to bring a new version of an API into use: build, tag, pull rights, settings, test and swap. Next to each step, write what you'd do if it failed.
