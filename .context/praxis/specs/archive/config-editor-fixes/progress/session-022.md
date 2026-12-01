# Session 022: cef-review-full — Full-spec review documentation

**Task**: cef-review-full — Full-spec review  
**Date**: 2026-04-17  
**Type**: review

## Summary

Full-spec review concluded with an APPROVE verdict (0 Critical / 0 High / 2 Medium / 3 Low findings). The human approved all lesson and template catalogue changes but declined to remediate the existing review findings, instead requesting a new Phase 7 end-to-end render-fidelity validation phase before spec closure. No review-fix step was executed (no findings were remediated). The spec's closure gate (Gate 4) is NOT_READY — cef-final remains blocked until Phase 7 completes.

## Review Verdict

**Recommendation**: APPROVE — the `config-editor-fixes` spec is coherent and complete across all six implementation phases.

All four acceptance criteria verified in the final code state:
1. Showcase.yaml round-trips without crashes or structural data loss
2. Content-22.yaml round-trips preserving `multiple` and the full inline `sections` tree
3. Field editor shows Content/Options tabs for common-options field types and single view for structural types
4. Common-options list (`COMMON_OPTION_HANDLES`) is defined in a single source of truth

All phase reviews closed on APPROVE (Phase 5 after one REQUEST_CHANGES cycle). All mechanical validations pass: type-check, lint, 95 test files / 1572 tests, build, lint:config (10/10), lint:config:field-types (39/39), PHP tests (323/1130 assertions). Deviation budget assessment: actual delivery is 3 (cef-4-5, cef-5-3, cef-6-2), exactly at the lower end of the projected 3–5 range.

## Review Findings

### Medium Findings (2, both deferred by human)

**M1 — Stale `src/dev/configs/showcase.yaml` references in `spec.md` Architecture Overview and project plan**: The dev harness was removed in cef-2-2; the canary today is the WordPress-reachable `site/web/app/themes/sage/resources/views/blocks/showcase.yaml`. References to the deleted dev path create confusion for future readers. **Human decision**: SKIP — "I don't care too much about, happy to skip as it was referencing a git diff that I didn't want to keep."

**M2 — Deviation-count discrepancy**: `tasks/index.yaml` correctly states 3 deviations; the review prompt (frozen at cef-review-full creation, one minute before cef-6-2 completed) asserts 2, as does the task-creation-result handoff. cef-6-2's deviation is fully recorded in the task index and progress index but was not known at review-task-creation time. **Human decision**: SKIP — no remediation needed; documentation will note the discrepancy.

### Low Findings (3, all deferred by human)

**L1 — Select load-path key order**: `ConfigTransformer.php:801-808` still uses the pre-cef-4-4 key append order (cosmetic, no functional effect). **Human decision**: SKIP.

**L2 — Children.yaml grouping note**: Already addressed in Phase 5 review-fix; informational only. **Human decision**: SKIP.

**L3 — Leftover screenshot files**: Four iteration-1 PNGs in cef-6-2 handoffs; repository hygiene. **Human decision**: SKIP.

## Human Decision Summary

**Decision 1 — Code Findings**: REQUEST_CHANGES, but only to add Phase 7. All existing M/L findings deferred (human explicitly skipped M1, M2, L1, L2, L3).

**Decision 2 — Lessons**: APPROVE all catalogue changes:
- Promote `handoff-runtime-read` from weight 1 → 2
- Promote `sweep-table-in-handoff` from weight 1 → 2
- Add new lesson: `fixture-isolation-for-round-trip-tests` (weight 2, category: testing)
- Add new lesson (emerging): `spec-assumed-URL-verification` (weight 1, category: process)

**Decision 3 — Templates**: APPROVE all catalogue changes:
- Rec 1: Add "Predecessor Handoff Runtime Read" sub-section to `generator/general.md`
- Rec 2: Add "Live-Surface Verification" step to `generator/react-component.md`
- Rec 3: Add `rg` flag one-liner to `CLAUDE.md` and mirror in `generator/general.md`
- Rec 4: Add inline-private-helper sub-bullet to `generator/react-component.md`
- Rec 5: (was M1 edit to spec.md) — SKIP per Decision 1

**Gate 4 — Spec-Closure Readiness**: NOT_READY

