# Session 010 — ftc-5-1: Migrate 11 premium field-type YAMLs from free to pro plugin directory

**Date**: 2026-05-26
**Task**: ftc-5-1
**Status**: passed
**Type**: standard

## Overview

Phase 5's migration of 11 premium field-type YAMLs from the free plugin's `configs/field-types/` directory to the pro plugin's directory was completed successfully. The generator moved all 11 files via `git mv`, extended the `lint:config:field-types` script to validate both directories, and ran pre-migration audits confirming no hardcoded path references or React-side feature-flag filters would prevent the migration. The evaluator validated the migration through mechanical checks (type-check, lint, test, build, dual-directory lint run) and asymmetric browser verification: the 11 migrated field types are absent from the free picker and present in the premium picker, with no admin error notices on either site.

## What Was Delivered

The generator produced:

1. **Eleven `git mv` operations** (preserving git history): post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed from free to pro directory.
2. **Package.json lint:config:field-types script extended** from a single invocation (free directory only) to a chained `&&` invocation that validates both the free directory (26 YAMLs) and the pro directory (12 YAMLs) in sequence. The script fails if either directory has schema-invalid files.
3. **Pre-migration audit results** documenting the two assumption validations: Audit 1 confirmed zero hardcoded-path references to any of the 11 specific filenames across production code, tests, and scripts (resolving assumption A4). Audit 2 confirmed zero React-side `fieldTypes` references in `src/admin/` that could be filtering premium field types beyond YAML discovery (resolving assumption A7).

All 11 renames showed `R100` (100% similarity) — no content modification occurred during the migration. The free directory now contains 26 YAMLs (down from 37); the pro directory now contains 12 YAMLs (the 11 migrated files plus the pre-existing shortcode.yaml).

