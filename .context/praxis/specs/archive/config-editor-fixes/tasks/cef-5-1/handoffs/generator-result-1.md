# Generator Result: cef-5-1 — Phase 5 Integration Spike

## What was implemented

Produced `phase5-integration-notes.md` answering Q1, Q2, and Q3 with cited evidence from the current source files. Recommended picker-exclusion location: **React-side data split using a `pickerFieldTypes` named list in `sectionLists`, built server-side by PHP filtering on a `hiddenFromPicker: true` YAML flag**.

### Q1 findings

The `sections` resolution pipeline is: YAML on disk → `AdminPages::loadFieldTypes` (flat glob, no transform) → JSON-encoded as `sectionLists.fieldTypes` in `data-field-types` script tag → `main.tsx` parses into `SectionLists` → `FieldTypesProvider` context → `ChildrenField` calls `resolveSections(fieldConfig.sections, sectionLists)`. The `resolveSections` function (`src/lib/sectionLists.ts:21`) accepts `SectionConfig[] | string | undefined`. String refs resolve via: (1) named-list key match (`"fieldTypes"`), (2) handle scan across all lists (`"tab"`, `"child-section"`). The new `children.yaml` user-facing control should declare `sections: "child-section"` — `resolveSections` will find it by handle scan when `child-section.yaml` exists in `configs/field-types/`.

### Q2 findings

Five picker surfaces were enumerated: `AddComponentButton`, `InsertionPoint`, `ComponentSelectorModal`, `ComponentList` (passes through), and `ChildrenField` (nested picker). All ultimately receive `availableSections` from either the `"fieldTypes"` named list (root-level "Fields" control) or a specific handle-ref (nested controls). The critical surface is the root "Fields" control (type: sections, `sections: "fieldTypes"` in `AdminPages::renderEditorPage`). Four candidates were evaluated: PHP-side split (recommended), React-side component filter (fragile — would require per-surface conditional logic), config-driven allow-list (over-engineered), category-based filter (conflates grouping with exclusion, violates `spec-category-assumption-verification` lesson). The recommended approach: PHP emits both `fieldTypes` (complete, for resolution) and `pickerFieldTypes` (filtered, for the picker). Root "Fields" controls switch to `sections: "pickerFieldTypes"`. Call sites: `AdminPages.php:346` (JSON output), `AdminPages.php:308` (section editor Fields control), `AdminPages.php:312` (content-type editor Fields control), `child-section.yaml` (add `hiddenFromPicker: true`).

### Q3 findings

The existing `type: hidden` `childrenSections` entry in `children.yaml` must be replaced (not kept alongside) by the new user-facing `children` control — same handle, different type. The transformer's `case 'children':` load/save paths already handle `childrenSections` round-trips correctly; no transformer changes needed. Pre-Phase-5 configs round-trip cleanly through the post-Phase-5 transformer. One risk flagged: the `hiddenFromPicker` flag is a new top-level key that may need to be added to the lint-config schema for field-type YAMLs.

## Files changed

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/.claude/specs/config-editor-fixes/phase5-integration-notes.md` | **New file.** Full spike deliverable answering Q1, Q2, Q3 with cited code evidence and cef-5-2 recommendation. |
| `/data/projects/wp-component-editor/.claude/specs/config-editor-fixes/tasks/cef-5-1/handoffs/generator-result-1.md` | This file. |
| `/data/projects/wp-component-editor/.claude/specs/config-editor-fixes/tasks/cef-5-1/handoffs/process-reflection-generator.md` | Process reflection (written after this file). |

No source files were modified. No YAML, PHP, TSX, TS, or build-config files were changed.

## Deviations

None. The spike procedure was followed exactly: all cited loci were read before describing their behaviour, no source files were modified, and out-of-scope observations were recorded in the deliverable rather than fixed.

## Lessons applied

### spec-category-assumption-verification

This lesson directly shaped Q2. The prompt states "child-section must be excluded from the field-type picker" — a claim that requires verifying every picker surface before locking in a mechanism. The investigation enumerated five distinct picker surfaces: `AddComponentButton`, `InsertionPoint`, `ComponentSelectorModal`, `ComponentList`, and the nested `ChildrenField` picker. The key finding: the nested `ChildrenField` picker (Surface 5) shows only the sections referenced by its own `sections:` attribute — it would show `child-section` because `childrenSections` declares `sections: "child-section"`. This is correct and desired. The exclusion applies only to the primary picker (Surface 6, root "Fields" control with `sections: "fieldTypes"`).

The lesson also steered evaluation of Candidate D (category-based exclusion). Using `category: internal` would conflate editorial grouping with picker exclusion, creating the same failure mode documented in the lesson: categories that spec-authors label "internal" are often first-class author tools. The `hidden.yaml` case supports this — `hidden` is genuinely user-selectable (authors add hidden fields to carry fixed values), so it should NOT be excluded by a blanket category filter. The per-flag approach (`hiddenFromPicker`) makes each exclusion a deliberate per-YAML choice rather than a category-level sweep.

### out-of-scope-validation

Two out-of-scope observations were found during the spike:
1. `hidden.yaml` currently appears in the picker with `category: Text`. Whether it should be excluded is a product decision, not settled by this spike.
2. The lint-config schema may need to be extended to recognise `hiddenFromPicker` as a valid top-level field-type YAML key.

Both were recorded in the deliverable under their respective sections rather than fixed. No source files were modified.
