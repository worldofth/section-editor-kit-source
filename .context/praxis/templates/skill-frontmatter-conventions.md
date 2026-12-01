# Skill Frontmatter Conventions

Catalogue note documenting the YAML frontmatter conventions Claude Code skill files use across the praxis routes corpus. Authored as a single source of truth so new praxis-route authors do not re-derive the convention and reviewers have a fixed reference to check against.

This is a reference catalogue note, not an authoring template. When authoring a new skill file, read this note plus the closest sibling skill (`work-next` for execution-shaped routes, `create-plan` for authoring-shaped routes, `manage-tasks` for query/maintenance routes) for shape parity.

## What the frontmatter is

Skill files (`SKILL.md` under `.frameworks/<framework>/routes/<route>/`) carry YAML frontmatter sandwiched between `---` delimiters at the top of the file. The frontmatter is what Claude Code's automatic discovery mechanism reads to register the skill, route the user's natural-language phrases to the right SKILL.md, and surface the skill's invocation surface in the routing protocol.

Required frontmatter fields for praxis routes:

- `name` — the route's canonical name (e.g., `work-next`, `run-e2e`). Matches the directory name under `routes/`.
- `description` — a one-paragraph natural-language summary of what the route does, when to use it, and what trigger phrases the routing protocol matches against the user's prompt. The routing protocol matches user phrases against this `description` field, NOT against `argument-hint` (see "Argument-hint is informational, not a routing constraint" below).
- `user-invocable` — `true` for routes the user invokes directly via natural-language phrase or slash-command. `false` (or absent) for sub-routes only invoked by other routes.

Optional frontmatter fields:

- `argument-hint` — the dispatch surface's argument shape, expressed as a hint string. See "Argument-Hint Conventions" below.
- `model` — model preference (e.g., `opus`). Set when the route benefits from a specific model; absent when it does not.
- `effort` — effort preference (e.g., `max`). Pairs with `model:` when set.

## Argument-Hint Conventions

The `argument-hint` field documents the route's dispatch surface — what positional arguments the user supplies when invoking the route. The convention across the praxis routes corpus:

- **Angle brackets `<...>` for required arguments.** A route that always requires a specific argument uses angle brackets to signal "this argument must be present".
- **Square brackets `[...]` for optional arguments.** A route that runs with sensible defaults when an argument is omitted uses square brackets to signal "this argument may be omitted; the route will pick a default".
- **Multi-argument is acceptable when the dispatch surface naturally requires it.** A route whose contract takes more than one positional argument (e.g., a suite selector AND an environment selector) declares them as space-separated bracketed tokens. There is no requirement that every route take exactly one argument.

### Argument-hint is informational, not a routing constraint

The `argument-hint` field is informational guidance for the human invoker — it tells the user what arguments the route accepts so they can compose their invocation. It is NOT used by the routing-protocol to match user phrases against routes. The routing protocol matches user phrases against the `description:` field's prose (specifically the `Trigger phrases:` clause and the natural-language summary). A route's argument-hint shape does not affect which phrases route to it.

This means the angle-vs-square choice is per-route and reflects each route's own optionality semantics, not a global routing convention. Two sibling routes can use different argument-hint shapes (one required, one optional, one multi-argument) without conflicting at the routing layer.

### Per-Route Variation (current state)

The praxis routes corpus contains the following argument-hint variations as of this writing:

| Route | `argument-hint` | Shape |
|---|---|---|
| `work-next` | `<spec-path>` | Single required argument |
| `create-plan` | `<spec-path>` | Single required argument |
| `create-next-tasks` | `<spec-path>` | Single required argument |
| `run-e2e` | `[suite] [env]` | Two optional arguments |

The variation is correct: `work-next` requires the spec-path because it cannot dispatch without knowing which spec to advance; `run-e2e` makes both `suite` and `env` optional because the route provides sensible defaults (`all both`) when invoked from a task boundary or phase review context.

A future praxis route that needs three required arguments would write `<arg1> <arg2> <arg3>`; a route that needs one required and one optional would write `<arg1> [arg2]`. Both are acceptable per the conventions above.

## When to invoke this catalogue note

Read this note when:

- Authoring a new praxis route SKILL.md and choosing the argument-hint shape for the first time.
- Reviewing a praxis-route deliverable at a phase review and verifying argument-hint syntax against the convention.
- Resolving a question about whether the `description:` or `argument-hint:` field is the routing-protocol's match target (it is `description:`).
- Adding a new praxis route to a project that does not yet have the `.frameworks/praxis/routes/` corpus established (the seed routes' frontmatter shapes are the canonical reference; this note codifies them once so future routes do not re-derive).

## What this catalogue note does NOT cover

- Skill body shape conventions (role statement, section headings, boundaries) — see `generator/skill-implementation.md` for the body-authoring template.
- Routing-protocol matching internals — that is owned by the praxis routing layer, not the frontmatter convention.
- Frontmatter conventions for non-praxis frameworks — other frameworks under `.frameworks/<framework>/` may use different conventions; consult the relevant framework's reference docs.
