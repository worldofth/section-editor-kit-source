# Documentation — ffr-8-2

You are the documentation step for ffr-8-2. Follow
`.context/praxis/templates/documentation/deviation.md` for the full flow (progress session,
progress index, task status + index fields, deviation recording at task and meta levels, the
Assumption Validation Log audit, the coordination-note carry-forward register, diagram
evaluation, commit message, process reflection, output). The notes below are the task-specific
specifics — they supplement the template, they do not replace it.

Spec path: `.context/praxis/specs/frontend-flow-restructure`. Task: ffr-8-2, phase 8,
complexity 1hr. You do not modify source, run tests, or run git commands.

## Deviations to expect and record

Read the generator handoff's Deviations section and record each in the task's `deviations` array.
The expected pre-approved-at-task-creation set (`pre_approved: true`, `budget_counted: false`):

- The bundled Pre-init Refusal stale-folder fix (repointing the retired `wireframes/`/`library/`
  recovery text to the `pages/`/`sections/`/`elements/` altitude structure) — beyond the literal
  "page ids key pages/{page}/" scope, but squarely part of reconciling sitemap to the altitude
  structure, approved at task creation.
- Any page-id-keying language the plan left unlocked (the exact wording binding the `page` id to
  the altitude `pages/{page}/` directory).

Any runtime divergence beyond these gets `pre_approved: false`, `budget_counted: true`. Run the
mechanical task-level-array-population check from the template
(`rg '^\s*deviations: \[\]' tasks/index.yaml` — confirm ffr-8-2 is NOT in the output).

## Coordination-note carry-forward register (Step 3b)

ffr-8-2 defers one out-of-scope drift: `routes.md`'s `init` catalogue entry still names the
retired flat `wireframes/`/`library/` folders, but `routes.md` is outside this task's
sitemap-only edit boundary. Emit the open line in the progress session's `### Coordination Notes`
heading (and surface it in the documentation-result handoff):

```
COORDINATION-NOTE (open): [ffr-8-2] .frameworks/frontend/routes.md — the init catalogue entry still names the retired flat "wireframes, library" per-target directories instead of the pages/sections/elements altitude collection folders ffr-7-1 scaffolds (deferred: routes.md is outside this task's sitemap-only edit scope; belongs to Phase 9 cross-spec/diagram reconciliation)
```

Before writing it, run the Carry-Forward Integrity Check: confirm the named file actually carries
the drift — `rg -n -F 'wireframes, library' .frameworks/frontend/routes.md` (or the live phrasing)
should return a hit. Then run the open-note sweep (`rg -n 'COORDINATION-NOTE \(open\)'` across the
spec's progress + tasks) and confirm no other note was left open by this task, and that ffr-8-1's
`[ffr-6-1]` note reads `(closed: ffr-8-1 …)` from its own documentation step (do not re-open it).

## Assumption Validation Log (Step 3a) — no row closes this phase

Read `spec.md` and confirm the `Assumption Validation Log` section (level-3
`### Assumption Validation Log` heading — grep with a plain substring match, not a `^## ` anchor).
Do NOT skip this step on an unverified absence claim. Row **A5** is the only Phase-8-scoped row
and it is closed by **ffr-8-1**, not this task — ffr-8-2 (a sitemap keying touch-up) adds no
assumption evidence. Record the explicit "no row closes this phase" disposition: state which rows
were reviewed (A1–A6, all now Confirmed in their scoped phases; A5 closed by ffr-8-1) and that
ffr-8-2 changes no row. Do NOT record a false absence claim, and do NOT re-close A5.

## Bookkeeping

- `diagrams: []` for ffr-8-2 — skip the diagram evaluation step.
- `current_phase`: leave at 8 (the phase of `next_task`; ffr-8-review is next and is in Phase 8).
- `next_task`: compute per the priority order — after ffr-8-2 passes, the next pending task whose
  dependencies are satisfied is `ffr-8-review` (depends on ffr-8-1 + ffr-8-2, both passed).
- Commit type: `docs` (markdown SKILL edit). Commit message first line under 72 chars, e.g.
  `[ffr-8-2]: docs - Key sitemap page ids to altitude pages/{page}/ dirs`. Note in the body the
  page-id-keying extension, the bundled Pre-init Refusal stale-folder fix, and the deferred
  routes.md coordination note. Leave the Co-Authored-By line as the literal
  `{orchestrator will substitute}` placeholder.

Write the process reflection to `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md`, and return the documentation-result
handoff per `.context/praxis/templates/handoff/documentation-result.md`.
