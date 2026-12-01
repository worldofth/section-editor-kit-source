# Task Creation Result — e2e-7.5-review

## Task overview

Task e2e-7.5-review — "Phase 7.5 review — chain-coverage gap closure + A10 validation" — is the final task of Phase 7.5 and the structural conclusion of the chain-coverage gap closure phase. Its concrete deliverable is a phase review report at `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md` produced by the review step, plus optional review-fix remediation, plus a progress session and task-status update written by the documentation step.

The task uses the **review pipeline** (not the standard pipeline) — four ordered steps: review (opus) → human-decision (main thread, no model) → review-fix (opus, conditional on REQUEST_CHANGES) → documentation (haiku, always runs). This shape differs structurally from the implementation tasks in Phase 7.5 (e2e-7.5-1 through e2e-7.5-6, all standard pipeline) because phase boundaries gate human judgement: the review surfaces findings + lesson + template recommendations, the human decides scope, the review-fix executes (or task-creates), and the documentation step closes out.

The task exists because Phase 7.5 is the closure phase for Phase 7's MISSED A10 verdict and its five findings (C1 + C2 + H1 + H2 + M2). The implementation tasks (1 through 6) execute the closure work; this review task validates that the work landed cleanly, surfaces any residual findings (lesson capture, template catalogue evolution), and gates Phase 7.5's transition into Phase 8 via the human-decision step's APPROVE / REQUEST_CHANGES / BLOCK decision. Without this review, Phase 7.5 cannot conclude — the closure work would land but its quality would be unassessed and any residual findings would silently slip into Phase 8.

The review prompt's load-bearing structural decision is the **Phase 7.5-Specific Analyses appendix**. Per `phase-review.md`'s "Phase-specific output requirements layer on top of the spine, never under it" guidance (canonical worked example: Phase 4's review prompt), the appendix layers Phase-specific analyses (Chain-Coverage Closure Verification, A10 Validation Outcome, Cross-Task Coordination Audit, Kitchen-Sink Growth Analysis) AFTER Section 3 (Template Catalogue Recommendations) and BEFORE the Recommendation. The three-section spine is preserved verbatim; the appendix is a peer of the Recommendation, not a peer of the spine.

## Template catalogue patterns referenced

The review step prompt adapts **`templates/review/phase-review.md`** verbatim with the Phase-specific appendix layered on top per the parent template's structural-spine discipline. The adaptation:

- Preserves the three-section spine ("Section 1: Code Findings", "Section 2: Lesson Recommendations", "Section 3: Template Catalogue Recommendations") with the equal-prominence framing intact.
- Adds the Phase-7.5-Specific Analyses appendix AFTER Section 3 and BEFORE the Recommendation, comprising four sub-sections:
  - Chain-Coverage Closure Verification: trace each Phase 7 finding (C1, C2, H1, H2, M2) to its Phase 7.5 closure task and verify closure landed.
  - A10 Validation Outcome: cite the audit re-run's verdict and the spec.md A10 edit; flag inconsistency.
  - Cross-Task Coordination Audit: verify dependency assumptions held across all six implementation tasks.
  - Kitchen-Sink Growth Analysis: pre-Phase-7.5 baseline vs post-close metrics.
- Adds a Phase-7.5-specific kitchen-sink dispatch as a validation surface (per the parent's Running Validation section).
- Adds a Phase-7.5-specific Recommendation discriminator (APPROVE if A10=CAUGHT + closures clean; REQUEST_CHANGES if A10=PARTIALLY CAUGHT or weak closures; BLOCK if A10=MISSED or Critical findings).

The human-decision step prompt adapts `templates/review/human-decision.md`. The adaptation:

- Preserves the three-decision-gate structure (Decision 1: code findings; Decision 2: lessons; Decision 3: template catalogue).
- Adds Phase-7.5-specific framing for Decision 1: the A10 verdict explicitly informs the APPROVE / REQUEST_CHANGES / BLOCK choice. CAUGHT → APPROVE natural; PARTIALLY CAUGHT → REQUEST_CHANGES natural; MISSED → BLOCK natural.
- Adds Phase-7.5-specific lesson candidates (deliberate-regression-audit-rerun-after-closure, factory-vs-singleton-binding-distinguisher) and template candidates (playwright-deliberate-regression-audit-rerun, static-context-design-for-phase-closure) for Decisions 2 and 3 to consider.

The review-fix step prompt adapts `templates/review/review-fix.md` minimally. The semantic-drift acknowledgment from create-next-task's SKILL.md is honoured — the review-fix step reads the human-decision handoff and applies the recorded scoping rather than re-asking the human. Phase-7.5-specific adaptations note the routing patterns for A10-related findings (PARTIALLY CAUGHT or MISSED outcomes route to Phase 7.6 sub-phase or Phase 8 task per the gap's interdependence).

The documentation step prompt uses `templates/documentation/review.md` as the standard variant for review tasks. The Phase 7.5-specific framing in the session is the chain-coverage closure narrative + the A10 status flip; the commit-message templates cite the catch verdict.

## Validations rationale

The task's `validations` array is `[]` (empty) per the global tasks index. The choice rationale:

- Review tasks don't run mechanical checks via an evaluator. The review step's prompt embeds validation runs (type-check, lint, test, build, php-test, kitchen-sink dispatch) directly per the parent template's Running Validation section.
- The review-fix step (if it runs) re-runs validation per its own prompt. The documentation step does not run validation.
- An empty validations array is the canonical shape for review tasks — `requires_human_review: true` plus `validations: []` is the schematic signature.

Confirmed by reading the global tasks index entry and the parent review-pipeline.yaml template.

## Prompt design choices

The review prompt is optimised against four failure modes:

1. **Spine erasure** — the most insidious failure mode for review prompts. Per `phase-review.md`'s "non-negotiable" rule, the three-section spine must be preserved verbatim. A common failure pattern (caught in the parent template's commentary) is collapsing the spine into a flat numbered list of "report sections" that puts code findings + lessons + template catalogue as peers of phase-specific items. This Phase 7.5 review prompt explicitly preserves the spine and layers the Phase-specific analyses as an appendix AFTER Section 3, never as flat peers. The opening paragraph re-states the spine's non-negotiability.

