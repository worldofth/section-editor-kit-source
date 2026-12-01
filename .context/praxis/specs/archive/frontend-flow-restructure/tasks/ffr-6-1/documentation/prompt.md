# Documentation — ffr-6-1 (deviation variant)

You are the documentation step for ffr-6-1. The generator reworked the `design` route SKILL — migrating its render primitive to the Astro composition model, its input to the rendered wireframe variants, its pin-write to altitude-keyed `design/` folders, and its rendered-half naming to `.astro` — reconciled the `index.html`→`.astro` rendered-half prose across three other parity sources in lockstep, reworded the `routes.md` design entry, and ran a live `agent-browser` render road-test on Astro built output. The evaluator assessed it. Record the outcome; you do not modify source, run tests, or run state-changing git (the orchestrator commits).

Follow `.context/praxis/templates/documentation/deviation.md` in full (deviation session format, progress-index update, task-status/index-field updates, deviation recording at task and meta levels, diagram evaluation, commit message, process reflection). Phase-6-specific notes:

## Deviations to record

This task settled several design decisions the plan deferred to it — record each as a `pre_approved: true, budget_counted: false` deviation (planner divergences, descriptive audit trail, not budget-counted) unless the generator reports a genuine runtime scope expansion:

- **Frontmatter rewrite** — `design/SKILL.md`'s `description` and any stale trigger phrases were rewritten (the route's substrate changed from raw-Tailwind-HTML/flat-wireframe/`library` to Astro-composition/rendered-wireframe/altitude-`design`). This is a deliberate override of `praxis-route-update.md`'s no-frontmatter rule, authorised at task creation.
- **Reuse-vs-heavier Astro conventions** — whether design's full-apparatus variants reuse the composition model's component conventions verbatim or a heavier variant than wireframe's lighter grayscale renders, settled against the live composition model and Astro tree.
- **Altitude-keyed pin-write path** — pins move from `library/{pin-id}/` to altitude-keyed `design/` folders (`pages/{page}/design/{pin-id}/`, `sections/{section}/design/`, `elements/{element}/design/`) per `composition-model.md`, the durable half three files (`rationale.md`/`meta.yaml`/`content.md`) bound to the rendered `.astro` by `render-link`. Because `init` does not scaffold the altitude until Phase 7, the route creates its own altitude `design/` dir ad hoc under an existing target tree.
- **Four-source `index.html`→`.astro` rendered-half reconciliation** — a lockstep prose sweep across `design/SKILL.md`, `pin-meta.yaml`, `pin-rationale.md`, and `library/SKILL.md` (its rendered-half naming wherever it appears, not just one section), reconciling the pin's rendered-half naming to the two-tree `.astro` shape without touching any of the eight schema keys or library's read-location.

Mirror whatever the generator's handoff Deviations section actually reports; do not invent deviations it did not make. Record them in BOTH the task entry's `deviations` array and (for any `budget_counted: true`) the `meta.deviation_tracking` counter — and run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check to confirm ffr-6-1 does not appear (i.e. its array was actually populated).

## AVL — NO row is scoped to Phase 6

`spec.md`'s Assumption Validation Log has **no row scoped to Phase 6**. Confirm this by reading `spec.md` (`rg -n 'Assumption Validation Log' spec.md`, the heading is level-3) and walking the rows: A1 (Phase 1), A2 and A6 (Phase 2 — composition/slot mechanism), A4 (Phase 3 — schema), and A3 (Phase 5 — wireframe render) are all already **Confirmed**; A5 is **Phase 8**. Record the "reviewed, no AVL row in scope this phase" disposition in an "Assumption Log audit" notes block — do NOT invent a Phase-6 row, do NOT transition any existing row, and do NOT record a false "no AVL exists" absence claim (the log exists; no row is Phase-6-scoped). If the generator's rework surfaced evidence that materially bears on an already-Confirmed row (e.g. the composition-model slot mechanism exercised again live), note it as corroborating context only, without changing the row's status.

## Coordination notes

Confirm the generator CLOSED two open notes — flip each to `(closed: ffr-6-1)` preserving the rest of the line verbatim:

- `[ffr-5-1]` → ffr-6-1: `design/SKILL.md` consumed wireframe's "page-scaffold sections" and read the flat `wireframes/{page}.md` path — both now reworked to rendered-wireframe ingestion.
- `[ffr-3-1]` → ffr-6-1: the four-file pin-artefact prose named the rendered half `index.html` — now reconciled to `.astro` across all four parity sources.

Confirm the generator OPENED one new note — emit it as a greppable `COORDINATION-NOTE (open):` line in the progress session and surface it in the documentation-result handoff:

```
COORDINATION-NOTE (open): [ffr-6-1] .frameworks/frontend/routes/library/SKILL.md — still READS pins from the flat library/{pin-id}/ location, but design now WRITES them into the altitude-keyed design/ folders (pages/{page}/design/{pin-id}/ etc.); ffr-6-1 reconciled library's rendered-half naming in-scope but deliberately did NOT rework its read-location (deferred: library's graph-aware read-location rework is Phase 8 / ffr-8-1's to do)
```

Apply the carry-forward integrity check: the named file actually contains the drift (`rg -n 'library/\{pin-id\}' .frameworks/frontend/routes/library/SKILL.md` returns hits — library's naming was reconciled but its read-location was left).

Confirm the **other standing open notes** remain correctly carried forward (do not silently drop them — the review's `COORDINATION-NOTE (open)` sweep will look for them): the `init/SKILL.md` DRIFT-GUARD playground-mirror note (origin `[ffr-1-1]`, Phase 7 / ffr-7-1); `[ffr-5-1]` → ffr-7-1 (init lists the deleted `page-scaffold.md`); `[ffr-4-1]` → ffr-7-1 (init must scaffold the `pages/`/`sections/`/`elements/` altitude structure); and `[ffr-3-1]` → ffr-9-2 (both governing specs carry stale "four source"/"Phase 7" prose outside their Data Models). Re-verify each against its origin session rather than paraphrasing.

## Status, routing, diagrams, commit

- **status**: `passed` if the evaluator returned pass; on failure honour `task_status_intent` (retry vs blocked) and increment `failure_count` with a `last_failure_reason`.
- **current_phase / next_task**: on pass, ffr-6-1 is done but Phase 6 is not complete until `ffr-6-2` and `ffr-6-review` run. Leave `current_phase` at **6** — it already reads 6, because the live index convention sets `current_phase` to the phase of `next_task`, which stays within Phase 6; do NOT drop it to 5 or advance it. Recompute `next_task` to `ffr-6-2` (its dep `ffr-6-1` now satisfied), per the priority order.
- **Diagrams**: ffr-6-1's `diagrams` array is empty — skip diagram evaluation (the flow diagrams are Phase 9 / ffr-9-1).
- **Commit message**: `[ffr-6-1]: refactor - Rework design route to the Astro composition model, rendered-wireframe ingestion, and altitude-keyed pins`, deviation-noted, leaving the `Co-Authored-By` line as the literal `{orchestrator will substitute}` placeholder.

Write the process reflection to `handoffs/process-reflection-documentation.md` and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
