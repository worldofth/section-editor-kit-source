# Session 036: Full-Spec Review — Review, Decision, and Remediation

## Review Scope and Findings

The full-spec review conducted a comprehensive holistic analysis of the config-editor-v2 implementation across all 8 phases plus Phase 6.5 fixes. The review examined the complete data flow from field-type YAML definition through PHP loading, React form rendering, config saving, and round-trip transformation. It analyzed cross-phase consistency in naming conventions, data shapes, and component boundaries, verified spec fidelity against the documented requirements, and integrated findings from all nine prior phase reviews.

The review produced one high-severity finding and three medium-severity findings:

- **H1 (High)**: Field-type picker modal exposed structural types (`tab`, `children`, `sections`) that spec.md lines 82–84 explicitly excluded from user selection. Root cause: `AdminPages::loadFieldTypes()` globbed all field-type YAMLs without filtering; the picker had no mechanism to distinguish selectable from structural types.
- **M1 (Medium)**: Convention for "which field types appear in the picker" was undocumented. The review flagged this as an implicit assumption about runtime behavior that should be explicit.
- **M2 (Medium)**: `AdminPages::loadFieldTypes()` parsed all 37 field-type YAMLs on every admin render with no caching, leading to redundant file I/O.
- **M3 (Medium)**: `.wce.yml` file creation used default umask while adjacent `mkdir` calls explicitly set `0755`, creating inconsistent file-mode handling across the same operation.

Additionally, four low-severity findings were flagged: residual `metaConfig` variable names (L1, already resolved in Phase 8), `@file_put_contents` error suppression (L2), `children.yaml` category inconsistency (L3), and `next_task` pointer cleanup (L4). The Assumption Validation Log in spec.md contained five assumptions (A1–A5) marked as Pending despite being validated in implementation; all rows required updating.

## Human Decision

The human rejected H1 and M1 based on architectural reconsideration. The structural types `tab`, `children`, and `sections` are **intended** to be user-selectable field types in the picker — they are essential authoring tools, not noise to be hidden. The spec.md wording that excluded them was incorrect. The corrective action was to rewrite spec.md lines 82–84 to affirm these types as first-class selectable field types, rather than adding picker-filter logic. M1 was also rejected as unnecessary — the YAML file itself IS the source of truth for the runtime convention; no additional documentation was needed.

The human **accepted** M2, M3, and L1 for remediation:
- M2: Add caching to `AdminPages::loadFieldTypes()` (request-scoped memoization or WordPress transients)
- M3: Consistent file-mode handling on `.wce.yml` write
- L1: Rename residual `metaConfig` variables (though review-fix discovered these had already been cleaned up in Phase 8)

The Assumption Validation Log (A1–A5) was required to be updated from Pending to Validated with supporting evidence. The human also approved new lesson recommendations and template catalogue updates per the review-fix scope.

## Review-Fix Application

The review-fix step successfully implemented all accepted remediations:

1. **H1 Spec Correction**: Rewrote spec.md lines 82–86 to correctly describe `tab`, `children`, and `sections` as first-class selectable field types. The exclusion list was replaced with an affirmation, and `hidden` and `section-picker` are documented as runtime-only types with no YAML files.

2. **Assumption Validation Log**: Updated spec.md A1–A5 rows from "Pending" to "Validated", filling in phase reference, validation method, and outcome evidence for each assumption.

3. **M2 Fix**: Added private `$fieldTypesCache` property to `AdminPages` class, keyed by directory path. The `loadFieldTypes()` method now seeds and reuses this cache within each request. Missing-directory checks are also cached, eliminating redundant `is_dir()` stats.

4. **M3 Fix**: Added `@chmod($configPath, 0644)` after the `.wce.yml` file_put_contents call in `handleCreateConfig()`, matching the explicit `0755` mode used for adjacent mkdir operations.

5. **L1 Finding**: Verified resolved — `rg metaConfig` across the plugin directory returned zero matches. Phase 8 cleanup (`86c1dc3`) had already removed all residual `metaConfig` variable names; no additional rename was needed.

6. **Lesson Changes**: 
   - Bumped `reconciliation-awareness` weight from 2 → 3 in lessons/index.yaml, with added documentation about the three-phase observation window before codification.
   - Created new lesson `spec-category-assumption-verification` (weight 2, category process) — reframed from the original "structural-vs-selectable-field-types" recommendation. The new framing emphasizes verifying spec-author category exclusions against real authoring workflows before locking them in, rather than filtering structural types.

7. **Template Catalogue Updates**:
   - Created `.claude/templates/generator/add-field-type-yaml.md` — specialized template for authoring new field-type YAMLs, including picker-visibility rule (all YAMLs appear in picker; no filter exists), canonical category list with Layout category explicitly including tabs, repeater, children, tab, sections, and round-trip coverage reminder.
   - Backported `.claude/templates/generator/refactor.md` with "Predecessor Output" and "What Stays" sections, capturing patterns from cev2-5-1, cev2-6.5-7, and cev2-8-1.
   - Augmented `.claude/templates/review/phase-review.md` with assumption-log update item in Analysis Dimensions, flagging unchanged "Pending" rows as Medium findings.
   - Updated `.claude/templates/composition-diagram.md` to document the new generator template and note refactor.md enhancements.

## Validation

All validation checks passed after review-fix:

| Check | Status | Detail |
|-------|--------|--------|
| type-check | PASS | `tsc -b --noEmit` clean |
| lint | PASS | `eslint .` clean |
| test | PASS | 1540 tests across 92 files, all passing (Vitest) |
| build | PASS | Vite build succeeded (premium profile) |
| php-test | PASS | PHPUnit 316 tests / 1095 assertions, all passing |

## Summary

The full-spec review confirmed that the config-editor-v2 implementation is architecturally sound and well-executed across all phases. The primary issue was a spec-author error (H1): structural types were intended to be selectable, but were mistakenly documented as excluded. The review-fix step corrected the spec to reflect the actual, correct design. Secondary issues (M2 caching, M3 file-mode consistency) were remediated with inline code changes. The Assumption Validation Log was updated to reflect validated assumptions. Lessons and templates were enhanced to codify the spec-versus-reality verification pattern and establish best practices for field-type YAML authoring. All validation passed. The spec is now ready for completion.

## Deferred Findings

The following findings were explicitly deferred per human decision:
- H1 picker-filter implementation (rejected — spec was the error, not the code)
- M1 runtime-vs-YAML convention documentation (rejected — YAML file IS the source of truth)
- L2 `@file_put_contents` error suppression (deferred)
- L3 `children.yaml` Layout category reassessment (deferred — category assignment depends on viewing children as layout-composition tool, which is appropriate)
- L4 `next_task` pointer cleanup (deferred — handled by cev2-final pipeline)

## Next Task

With the full-spec review complete and all remediation applied and validated, the spec moves to the final completion task: `cev2-final`.
