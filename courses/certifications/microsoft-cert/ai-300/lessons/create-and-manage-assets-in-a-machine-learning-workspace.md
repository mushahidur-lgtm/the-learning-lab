Assets are named, versioned building blocks: data, environments, components and models. With them you can repeat a result, and say later what it was made from.

## What to know

**Data assets**

| Type | Points to |
|---|---|
| `uri_file` | One file |
| `uri_folder` | A folder, such as images or Parquet files |
| `mltable` | A table with a saved description of how to read it |

- A data asset is a **reference**. The files stay where they are.
- A version can't be changed or deleted. Make a new version, and archive the old one.
- Use `mltable` when the columns are complicated or change often. Automated ML jobs need it too.

**Environments**

- **Curated** environments come from Microsoft. Your own can start from an image with a conda file, or from a Dockerfile.
- The image is built once and kept. Azure finds it again by the **content** of the definition, not by its name.
- So a package with **no version** stays at the version of the first build. Write versions down if you need to repeat the result.
- Security updates to the base image reach you only after a new build and a new deployment.

**Components**

- A component is one reusable step: a name, inputs and outputs, a command, code and an environment.
- By default it counts as **deterministic**: same inputs, same result. A pipeline then reuses the old output instead of running the step again.

**Registries**

A **registry** shares models, components, environments and data between workspaces. Typical use: train in development, then promote the same model to test and production. Its history stays visible. Compute and datastores stay in each workspace.

## Worked example

A step downloads today's exchange rates and prepares them:

```yaml
$schema: https://azuremlschemas.azureedge.net/latest/commandComponent.schema.json
type: command
name: get_rates
version: 2
is_deterministic: false
outputs:
  rates:
    type: uri_folder
code: ./src
environment: azureml:rates-env:4
command: python get_rates.py --out ${{outputs.rates}}
```

In version 1, the line `is_deterministic` was missing. The step had no changing input, so each night the pipeline reused the rates from the first night. Now it always runs. The environment is fixed at version 4. Its conda file also names the version of each package.

To use the step in all three workspaces, the team creates it in the registry:

`az ml component create --file rates.yml --registry-name shared-ml`

## How to decide

> Used in one workspace: keep it there. Used by several workspaces, or moved from development to production: put it in a registry.

## Common trap

Giving a new name to an environment to get newer packages. The definition is the same, so the old image is used again. Change the package version instead.

## Try it

Describe a component that cleans data: inputs, outputs, command and environment. Then decide: may its result be reused?
