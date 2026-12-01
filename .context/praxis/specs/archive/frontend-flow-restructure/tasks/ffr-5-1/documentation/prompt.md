# Documentation — ffr-5-1 (deviation variant)

You are the documentation step for ffr-5-1. The generator rewrote the `wireframe` route SKILL (text-only two-stage -> rendered neutral-token single-stage), deleted `page-scaffold.md`, fixed the `priority-guide.md` footer, reworded the `routes.md` wireframe entry, and ran a live `agent-browser` render road-test. The evaluator assessed it. Record the outcome; you do not modify source, run tests, or run state-changing git (the orchestrator commits).

Follow `.context/praxis/templates/documentation/deviation.md` in full (deviation session format, progress-index update, task-status/index-field updates, deviation recording at task and meta levels, diagram evaluation, commit message, process reflection). Phase-5-specific notes:

## Deviations to record

This task settled several design decisions the plan deferred to it — record each as a `pre_approved: true, budget_counted: false` deviation (planner divergences, descriptive audit trail, not budget-counted) unless the generator reports a genuine runtime scope expansion:

- **Frontmatter rewrite** — `wireframe/SKILL.md`'s `description` and trigger phrases were rewritten (the route's nature changed from text-only to rendered). This is a deliberate override of `praxis-route-update.md`'s no-frontmatter rule, authorised at task creation.
- **Reuse-vs-lighter Astro conventions** — whether wireframe renders reuse the design route's Astro component conventions verbatim or a lighter variant, settled against the live composition model and Astro tree.
- **Altitude write path** — reads `pages/{page}/content-hierarchy.md`; writes durable loose-idea text under `pages/{page}/wireframes/` (+ `sections/{section}/wireframes/`), rendering `.astro` variants into the Astro tree. Replaces the flat `wireframes/{page}.md` shape. Because `init` does not scaffold `pages/` until Phase 7, the route creates its own `pages/{page}/wireframes/` dir ad hoc under an existing target tree.
- **page-scaffold.md retirement** — the template was deleted (its textual-layout role is superseded by rendered grayscale variants); the `priority-guide.md` footer was repointed at the wireframe render stage.
- **Durable-notes shape** — the exact loose-idea filename/shape under `pages/{page}/wireframes/`, if the generator settled it as latitude.

Mirror whatever the generator's handoff Deviations section actually reports; do not invent deviations it did not make. Record them in BOTH the task entry's `deviations` array and (for any `budget_counted: true`) the `meta.deviation_tracking` counter — and run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check to confirm ffr-5-1 does not appear (i.e. its array was actually populated).

## AVL — A3 IS scoped to this phase

`spec.md`'s Assumption Validation Log row **A3** is the wireframe-render assumption: "Neutral-tokens-only wireframe fidelity (`restrained` on every axis) reuses the existing budget machinery with no separate grayscale token set." Confirm the section by reading `spec.md` (`rg -n 'Assumption Validation Log' spec.md`, the heading is level-3), then walk A3 explicitly:

- If the browser road-test produced solid grayscale-render evidence that neutral = restrained-every-axis reuses the existing machinery with no separate token set (determinism confirmed, grayscale computed styles verified), transition A3 to **Confirmed** — set `Validated When` to `Phase 5 (ffr-5-1)`, `Validation Method` to the concrete road-test evidence (served URL, grayscale confirmation, md5 determinism equality, screenshot paths), and `Outcome` to a one-sentence grounded confirmation.
- If the evidence is genuine but partial (only one page/variant proven), apply the **partial-evidence third disposition**: edit `Validated When` (e.g. `Phase 5 (ffr-5-1) — partial`), `Validation Method`, and `Outcome` to record the grounded partial evidence while leaving `Current Status` at `Pending`, stating the partial scope honestly (do not overclaim to Confirmed on one variant's evidence).
- Do not touch the other rows (A5 is Phase-8; A1/A2/A4/A6 already Confirmed). Record the walk in an "Assumption Log audit" notes block.

## Coordination notes

Emit TWO new `COORDINATION-NOTE (open):` greppable lines in the progress session (and surface them in the documentation-result handoff):

```
COORDINATION-NOTE (open): [ffr-5-1] .frameworks/frontend/routes/design/SKILL.md — consumes "page-scaffold sections" from wireframe and reads the flat wireframes/{page}.md path; wireframe now renders grayscale variants and writes under pages/{page}/wireframes/, producing no page-scaffold text (deferred: design/SKILL.md is Phase 6 / ffr-6-1's to rework)
COORDINATION-NOTE (open): [ffr-5-1] .frameworks/frontend/routes/init/SKILL.md — lists the now-deleted page-scaffold.md among design-artefact templates (~lines 18 and 460) (deferred: init/SKILL.md is Phase 7 / ffr-7-1's to rework)
```

Confirm ffr-4-1's two Phase-5-targeted notes are now **closed** by this task — flip each to `(closed: ffr-5-1)` preserving the rest of the line verbatim: the `wireframe` catalogue-entry reword and the `priority-guide.md` footer cleanup. Apply the carry-forward integrity check on the two new open notes (the named file actually contains the drift — `rg -n page-scaffold` in each).

Also confirm the **other standing open notes** remain correctly carried forward (do not silently drop them — the review's `COORDINATION-NOTE (open)` sweep will look for them): the `init/SKILL.md` DRIFT-GUARD playground-mirror note (origin `[ffr-1-1]`, Phase 7 / ffr-7-1); `[ffr-4-1]` -> ffr-7-1 (init must scaffold the `pages/`/`sections/`/`elements/` altitude structure); `[ffr-3-1]` -> ffr-6-1 (the four-file pin-artefact descriptions still name the rendered half `index.html`, not `index.astro` — deferred to Phase 6's design rework); and `[ffr-3-1]` -> ffr-9-2 (both governing specs carry stale "four source"/"Phase 7" prose outside their Data Models). Re-verify each against its origin session rather than paraphrasing.

## Status, routing, diagrams, commit

- **status**: `passed` if the evaluator returned pass; on failure honour `task_status_intent` (retry vs blocked) and increment `failure_count` with a `last_failure_reason`.
- **current_phase / next_task**: on pass, ffr-5-1 is done but Phase 5 is not complete until `ffr-5-review` runs — leave `current_phase` at 5 only if the task's phase exceeds it, and recompute `next_task` to `ffr-5-review` (its dep `ffr-5-1` now satisfied), per the priority order.
- **Diagrams**: ffr-5-1's `diagrams` array is empty — skip diagram evaluation (the flow diagrams are Phase 9 / ffr-9-1).
- **Commit message**: `[ffr-5-1]: refactor - Rewrite wireframe route to render neutral-token grayscale variants; retire page-scaffold.md`, deviation-noted, leaving the `Co-Authored-By` line as the literal `{orchestrator will substitute}` placeholder.

Write the process reflection to `handoffs/process-reflection-documentation.md` and return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
