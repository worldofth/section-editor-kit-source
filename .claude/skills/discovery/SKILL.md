---
name: discovery
description: Discovery framework dispatch skill. Resolves `/discovery <route> [args]` to the route file at `.frameworks/discovery/routes/<route>/SKILL.md` and executes it. On empty-arg invocation, presents the route catalogue and asks which route to invoke. On unknown-route invocation, fails fast with the route catalogue.
---

## Dispatch

When a route name is supplied as the first positional argument:

1. Resolve the route file path: `.frameworks/discovery/routes/<arg1>/SKILL.md`.
2. Check whether that file exists. If the route directory is absent, proceed to **Unknown Route** below.
3. Read the resolved route file directly.
4. Relay any remaining positional arguments verbatim into the route's execution context. Do not parse, validate, or interpret them — per-route argument shapes are the route file's contract.
5. Execute the route's instructions in full.

**Do not preload additional context.**
**Do not summarise the route file.**
**Do not insert clarifying questions between dispatch and route execution.**

## Empty Arg

When no positional arguments are supplied (the user typed `/discovery` alone):

1. Read `.frameworks/discovery/routes.md`.
2. Present the route catalogue (the H3-level entries and their descriptions) to the user.
3. Ask the user to name which route to invoke. Do not guess based on recent context or session history.

## Unknown Route

When the first positional argument names a route directory that does not exist under `.frameworks/discovery/routes/`:

1. Read `.frameworks/discovery/routes.md`.
2. Present the route catalogue to the user.
3. Report that the named route does not exist.
4. Stop. Do not autocomplete to the closest match. Do not silently fall back to any other route.
