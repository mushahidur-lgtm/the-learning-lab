The Model Context Protocol, MCP, is a standard way to offer tools and data to AI applications. You build one server, and every application that speaks MCP can use it. The application is the host. It opens one client for each server.

## What to know

- A server can offer three things, and each has a different owner:
  - **Tools** are actions. The model decides when to call them.
  - **Resources** are data to read. The application decides what to load.
  - **Prompts** are templates. The user picks one.
- **stdio:** the server runs as a local process beside the application. It suits one user's files and programs. It takes its credentials from the environment.
- **Streamable HTTP:** the server runs somewhere else, and many people can use it. It needs authentication, and the specification builds on OAuth 2.1. The older SSE transport is out of date.
- With stdio, standard output carries the protocol. One stray `print` breaks it, so write logs to standard error.
- **Two kinds of error:** a protocol error, such as an unknown tool, and a tool that failed. The second is a normal result with `isError: true`, so that the model can read it and try again.
- The server checks each user's rights itself. It must accept only tokens that were issued for it, and not pass them on.
- **Claude Code** has three scopes: `local` is the default, `project` is shared through `.mcp.json`, and `user` covers all your projects.
- **The API's MCP connector** (in beta) reaches public HTTP servers without a client of your own. It supports tools only.

## Worked example

A team builds a server for its ticket system. It works on one laptop through stdio. Then forty colleagues want it, and the API application too.

They move it to Streamable HTTP with the company's OAuth login. `search_tickets` and `add_comment` are tools. The list of categories is a resource. "Weekly report" is a prompt. Each call uses the rights of the person who signed in, so nobody sees a ticket that they couldn't open themselves.

## How to decide

> Local files or programs for one person: stdio. A service that several people share: HTTP with a proper login.

## Common trap

Running a remote server without authentication because "only our agent knows the address". Addresses are found, and then anyone has your tools.

## Try it

Sketch a server for one system that you use: two tools, one resource and one prompt. Choose its transport and login, and say who may call each tool.
