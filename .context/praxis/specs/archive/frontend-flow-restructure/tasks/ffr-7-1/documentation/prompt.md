# Documentation — ffr-7-1

You are the documentation step for ffr-7-1. Follow
`.context/praxis/templates/documentation/deviation.md` for the full flow (progress
session, progress index, task status + index fields, deviation recording at task and
meta levels, diagram evaluation, commit message, process reflection, output). The notes
below are the task-specific specifics — they supplement the template, they do not replace
it.

Spec path: `.context/praxis/specs/frontend-flow-restructure`. Task: ffr-7-1, phase 7,
complexity 4hr. You do not modify source, run tests, or run git commands.

## Deviations to expect and record

This task settles latitude the plan deferred, so several deviations are pre-approved
(planner divergences, `budget_counted: false`) rather than runtime scope expansions.
Read the generator handoff's Deviations section and record each in the task's
`deviations` array AND the meta counter (only `budget_counted: true` entries increment
`meta.deviation_tracking.current_count`). The pre-approved-at-task-creation set:

- Frontmatter `description` rewrite (authorised override of praxis-route-update.md's
  no-frontmatter rule; substrate changed) — `pre_approved: true`, `budget_counted: false`.
- File-count reshaping of the inline mirror set (retired 5-file `.html`/Vite set →
  the Astro set: `.astro` placeholder + `PlaceholderCard.astro` + `astro.config.mjs` +
  `playground.css` + `determinism.css` + nav generator + `.gitignore`) — `pre_approved: true`,
  `budget_counted: false`.
- Deletion of the inert `playground/vite.config.ts` + its stale drift-guard (human-approved
  at task creation) — `pre_approved: true`, `budget_counted: false`.
- Acceptance of the unstyled `dist/index.html` as a standing deviation, styled shell
  deferred to Phase 8 (human-approved) — `pre_approved: true`, `budget_counted: false`.
- Altitude collection-folder scaffold shape (`pages/`/`sections/`/`elements/` replacing
  flat `wireframes/`/`library/`) — `pre_approved: true`, `budget_counted: false`.

Any runtime divergence the generator discovered beyond these gets recorded with
`pre_approved: false` and `budget_counted: true`.

## Coordination-note closures (Step 3b carry-forward register)

ffr-7-1 CLOSES two standing coordination notes that lived in
`scripts/generate-playground-nav.mjs`. Record both closures per the template's Step 3b —
emit the `(closed: …)` lines in the progress session's `### Coordination Notes` heading:

```
COORDINATION-NOTE (closed: ffr-7-1): [ffr-1-2] scripts/generate-playground-nav.mjs — init/SKILL.md mirror described the retired plain-Vite model (resolved: Phase 7 lockstep update reworked the mirror to the Astro build-then-serve model)
COORDINATION-NOTE (closed: ffr-7-1): [ffr-7-1] scripts/generate-playground-nav.mjs — unstyled dist/index.html styled-shell decision (resolved: accepted unstyled index as a standing deviation; styled shell deferred to Phase 8/library if reframed as a browse surface)
```

Preserve each origin tag (`[ffr-1-2]`, `[ffr-7-1]`) and reproduce the drift description
from the origin faithfully — do not paraphrase into a different note (per the template's
Carry-Forward Integrity Check).

## Assumption Validation Log (Step 3a)

Read `spec.md` and confirm the `Assumption Validation Log` section. No AVL row is scoped
to Phase 7 (A1–A6 close in Phases 1/2/3/5). Record the explicit "no row closes this
phase" disposition — state which rows were reviewed and that Phase 7's init rework adds no
evidence toward any assumption's validation method. Do NOT record a false absence claim.

## Bookkeeping

- `diagrams: []` for ffr-7-1 — skip the diagram evaluation step (Step 5).
- `current_phase`: leave at 7 (the phase of `next_task`; ffr-7-review is next and is in
  Phase 7).
- `next_task`: compute per the priority order — after ffr-7-1 passes, the next pending
  task whose dependencies are satisfied is `ffr-7-review` (depends on ffr-7-1).
- Commit message: `[ffr-7-1]: refactor - Rework init route for Astro playground + altitude
  scaffold; relock inline infra mirrors` (adjust to fit under 72 chars on line 1). Note
  the deviations and the two coordination-note closures in the body. Leave the
  Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

Write the process reflection to `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md`, and return the
documentation-result handoff per
`.context/praxis/templates/handoff/documentation-result.md`.
