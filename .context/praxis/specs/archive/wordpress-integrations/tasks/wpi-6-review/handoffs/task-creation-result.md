# Task Creation Result — wpi-6-review

## Task Overview

- **ID**: wpi-6-review
- **Title**: Phase 6 review — Premium shortcode field
- **Phase**: 6 (review task)
- **Complexity**: 1hr
- **Dependencies**: `[wpi-6-1, wpi-6-2, wpi-6-3, wpi-6-4, wpi-6-5, wpi-6-6, wpi-6-7]` (all seven Phase 6 implementation tasks)
- **Validations**: `[]` (review task; no mechanical checks of its own; the review prompt runs validation commands as part of its analysis)

The closing review gate on Phase 6. Verifies the phase's seven implementation tasks integrate end-to-end and surfaces any cross-cutting findings for human decision + remediation.

## Template Catalogue Patterns Referenced

- **Base pipeline**: `templates/base/review-pipeline.yaml` (four steps: review, human-decision, review-fix, documentation).
- **Review**: `templates/review/phase-review.md`. Adapted with Phase 6-specific appendices A-G after Section 3.
- **Human-decision**: `templates/review/human-decision.md`. Adapted with Phase 6-specific decision-context (trust-model, cross-plugin dependency, A6 verdict).
- **Review-fix**: `templates/review/review-fix.md`. Minimally adapted; honour the human-decision handoff's scope.
- **Documentation**: `templates/documentation/review.md`. Review-specific input contract (review handoff + human-decision handoff + optional review-fix handoff).

## Validations Rationale

Empty array. Review tasks don't run their own validations — the review prompt invokes validations as part of its analysis (per `phase-review.md` Running Validation section), but those results inform the report, not a separate validations-array gate.

## Prompt Design Choices

### Review prompt is optimised for…

1. **Phase 6-specific appendices A-G** layer after the three-section spine, never as competing top-level sections. The seven appendices cover the cross-phase remediation audit, the cross-plugin dependency direction architecture audit, the new-field-type 5-touchpoint completeness, the bundle tree-shake verification, the A4/A6/A7 assumption-log closure, the trust-model disposition, and the CF7 functional submission evidence.

2. **Three-section spine preserved verbatim.** Per `phase-review.md`'s top-of-template enforcement: Section 1 Code Findings + Section 2 Lesson Recommendations + Section 3 Template Catalogue Recommendations are non-negotiable and must not be subordinated.

3. **Six unique prescribed lessons enumerated.** wpi-6-2 + wpi-6-3 prescribe `wp-cross-plugin-hook-contract`; wpi-6-4 + wpi-6-7 prescribe `acceptance-criteria` and `live-user-reproductions-belong-to-agent-browser-not-playwright`; wpi-6-4 prescribes `test-failures-never-out-of-scope`; wpi-6-5 prescribes `mock-referential-stability`; wpi-6-6 prescribes `barrel-files`. The review reads all six detail files and audits enumeration discipline across all seven tasks.

4. **Phase-specific dimensions cite concrete grep + WP-CLI commands** for the reviewer to run independently (re-running the bundle tree-shake check, the 5-touchpoint sweep, the wp_kses_post removal verification, etc.). Independent re-verification IS the discipline — the wpi-6-* generators may report cleanup-complete; the review's sweep confirms it.

### Human-decision prompt is optimised for…

1. **Three sequential decision gates** preserved per the canonical template structure.
2. **Phase 6-specific decision context inlined**: the trust-model question, the cross-plugin dependency direction, the cross-phase remediation completeness, the A6 verdict. These are the high-leverage decisions the human will encounter.
3. **Anticipated lesson + template catalogue candidates named** so the human has rough expectations of what Decisions 2 and 3 may surface.

### Review-fix prompt is optimised for…

1. **Inline-vs-task-vs-sub-phase thresholds applied to Phase 6's likely shapes**: trust-model adjustment is inline-eligible (small surface); trust-model + new Setting is task-eligible (admin UI + REST endpoint); cross-plugin discovery refactor is sub-phase-eligible (cross-plugin contract changes).
2. **Honour the human-decision handoff explicitly** per the noted semantic drift between the review-fix template's original assumption (handles scoping itself) and the pipeline's current shape (human-decision step handles scoping separately).

### Documentation prompt is optimised for…

1. **Three commit-message variants** (APPROVE clean, REQUEST_CHANGES remediated, BLOCK) so the documentation step has the right shape regardless of the human's path.
2. **`next_task` expectation** named (`wpi-review-full`) so the orchestrator's next-task computation has a sanity-check target.

## Concerns and Risks

- **Phase 6 is the largest phase in the spec** by task count (7 implementation + 1 review = 8 total). The review has more surface to cover than any prior phase's review. The seven appendices provide structure but the reviewer must allocate time appropriately — particularly Appendix A (cross-phase remediation audit) and Appendix F (trust-model disposition) have the highest cross-cutting impact.

- **Cross-phase remediation is novel for this spec.** wpi-6-4's correction of wpi-3-1's bug is a pattern the wpi-6-review must assess carefully. The full-spec review (wpi-review-full) will inherit any precedent set here. If the human approves cross-phase remediation as a pattern, future phases may follow; if the human rejects it (preferring separate specs), wpi-6-4's framing becomes a one-off.

- **A6 verdict from wpi-6-7 may surface UX gaps** that warrant follow-up work post-spec. The review can recommend a follow-up task (under a new spec) but should not spawn it directly — Phase 6's scope is closed by passing the review.

- **Trust-model disposition is consequential.** wpi-6-4's wp_kses_post removal affects every wce_text consumer (every Sage block template touched by wpi-3-2). If the review-fix decides to reinstate render-time kses with a permissive allowlist, the change ripples across all those templates — the wpi-6-review-fix step must account for the cross-cutting impact.

- **The wpi-6-review-fix step's inline-vs-task-vs-sub-phase threshold may shift mid-execution.** A finding initially scoped as inline (small) may reveal additional related findings as the fix is implemented, expanding into task or sub-phase territory. The review-fix prompt's structure allows the human to course-correct via Step 3 reassessment.

## Manifest Customisations Summary

8 customisations recorded in `manifest.yaml` covering the four-template adaptation (review + human-decision + review-fix + documentation), the seven Phase 6-specific appendix dimensions, the prescribed-lesson enumeration discipline, and the working-directory substitution.
