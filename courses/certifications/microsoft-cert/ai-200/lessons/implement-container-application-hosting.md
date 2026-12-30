Azure Container Registry stores and builds your images. App Service can run them without a cluster to manage.

## What to know

- Tag images with a version or commit ID. Avoid relying on `latest` in production, because it changes.
- `az acr build` builds in the cloud without local Docker.
- ACR Tasks rebuild on a commit, on a schedule or when the base image is updated.
- App Service pulls the image. Use a managed identity with the AcrPull role, not the admin password.
- App settings become environment variables in the container. Use Key Vault references for secrets.
- `WEBSITES_PORT` tells App Service which port a custom container listens on.
- Deployment slots let you test, then swap.

## How to decide

> One web app or API: App Service. Several services, event scaling or scale to zero: Container Apps.

## Common trap

A container that starts locally and fails in App Service because the port isn't set.

## Try it

Write the commands to build an image in ACR and allow a web app to pull it.