The human requested a new Phase 7 end-to-end render-fidelity validation task (or task set) to verify that every field type round-trips from config-editor authoring through PHP transformation through Sage block template rendering without value loss. The specific concern flagged: the `hidden` field type stores its value in config (added in cef-4-3); does that config-set value propagate to the rendered Sage template? This is out of scope for standard review-fix remediation; it is a new validation phase that may spawn additional fix tasks. cef-final must remain blocked until Phase 7 completes.

## Spec-Wide Consolidation

The spec delivered 22 tasks across 6 implementation phases (plus Phase 999 closure) with 2 deviations (revised to 3: cef-4-5, cef-5-3, cef-6-2). All phase reviews closed on APPROVE (Phase 5 on second iteration after cef-5-3's scope expansion). Nine lessons were prescribed across the phases; the review recommended promoting two from weight 1 → 2 and adding two new lessons. Five template catalogue improvements were recommended (M1 deferred; the remaining four approved by human).

### Cross-Phase Consistency Verification

End-to-end round-trip fidelity holds for all three load-bearing data structures:
- **post_type**: Uses the repeater-of-strings pattern on both save (ConfigTransformer.php:535-542) and load (1047-1055); verified via cef-1-2 and cef-6-2 Scenario F
- **taxonomy**: Correctly uses `setStringOpt` at line 546 per A1's invalidation
- **children.sections**: Round-trips through the `_inline` marker mechanism (wrap on load, unwrap on save) with a legacy-shape branch for backward compatibility; verified via cef-5-3 Scenario E and cef-6-2 Scenario F

Phase 5 → Phase 6 integration risk did not materialise. The Phase 6 partition lives entirely within `ComponentBody.tsx` and `TopLevelFields.tsx` and does not import or interfere with the `_inline` detection path in `ChildrenField.tsx`. Browser Scenarios A and E of cef-6-2 confirmed that a `children` field renders Content/Options tabs without disrupting its inner inline-section rendering.

### Assumption Validation Log

All six rows (A1–A6) have final status with explicit Outcome text and no stale entries:
- A1: Invalidated (taxonomy does not crash like post_type)
- A2: Validated (Phase 4 was five surgical patches, not a rewrite)
- A3: Refined (dedicated child-section.yaml field-type)
- A4: Confirmed (only tab/tabs/sections lack common options)
- A5: Confirmed (children.sections preserves inline objects)
- A6: Invalidated (post_type is array, not single string)

## Process Observations

Three notable cross-phase patterns emerged during the review:

1. **Handoff runtime reads**: 5+ tasks in Phases 4–6 explicitly read predecessor handoffs at the start of generator execution. The review recommended promoting the `handoff-runtime-read` lesson from weight 1 → 2 to mark this as established discipline.

2. **Ripgrep flag confusion**: A recurring pattern across Phases 5–6: generators attempted `rg --include='*.tsx'` (grep/ack idiom) instead of ripgrep's `-g '*.tsx'` or `-t tsx` form. The review recommended a one-liner in CLAUDE.md documenting ripgrep's flag set.

3. **Spec-assumed URL verification**: cef-6-2 iteration 1 failed due to a hardcoded PHP route assumption that did not exist in the live router. The review recommended adding a "Live-Surface Verification" step to the react-component template to surface such mismatches earlier. This is emerging as a weight-1 lesson to watch for recurrence.

## Closure Status

**cef-review-full task**: PASSED (the review-full task itself completed successfully — APPROVE recommendation delivered, human decision captured, Phase 7 follow-up surfaced)

**Spec closure**: NOT_READY (blocked by human's Phase 7 request). cef-final remains pending. The orchestrator should not invoke cef-final; instead, the human must author Phase 7 tasks via `/create-tasks` (or `/create-spec` if scope warrants) and execute them before cef-final can run.

**Lesson and template changes**: APPROVED by human; can be applied in parallel with Phase 7 execution (not on the cef-final critical path, but ordered before closure for catalogue coherence).

## Status

**Task**: cef-review-full → **PASSED**  
**Current phase**: 999 (spec closure, Phase 7 pending)  
**Next task**: null (orchestrator will surface Phase 7 authoring to human; cef-final is gated)  
**Spec closure**: NOT_READY, pending Phase 7 completion
