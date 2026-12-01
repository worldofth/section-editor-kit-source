# Task Creation Result — ifm-7.6-review

## Task overview

ifm-7.6-review closes Phase 7.6 of `inactive-fields-and-migrations` — the post-`ifm-final` carve-out that added five coverage extensions for asymmetric gaps in the e2e migration test matrix. The review's job is to verify all five implementation tasks (ifm-7.6-1 through ifm-7.6-5) closed cleanly, with particular attention to two architecturally significant tasks (ifm-7.6-3 and ifm-7.6-5) that were framed with three-outcome categorisation and could have produced production fixes. The review uses the four-step review pipeline: review subagent produces report → human-decision gate captures verdicts across three decisions → review-fix subagent applies remediation if needed → documentation step records the outcome and advances `current_phase` to 999 + `next_task` to `ifm-final-2`.

The phase's closure flow is unusual because the spec was already closed once (original `ifm-final` ran 2026-05-19) and reopened the same day for Phase 7.6. After ifm-7.6-review closes, ifm-final-2 (Phase 999) needs to redo the closure move; ifm-final-2's folder hasn't been authored yet and is a subsequent create-next-task pass concern.

## Template catalogue patterns referenced

The four pipeline steps adapt their canonical templates:

- **`review/prompt.md`** adapts `templates/review/phase-review.md`. The three-section spine (Section 1 / 2 / 3) is preserved verbatim — phase-specific focus areas layer on top, NOT inside, per the canonical pattern (Phase 4's review prompt is the canonical worked example). Phase 7.6 specifies five appendices after Section 3 (A: Cross-Source Parity Audit, B: Architectural-Finding Integrity Audit, C: Live Regression Fixture Intactness, D: Deviation Budget Reconciliation, E: Coverage Matrix Completeness Verification) — Appendix E is new to Phase 7.6 because the phase explicitly closes a coverage matrix.
- **`review/human-decision.md`** adapts `templates/review/human-decision.md`. The three sequential decision gates (code findings, lessons, template catalogue) are preserved verbatim — phase-specific decision-context notes added at the bottom of each section but the gate structure unchanged.
- **`review/review-fix.md`** adapts `templates/review/review-fix.md`. Generic discipline applies; phase-specific notes cover cross-source parity fixes (byte-symmetry obligation), architectural-finding fix discipline for ifm-7.6-3 and ifm-7.6-5, live-fixture restoration if pollution surfaced, coverage matrix completeness re-authoring, and the explicit closure handoff to ifm-final-2 (which review-fix does NOT author).
- **`documentation/prompt.md`** adapts `templates/documentation/review.md`. The review variant's context fields (`review_handoff`, `human_decision_handoff`, optional `review_fix_handoff`, `task_status_intent`) are honoured; phase-closure invariants are spelled out (current_phase → 999, next_task → ifm-final-2 once that task's folder is authored).

## Validations rationale

The review task itself has `validations: []` — reviews don't run validations; the review subagent runs the validation commands listed in its prompt as part of the review report (Validation Results table per the spine's scaffold). Phase 7.6's review validates against the six commands: `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build:free`, `npm run build:premium`, `make test` (with Docker preflight).

The validation matrix in the review report records pass/fail per command at HEAD (post-Phase-7.6). Any red gate at this point is a Critical finding — phase closure cannot proceed with broken validations.

## Prompt design choices

The review prompt is optimised for four things:

1. **Coverage matrix completeness is first-class.** Appendix E enumerates the five cells the phase was carved to close and verifies per-cell assertion-presence + layer-count + verdict. This is the primary acceptance signal for Phase 7.6 — if any cell is PARTIAL or UNMET, the phase has not delivered its stated goal.

2. **Architectural-finding integrity gets explicit auditing.** Appendix B records outcome categorisation (A/B/C) for ifm-7.6-3 and ifm-7.6-5, then verifies any landed fix's byte-symmetry. The phase's two highest-risk tasks get the most structured review attention.

