# Documentation — fr-2-2: Navigation device

You are the documentation step for fr-2-2. Follow `.context/praxis/templates/documentation/deviation.md`
in full — the deviation variant is used because the nav-shell generator carries design latitude (the
generation approach, the determinism mechanism) and A3 is under reality-test this phase. If the
generator reports no divergence, record the "no deviation" disposition explicitly.

You do not modify source, run tests, make implementation decisions, or run any git state-changing
command. Read-only git is encouraged to ground the session. The orchestrator commits after you return.

Key points for this task:

- **Spec path**: `.context/praxis/specs/frontend-framework`. `task_id`: `fr-2-2`. Phase: 2.
- **Progress session**: write `progress/session-{NNN}.md` (`last_session + 1`, zero-padded) FIRST,
  then Edit `progress/index.yaml`. New/changed `playground/` files may be untracked — enumerate from
  `git status`, not `git diff` alone.
- **Deviation recording**: record the nav-generation approach and the determinism mechanism as design
  resolutions (`pre_approved: true, budget_counted: false` with a rationale — the plan and spec left
  the nav/determinism shape to the generator). Record any genuine runtime course-correction as
  `pre_approved: false, budget_counted: true`. Update `meta.deviation_tracking` by the count of
  `budget_counted: true` entries only; run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml`
  check to confirm the fr-2-2 array is populated if the meta counter moved.
- **Assumption Validation Log audit**: confirm the AVL is present (rows A1–A7). fr-2-2 is the surface
  that first exercises **A3** (one generated nav index serves both human roaming and agent-browser
  determinism). Record the disposition: fr-2-2's dual-path browser road-test is contributing evidence
  for A3, but the Phase 2 headline AVL rows (A3, and A6 the port hypothesis) are formally closed at the
  fr-2-review gate per the spec's Review Triggers — so state that A3's evidence is now on the record and
  the row's status change is deferred to fr-2-review, rather than flipping it here. Do not flip a row
  unless the evidence unambiguously closes it; if you edit any row, run the mandatory
  `git diff -- spec.md` verification.
- **Commit message**: `[fr-2-2]: <type> - <summary>`. The nav device is net-new dev-only tooling with
  no production-code or test change, so `chore` is the correct type. First line under 72 chars; leave
  `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.
- **Diagrams**: fr-2-2's `diagrams` array is empty — skip the diagram step.

Write a process reflection to `handoffs/process-reflection-documentation.md` and return your results in
the documentation-result handoff format.