The evaluator independently verified both pre-migration audits (Audit 1 and A7 grep commands both matched the generator's reported output), ran all six mechanical checks (type-check, lint, test, build, lint:config:field-types, browser), and captured the free/pro split via agent-browser. Scenario A (free site) verified that all 11 migrated field types are absent from the picker, the premium category buttons (Compound, Icon, WordPress Relational) are also absent, and no admin-notice errors appear. Scenario B (premium site) verified that all 12 premium field types (11 migrated + shortcode) are present in the picker with all premium category buttons visible, and no error notices.

## Git Status

Expected git diff (from prompt): 11 renames and one modified `package.json`. Actual state verified:

```
R  site/web/app/plugins/wp-component-editor/configs/field-types/address.yaml → ... pro/configs/field-types/address.yaml
R  site/web/app/plugins/wp-component-editor/configs/field-types/block-padding.yaml → ... pro/configs/field-types/block-padding.yaml
R  site/web/app/plugins/wp-component-editor/configs/field-types/icon.yaml → ... pro/configs/field-types/icon.yaml
R  site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml → ... pro/configs/field-types/link.yaml
R  site/web/app/plugins/wp-component-editor/configs/field-types/location.yaml → ... pro/configs/field-types/location.yaml
R  site/web/app/plugins/wp-component-editor/configs/field-types/map.yaml → ... pro/configs/field-types/map.yaml
R  site/web/app/plugins/wp-component-editor/configs/field-types/menu.yaml → ... pro/configs/field-types/menu.yaml
R  site/web/app/plugins/wp-component-editor/configs/field-types/oembed.yaml → ... pro/configs/field-types/oembed.yaml
R  site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml → ... pro/configs/field-types/post-object.yaml
R  site/web/app/plugins/wp-component-editor/configs/field-types/taxonomy.yaml → ... pro/configs/field-types/taxonomy.yaml
R  site/web/app/plugins/wp-component-editor/configs/field-types/user.yaml → ... pro/configs/field-types/user.yaml
 M package.json
```

Plus two untracked items (evaluator screenshots and handoff files). Git diff --stat shows exactly 2 file changes (+12, -2), confirming the package.json script extension was the only source-code modification. No divergence from expected state.

## Acceptance Criteria

**AC #6 (from spec.md)**: "All 11 premium field-type YAMLs (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) live in `wp-component-editor-pro/configs/field-types/`. Verified via `ls` AND via agent-browser (absent from free picker, present from premium picker)."

Verified via three mechanisms:
1. **ls verification**: 12 files in pro directory (11 migrated + shortcode.yaml) ✓
2. **Free-site browser**: Scenario A confirmed all 11 absent, all 26 free-tier types present, premium categories absent ✓
3. **Premium-site browser**: Scenario B confirmed all 12 premium present, all 38 total (26 + 12) present across all premium categories ✓

AC #6: **MET**.

## Assumption Validation Log Audit

### A4: "No test/fixture hardcodes the 11 misplaced premium YAML paths"

**Generator's pre-migration audit command**:
```
rg -F "configs/field-types/" tests/ src/ cli/ scripts/ site/web/app/plugins/ 2>/dev/null
```

Output: generic directory references and legitimate loader paths only. Secondary sweep (`rg -F "field-types/post-object.yaml"` etc. for each of the 11 names) returned zero hits.

**Status**: Confirmed ✓  
**Validated When**: Phase 5 (ftc-5-1)  
**Validation Method**: `rg -F "configs/field-types/"` across `tests/`, `src/`, `cli/`, `scripts/`, `site/web/app/plugins/` during ftc-5-1 pre-migration audit; secondary filename-specific sweeps across all four search roots (all returned zero hits for specific 11 basenames).  
**Outcome**: Zero production-code hits to any of the 11 specific filenames. Generic directory references (JSDoc comments, schema descriptions, comments) are location-independent and require no update. PHP loader paths in `AdminPages.php` are correct as-is (they sweep both free and pro directories, exactly as described in the spec). No In-Scope Override fixes required; assumption held.

### A7: "No React-side feature-flag filter surfaces premium field types beyond YAML discovery"

**Generator's pre-migration audit command**:
```
rg -F "fieldTypes" src/admin/ 2>/dev/null
```

Output: (empty — zero hits)

**Status**: Confirmed ✓  
**Validated When**: Phase 5 (ftc-5-1)  
**Validation Method**: `rg -F "fieldTypes" src/admin/` during ftc-5-1 pre-migration audit.  
**Outcome**: No React-side filter logic gates premium field types. The picker UI consumes whatever the PHP loader provides via bootstrapped data. YAML migration alone is sufficient; no React-layer update required.

### Other Assumption Rows

**A1, A2**: Out-of-scope for Phase 5. Resolution deferred to Phase 7 (ftc-7-1).  
**A3**: Resolved by Phase 4 (ftc-4-1). Field-type loader collision warning confirmed as `error_log` only; Phase 4 added admin-notice surfacing without modifying the existing channel.  
**A5, A6**: Resolved by Phases 1 and 3 respectively.

## Lessons Applied

### `refactors-replace` (weight 4)

Applied in full. All 11 YAMLs were moved—not copied—from free to pro. `git status --short` showed exactly 11 `R` (renamed) entries and zero `D`/`A` pairs, confirming no content modification and no duplicate creation. The Step 4 verification sweep (`rg -F "${name}.yaml" site/web/app/plugins/wp-component-editor/configs/field-types/`) confirmed zero matches for all 11 basenames in the free directory. The old approach is gone. The pro directory now exclusively holds all 12 premium YAMLs.

### `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)

Applied via the two prescribed pre-migration audits (A4 and A7). Both audits surfaced zero action-items: no hardcoded paths to update (A4), no React-side filters requiring escalation (A7). The lesson's "explicit acknowledgement" rule (recording resolution outcomes rather than silently omitting them) was respected—both audit outputs are documented in the generator's handoff.

### `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2)

Considered; no scaffolding signals discovered. No TODO/FIXME marker naming the migration, no conditional branch on YAML location, no test-fixture annotation. The prompt's three concrete signal types were all absent. Recorded explicitly per the lesson's guidance.

### `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)

Applied by not authoring any Playwright spec. Browser verification (dual-site agent-browser scenario confirming the 11 premium field types appear on the premium site and absent on the free site) was the evaluator's responsibility, executed via agent-browser against live Docker sites. No Playwright spec extension was authored—those belong to Phase 8 deliverables and are explicitly outside this task's scope.

## Deviations

None. The pre-migration audits surfaced no In-Scope Override fixes. All 11 git mv operations succeeded on first attempt. The package.json edit applied cleanly. The dual-invocation lint run passed 38/38 YAMLs. No scaffolding signals were discovered. Browser verification asymmetrically confirmed the free/pro split.

## Next Task

Phase 5 is complete. The next pending task is `ftc-5-review` (Phase 5 review), which will review the migration and validate the closure of Phases 5's deliverables before Phase 6 begins.