3. **Cross-source byte-symmetry is auditable matrix-style.** Appendix A formats the new fixture cases × runner (TS, PHP) as a matrix with per-cell verdict. Drift surfaces as a visible matrix asymmetry rather than buried in prose.

4. **Live regression fixture intactness is verified as a guardrail.** Phase 7.6 does NOT depend on the fixture, but Phase 7.5's load-bearing invariant (header-5.yaml + posts 222/224 + DO-NOT-REVERT bindings) must not have been broken by accident. Appendix C is a small but load-bearing check.

The human-decision prompt is the canonical three-gate scaffold with phase-specific decision-context notes. The phase-specific notes anticipate ifm-7.6-3's potential outcome-C escalation (FR-5 contract aspirational; fix scope exceeds Phase 7.6) and the corresponding BLOCK option.

The review-fix prompt extends the canonical template with phase-specific guidance on cross-source parity remediation (bind-mount sha256 re-verification), architectural-fix discipline (byte-symmetry with TS-side), live-fixture restoration steps, coverage-matrix re-authoring, and the explicit out-of-scope clause for ifm-final-2 authoring.

The documentation prompt is the canonical review-variant with explicit closure invariants: `current_phase` → 999, `next_task` → ifm-final-2, and explicit non-authoring of ifm-final-2's folder content.

## Concerns and risks

1. **Phase 7.6 closure depends on ifm-final-2's folder being authored in a subsequent create-next-task pass.** The documentation step sets `next_task: ifm-final-2` and `current_phase: 999`, but ifm-final-2's folder is empty until create-next-task runs again. This is intentional separation (folder authoring is a separate route), but the orchestration sequence is: Phase 7.6 closes → user invokes create-next-task → ifm-final-2 folder authored → user invokes work-next → ifm-final-2 runs → spec moves to completed.yaml. The documentation prompt names this sequence explicitly so the user knows what to do next.

2. **The review subagent's three-section spine compliance is load-bearing.** Per the canonical pattern (Phase 4's review prompt + the SKILL's "Review prompt structural integrity" audit dimension), the Output Format must preserve the three section headings verbatim and place phase-specific items as appendices after Section 3, NOT as peers of the three sections. Mitigation: the prompt explicitly names the appendix-after-spine pattern and reinforces "the three-section spine is NON-NEGOTIABLE" at the top.

3. **Appendix E is new and adds a fifth appendix to the Phase-Specific Analyses block.** Phase 7.5 had four appendices (A through D); Phase 7.6's coverage-matrix-completeness appendix is the new addition. The phase reviewer should verify the new appendix's verdict format is clear and actionable. If the matrix-completeness verdict becomes a recurring need across phases, consider promoting it to the canonical phase-review template in a future review-fix cycle (Section 3 recommendation candidate).

4. **Cross-source byte-symmetry verification depends on the docker stack being up.** The review subagent runs `make test` which requires Docker. If the stack is down at review time, the appendix A verdict can't be completed. Mitigation: the validation commands list includes `make up && make isAccessible` as preflight.

5. **ifm-7.6-3's potential outcome-C escalation could block the phase.** If both runners are broken on the FR-5 dotted-path-into-tabs contract and the fix scope exceeds Phase 7.6, the human-decision step should select BLOCK. The phase doesn't close until the fix lands either here or as a separate sub-task. The review prompt anticipates this branch in Decision 1's BLOCK section.

6. **Index-state drift between `folder:` and on-disk state.** Same pattern as all Phase 7.6 implementation tasks. Recommendation for the SKILL: clarify the "next phase to author" detection when `folder:` fields are pre-populated by lightweight create-tasks but folders are absent on disk. This is the third spec to surface this pattern (Phase 7.5 had it, Phase 7.6 has it for all six tasks); the SKILL drift is real and consistent.

7. **The phase's net-additive test-only framing may not hold if ifm-7.6-3 or ifm-7.6-5 surface production fixes.** The phase was scoped as test coverage extension, but two tasks could have produced architectural fixes. The review should explicitly acknowledge this in Section 1 Process Observations — the scope-adjustment was anticipated and the discipline (verification-first, then act) is the protective mechanism.
