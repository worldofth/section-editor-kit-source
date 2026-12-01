# Review Result — cg-1-review (Phase 1: Enablement)

## Recommendation: REQUEST_CHANGES

Full report: `.context/praxis/specs/content-generation/reviews/phase-1-review.md`

## Verdict rationale

The Phase 1 enablement work (cg-1-1 schema/template substrate; cg-1-2 work-next main-thread branch +
two diagrams) is sound and APPROVE-grade on code quality: no Critical or High findings, the
inert-by-default invariant holds by construction, cross-source flag parity is byte-clean, and the
deterministic/dynamic separation is legible in prose and diagrams. REQUEST_CHANGES is issued only
because the phase's own acceptance criterion (A1) requires a spec.md bookkeeping edit that has not
yet landed, plus three Low precision touch-ups best fixed in the same review-fix pass.

## Findings summary

| ID | Severity | Summary |
|----|----------|---------|
| M1 | Medium | spec.md AVL row A1 still `Pending`; reality-test MET this review → advance to `Confirmed` + flip the open coordination-note token to `(closed: cg-1-review)` |
| L1 | Low | work-next `#### E` does not route `type: orchestrator` (schema documents it; inert today — no work-next consumer — but a forward-completeness gap) |
| L2 | Low | work-next/SKILL.md line 8 role statement still says every step is subagent-dispatched; imprecise for main-thread steps (carried unfixed from cg-1-2 evaluator) |
| L3 | Low | "What You Do NOT Do" line 334 absolute in mild tension with E.2 co-authoring's orchestrator-acts step; cold-read pre-flight did not cover this section |

Counts: 0 Critical, 0 High, 1 Medium, 3 Low.

## A1 Inert-Default Reality-Test (Appendix A)

**Verdict: MET.** Analysis of the authored control flow against both legs:
- **Leg 1 (no-pause):** an unflagged pipeline (no `type` field) routes every step to E.1
  (autonomous dispatch, prior content verbatim); no main-thread pause; behaviour identical to
  pre-cg-1-2 work-next. MET.
- **Leg 2 (pause-and-loop):** a `type: co-authoring` step routes to E.2 — present → wait → act →
  repeat on `decisions.continue` → resume on `decisions.satisfied`; does not increment the
  three-failures counter; framed as an in-pipeline stopper, not a pre-dispatch pause. MET.

Because the test passes and the A1 row is still Pending, the row update is raised as M1.

## Cross-Source Flag Parity Audit (Appendix B)

**Verdict: PASS.** Greps re-run independently (not trusting the task evaluators). `co-authoring`
(hyphenated) is byte-identical across all five surfaces — task-folder-schema.md,
co-authoring-pipeline.yaml, work-next/SKILL.md, orchestrator-control-flow.md,
task-execution-pipeline.md — with consistent documented semantics. Zero underscore/rename drift in
any deliverable (the only `co_authoring`/`coauthoring` hits are the anti-drift grep pattern inside
cg-1-2's evaluator handoff prose, not usage). Reciprocal canonical-source pin present in
task-folder-schema.md and co-authoring-pipeline.yaml.

## Section 2 (Lessons) — key point

`deterministic-dispatch-vs-dynamic-execution` (w3) was applied on a stretched axis (autonomous
subagent dispatch vs main-thread execution) rather than its literal summary (slash-command vs
route-file). Recommended: broaden the summary to generalise the dispatch/execution boundary; no
weight change. `cross-source-schema-parity` (w5) applied cleanly as its first prose+YAML+diagram
(non-code) demonstration; no change needed. No new lessons, no deprecations.

## Section 3 (Templates) — key point

`generator/praxis-route-update.md` was the advisory template for both tasks but needed a
combine-and-strip customisation for cg-1-1 (deliverables were a schema doc + template YAML, not a
SKILL.md). Recommendation 1 (medium): factor a `praxis-reference-or-template-authoring` variant.
Recommendations 2–3 (low): extend the cold-read grep for main-thread-execution edits; add a
"check parse failure against pre-edit HEAD" Mermaid instruction.

## Coordination-note disposition

The single open note (`[cg-1-2] Assumption A1 reality-test execution`, session-002.md line 83) is
dispositioned via **route-as-finding (M1)**: the reality-test was executed here (MET); the spec.md
A1 update + note-flip are coupled into M1 and routed to review-fix, which flips the token on
landing. Not silently carried, not prematurely self-edited by the reviewer.

## Next action

Present findings at the cg-1-review human-decision gate (APPROVE / REQUEST_CHANGES / REDO). On
REQUEST_CHANGES acceptance, run review-fix scoped to M1 + L1 + L2 + L3 (all small markdown edits; no
execution-logic changes). Per repo convention, do not pre-apply these edits or update tasks/index.yaml
before the human-decision gate resolves.
