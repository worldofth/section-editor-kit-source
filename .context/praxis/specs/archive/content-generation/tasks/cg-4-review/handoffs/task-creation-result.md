# Task Creation Result — cg-4-review

## Task overview

cg-4-review is the phase-boundary review for Phase 4 (Content phase-review). Phase 4 has a single implementation task, cg-4-1, which authored `content-phase-review.md` — the content-specific phase-review template — plus its `composition-diagram.md` registration. cg-4-review verifies that deliverable against the spec and plan, evolves lessons and the template catalogue, and gates the phase with the standard three-decision human gate. It is a review-pipeline task (review → human-decision → review-fix → documentation), not a standard generator/evaluator task.

## Template catalogue patterns referenced

The review prompt adapts `templates/review/phase-review.md` for a single-task markdown/YAML authoring phase. Per the known phase-review-format-drift risk, it was adapted from the canonical template rather than pattern-matched against cg-3-review; only the structural appendix pattern is mirrored from cg-3-review, not its content. The three-section spine and four pre-spine headers are preserved verbatim in the review report shape (this review's own Section 1 stays "Code Findings" — the Section-1 rename to "Content-Production Findings" is a property of cg-4-1's deliverable, assessed in Appendix A, not a change to the review report's own heading). The "Running Validation" block is retuned to markdown-review because Phase 4 has no runtime suite (validations: []).

The human-decision step adapts `templates/review/human-decision.md`, keeping the three-gate structure intact and adding a Phase-4 note that a clean phase carries no outstanding registration recommendation and that the A4 disposition (surfaced by Appendix B) is applied by documentation, not review-fix. The review-fix step adapts `templates/review/review-fix.md` with the scope-already-decided deviation (it executes the recorded human-decision verdicts rather than re-scoping). Documentation uses the `templates/documentation/review.md` variant (review-pipeline context contract).

## Validations rationale

The `validations` array is `[]`. Review tasks carry no automated validation gate of their own; the review's substance is the reviewer's own analysis plus the markdown-review pass over cg-4-1's deliverable. The base template's Running-Validation step is explicitly retuned to markdown-review and the four runtime rows are recorded `N/A (markdown/YAML — no runtime surface)`, so an absent runtime gate is not mis-reported as a red finding (`test-failures-never-out-of-scope` still applies: a genuine red gate, were one to exist, would fail the phase).

## Prompt design choices

The review prompt layers Phase-4-specific focus onto Section 1 without re-authoring the report shape: the reporting-only / never-edit-the-draft boundary (High if missing, Critical if an edit path into a draft was authored — this is the whole distinction between the content phase-review and the human-owned in-loop review), the three-section-spine preservation with the sanctioned Section-1 rename, the `./content` artefact-consumption parity re-run against the live `draft-de-ai.md` / `translate-to-angle.md` (the reviewer re-greps rather than trusting cg-4-1's evaluator), the lesson-alignment verification for the two prescribed lessons, and the catalogue-registration check in the review-template shape (prose entry + Template Reference line, not an H3).

Two appendices sit after Section 3: Appendix A (content-phase-review structural contracts) re-verifies the load-bearing guarantees against the deliverable independently, and Appendix B (Spec-Level Acceptance Closure) assesses A4 — the row Phase 4 bears on. The prompt makes explicit that A4 differs from A5 and A3: A4 is about whether the *adaptation itself* holds together, which a clean structural verification establishes, so A4 is closable at Phase 4 (unlike A5, which needs a real anchor draft, and A3, which needs a real derivative set). The reviewer must justify the A4 disposition against the Appendix A evidence and not rubber-stamp; the terminal flip is performed by the documentation step per that disposition and the human's endorsement.

No static `context/` files were created — the review step reads the phase's handoffs, the deliverable, and the live templates at runtime (`dynamic.handoffs: all`).

## Decisions recorded

**review-fix wiring is `dynamic.handoffs: all`** (matching cg-3-review): the adapted review-fix prompt depends on the human-decision handoff (it executes the recorded scope rather than re-asking), which `from:review` alone would not inject. `all` guarantees both the review report and the human-decision handoff reach review-fix, compensating for the known review-fix/human-decision semantic drift without relying on dispatch-time patching.

**A4 closure is routed to documentation, not review-fix.** The A4 spec.md edit is metadata driven by Appendix B's disposition and the human's endorsement, so the documentation step (the single AVL writer) applies it — review-fix explicitly does not, to avoid a double edit.

## Concerns and risks

The sharpest review risk is drift in the reviewer's own report shape (the phase-review-format-drift lesson) — mitigated by adapting from the canonical template and re-verifying the spine against it, not against cg-3-review. The second is a premature A4 Confirmed: the prompt guards it by requiring the disposition to be justified against the Appendix A structural-contract table and by keeping A3/A5 explicitly Pending, so a clean-looking phase cannot over-close the assumption log. Because Phase 4 is a single-task phase, the Section 3 Template Evolution Analysis has one task's manifest to work from; the review still runs it (the catalogue-registration check and the deviation-vs-plan comparison for cg-4-1) rather than skipping it.
