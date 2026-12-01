# Documentation — ffr-8-1

You are the documentation step for ffr-8-1. Follow
`.context/praxis/templates/documentation/deviation.md` for the full flow (progress session,
progress index, task status + index fields, deviation recording at task and meta levels, the
Assumption Validation Log audit, the coordination-note carry-forward register, diagram
evaluation, commit message, process reflection, output). The notes below are the task-specific
specifics — they supplement the template, they do not replace it.

Spec path: `.context/praxis/specs/frontend-flow-restructure`. Task: ffr-8-1, phase 8,
complexity 2hr. You do not modify source, run tests, or run git commands.

## Deviations to expect and record

The generator settles latitude the plan deferred, so its deviations are pre-approved planner
divergences (`pre_approved: true`, `budget_counted: false`) rather than runtime scope
expansions. Read the generator handoff's Deviations section and record each in the task's
`deviations` array. The expected pre-approved-at-task-creation set:

- The v1 depth of reference-mechanism surfacing (how much of the `child-references` composition
  the browse names, short of a rich graph-browse UI) — `pre_approved: true`, `budget_counted: false`.
- The exact deferral phrasing for the rich browse-across-altitudes UI — `pre_approved: true`,
  `budget_counted: false`.

Any runtime divergence the generator discovered beyond these (e.g., the live `design/SKILL.md`
write paths differing from the anchors file) gets recorded with `pre_approved: false` and
`budget_counted: true`. Run the mechanical task-level-array-population check from the template
(`rg '^\s*deviations: \[\]' tasks/index.yaml` — confirm ffr-8-1 is NOT in the output).

## Coordination-note closure (Step 3b carry-forward register)

ffr-8-1 CLOSES the standing `[ffr-6-1]` note that lived open since Phase 6. **Reproduce the
VERBATIM origin line — do not paraphrase.** The authoritative origin text lives in
`progress/session-017.md` line 60 (the ffr-6-1 session's `### Coordination Notes` heading); read
it there and flip the state token to `(closed: ffr-8-1)`, converting only the trailing
`(deferred: …)` clause to a `(resolved: …)` clause and preserving the origin tag `[ffr-6-1]`, the
file path, and the drift description verbatim (Carry-Forward Integrity Check — a re-worded
closure is the exact `ffr-3-review` M1 failure shape). The verbatim origin reads:

```
COORDINATION-NOTE (open): [ffr-6-1] .frameworks/frontend/routes/library/SKILL.md — still READS pins from the flat library/{pin-id}/ location, but design now WRITES them into the altitude-keyed design/ folders (pages/{page}/design/{pin-id}/ etc.); ffr-6-1 reconciled library's rendered-half naming in-scope but deliberately did NOT rework its read-location (deferred: library's graph-aware read-location rework is Phase 8 / ffr-8-1's to do)
```

Emit its closed conversion in the progress session's `### Coordination Notes` heading — token
flipped, description preserved verbatim, only the trailing `(deferred: …)` clause replaced by a
`(resolved: …)` clause:

```
COORDINATION-NOTE (closed: ffr-8-1): [ffr-6-1] .frameworks/frontend/routes/library/SKILL.md — still READS pins from the flat library/{pin-id}/ location, but design now WRITES them into the altitude-keyed design/ folders (pages/{page}/design/{pin-id}/ etc.); ffr-6-1 reconciled library's rendered-half naming in-scope but deliberately did NOT rework its read-location (resolved: library's read-location reconciled to the altitude-keyed design/ folders; library is now graph-aware)
```

Confirm the resolution against the live file — run
`rg -n -F 'library/{pin-id}' .frameworks/frontend/routes/library/SKILL.md` and verify the flat
pin-read location no longer resolves as a live read (a surviving historical/retired-model
mention is acceptable; a live pin-read reference is not). Run the open-note sweep
(`rg -n 'COORDINATION-NOTE \(open\)'` across the spec's progress + tasks) and confirm no other
note was left open by this task.

## Assumption Validation Log (Step 3a) — CLOSES A5

Read `spec.md` and confirm the `Assumption Validation Log` section (it uses a level-3
`### Assumption Validation Log` heading — grep with a plain substring match, not a `^## ` anchor).
Row **A5** ("A light v1 `library` — reference mechanism ships; rich graph-browse deferred — is
acceptable") is scoped to Phase 8 and this task closes it. Perform the Edit on `spec.md`:

- `Current Status`: `Assumed (high confidence)` → `Confirmed`.
- `Validated When`: `Phase 8 (ffr-8-1)`.
- `Validation Method`: the concrete evidence — library's read-location reconciled from flat
  `library/{pin-id}/` to the altitude-keyed `pages|sections|elements /design/{pin-id}/` globs;
  the reference mechanism (`child-references`) surfaced in the browse; the rich
  browse-across-altitudes UI explicitly logged as deferred in the SKILL's Boundaries /
  Does-NOT-Do section.
- `Outcome`: one sentence confirming the light v1 (reference mechanism ships, rich browse
  deferred) is the acceptable shape, grounded in the deferral log now durable in the SKILL.

After the edit, run the mandatory post-audit verification: `git diff -- spec.md` must show a
concrete non-empty hunk against the A5 row. If it does not, the Edit did not land — perform it
before declaring Step 3a complete. Record which other rows were reviewed and left as-is (A1–A4,
A6 closed in earlier phases; nothing else changes this phase).

## Bookkeeping

- `diagrams: []` for ffr-8-1 — skip the diagram evaluation step.
- `current_phase`: leave at 8 (the phase of `next_task`; ffr-8-2 is next and is in Phase 8).
- `next_task`: compute per the priority order — after ffr-8-1 passes, the next pending task
  whose dependencies are satisfied is `ffr-8-2` (depends on ffr-8-1).
- Commit type: `docs` (markdown SKILL edit, no production code). Commit message first line
  under 72 chars, e.g. `[ffr-8-1]: docs - Make library route graph-aware (v1); read altitude pins`.
  Note in the body the read-location reconciliation, the A5 closure, and the `[ffr-6-1]` note
  closure. Leave the Co-Authored-By line as the literal `{orchestrator will substitute}`
  placeholder.

Write the process reflection to `handoffs/process-reflection-documentation.md` per
`.context/praxis/templates/handoff/process-reflection.md`, and return the documentation-result
handoff per `.context/praxis/templates/handoff/documentation-result.md`.
