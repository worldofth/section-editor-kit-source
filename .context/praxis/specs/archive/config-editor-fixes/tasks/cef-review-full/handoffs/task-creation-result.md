# Task Creation Result: cef-review-full

## Task Overview

- **ID**: cef-review-full
- **Title**: Full-spec review
- **Phase**: 999 — Spec closure
- **Complexity**: 2hr
- **Depends on**: cef-1-review, cef-2-review, cef-3-review, cef-4-review, cef-5-review, cef-6-review (all six phase reviews)
- **Model**: opus (per `default_model: opus` in `tasks/index.yaml`)

cef-review-full is the final quality-gate for the config-editor-fixes spec. It conducts a holistic cross-phase review spanning the spec's six implementation phases and 22 tasks, assesses whether the spec is ready for closure, and (via its human-decision gate) decides whether the spec transitions to `completed.yaml` via `cef-final` or requires additional work before closure.

Unlike phase reviews (which look at code changes within one phase), the full-spec review's value is in finding cross-phase inconsistencies, end-to-end data-flow breaks, and accumulated technical debt that individual phase reviews did not surface. The output is a structured review report, a human-decision handoff with four gates (three formal decisions plus an informal closure-readiness gate), an optional review-fix handoff, and a documentation handoff that advances the spec toward cef-final.

## Template Catalogue Patterns Referenced

- **Review**: `templates/review/full-spec-review.md`, **adapting**. The template provides the authoritative methodology — context loading procedure, nine holistic analysis dimensions (end-to-end data flow, cross-phase consistency, completeness, component boundary analysis, previous review integration, spec fidelity, process observations, task design assessment, template evolution analysis), severity categories, and three-section report structure (Code Findings / Lesson Recommendations / Template Catalogue Recommendations). Adapted for `config-editor-fixes` by naming ten spec-specific focus areas that carry extra weight:

  1. End-to-end round-trip fidelity across post_type / taxonomy / children.sections (the three data structures the spec was primarily about)
  2. Deviation budget analysis (spec projected 3-5 deviations; actual is 2 — cef-4-5 and cef-5-3)
  3. Assumption Validation Log completeness (spec has 6 assumptions A1-A6 with explicit outcomes)
  4. Spec fidelity across the four acceptance criteria (showcase round-trip, content-22 round-trip, Content/Options tabs, common-options single source of truth)
  5. Transformer contract preservation (read-permissive / write-prescriptive asymmetry documented in Architecture Overview)
  6. Phase 5 → Phase 6 coherence (cef-5-3's `_inline` marker mechanism must not be broken by cef-6-2's partition)
  7. Dev harness removal verification (grep for stale references in live skills/agents/templates)
  8. Lesson prescription cross-phase aggregation (9 lessons prescribed across 22 tasks; under- or over-prescription patterns)
  9. Template catalogue usage across the spec (customisations repeated in 3+ tasks as formalisation candidates; the Phase 5 `add-field-type-yaml.md` finding carried forward)
  10. Showcase.yaml as informal regression canary (state verification, history audit, discipline discoverability)

- **Human-decision**: `templates/review/human-decision.md`, **adapting**. Three-gate structure preserved (Code findings / Lessons / Templates). Severity calibration tuned to full-spec scope: Critical is reserved for cross-phase data-flow breaks and acceptance-criterion failures; High covers cross-phase inconsistencies and `_inline` path breakage; Medium covers pattern drift and prescription/customisation aggregation findings; Low covers documentation and stale references in archived specs. A fourth informal gate — "spec closure readiness" — is added explicitly so the human can surface closure concerns separate from the three formal decisions. This gate routes the orchestrator's next action (proceed to documentation → cef-final vs block cef-final until prerequisites clear).

- **Review-fix**: `templates/review/review-fix.md`, **as-is**. Generic remediation template; no full-spec-specific adaptation needed. The thin adaptation file names likely remediation scopes (round-trip regressions, `_inline` path restoration, acceptance criterion gap coverage, assumption log sync, deviation-count sync, lesson authoring, template formalisation) but delegates methodology to the template. Explicitly notes that full-spec remediation is broader than phase-review remediation (cross-phase fixes, documentation catch-up, stale-reference sweeps, spawned-task specifications) and that spawned standalone tasks are common rather than rare at this scope.

