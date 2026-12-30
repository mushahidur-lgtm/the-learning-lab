Key Vault keeps secrets. App Configuration keeps ordinary settings and feature flags. Use both together.

## What to know

- Read secrets with a managed identity through `DefaultAzureCredential`. Don't store a password to reach your passwords.
- The Key Vault Secrets User role can read secret values. Give apps only that.
- Each change creates a new version. Leave out the version to get the newest.
- Rotation: an event before expiry can start a function that makes a new secret. With two sets of credentials, you can switch without downtime.
- App Configuration uses labels for environments, and can point to Key Vault secrets.
- Apps can refresh settings while running by watching a sentinel key.
- Soft delete and purge protection guard against loss.

## How to decide

> Would it hurt if someone saw it? Key Vault. If not: App Configuration.

## Common trap

Reading a secret once at start-up. After rotation the app keeps using the old one.

## Try it

Plan a rotation for a database password with no downtime.
