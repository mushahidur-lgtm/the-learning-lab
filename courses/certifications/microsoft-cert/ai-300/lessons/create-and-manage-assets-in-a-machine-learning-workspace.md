Assets are versioned building blocks. They make it possible to repeat a result.

## What to know

- Data assets: `uri_file` for one file, `uri_folder` for a folder, `mltable` for a defined table.
- Environments: a curated one, or your own from a conda file, an image or a Dockerfile.
- Components: reusable steps with inputs, outputs, code and an environment. Pipelines are built from them.
- Registries share models, components, environments and data across workspaces, for example from development to production.
- Versions don't change. Make a new one to change something.

## How to decide

> Used in one workspace: keep it there. Used by several, or promoted between environments: a registry.

## Common trap

Pointing jobs at the latest version. Results change without any change to the code. Fix the version.

## Try it

Define a component for data cleaning: inputs, outputs, command and environment.
