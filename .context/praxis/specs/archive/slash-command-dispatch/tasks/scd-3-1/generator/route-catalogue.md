# Praxis Route Catalogue (Frozen at Task-Creation Time)

The authoritative source for praxis route names is `.frameworks/praxis/routes.md`. This file is a frozen snapshot at the time scd-3-1 was authored so the generator does not have to re-derive the catalogue from the routes.md file (and risk including non-route H3 anchors or excluding entries added after this task is authored).

If `.frameworks/praxis/routes.md` has grown an additional route between task-creation and task-execution, add the new name to the rewrite list. If a route name has been removed, drop it from the rewrite list. The list below is the baseline.

## Praxis Route Names

These are the names that appear in bare backtick-anchored form (`` `/route-name` ``) inside the praxis docs and diagrams files and must be rewritten to the namespaced form (`` `/praxis route-name` ``):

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

Do NOT rewrite occurrences that are:

- Not inside backticks (these are not slash-command references — they may be paths, prose, or directory names)
- Already in the namespaced form (`` `/praxis <route-name>` ``)
- Path segments where the route name appears as part of a longer slug (e.g., `routes/create-spec/SKILL.md` is a path, not a slash command)

## Non-Slash-Command Confounders

The route catalogue list intentionally excludes names that look like routes but are not. For example, `/review` appears at `.frameworks/praxis/diagrams/orchestrator-control-flow.md:174` (per the plan) and resolves to either `review-spec` or `review-progress` in the actual catalogue. Treat a stale or typo'd reference like `/review` as a finding to surface in the handoff's Deviations section, not as a mechanical rewrite — the generator should investigate the surrounding context, pick the correct catalogue entry, and rewrite to the namespaced form for that entry. If the context is ambiguous, ask in the handoff rather than guessing.
