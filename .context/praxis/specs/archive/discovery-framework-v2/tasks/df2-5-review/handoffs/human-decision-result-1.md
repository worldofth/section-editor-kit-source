# Human-Decision Result — df2-5-review

## Decision 1: Code Findings

**Verdict**: REQUEST_CHANGES

The single Medium finding (M1 — A6 in spec.md still "Pending" at Phase 5 close) was approved for remediation via review-fix.

The review-fix step applied the M1 remediation in `review-fix-result-1.md`: A6's "Current Status" column transitioned from "Pending" → "Confirmed", and the "Outcome" column was populated with grounded rationale citing df2-4-1's question-ledger removal and df2-5-1's categories scaffolding.

Post-fix appendix re-runs: A=PASS, B=PASS, C=PASS, D=FAIL→PASS.

## Decision 2: Lesson Recommendations

**Verdict**: APPROVE all

Approved the optional sharpening recommendation for `refactors-replace`:
- Added "(e) prose-level pointer references inside surviving markdown documents — canonical-source citations, route-identifier mentions, code-block-embedded comments inside SKILL files, framework docs, or other surviving markdown deliverables" to the enumerated consumer surfaces in the Discipline section.
- Extended the Validation field to record the discovery-framework-v2 Phase 5 application as a new prose-level validation point (df2-5-2's in-scope cleanup of `init/SKILL.md` and `category-retrospective/SKILL.md`).

No new lessons recommended — Phase 5 surfaced no novel pattern.

## Decision 3: Template Catalogue Recommendations

**Verdict**: APPROVE all

Approved all three optional template refinements:

1. **`templates/generator/skill-implementation.md` Verbatim-Anchor Pattern** — added a "Duplicate-list edge case" sub-note to item 1 of the Verbatim-Anchor Pattern shape: anchor blocks targeting list structures that repeat across multiple file regions should include one extra prose line of surrounding context to disambiguate. Validated in discovery-framework-v2 df2-5-1.

2. **`templates/evaluator/prompt-markdown-only.md` Phase S item 4** — added a "Refactors-replace in-scope-fixes exception" clarification: when the task's `lessons` array includes `refactors-replace`, additional `M ` entries may represent in-scope consumer-side cleanup and should be adjudicated in Phase Q rather than flagged in Phase S, provided the generator handoff names them with rationale. Validated in discovery-framework-v2 df2-5-2.

3. **`templates/evaluator/prompt-markdown-only.md` Phase Po codification** — graduated the default-skip codification from nine-consecutive (audit-route Phase 5) to twelve-consecutive (audit-route Phase 5 + discovery-framework-v2 Phase 5). Added a codified abbreviation: subsequent framework-markdown tasks may use a one-paragraph rationale citing the template precedent rather than re-deriving the five required elements verbatim. The skip is still NOT silent — the rationale section (full or abbreviated) is still required.

## Routing

All three decisions resolved; pipeline proceeds to documentation step. Documentation should:
- Advance `current_phase` 5 → 6
- Advance `next_task` → `df2-6-1`
- Record df2-5-review as `passed`
- Note the M1 remediation, the refactors-replace lesson sharpening, and the three template refinements in the progress session
