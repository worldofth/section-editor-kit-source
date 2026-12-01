# Task Creation Result — ifm-2-review

## Task Overview

- **ID**: ifm-2-review
- **Title**: Phase 2 review
- **Phase**: 2 — Inactive fields UI
- **Complexity**: 1hr
- **Dependencies**: ifm-2-1
- **What it accomplishes in context**: Phase boundary review for the Inactive fields UI phase. Reviews the InactiveFieldsPanel deliverable (component, two integration sites, new data-layer recipe, new context method, Playwright spec), validates that the architectural-decision-context override against project-plan.md was executed correctly, verifies the data-layer-context-flow constraint was honoured by the new per-section delete mutation, and audits the Playwright spec against the multi-layer assertion shape. Produces a three-section review report (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) plus three Phase 2-specific appendices.

## Template Catalogue Patterns Referenced

- **Review**: adapted from `templates/review/phase-review.md`. Three-section spine preserved verbatim. Three Phase 2-specific appendices layered after Section 3, before the final Recommendation:
  - **Appendix A — InactiveFieldsPanel Integration Verification**: confirms the panel is mounted at the correct sites (ComponentBody + TopLevelFields, NOT ComponentCard + App) in both render branches of each site. Six Y/N items.
  - **Appendix B — Per-Section Delete History-Observability Trace**: traces the per-section delete from UI action through to history entry, confirming patches flow through the existing pipeline. Five trace steps.
  - **Appendix C — Playwright Spec Multi-Layer Audit**: audits the spec at `tests/e2e/specs/inactive-fields.spec.ts` against the multi-layer assertion shape. Ten Y/N items covering Layer 1, Layer 2, cleanup, and bundle precondition.
  - Phase-specific focus areas embedded in the review prompt's "How to Work" → "Phase 2 Focus Areas" section: architectural override execution, per-section delete history-observability, two-flavours-of-lostValues-mutation discipline, Playwright multi-layer, hidden-input shape discrimination, bundle rebuild precondition, portal-container scoping, mock referential stability.

- **Human-decision**: adapted from `templates/review/human-decision.md`. Three-gate script (Code Findings / Lessons / Template Catalogue) preserved as the canonical contract. Adaptations:
  - Decision 1 also presents the Phase 2 appendix outcomes (A / B / C) alongside the severity-categorised findings. The "Use when" branches reference the appendix Y/N tallies.
  - Otherwise minimal — the three-gate structure is intact.

- **Review-fix**: adapted from `templates/review/review-fix.md`. Semantic-drift note preserved at the top (review-fix consumes the human-decision handoff for scoping rather than re-asking the human). Inline-execution path scenarios tuned to Phase 2's likely findings:
  - Wrong integration site (Appendix A finding)
  - Per-section delete bypasses history (Appendix B finding)
  - Missing Layer 2 in Playwright spec (Appendix C finding)
  - Hidden-input shape not discriminated
  - Stale bundle dispatched (procedural fix, re-dispatch evaluator)
  - Inline mocks in component tests
  - Missing PortalContainerProvider in test harness
  - Each scenario lists expected file count, expected fix shape, and the appendix step to re-check after the fix.

- **Documentation**: adapted from `templates/documentation/review.md`. Minimal adaptation — the template's seven-step procedure (read handoffs → progress session → progress index → task status → diagrams → commit message → process reflection) is preserved. Phase 2-specific additions:
  - Step 2 explicitly names the Phase 2 appendix outcomes as required content in the session.
  - Step 4's next_task computation expects `ifm-3-1` (the first Phase 3 task) when Phase 2 closes cleanly — names this explicitly so the documentation agent's lookup is fast.
  - Step 5's diagram evaluation references the `architecture/overall-architecture.md` diagram from ifm-2-1's index entry; the review-fix may have moved mount points or restructured mutation surfaces, requiring a re-evaluation of the diagram update ifm-2-1's documentation step applied.
  - Commit-message templates provided for all three outcome paths (APPROVE / REQUEST_CHANGES with remediation / BLOCK).

## Validations Rationale

Task validations: `[]` (empty). Review tasks have empty validations because they produce review reports + remediation, not code that runs validation gates directly. The review-fix step (if it runs) runs validations as part of its remediation; the review step itself optionally re-runs validations as evidence-gathering.

