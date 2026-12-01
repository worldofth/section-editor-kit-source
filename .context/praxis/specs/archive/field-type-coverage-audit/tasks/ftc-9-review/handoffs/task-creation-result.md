# Task Creation Result — ftc-9-review

## Task overview

ftc-9-review is the Phase 9 review task — a four-step review pipeline (review → human-decision → review-fix → documentation) that closes Phase 9 of the field-type-coverage-audit spec. Phase 9 has a single implementation task (ftc-9-1) whose deliverable is one new Playwright spot-check spec that regression-pins ftc-7-1's removal of the empty-search length-gate from `usePostSearch` and `useUserSearch`. The review's load-bearing concern is the Regression-Net Invariant Verification — the empirical revert+rebuild+dispatch+restore cycle the evaluator runs against the spec to confirm it FAILS under the reverted-fix state and PASSES under the restored-fix state. A PASS verdict on that appendix is the closure check for Phase 9.

## Template catalogue patterns referenced

The review prompt adapts `.context/praxis/templates/review/phase-review.md` preserving the three-section spine verbatim (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) with their prescribed sub-headers. Six phase-specific focus areas (F1 regression-net invariant, F2 multi-layer assertion shape, F3 fixture isolation, F4 cross-source schema parity, F5 test-failures-never-out-of-scope, F6 live-vs-synthetic browser-gate) layer above/below Section 1's findings, not as parallel top-level sections. One phase-specific appendix (Appendix A — Regression-Net Invariant Verification Audit) follows Section 3 and precedes the `## Recommendation` block, mirroring the appendix pattern documented in the master template's "Phase-Specific Adaptation" section and exemplified in this spec's recent Phase 7.5 and Phase 8 reviews.

The human-decision prompt adapts `.context/praxis/templates/review/human-decision.md` with the three-gate structure preserved verbatim. Phase 9-specific framing in each decision's body highlights the signals to weigh: Appendix A verdict for Decision 1, the `playwright-spec-multi-layer-assertion-shape` weight-bump candidate for Decision 2, and the `generator/playwright-regression-pin.md` template candidate for Decision 3.

The review-fix prompt adapts `.context/praxis/templates/review/review-fix.md` with Phase 9-specific remediation categories: inline edits to the single deliverable spec file are the default surface; handoff updates for missing audit-trail rationale; task-creation for findings that require a follow-up phase (e.g., Appendix A FAIL verdict requiring spec re-authoring; template-catalogue approvals at Decision 3). A re-verification of the Regression-Net Invariant (the same revert+rebuild+dispatch+restore cycle) is required if remediation touches Layer 1 / Layer 2 assertion shape.

The documentation prompt adapts `.context/praxis/templates/documentation/review.md` with Phase 9-specific session-content guidance (lead with the Appendix A verdict), Assumption Validation Log audit framing (A1 + A2 are already Confirmed in Phase 7 — Phase 9 corroborates them via the regression-net; one potential new A-row A8 captures the synthetic-Playwright-is-sufficient claim if Appendix A verdict is PASS), and commit-type pinning to `review`.

## Validations rationale

The task's validations array is `[]` — review tasks have no automated validation gates. The review's mechanical surface IS the review report + the human's three decisions; the validation discipline is the review prompt's "Running Validation" step (run the canonical commands at review time as part of the review evidence collection) plus the Regression-Net Invariant Verification dispatch the evaluator already captured during ftc-9-1's evaluator phase.

## Prompt design choices

The four prompts (review, human-decision, review-fix, documentation) are optimised for a reviewer agent + a human + a remediator agent + a documentation agent who collectively need to:

1. Confirm Phase 9's load-bearing concern (the regression-net works as designed) via independent verification of the evaluator's evidence — Appendix A in the review prompt is the structural device.
2. Surface multi-layer shape gaps, fixture-isolation discipline drift, and apiFetch rejection-shape gaps as Section 1 findings — these are the six Focus areas (F2 through F6).
3. Present three decisions cleanly via the standard three-gate human-decision flow with Phase 9-specific signals annotated.
4. Remediate findings inline within the single spec file (the most common path) OR route to a follow-up task (rare; Appendix A FAIL is the main case).
5. Close out via a `type: review` or `type: review-fix` progress session, lead with the Appendix A verdict, and propose A8 if Appendix A verdict is PASS.

The in-spec worked exemplar named in the review prompt is the most recent Phase review in this spec (`phase-8-review.md` or earlier) — this lets the reviewer mirror the project's local review style rather than re-deriving format from the template.

No static context files are placed in the review task folder. The reviewer reads spec.md + project-plan.md + the ftc-9-1 deliverable + the ftc-9-1 generator-result + evaluator-result handoffs at runtime; the prompts themselves carry the Phase 9-specific signals. This matches the spec's other review tasks (`ftc-1-review` through `ftc-8-review`) — none of them ship static context files.

## Concerns and risks

The single load-bearing risk is whether the evaluator's Regression-Net Invariant Verification phase actually runs cleanly during ftc-9-1's execution. If the evaluator skips the empirical revert+rebuild+dispatch+restore cycle (e.g., due to time pressure, sandbox limits on `git checkout --`, or misreading the prompt), Appendix A will reach NOT RUN and the review verdict will be REQUEST_CHANGES at minimum. The risk is mitigated by:

- ftc-9-1's evaluator prompt names the verification phase explicitly with step-by-step commands, including the three asset-hash captures.
- The review prompt's Focus area F1 surfaces "did NOT run" as a Critical finding — the reviewer cannot silently let it pass.
- The human-decision prompt's Decision 1 framing highlights Appendix A verdict as the primary signal.

A secondary concern is the volume of phase-specific signals (six Focus areas) for a single-task phase. The review's findings count is likely to be small (one or two Mediums about Layer 1 shape; possibly a Low about timestamp-suffix discipline); the structure may feel heavy for the deliverable's scope. This is acceptable — the spine is non-negotiable and the appendix is the load-bearing close-the-loop. The review prompt's specification length is bounded by the master template's discipline rather than the deliverable's scope.

A third concern: the template-catalogue recommendations at Decision 3 (potentially a new `generator/playwright-regression-pin.md` pattern) may produce a praxis-infrastructure carry-forward task. This is documented as a route in the review-fix prompt (task-creation, not inline). No concerns about the task's validation coverage — review tasks correctly have empty validations arrays.
