# Task Creation Result — cef-7-review

## Task overview

cef-7-review is the Phase 7 review task — a holistic assessment of the four execution tasks (cef-7-0 catalogue housekeeping, cef-7-1 field-type inventory audit, cef-7-2 kitchen-sink + Blade + main.yaml registration, cef-7-3 browser validation) plus any cef-7-fix-N tasks spawned from cef-7-3's findings. It uses the standard review-pipeline shape (review → human-decision → review-fix → documentation) and follows the same cadence as the six prior phase reviews in this spec. Its primary output is `reviews/phase-7-review.md`; its primary purpose is to gate cef-final (spec closure) — until cef-7-review passes, cef-final cannot run.

## Template catalogue patterns referenced

The four prompts (review, human-decision, review-fix, documentation) are thin Phase 7-specific wrappers around the canonical templates:

- **`review/prompt.md`** adapts `.claude/templates/review/phase-review.md`. The wrapper points the review agent at the canonical methodology (context loading, analysis dimensions, task design assessment, process observations, template evolution analysis, report structure) and adds Phase 7-specific focus areas as integrated assessments rather than a separate appendix. Phase 7-specific dimensions: catalogue housekeeping integrity (8 enumerated edits from cef-7-0), audit accuracy (cef-7-1's per-type table + hidden-field special-case grounding), kitchen-sink coverage (cef-7-2's compound sub-keys + tabs containers + main.yaml registration + schema regeneration deviation assessment), browser validation grounding (cef-7-3's screenshot presence + verdict grounding + headline test verdict), and any cef-7-fix-N task quality. Cross-cutting concerns include kitchen-sink retention as a long-term canary and the `category: examples` parallel with showcase.

- **`review/human-decision.md`** adapts `.claude/templates/review/human-decision.md`. The wrapper points to the canonical 3-gate structure and adds Phase 7-specific severity calibration (Critical = hidden-field round-trip broken, browser validation fabricated, catalogue regression; High = unaddressed `fail-*` verdicts, audit material gaps; Medium = catalogue shape drift, compound sub-key mismatches; Low = formatting), likely findings to anticipate (cef-7-3 fail-* / partial verdicts; schema regeneration scope expansion assessment; kitchen-sink retention recommendation), and routing notes (cef-final unblocks after cef-7-review passes).

- **`review/review-fix.md`** adapts `.claude/templates/review/review-fix.md`. Standard methodology applies. Phase 7-specific notes: read the human-decision handoff first (don't re-prompt for scope — known semantic drift in the canonical template); fix shapes for kitchen-sink fixture (Edit directly, NOT browser save round-trip — the fixture is committed, not WP-mutable for review-fix purposes); fix shapes for catalogue (two-step lesson registration, lesson detail file conventions); fix shapes for audit/validation deliverables (frozen artefacts — re-run via retry, don't edit in place); inline-fix vs task-creation decision criteria.

- **`documentation/prompt.md`** adapts `.claude/templates/documentation/review.md`. Standard methodology applies. Phase 7-specific notes: headline content for the session must surface hidden-field round-trip verdict + per-field summary from cef-7-3 + cef-7-fix-N status + phase-review verdict + kitchen-sink retention recommendation in the FIRST paragraph (concentrates the most consequential outcomes for cold-start readers); top-level index updates set `next_task: cef-final` when cef-7-review passes (cef-final's dependencies `[cef-review-full, cef-7-review]` then both satisfied); commit message format follows the established phase-review pattern.

## Validations rationale

The task's `validations: []` matches the index entry. Review tasks do not run automated validation — the review IS the assessment. The review-fix step (if it runs) may apply changes that require re-validation, but those validations are scoped per the fix (e.g., `npm run lint:config` if the fix touches a YAML; `npm run build` if it touches a Blade). The cef-7-review task itself does not own validations.

## Prompt design choices

The four prompts are deliberately thin wrappers — they delegate to the canonical templates for methodology and add only Phase 7-specific framing. This is the established pattern for review tasks in this spec (cef-1-review through cef-6-review and cef-review-full all follow it). Rewriting the methodology in each prompt would duplicate the canonical template and create drift over time.

The Phase 7 framing concentrates on:

1. **The hidden-field round-trip verdict as the canonical outcome.** Phase 7's primary motivation was verifying that the cef-4-3 hidden-field implementation reaches render. The review prompt names this as the headline test; the documentation prompt elevates it to the first paragraph of the session.

2. **The four execution tasks' specific dimensions.** Each task is reviewed against the lessons it prescribed and the deliverables it produced. cef-7-0's eight enumerated edits get integrity checks. cef-7-1's per-type table gets accuracy spot-checks. cef-7-2's coverage + main.yaml registration + schema regen deviation get assessed. cef-7-3's verdict grounding + headline test get verified.

3. **Cross-cutting concerns specific to Phase 7.** Kitchen-sink long-term retention. `category: examples` coherence. Hidden-field as canonical Phase 7 outcome. Phase 7's deviation count against the spec's baseline.

The human-decision prompt anticipates what findings are likely to surface (rather than presenting them as if no priors exist). This calibrates the human's expectations for the 3-gate decision and reduces the risk of an unfamiliar finding type catching the human off-guard.

## Concerns and risks

- **cef-7-fix-N tasks may exist or not at the time cef-7-review runs.** If cef-7-3 found zero fail-* verdicts, no cef-7-fix-N tasks will have been created and the review covers a clean four-task happy path. If cef-7-3 found findings AND the human has already created cef-7-fix-N tasks AND those tasks have completed, the review covers them. If cef-7-3 found findings but cef-7-fix-N tasks are still pending or in-flight, this review may be premature — the human should defer dispatching cef-7-review until any cef-7-fix-N tasks complete. The orchestrator's dependency check (`dependencies: [cef-7-0, cef-7-1, cef-7-2, cef-7-3]`) will allow cef-7-review to dispatch as soon as the four named tasks pass; cef-7-fix-N tasks are dynamically added and not in the dependency list. Surface this to the human at dispatch time.
- **Re-review path**: if Phase 7 review goes through REQUEST_CHANGES → review-fix → re-review cycle, the re-review uses the same prompt but scopes the diff to remediation commits per the canonical template. Standard re-review handling.
- **Schema regeneration deviation assessment**: cef-7-2 extended `src/types/index.ts` and ran `generate:schema`. The review must assess whether this was the right call. If the human disagrees, REQUEST_CHANGES could ask for an alternative approach (e.g., emit `value` outside the type union via a different mechanism). Risk is moderate — the deviation was the minimum-change path consistent with `schema-generation-invariant`, but reviewer judgement may differ.
- **Sequential dependency on cef-final**: cef-7-review is the last gate before cef-final. If review verdict is BLOCK or unresolved REQUEST_CHANGES at iteration 3, cef-final stays blocked indefinitely until human intervention.
- **`requires_human_review: true`** per index entry — the human runs the human-decision step in the main thread (not a subagent), per the review-pipeline convention.
