Claude behaves differently in each product because each supplies different instructions, tools and context. The API adds only what you send.

## What to know

- Don't assume that something from the Claude app, such as project files or memory, exists in your API call.
- Decide what may cross the boundary. Send only the fields the task needs, and remove personal data you don't need.
- Choose who owns the session: your database, or a managed service that keeps it.
- Validate on the way in and on the way out.

## How to decide

> For each piece of data, ask who supplied it, whether Claude needs it and where it is stored afterwards.

## Common trap

A prompt that worked in the app fails in the API, because the app was supplying part of the context.

## Try it

Draw your application's boundary and list everything that crosses it in each direction.