2. **A10 verdict confusion** — the audit re-run's catch verdict is the load-bearing data for the human-decision step. If the review prompt buries it inside Section 1 or doesn't surface it explicitly in the appendix, the human-decision step can't gate cleanly. The appendix's "A10 Validation Outcome" section makes the verdict load-bearing.

3. **Closure verification omission** — Phase 7.5 closes five Phase 7 findings (C1, C2, H1, H2, M2). Without an explicit closure-verification table, a review could pass without confirming each finding actually closed. The "Chain-Coverage Closure Verification" appendix section forces the per-finding closure trace.

4. **Cross-task coordination silence** — Phase 7.5 has dense cross-task dependencies (Sage active → singleton fix → fixture → Chain 4.3 → audit re-run). If a dependency assumption was actually violated (e.g., e2e-7.5-2 silently retried because Sage wasn't actually callable on free), the silent retry could mask a real coordination bug. The "Cross-Task Coordination Audit" appendix section forces the explicit per-task assumption verification.

The review prompt is intentionally long. The parent template is already long; this prompt adds the appendix structure on top. The total length is justified by the structural contract — the appendix's four sub-sections are each load-bearing and need explicit guidance.

The human-decision prompt's Phase-7.5-specific framing for Decision 1 (the A10 verdict's natural mapping to APPROVE / REQUEST_CHANGES / BLOCK) is unusual for review-pipeline tasks (most just present findings and let the human choose). For Phase 7.5 specifically, the A10 outcome is so load-bearing that the human-decision should be explicitly framed by it. This is a Phase-specific adaptation, not a deviation from the parent.

The review-fix prompt's minimal adaptation reflects the reality that most review-fix work is generic remediation. The Phase-7.5-specific notes are routing hints for unusual outcomes (PARTIALLY CAUGHT → Phase 8 task; MISSED → Phase 7.6 sub-phase), not core procedure changes.

## Concerns and risks

**A10 verdict drift between deliverable and spec.md**. The audit re-run produces a verdict in the deliverable AND a status flip in spec.md. The review prompt's appendix verifies consistency — but if the review's Validation Results section reports kitchen-sink dispatch outcomes that differ from the audit's reported outcomes (e.g., the audit reports CAUGHT but the review's dispatch reports a different chain failed), the discriminator becomes ambiguous. The review prompt directs the reviewer to flag inconsistency as a finding, but the resolution is genuinely hard — investigate whether the review's dispatch context differed from the audit's (different env vars, different filesystem state, different commit hash).

**Spine erasure on iteration**. If REQUEST_CHANGES leads to review-fix + re-review, the re-review prompt is the same prompt with an additional "Re-Review Status" section per the parent template. The re-review must preserve the three-section spine identically; the iteration boundary is a common spot where structural drift creeps in (the reviewer reuses ad-hoc structure from iter-1's specific findings rather than the canonical spine). The opus model assignment helps; explicit spine re-statement at the prompt's top helps; but this remains a known iteration-fragility.

**Closure verification false-positives**. The Chain-Coverage Closure Verification table verifies each Phase 7 finding closed by tracing to its Phase 7.5 closure task. A false-positive would be: the closure task ran, the deliverable reports closure, but the closure didn't actually achieve the goal (e.g., e2e-7.5-2's singleton fix appeared to land but Chain 4.2 Layer 3 still skipped on a specific environment). The prompt directs the reviewer to verify by reading the deliverable's evidence + the post-task kitchen-sink count shift, not just by checking the deliverable's claim. But subtle closures-with-residual-gaps could slip if the reviewer trusts the deliverable's claim without empirical verification.

**Lesson + template catalogue recommendations volume**. Phase 7.5's experience is rich (six tasks, four prescribed lessons each, novel patterns like the deliberate-regression-audit-rerun shape, the spl_object_hash binding probe). The review may surface many lesson + template catalogue recommendations. The human-decision step's Decision 2 + 3 lists could become long; the human may be tempted to "approve all" without reading carefully. The human-decision prompt addresses this by listing each recommendation explicitly with Approve/Modify/Skip per-item; the review-fix step honours the recorded scoping. But a long list is a fatigue risk.

**Documentation step's diagram audit**. The Phase 7.5 review's diagrams array is empty per the index, but if review-fix touches architectural code in any small-fix scenario, downstream diagrams might be affected. The documentation step's diagram-audit subroutine handles this conditionally; the most likely affected diagram is `architecture/validation-flow.md` (if any kitchen-sink dispatch shape changed during review-fix). The documentation step's prompt notes this as a possibility.

**Phase 7.6 sub-phase emergence**. If A10 verdict is MISSED, the review's natural recommendation is BLOCK with a Phase 7.6 sub-phase to close the residual gap. Phase 7.6 itself is unprecedented in this spec — no prior phase has spawned a sub-phase with a number > 7.5. The review-fix step's task-creation path handles sub-phase creation per the parent template's "Sub-Phase Creation" subsection; the chosen fractional number would be 7.6 (the next decimal after 7.5). This is supported by the framework but is operationally a first-time event for this spec, so attention to detail in the sub-phase task IDs (e.g., `e2e-7.6-1`) and dependency setup is warranted.
