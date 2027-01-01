The Claude Agent SDK gives you Claude Code's agent loop as a library for Python and TypeScript. You supply the prompt, the tools, the permissions and the hooks. The SDK runs the loop. With the plain Messages API, you would write that loop yourself.

## What to know

- `allowed_tools` approves tools in advance. It does not limit Claude to those tools. To take one away, use `disallowed_tools`. TypeScript writes these as `allowedTools` and `disallowedTools`.
- Permission checks run in this order: hooks, deny rules, ask rules, permission mode, allow rules, then your `can_use_tool` callback. A tool that is already approved never reaches the callback.
- A subagent definition needs a clear `description`, because Claude uses it to decide when to delegate. A subagent starts with a fresh context and returns its final report. It doesn't see the parent's conversation.
- A `PreToolUse` hook runs before the call. It can answer `allow`, `deny`, `ask` or `defer`, and can change the input. If several hooks disagree, `deny` wins.
- A `PostToolUse` hook runs after the call. It can add context or replace the output that Claude sees, but it can't undo the action.
- In settings files, exit code 2 blocks a call. Most other failures, and timeouts, let it through unless you set `onFailure` to `block`.
- Set `max_turns` and `max_budget_usd`. Neither has a limit by default.
- In a custom loop, append Claude's whole reply, return every tool result, and continue while the stop reason is `tool_use`.

## Worked example

A release agent must run the tests before every deploy. The system prompt says so, and it usually happens. "Usually" isn't good enough here.

The fix is a `PreToolUse` hook that matches the deploy tool. It looks for a fresh test report. If there is none, it returns `deny` with the reason "Run the tests first". Claude reads the reason, runs the tests and tries again. The rule now holds even when the prompt is ignored.

## How to decide

> Must it happen every time? Use a hook. Should it usually happen? Use the prompt.

## Common trap

A matcher that doesn't match the tool's real name. Custom tools are called `mcp__server__tool`, not just `tool`. The hook never runs, and nothing warns you, so test that it fires.

## Try it

Design a hook that stops writes to `.env` files. Name the event, the matcher, the decision and the reason that Claude will read. Then list another way to write that file, such as a shell command, and cover it too.