## Prompt Design Choices

- **Three-section spine preserved verbatim** with the appendices layered after Section 3, before the final Recommendation. This is the canonical extension shape codified in `templates/review/phase-review.md`'s "Phase-Specific Adaptation" section. The review prompt opens with the "Non-Negotiable" framing so the AI does not collapse the three sections into a flat numbered list — a known failure mode that erases Sections 2 and 3.
- **The three appendices are scoped tightly to Phase 2-specific verifications** — each names the exact files to check, the exact Y/N items, and the severity classification for each "N". This makes the appendix outcomes mechanically auditable in the human-decision step rather than contemplatively summarised.
- **Phase 2 Focus Areas section** (under "How to Work") names the eight most likely finding surfaces with explicit severity guidance. This front-loads the review agent's audit priorities rather than leaving them to be derived from the dimensions list.
- **Human-decision prompt presents appendix outcomes alongside severity findings in Decision 1.** This binds the appendix audit results to the same decision gate that approves code findings — the human can scope "fix the Appendix A N's inline + defer the Appendix B trace gap" in a single response rather than splitting across multiple decisions.
- **Review-fix prompt's inline-execution-path section enumerates Phase 2-specific fix shapes** with file-count and re-check guidance per scenario. This lets the review-fix agent assess complexity (inline vs task creation) quickly against the known-shape catalogue rather than re-deriving the thresholds.

## Concerns and Risks

- **The appendices are detailed.** The risk is that an over-zealous review agent treats them as the spine and subordinates Sections 2 and 3. The review prompt's opening "Non-Negotiable" framing and the explicit "Phase-Specific Adaptation" section in `phase-review.md` are the structural protection — three-section spine first, appendices second. The Phase 1 review's parallel structure (canonical appendix after Section 3) ran successfully without subordinating the spine; Phase 2 mirrors that.
- **The human-decision prompt's "Use when" branches reference appendix tallies**, which means the human is asked to interpret tallies the review prompt produces. If the review report omits the appendix entirely (a Critical structural failure), Decision 1's options become harder to apply. The phase-review structural-integrity dimension (in the create-next-task review subagent's prompt) is the upstream check for this; ifm-2-review's review prompt explicitly names "appendices come AFTER Section 3, BEFORE the final Recommendation" to keep the structure auditable.
- **The Playwright spec's hidden-input readback** (Appendix C Layer 2) is the regression-net's catch surface. If the generator omitted Layer 2 and the human-decision approves an inline fix, the fix is a one-file spec edit but the re-run dispatch is non-trivial (bundle rebuild precondition + Docker preflight + cleanup invariant verification). The review-fix prompt's "Missing Layer 2" scenario references the dispatch command and the re-check items explicitly so the agent doesn't have to re-derive them.
- **Bundle rebuild precondition** is the most-likely procedural failure mode in Phase 2. If the evaluator's iteration loop skipped `npm run build:free && npm run build:premium` after the last TypeScript edit, the Playwright pass is unreliable. The review prompt names this as a High finding in the Lesson Alignment Verification section AND in Appendix C's Y/N items, so a check at both layers should catch it. The review-fix prompt's "Stale bundle dispatched" scenario routes this as a procedural fix (re-dispatch evaluator), NOT an inline code change — the agent needs to recognise the difference.

## Catalogue Notes for the Phase Review

- **The architectural-decision-context "plan-correction" sub-pattern** has now been applied twice in this spec (ifm-1-3's App.tsx 4th-file pattern; ifm-2-1's ComponentCard→ComponentBody and App→TopLevelFields correction). Two data points may be sufficient to codify; the review's Section 3 should weigh whether to propose a "plan-correction" sub-bullet under `architectural-decision-context.md`'s "Suited for" section.
- **The two-flavours-of-lostValues-mutation distinction** (recovery-surface plain replace vs in-flow patch-flowing mutation) is novel for Phase 2. One application data point — the review's Section 2 should weigh whether to codify as a new lesson, sharpen `data-layer-context-flow` with the distinction, or defer until a second application case surfaces (likely Phase 4 or later).
