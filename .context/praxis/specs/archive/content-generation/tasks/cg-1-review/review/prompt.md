# Review — cg-1-review: Phase 1 (Enablement)

You are conducting the single-phase review for Phase 1 (Enablement) of the content-generation spec. This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — read that template in full and follow its methodology, its Context Loading Procedure, its severity scheme, and especially its three-section-spine Output Format. This prompt only adds Phase-1-specific focus and one phase-specific appendix; it does NOT restate the report shape the base template already prescribes.

Spec: `content-generation`. Spec path: `.context/praxis/specs/content-generation`. Phase: 1. Phase title: Enablement.

## Phase 1 scope

Two implementation tasks are under review:

- **cg-1-1** — added the step-type / co-authoring-pause field to `.frameworks/praxis/references/task-folder-schema.md` and authored `.context/praxis/templates/base/co-authoring-pipeline.yaml` in the `type:`/`decisions:` dialect. It also resolved the spec's deliberately-open flag name/semantics.
- **cg-1-2** — added the main-thread execution branch for flagged co-authoring/pause steps to `.frameworks/praxis/routes/work-next/SKILL.md` and updated the two framework diagrams (`orchestrator-control-flow.md`, `task-execution-pipeline.md`). Carries the A1 reality-test.

Read both tasks' `task-creation-result.md`, generator/evaluator handoffs, and progress sessions per the base template's Context Loading Procedure.

## Phase-1-specific focus areas (layer these into the standard dimensions and the appendix)

These are what to prioritise reviewing; route findings into Section 1 (code/content findings), Section 2 (lessons), or Section 3 (templates) as the base template's spine dictates — do NOT create competing top-level sections.

- **Inert-by-default (A1) — the load-bearing invariant.** The entire spec rests on the flag being inert by default: an unflagged step must behave exactly as it did before cg-1-2. Verify by construction that work-next's autonomous subagent-dispatch path is entered for the flag's absence with zero behavioural change, the flat `pipeline:` dialect reader is untouched, and neither the never-pause-between-tasks discipline nor the `requires_human_review` post-hoc discipline was weakened. This also gets a behavioural reality-test in the appendix.
- **Cross-source flag parity.** The step-type/flag name spans five Phase-1 surfaces: `task-folder-schema.md`, `co-authoring-pipeline.yaml`, `work-next/SKILL.md`, and the two diagrams. Confirm byte-identical spelling and consistent documented semantics across all five, and that a canonical-source pin exists. This is the appendix's second audit.
- **Dialect correctness.** `co-authoring-pipeline.yaml` uses the richer `type:`/`decisions:` dialect (not the flat one), and the schema doc's new field coexists with the existing name-convention recognition of human-decision steps.
- **Deterministic dispatch vs dynamic execution** (prescribed lesson on both tasks) — confirm the two modes are cleanly separated in prose and diagrams, additively.
- **Cross-source-schema-parity** (prescribed lesson on both tasks) — assess in Section 2 whether the discipline was applied and whether any weight/summary evolution is warranted given this is its first application to a five-surface praxis-orchestration flag.

## Phase 1-Specific Analyses (appendix — after Section 3, before the Recommendation)

Add a single `## Phase 1-Specific Analyses` header after Section 3 and before the final `## Recommendation`, containing two appendices. This follows the base template's appendix pattern (phase-specific verifications the spine alone does not surface); do not let them balloon into pseudo-spine sections.

### Appendix A — A1 Inert-Default Reality-Test (main-thread behavioural gate)

This is the behavioural proof cg-1-2's subagent evaluator could not run (per lesson `conversational-skill-validation-discipline`, a main-thread conversational SKILL must be validated main-thread). cg-1-2's generator handoff hands forward a concrete reality-test procedure — read it and run it here in the main conversation thread:

1. **No-pause case**: confirm that an existing standard-pipeline task (an unflagged pipeline — any `standard-pipeline.yaml`-shaped task in this or another spec) would run through work-next with no behavioural change and no pause. Walk the edited work-next `#### E` and Continuation Logic prose against a concrete unflagged step and confirm the autonomous dispatch path is taken unchanged.
2. **Pause-and-loop case**: confirm that a step carrying the co-authoring/pause flag would (per the edited SKILL prose) run main-thread — present its surface, wait for the human, loop on the human's decisions, and resume the normal step march on satisfaction.
3. Record the verdict as MET / UNMET for the A1 acceptance criterion. Do NOT fabricate a transcript; this is an analysis of the authored control flow against the two cases, run with the human present at the human-decision step. If the human-decision step chooses to drive a live end-to-end exercise, record its outcome here.

The AVL row A1 in `spec.md` should be advanced to Confirmed (or Refined/Challenged) based on this appendix's verdict — flag the row update as a Section 1 finding if the reality-test passes and the row is still Pending.

### Appendix B — Cross-Source Flag Parity Audit

Independently (do not trust the task evaluators' greps — re-run them) grep the resolved flag/step-type name across all five Phase-1 surfaces and present a per-file verdict table (File | Flag name present? | Spelling match? | Semantics consistent? | Verdict). Confirm the canonical-source pin exists in `task-folder-schema.md`. Any drift is a High finding routed to Section 1; a missing pin is a Medium.

## Recommendation

Close with the base template's `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`. Save the report to `.context/praxis/specs/content-generation/reviews/phase-1-review.md` (per the base template's Output Format).
