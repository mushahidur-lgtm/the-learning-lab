MCP is a standard way to offer tools and data to AI applications. One server can serve many clients.

## What to know

- Tools are actions the model can call. Resources are data to read. Prompts are ready-made templates for users.
- stdio runs the server as a local process, for one user's machine.
- HTTP suits remote servers that several people share, and it needs authentication.
- Check the user's rights on the server. Don't trust the client to do it.
- The API's MCP connector can reach remote servers without your own MCP client.

## How to decide

> Local files or tools: stdio. Shared service: HTTP with OAuth or another proper login.

## Common trap

Running a remote server without authentication because "only our agent knows the address".

## Try it

Sketch an MCP server for one system you use: two tools, one resource, its transport and its login.
