# Praxis Route Catalogue (Frozen at Task-Creation Time)

The authoritative source for praxis route names is `.frameworks/praxis/routes.md`. This file is a frozen snapshot at the time scd-3-2 was authored so the generator does not have to re-derive the catalogue from the routes.md file. Use the snapshot for the rewrite list; if you encounter a bare reference whose route name does not appear below, treat it as a confounder (see scd-3-2's prompt).

## Praxis Route Names

These are the names that appear in bare backtick-anchored form (`` `/route-name` ``) inside the praxis route SKILL.md files and must be rewritten to the namespaced form (`` `/praxis route-name` ``):

- `create-spec`
- `create-plan`
- `create-tasks`
- `create-next-task`
- `work-next`
- `run-e2e`
- `audit`
- `manage-tasks`
- `manage-progress`
- `review-progress`
- `compact-lessons`
- `pause`
- `review-spec`
- `generate-diagram`
- `mermaid-diagram`
- `init`

## Rewrite Rule

For each route name in the list:

- Find every backtick-anchored occurrence of the bare form: `` `/<route-name>` ``
- Rewrite to the namespaced form: `` `/praxis <route-name>` ``

Do NOT rewrite:

- Bare references outside backticks
- Already-namespaced references (`` `/praxis <route-name>` ``)
- Path segments where the route name appears as part of a longer slug
- References to the dispatch skill itself (`` `/praxis` `` or `` `/discovery` ``) — those are the dispatch namespace, not route invocations