- **Documentation**: `templates/documentation/review.md`, **as-is**. The review variant handles review / human-decision / review-fix handoff inputs natively — validated in cef-5-review and cef-6-review. Full-spec-specific notes emphasize the closure-readiness bookkeeping (DO NOT transition the spec to completed.yaml — that is cef-final's job), the top-level index field updates (next_task → cef-final if Gate 4 is READY), and diagram currency evaluation (crud-operations.md and recursive-nesting.md may need reassessment if review-fix touched transformer or recursive-nesting code).

## Validations Rationale

`validations: []` — review tasks have no automated validation. The review step re-runs the spec's mechanical validations (type-check, lint, test, build, php-test, lint-config, lint-config-field-types) as part of the review methodology, but the task's own validations array is empty. This matches the precedent from every phase review task in this spec.

## Prompt Design Choices

The review prompt is optimised around five spec-specific risks that single-phase reviews cannot surface:

1. **End-to-end data-flow verification**. The spec was fundamentally about round-trip fidelity for three structures (post_type, taxonomy, children.sections). Phase reviews each verified their own slice, but only the full-spec review can trace the complete load → edit → save loop in the current code state and confirm nothing regressed across phase boundaries. The prompt makes this §1 (highest priority) with concrete tracing instructions for each of the three structures.

2. **Deviation budget analysis**. The spec was unusual in projecting a specific deviation count (3-5). Actual delivery was 2. This under-deviation can be a sign of excellent planning OR a sign of unrecorded approach changes. The prompt directs the reviewer to cross-check the two recorded deviations for permanent value, assess both for technical-debt risk, and aggregate process-reflection files for "I had to change approach here" notes that may not have been formalised as deviations. This is a content analysis only a full-spec review can do.

3. **Phase 5 → Phase 6 integration risk**. cef-5-3's scope expansion introduced a cross-layer mechanism (_inline marker at storage; lostValues detection at render). Phase 6's partition work at the render layer could accidentally touch this path and break showcase.yaml's `meta_tag` round-trip. The prompt makes this §6 with a concrete tracing procedure: read the partition's integration site, confirm no cross-file coupling to ChildrenField/ComponentList/ComponentCard, and cross-check with the most recent showcase round-trip evidence. This is the single largest cross-phase integration risk in the spec.

4. **Lesson and template aggregation**. Nine lessons were prescribed across 22 tasks; aggregating under- and over-prescription patterns is impossible within a single phase review. Similarly, template customisation patterns across 22 manifests can surface formalisation candidates (a customisation repeated in 3+ tasks signals a template gap). The prompt provides concrete aggregation targets (per-lesson prescription list, per-template customisation grouping) so the reviewer produces actionable catalogue recommendations rather than vague sentiments.

5. **Assumption Validation Log as first-class check**. The spec uses an unusually formal assumption-log discipline (six rows, explicit lifecycle statuses). The prompt treats this as a completeness gate: every row must have a final status grounded in evidence. Silent validation (a fact was proved but the log was never updated) is itself a finding because it breaks the spec's own assumption-tracking contract.

The human-decision prompt mirrors the review prompt's structure but adds the Gate 4 informal closure-readiness question. Full-spec reviews are the gate between active and completed; the human needs an explicit artifact stating "ready to close" or "not yet, because X". The three formal decisions (Code / Lessons / Templates) answer "what should change"; Gate 4 answers "can the spec close now".

The review-fix prompt is thin but names broader scopes than phase-review remediation typically involves (cross-phase fixes, documentation catch-up, stale-reference sweeps, spawned-task specifications). This is honest about the difference: full-spec remediation commonly produces one coordinated commit touching files from multiple phases, or spawns standalone tasks for thicker catalogue updates.

The documentation prompt is cautious about boundary enforcement: do NOT transition the spec to completed.yaml; do NOT edit active.yaml; do NOT author spawned tasks. Those are cef-final's job (for the transition) or the orchestrator's job (for handing spawned-task specs to /create-next-task). The documentation step's role is strictly progress session, index bookkeeping, diagram currency, commit message, and process reflection.

Context files: none. The review step reads all spec artifacts via dynamic context (`handoffs: all`, `progress: path`) plus the spec, plan, config, and lesson files via well-known paths. Embedding context copies would duplicate state and introduce drift.

## Concerns and Risks

- **Review scope ambition**: the prompt asks the opus reviewer to trace three data flows, verify four acceptance criteria, audit six assumption-log rows, aggregate nine lesson prescriptions, and assess twenty-two manifest customisations. This is the full design scope of a full-spec review, not an overreach — but it is dense. The reviewer must prioritise if time-bound. Mitigation: the prompt explicitly ranks §1 (data flow) as highest priority and §4 (acceptance criteria) as a bright-line requirement; other sections are content the review can trim depth on if necessary while still producing actionable findings.

- **Gate 4 informality**: the closure-readiness gate is described as "informal" because it is implied by Decision 1's verdict. Separating it explicitly risks the human giving inconsistent answers across gates (APPROVE + NOT_READY). Mitigation: the routing section in the human-decision handoff explicitly resolves the conflict — any NOT_READY answer blocks cef-final regardless of Decision 1. Documentation will honour the NOT_READY verdict over a confused APPROVE.

- **Spawned task scoping**: the review-fix step permits spawned standalone tasks for Decision 2 or 3 outcomes. There is a risk of proliferating Phase 999 additions that never close. Mitigation: the review-fix prompt emphasises that spawned tasks do NOT block cef-final — they are separable from code closure. The spec can transition to completed.yaml even if lesson or template spawned tasks remain pending elsewhere. This matches how config-editor-v2 remained at its original path after completion.

- **Assumption Validation Log interpretation**: if the reviewer reads the log and finds a row whose status seems accurate but whose outcome text is vague, judgement is required to distinguish "accurate but terse" from "stale". The prompt provides the log's current state for each row so the reviewer has a baseline — any discrepancy from the file's current content is a finding.

- **Deviation-budget assessment subjectivity**: both recorded deviations (cef-4-5 and cef-5-3) were accepted as valid at their respective phase reviews. The full-spec review is specifically tasked with a second-look assessment: are they still valid in retrospect? This is a judgement call that different reviewers might answer differently. The prompt frames it via specific sub-questions (flag global scope? coupling between layers? stable contract?) so the analysis is evidence-based rather than taste-based.

- **Under-deviation interpretation**: 2 deviations vs projected 3-5 is a 40% under-count. Is this because the plan was excellent, or because some deviations went unrecorded as informal adjustments? The prompt explicitly asks the reviewer to cross-reference process-reflection files. Residual risk: a process-reflection file may have a nominal "retry" reason masking an actual approach change. The reviewer's judgement resolves this — some ambiguity is acceptable in a retrospective analysis.
