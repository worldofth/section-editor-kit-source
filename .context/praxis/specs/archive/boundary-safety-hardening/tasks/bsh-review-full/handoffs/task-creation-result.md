# Task Creation Result — bsh-review-full

## Task overview

`bsh-review-full` is the spec's closure review — a holistic, cross-phase review of the entire
`boundary-safety-hardening` spec (phase 999). The spec closed the 2026-06-12-1 audit's five high-severity
findings plus one co-located medium across three independent phases: Phase 1 (pro-plugin REST boundary
hardening — H1 error logging, H2 `post_id` minimum, H5 `section_path` declaration, the preview XOR medium,
all in `RestController.php`), Phase 2 (free-plugin config-load surfacing — H3 admin notices in
`ConfigFileManager.php`), and Phase 3 (admin error-classification — H4 `console.error` in
`MassMigrationPage.tsx`). Each phase already passed its own phase review (`bsh-1-review`, `bsh-2-review`,
`bsh-3-review` all `passed`); this task assesses the three as a coherent whole against the spec's governing
principle, resolves the spec's holistic concerns, confirms all three assumptions closed, and routes through
the human-decision and (conditional) review-fix steps before documentation closes the review and points
`next_task` at `bsh-final`.

## Template catalogue patterns referenced

The review pipeline is built from `templates/base/review-pipeline.yaml`. The four step prompts adapt:
`templates/review/full-spec-review.md` (review — NOT `phase-review.md`, because this is the holistic
cross-phase pass), `templates/review/human-decision.md` (human-decision), `templates/review/review-fix.md`
(review-fix), and `templates/documentation/review.md` (documentation). The review/human-decision/review-fix
prompts are structurally modelled on the clean-passing phase-review trio (`bsh-1-review` … `bsh-3-review`),
with phase-scoped content swapped for spec-scoped content.

The three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`,
`## Section 3: Template Catalogue Recommendations`) and the full-spec pre-spine headers
(`## Executive Summary`, `## Changes Overview`, `## What's Good`) are preserved verbatim from the base
template. Because the full-spec methodology is large (~340 lines spanning nine holistic dimensions plus the
template-evolution analysis), `review/prompt.md` directs the reviewer to read
`templates/review/full-spec-review.md` at runtime for the full methodology and the exact Output Format
rather than re-stating it — the create-next-tasks guidance is explicit that re-stating the base template
competes with it. The prompt embeds the spine reminder (the structural contract) and layers the
spec-specific focus on top.

## Spec-specific focus layered on the spine

Four code-level focus areas are routed as Section 1 subsections (folded into the base template's
Cross-Phase Consistency / Spec Fidelity / Component Boundary subsections): governing-principle coherence
(no undocumented swallow, no undeclared precondition — applied consistently across H1 `error_log`, H2/H5/XOR
`args` declarations, H3 admin-notice, H4 `console.error`); the over-surfacing guardrail held cross-phase
(full diagnostic detail only to `error_log`/`console.error`; no `$wpdb->last_error`/SQL/absolute-path on
any wire, notice, or DOM surface); carved-out-scope integrity (the `sectionPath`/`PreviewFailure` cluster
— assumption A3 — was not touched by any phase and is correctly handed to the `audit-remediation` spec, not
silently dropped); and idiom fidelity against the named in-repo sibling references. The Dual-Write
Retroactive Sweep (base template §5a) runs inside Previous Review Integration — confirm the three canonical
`reviews/phase-{1,2,3}-review.md` exist (they do at authoring time).

The holistic assumption-closure check has no home on the spine, so it is rendered as a single appendix
(`## Phase 999-Specific Analyses — Assumption-Log Closure`) after Section 3 and before the Recommendation,
walking all three AVL rows (A1 Phase 1, A2 Phase 3, A3 carve-out) and confirming each is advanced to
`Confirmed` with grounded evidence. This is the full-spec analog of each phase review's single-assumption
check; a row left at `Pending` is a Medium finding.

## Validations rationale

The validations array is `[]` (empty), correct for a review task: the review step runs the project gates
(`make test` for both PHP suites covering H1/H2/H5/XOR + H3; the full TS gate for H4) as part of its
methodology and records the result, but the review task itself produces a markdown review report plus
index/progress bookkeeping, which has no automated test coverage of its own. This matches all three phase
reviews.

## Prompt design choices

The review prompt is optimised to catch the failure modes that single-phase reviews structurally cannot:
cross-phase inconsistency in how the governing principle was applied, a guardrail breach that only shows up
when the three surfaces are compared together, a carve-out channel quietly crossed by one phase, a
canonical phase-review copy missing under the dual-write discipline, and an AVL row left un-advanced at
closure. It directs the reviewer to read all three production files in their current state, all six task
folders' manifests and task-creation handoffs (for the template-evolution analysis), and all six progress
sessions (for the A1/A2 reality-test evidence and the Phase 2/Phase 3 review-fix history).

The human-decision prompt keeps the three decision gates intact and adds an assumption-closure note before
Decision 1 that resolves all three rows at once (generalising the single-row resolution note from
`bsh-1-review`/`bsh-3-review`). The review-fix prompt carries the human-decision-handoff-first scoping
directive (compensating for the known semantic drift in the base `review-fix.md`), defaults to the inline
path, and lists the likely full-spec fix shapes (missing canonical phase-review copy, un-advanced AVL row,
guardrail leak, stale carve-out cross-reference, idiom divergence). The documentation prompt uses
`review_type: full-spec-review` with no `phase_number`, writes to `reviews/full-spec-review.md`, sets
`current_phase: 999` / `next_task: bsh-final` on a clean pass, and verifies all three AVL rows are
`Confirmed` (not "no row applies").

## Concerns and risks

The review task is low-risk: three independent phases, each already clean-reviewed, with a small total diff
(three production files, additive observability + `args` declarations, no refactors). The main authoring
risk — spine drift when adapting the larger full-spec template — was mitigated by preserving the spine and
pre-spine headers verbatim, delegating the full methodology + Output Format to a runtime read of the base
template, and layering the spec focus as subsections/appendix. The one substantive watch-item for the
reviewer is the carved-out-scope integrity check: because the `sectionPath`/`PreviewFailure` cluster is the
disjoint-channel boundary whose crossing would re-open a safety hole (assumption A3), a phase change that
touched either channel is a BLOCK-eligible finding even though all three phases passed their own reviews —
phase reviews are scoped to their own diff and would not see a cross-channel interaction.

## Post-review revisions (Phase 999 create-next-tasks review, REQUEST_CHANGES)

The phase review surfaced one Low finding (L1): `review/prompt.md`'s "How to work" section directed the
reviewer to run the validation gates but did not explicitly state that the review step runs as a subagent
(independent of the main thread), whereas the human-decision step is clearly marked main-thread-only. A
one-sentence clarification was added at the top of "How to work" stating the review step runs as a subagent
and that executing the gates plus producing the report is its job, not a downstream step's. This is a
clarity sharpening only — the three-section spine, the runtime-read delegation of the base methodology, the
spec-specific Section 1 focus, and the Assumption-Log Closure appendix are all unchanged.
