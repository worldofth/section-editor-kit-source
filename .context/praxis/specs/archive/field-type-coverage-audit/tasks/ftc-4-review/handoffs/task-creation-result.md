# Task Creation Result — ftc-4-review

## Task overview

`ftc-4-review` (Phase 4, complexity 1hr) is the phase-boundary review for Phase 4 (Loader Error Surfacing). Phase 4 has one implementation task (`ftc-4-1` — AdminPages capture-and-surface for field-type YAML load errors) plus this review. The review's job is to audit the loader-error-surfacing implementation across five distinct concerns: loader error capture correctness, screen-gating contract, XSS hardening / WordPress escape discipline, cross-plugin hook contract preservation, and the closure of Spec Acceptance Criterion #5.

This is a review task using the four-step review pipeline (review → human-decision → review-fix → documentation). The review-fix step is conditional — it runs only when the human-decision step records `REQUEST_CHANGES`. The documentation step always runs and is the single writer of the review task's status to `tasks/index.yaml` and the progress session to `progress/index.yaml`.

The review's deliverable is a structured report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-4-review.md` (or `phase-4-re-review.md` if this is a re-review). The report adheres to the canonical three-section spine (Section 1: Code Findings; Section 2: Lesson Recommendations; Section 3: Template Catalogue Recommendations) plus one Phase 4-specific appendix layered after Section 3 and before the final Recommendation.

## Template catalogue patterns referenced

