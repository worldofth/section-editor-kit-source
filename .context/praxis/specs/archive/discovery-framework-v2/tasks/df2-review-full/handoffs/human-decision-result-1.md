# Human Decision Result — Full-Spec Review (discovery-framework-v2)

## Decision 1: Code Findings

**Verdict:** `REQUEST_CHANGES: fix all High, Medium, and Low issues`

Scope: every Section 1 finding regardless of severity, plus every Appendix A High (missing canonical reviews/ files), plus the Appendix C Acceptance Criterion 9 PARTIALLY MET resolution (which review-fix completes by applying H2 + H3).

**Findings to fix:**

- **H1** (High) — Dual-Write Retroactive Sweep gap: copy three byte-identical canonical files:
  - `tasks/df2-2-review/handoffs/review-result-{latest}.md` → `reviews/phase-2-review.md`
  - `tasks/df2-4-review/handoffs/review-result-{latest}.md` → `reviews/phase-4-review.md`
  - `tasks/df2-5-review/handoffs/review-result-{latest}.md` → `reviews/phase-5-review.md`
- **H2** (High) — `.context/discovery/templates/session.md` line 28: change `discovery-identity` to `discovery-framework`
- **H3** (High) — `.frameworks/discovery/routes/category-retrospective/SKILL.md` line 151: revise the YAML-appendix-keys sentence to distinguish v2-current writes (four keys: `questions-deployed`, `lenses-touched`, `session-retrospective-notes`, `re-entry-markers`) from v1-historical parser tolerance (`skipped-frameworks`)
- **H4** (High) — `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml`: update `meta.deviation_tracking.current_count` from `0` to `2`, update `meta.deviation_tracking.tasks_with_deviations` from `[]` to `[df2-5-2]`, and populate df2-5-2's `deviations:` array with the two within-task pointer updates per the Phase 5 review's Section 2 record
- **M1** (Medium) — Content-surface extraction not exercised against v2-written artefacts: review-fix records the deferred-risk note in the appropriate surface (likely a note appended to the spec.md Process Observations section or to a follow-up backlog file as the review report prescribes — review-fix to consult the review report Section 1 for the exact resolution path)
- **M2** (Medium) — Phase-review template-evolution backlog not landed in templates: addressed jointly with T1–T8 template-catalogue updates (Decision 3 approved all)
- **L1** (Low) — Orchestrator slash-command path naming clarification per review report Section 1
- **L2** (Low) — Gate-count phrasing clarification per review report Section 1
- **L3** (Low) — Stat precision clarification per review report Section 1
- **L4** (Low) — Phase 5 in-scope sweep audit-trail note per review report Section 1

**Post-fix sweep verification required:** re-run the canonical sweep from `tasks/df2-review-full/review/prompt.md` Appendix C bullet 9 (eight ripgrep commands); confirm all eight return zero hits.

## Decision 2: Lesson Recommendations

**Verdict:** `Approve` — apply all Section 2 recommendations as written

Per the review report Section 2:
- No new lessons recommended (Phase 6 already codified `conversational-skill-validation-discipline` weight 3)
- No weight adjustments
- Optional sharpening for `refactors-replace` (extend consumer-surface enumeration to prose-level pointer references) — apply as the reviewer prescribed
- No deprecations; no merges

## Decision 3: Template Catalogue Recommendations

**Verdict:** `Approve` — apply all eight recommendations as written

- **T1** (High priority) Drop `-E` flag from `prompt-markdown-only.md` and `skill-implementation.md` evaluator templates
- **T2** (High priority) Add negative-assertion-grep-collision pre-publish reminder to `skill-implementation.md`
- **T3** (High priority) Add spec-to-prompt cross-check pre-publish step to `skill-implementation.md`
- **T4** (Medium priority) Codify Phase Po default-skip clause for markdown-only specs
- **T5** (Medium priority) Sharpen `mechanical-sweep.md` catalogue and inventory guidance (favour `rg -c` over manual transcription)
- **T6** (Medium priority) Extend `general.md` / `prompt-markdown-only.md` for the conversational-vs-autonomous validation pattern
- **T7** (Low priority) Phase 6 worked example in `phase-review.md`
- **T8** (Low priority) `prompt-markdown-only.md` Section 1 rule wording clarification

After applying any template-file additions, renames, or material changes, update `.context/praxis/templates/composition-diagram.md` per the base template's "Update composition-diagram.md for any template file change" sub-step.

## Sidebar Disposition

Live-regression closure verification: N/A. discovery-framework-v2 is markdown/YAML; Phase 6 browser-gate was main-thread conversational validation per `conversational-skill-validation-discipline`. Recorded here for auditability.

## Summary

Full "fix all" scope across all three decisions. No deferrals. Review-fix proceeds with Inline Execution Path. No task creation expected.
