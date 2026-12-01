# Task Creation Result — ffr-2-review

## Task overview

ffr-2-review is the Phase 2 boundary review. It reviews the three implementation tasks of Phase 2 — the composition-model reference doc (ffr-2-1), the live agent-browser validation (ffr-2-2), and the architecture narrative recorded into both governing specs (ffr-2-3) — and gates whether Phase 3 may lock the pin schema to the graph model. It is a review-pipeline task: review → human-decision → (conditional) review-fix → documentation. Its distinctive job is to confirm that the composition model is validated solidly enough (A2/A6 proven live) AND that no Phase-2 deliverable pre-empted Phase 3 by locking a byte-exact pin schema.

## Template catalogue patterns referenced

The review pipeline is composed from the four review templates: `review/phase-review.md` (single-phase review with the three-section spine), `review/human-decision.md` (the three-gate main-thread decision script), `review/review-fix.md` (conditional remediation), and `documentation/review.md` (review-pipeline documentation). The structural model is ffr-1-review: `review/prompt.md` points the reviewer at the base phase-review template for methodology and the non-negotiable three-section spine, then layers Phase-2-specific focus areas and a single appendix on top rather than re-authoring the report shape. The appendix mirrors ffr-1-review's go/no-go appendix pattern but is scoped to schema-lock readiness rather than the whole Astro migration.

## Validations rationale

`validations: []`. Review tasks run no mechanical validations of their own; the reviewer re-runs the phase's validations as evidence (here, re-verifying the ffr-2-2 agent-browser proof, the determinism md5, and the Phase-3 boundary greps) inside the review methodology, but the task carries no `validations` array entries. This matches every review task in the spec.

## Prompt design choices

The review prompt is optimised around the phase's single load-bearing dimension: the Phase-3 boundary. It makes the reviewer confirm concretely — via `rg` on the live pin templates and `git diff` on the two specs' Data Models sections — that neither the reference doc nor the spec Architecture edits locked a pin schema, because a premature lock would create a rogue seventh parity source for Phase 3's six-source migration to fight. The second pillar is live-proof integrity: the reviewer must verify ffr-2-2's proof is real (screenshots present, determinism md5 equality, A6 and A2 each corroborated by differing md5 on before/after captures, throwaway cleanup confirmed) rather than asserted, and confirm the AVL rows A2/A6 were honestly dispositioned. The appendix converts this into a READY/NOT-READY verdict that feeds Decision 1, so the human's APPROVE/BLOCK maps directly onto "may Phase 3 lock the schema." The human-decision and review-fix prompts carry the same schema-lock framing, and review-fix explicitly forbids locking the schema during remediation (routing any such finding forward to Phase 3).

## Concerns and risks

The chief risk is that the review under-scrutinises the live proof — accepting "screenshots taken" as evidence when the proof needs the differing-md5 corroboration to distinguish a real slot swap from a copy-paste of two static pages. The prompt guards this by requiring the specific evidence shapes and by making the appendix verdict turn on them. A second risk is that the reviewer, seeing the reopened specs, drifts into evaluating Phase-9 cross-spec reconciliation work that Phase 2 deliberately did not do; the prompt scopes the cross-spec dimension to consistency + reopened-status-note + Data-Models-untouched and names Phase 9 as the owner of the fuller reconciliation. The open `init/SKILL.md` coordination note from Phase 1 must survive this phase's sweep correctly carried forward to Phase 7; the prompt and the documentation step both check it explicitly.