The review prompt adapts `templates/review/phase-review.md` as the structural backbone. The base template's three-section spine is non-negotiable — preserved verbatim. The adaptation injects one Phase 4-specific appendix under `## Phase 4-Specific Analyses` placed AFTER Section 3 and BEFORE the final `## Recommendation` block. This appendix shape mirrors the ftc-3-review prompt's pattern (the canonical worked example for this spec's phase-review appendix discipline) — second-instance application validates the appendix shape.

The appendix contains six subsections:

- **A.1 Loader Error Envelope Audit**: independent re-read confirming the three-variant envelope shape (`parse` / `schema` / `collision`) is consistent across all construction sites.
- **A.2 Screen-Gating Audit**: side-by-side read of `renderFieldTypeLoadErrors()` and `ConfigFormHandler::renderAdminNotice()` confirming the gate is byte-near-identical (three slugs, `sanitize_key()`, strict `in_array(..., true)` whitelist).
- **A.3 XSS Hardening Audit**: `rg -n 'echo|printf'` against `AdminPages.php` plus Read of every emission line confirming `esc_html()` is applied to every interpolated value.
- **A.4 Cross-Plugin Contract Preservation Audit**: Read `loadFieldTypes()` confirming the existing collision-warning emission path is intact alongside the new error stream; no `plugins_loaded` priority changes; new `admin_notices` hook at default priority 10.
- **A.5 Spec Acceptance Closure**: verdict on Acceptance Criterion #5 (per-file capture + admin notice rendering + agent-browser verification + screen-gating); the evaluator's six browser checkpoints are the load-bearing evidence.
- **A.6 Spec Assumption A3 Status Update**: verify the ftc-4-1 documentation step updated row A3 in spec.md from `Pending` to `Confirmed` or `Refined`.

The output format prescribes the three-section spine with the appendix as a SINGLE post-Section-3 named section — explicitly NOT as peer top-level sections that compete with the spine. The phase-specific concerns (loader error capture, screen-gating, XSS hardening, cross-plugin contract preservation) layer INTO Section 1's severity buckets as findings tagged with the relevant concern; they are NOT peers of Sections 1 / 2 / 3.

The human-decision prompt adapts `templates/review/human-decision.md` with placeholders for the orchestrator to fill in from the review report. The three-gate structure (code findings / lessons / template catalogue) is intact. No closure-phase sidebar applies (this is a phase review, not a full-spec closure review).

The review-fix prompt adapts `templates/review/review-fix.md` with minimal change — the template is already generic. The orchestrator passes the human-decision handoff at dispatch time so the review-fix subagent honours the scoping decisions rather than re-asking the human (per the create-next-tasks skill's semantic-drift note about the historical review-fix template assumption).

The documentation prompt uses `templates/documentation/review.md` (the review-variant). The variant adapts the documentation flow to the review pipeline's different shape: inputs are `review_handoff`, `human_decision_handoff`, and (optional) `review_fix_handoff` rather than a generator/evaluator pair. The documentation step always runs and is the single writer of the review task's status.

The pipeline base is `base/review-pipeline.yaml`. The manifest provenance reflects this.

## Validations rationale

The task's `validations` array is `[]`. Review tasks have no mechanical gates — the review's deliverables are the report at `phase-4-review.md` plus the handoff chain. The validation commands (`type-check`, `lint`, `test`, `make test`, `build`) are run by the review step itself as part of the report's Validation Results table (recording the state of the codebase as of the review run), not as task-level pass/fail gates. This is the canonical shape for phase reviews — running validations as a recorded artefact in the report, not as a gate.

If the review-fix step runs (REQUEST_CHANGES path), it re-runs the validation commands and reports them in its own handoff. The documentation step then records the post-fix validation state in the progress session.

## Prompt design choices

The review prompt is optimised for an opus-model reviewer who reads the full diff + every handoff + the relevant lesson detail files + the five edit targets + the spec section context. The most load-bearing elements:

- **Three-section spine preservation**: the canonical failure mode for review prompts is rendering the output format as a flat numbered list ("1. Executive Summary 2. Findings by Severity 3. Lesson Application Audit 4. {phase-specific item} ..." — this erases the spine even when individual section content is technically requested). The prompt explicitly names this failure mode and instructs the reviewer to layer phase-specific concerns INTO Section 1's severity buckets AND independently audit them in the appendix — never as peer top-level items.

- **Phase 4-specific focus areas embedded in prompt body**: four named concerns (loader error capture correctness, screen-gating contract, XSS hardening, cross-plugin contract preservation) with concrete grep / Read instructions. Each concern routes to Section 1 as a finding in the appropriate severity bucket AND is independently audited in the appendix. The dual-channel architecture (Section 1 finding + Appendix subsection verdict) lets the reviewer surface concerns with both prescriptive severity (for the human-decision gate) and grounded evidence (for the audit trail).

- **Context loading procedure as an enumerated checklist**: 11 items, the canonical sequence for the review's pre-write phase. Without the explicit enumeration, reviewers in past phases skipped the spec.md acceptance-criteria read or the prescribed-lesson-detail-file reads, producing findings without grounded evidence. The 11-item checklist makes the pre-write phase a mechanical pass.

- **Lesson alignment verification with concrete sub-checks**: for `wp-cross-plugin-hook-contract` (verify the existing collision-warning emission path is preserved verbatim; verify no `plugins_loaded` priority changes); for `discovery-first-scope-expansion-vs-phase-boundary-deferral` (verify any in-scope latent-bug fix is classified with `pre_approved: true, budget_counted: false`). These are the load-bearing sub-checks for the prescribed lessons; vague "verify the lessons were applied" would miss the specific verification surfaces.

The human-decision prompt is the canonical three-gate scaffold. The orchestrator fills in the placeholders ("Present findings from the review report here") at runtime from the review report. No phase-specific override beyond naming the spec, phase, and the two prescribed lessons.

The review-fix prompt is the canonical scoping-already-decided variant. The orchestrator passes the human-decision handoff as dispatch context; the prompt explicitly tells the review-fix subagent NOT to re-ask the human about scoping (per the create-next-tasks skill's semantic-drift note about historical templates that assumed in-prompt scoping).

The documentation prompt is the canonical review-variant. The Step 4a clause specifically names row A3 in spec.md and the corrective-action path if A3 was not updated by ftc-4-1's documentation step.

No context files are placed in the task folder. All context is either runtime-resolved (the handoff chain) or read at runtime via Read (the five edit targets + spec.md + lessons).

## Concerns and risks

- **Risk**: this review is the second-instance application of the "Phase N-Specific Analyses" appendix shape. Drift would propagate; the ftc-3-review/review/prompt.md is the structural anchor. The prompt explicitly names the failure mode (flat-numbered-list output format) and the verification surfaces (the three-section spine plus the single named appendix), so the second-instance application should be near-byte-identical in shape to the first instance.

- **Risk**: Appendix A has six subsections (A.1–A.6) — at the upper end of what fits cleanly under a single appendix heading without ballooning into a pseudo-spine. Each subsection has been kept terse with concrete grep / Read commands rather than open-ended prose; the appendix should remain a single-section unit. If the reviewer renders any subsection as a top-level peer of Sections 1 / 2 / 3, that is the spine-erasure failure mode and a finding.

- **Risk**: the lesson-alignment verification for `wp-cross-plugin-hook-contract` requires reading the `loadFieldTypes()` method's BEFORE state to confirm the warning emission line is preserved. The reviewer must use `git diff` (which shows the old → new comparison) rather than reading only the current state. The prompt explicitly directs the reviewer to read the diff in the context-loading procedure (item 7).

- **Risk**: the deliberate-malform browser scenario is the load-bearing evidence for Acceptance Criterion #5 closure. If the evaluator's six checkpoints did not pass, the criterion is UNMET and the review should route the gap as a finding (severity depends on which checkpoint failed). The prompt names all six checkpoints explicitly in the context-loading procedure (item 4) so the reviewer cross-checks against the evaluator handoff verbatim.

- **Risk**: spec.md row A3 status update is checkable via `git diff -- spec.md`. If the diff is empty (no update applied), the row stayed at `Pending` — a documentation-step gap on ftc-4-1, surfaced here as a Medium finding per the base methodology's "Assumption validation log" dimension.

- **Risk**: the prescribed-lesson detail files are large (the `wp-cross-plugin-hook-contract.md` detail file alone is several thousand words). The reviewer's context budget is finite; the prompt instructs the reviewer to read both detail files in full but does not provide a fallback if context runs short. Mitigation: the lesson summaries in `index.yaml` are pre-loaded into the review-step context; the reviewer can defer to the summaries for non-load-bearing dimensions and read the detail files only for the specific verification surfaces (collision-warning preservation, priority hierarchy preservation).
