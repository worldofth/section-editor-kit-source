# Ad-Hoc Handoff: Inline Structural Sections + Remove pickerFieldTypes Indirection

**Type**: ad-hoc work built on top of cef-8-2 generator iteration 1
**Scope**: supersedes cef-8-2's narrow `repeater.yaml` fix with a broader architectural cleanup
**Triggered by**: user review of cef-8-2 generator output + cef-8-1 audit findings — spotted that `pickerFieldTypes` + `hiddenFromPicker` exist solely to mask the fact that `child-section.yaml` and `tab.yaml` shouldn't have been in `fieldTypes` in the first place.

## Problem

Phase 5 introduced `hiddenFromPicker: true` + a second emitted named list (`pickerFieldTypes`) so that `child-section.yaml` could be present in the field-type catalogue for handle-ref resolution (`children.yaml` has `sections: "child-section"`) but absent from the user-facing picker. The same pattern applied implicitly to `tab.yaml`: it exists purely to be referenced by `tabs.yaml`'s `sections: "tab"` — there's no scenario where a tab should be added as a top-level field-type.

This means the data contract emitted by PHP had two redundant lists (`fieldTypes` and `pickerFieldTypes`), a boolean flag on `SectionConfig` (`hiddenFromPicker`), a matching TypeScript union member, corresponding JSON-schema properties, and all the tests asserting on the split — all because two "field-type" YAML files were really inline nested section schemas living in the wrong place.

## Fix

Move the schema of `child-section` into `children.yaml`'s `childrenSections.sections` as an inline array, and move the schema of `tab` into `tabs.yaml`'s `fields.sections` as an inline array. Delete both standalone YAML files. Remove the `pickerFieldTypes` emission, the `hiddenFromPicker` flag, and every downstream mechanism that existed to paper over the misplacement.

The runtime contract is unchanged: `child-section` and `tab` still exist as handle strings, `ConfigTransformer.php`'s wrapping logic for inline child sections (`handle === 'child-section'`) still works because the handle survives — it just lives inline in `children.yaml` now rather than in a standalone file.

## Changes

### YAML (source of truth)

| File | Change |
|---|---|
| `configs/field-types/child-section.yaml` | **Deleted** — shape moved inline into `children.yaml`. |
| `configs/field-types/tab.yaml` | **Deleted** — shape moved inline into `tabs.yaml`. |
| `configs/field-types/children.yaml` | `childrenSections.sections: "child-section"` → inline array with a single SectionConfig (handle `child-section`). Inner `fields` control uses `sections: "fieldTypes"`. |
| `configs/field-types/tabs.yaml` | `fields.sections: "tab"` → inline array with a single SectionConfig (handle `tab`). Inner `fields` control uses `sections: "fieldTypes"`. |
| `configs/field-types/repeater.yaml` | `sections: "pickerFieldTypes"` → `sections: "fieldTypes"` (supersedes cef-8-2 generator iteration 1's fix). |

### PHP

| File | Change |
|---|---|
| `includes/AdminPages.php` | Removed `$pickerFieldTypeConfigs` filter and `hiddenFromPicker` predicate. JSON emission now ships `{fieldTypes, sections}` instead of `{fieldTypes, pickerFieldTypes, sections}`. Both config-editor inline configs (`renderEditPage` section + content-type branches) now use `'sections' => 'fieldTypes'`. |

### TypeScript

| File | Change |
|---|---|
| `src/types/index.ts` | Removed `hiddenFromPicker?: boolean` from `SectionConfig`. |
| `src/lib/sectionsDataLayer.ts` | Comment refresh carried forward from cef-8-2 generator iteration 1 (documenting the empty-`sections` reconcile fallback as safety net, not canonical example). |

### JSON Schemas (regenerated via `npm run generate:schema`)

| File | Change |
|---|---|
| `schemas/component.schema.json` | `hiddenFromPicker` property removed from the SectionConfig definition. |
| `schemas/post-type.schema.json` | Same. |

### Tests

| File | Change |
|---|---|
| `tests/AdminPagesTest.php:1125-1170` | `test_render_edit_page_section_emits_field_type_configs_in_data_config` now asserts `'fieldTypes'` (was `'pickerFieldTypes'`). |
| `tests/AdminPagesTest.php:1208-1259` | `data-field-types` keyed-object test now asserts `pickerFieldTypes` is NOT present and that `child-section` / `tab` are NOT in `fieldTypes` (they are inline now). |
| `tests/AdminPagesTest.php:1262-1317` | Renamed `test_render_edit_page_tabs_children_field_uses_string_reference` → `..._uses_inline_tab_section` and updated assertions: `tabs.fields.sections` is now an inline array containing a single SectionConfig with `handle === 'tab'`, not the string `'tab'`. |

React-side tests (`EditorStateContext.test.tsx`, `ChildrenField.test.tsx`) were NOT modified: they construct their own `sectionLists` fixtures locally (e.g. `{'child-section': [childSection]}`) and never depended on the real `child-section.yaml` file existing. They continue to pass unchanged.

## Validation

All command-json validation gates run green:

| Gate | Result |
|---|---|
| `npm run type-check` | pass |
| `npm run lint` | pass (0 warnings) |
| `npm run test -- --run` | 95 test files / 1595 tests pass |
| `npm run build` | pass (31 chunks, 2.17s) |
| `npm run lint:config` | 9 blocks + 2 post-types pass |
| `npm run lint:config:field-types` | 37 field-type YAMLs pass (was 39; child-section.yaml + tab.yaml deleted) |
| `make test` (PHP) | 325 tests / 1124 assertions pass |

Browser-verified (after all follow-up fixes below):

- **F-1 (repeater)**: opening the "Fields" picker inside a Repeater now shows all 37 user-addable field types (no "depth limit" message). Fixed.
- **F-2 (tabs Add Tab)**: was not closed by the architectural cleanup alone — two deeper data-layer bugs were exposed once `tab` moved inline. Both are fixed below. (Pending final browser re-verification by the human debugger.)

Field-type picker surfaces now correctly exclude `Child Section` and `Tab` (top-level Add Component picker shows exactly 37 options, matching the 37 remaining field-type YAMLs).

## Root-cause trace for F-1 / F-2 under the new architecture

- **F-1 (repeater)**: previously `sections: []`; cef-8-2 generator iteration 1 changed to `"pickerFieldTypes"`; this ad-hoc work changed to `"fieldTypes"`. All three targets resolve the same user-addable catalogue; `"fieldTypes"` is now correct because `pickerFieldTypes` no longer exists. **Browser-verified fixed.**
- **F-2 (tabs Add Tab)**: cef-8-2 generator iteration 1's root-cause trace attributed this to `repeater.yaml`'s `sections: []`. That analysis was partially right (it made the symptom reproducible) but inlining `tab` into `tabs.yaml` exposed two distinct walker/lookup bugs that were previously masked:

  **Bug A — `findSectionConfigByPath` loses section-index context** (`src/lib/sectionsDataLayer.ts`):

  The walker threads `fieldConfigs` through the path but when it encounters a `sections` field in the middle of the path it expands ALL child section configs' fields into `currentFields` via `flatMap`, then does a first-match `find` by handle on the next path segment. Numeric indices in the path were explicitly skipped — so for path `['content', 0, 'fields']` the walker didn't know that index `0` points to a `tabs` section specifically. It just looked for the first field with handle `'fields'` across all 37 SectionConfigs and landed on `repeater.fields.Fields`, which now resolves to the full catalogue, missing `tab` entirely.

  **Bug B — `findSectionConfigByHandle` has no cycle guard** (`src/contexts/ConfigContext.tsx`):

  `findSectionConfigByHandle` ↔ `findSectionConfigByHandleInField` recurse mutually and had no visited-set. With `tab` inlined into `tabs.yaml` it is no longer a top-level entry in `fieldTypes`; `getSectionConfig('tab')` must walk the config tree to find it. Starting from `content.sections = "fieldTypes"` (37 sections), Pass 2 descends alphabetically into `repeater` before reaching `tabs`. Inside repeater, `Fields.sections = "fieldTypes"` resolves back to the same 37 sections → infinite mutual recursion → `InternalError: too much recursion`. Before the cleanup, Pass 1 found `tab` as a direct match in the top-level list and never needed to descend, so the cycle was latent.

  Both bugs are fixed in the Follow-up fixes section below.

## Follow-up fixes for F-2

The architectural cleanup alone was not enough to close F-2. Two follow-up fixes inside this ad-hoc work close both data-layer bugs identified above.

### Fix A — Thread runtime `rootValues` through `findSectionConfigByPath`

**File**: `src/lib/sectionsDataLayer.ts`

Added an optional `rootValues?: ValuesRoot` parameter to `findSectionConfigByPath`. When a numeric index is encountered in the path, the walker now uses the runtime values tree to look up the actual `Section` object at that index, reads its `handle`, finds the matching `SectionConfig` in `currentSections`, and narrows `currentFields` to *that section's* fields. This replaces the prior "expand all sections' fields" approach with a precise index-to-SectionConfig mapping — the walker knows that `['content', 0, 'fields']` means "the `fields` field inside whichever section is at `content[0]`".

Concrete effect: from the editor-page config where `content` is typed `sections: "fieldTypes"`, the walker correctly routes `['content', 0, 'fields']` into `tabs.fields.fields` (the inline-sections field) instead of `repeater.fields.fields`. That resolves to `[inline-tab-section]`, and `tab` is found.

`ValuesRoot` was hoisted to module scope so the parameter type is exportable. Callers that own a draft tree (notably `addSectionRecipe`) pass `draft as ValuesRoot`; callers that do not have runtime context can omit the parameter and retain the prior behavior.

**Sub-fix A.1 — step into `section.values`, not the `Section`** (same file):

Field values on a `Section` live under `section.values` (see `types/index.ts:1322`), not at the top level of the Section object. The first iteration of Fix A narrowed `currentValueNode = section` on a numeric index, then the next string-key step did `section[key]` — which returned `undefined` for any real handle, collapsing disambiguation back to the flat-map fallback. This only surfaced at depths ≥ 2 (e.g. nested tabs-in-a-tab-in-tabs), because at depth 1 the section's first-level `fields` child happens to be unique enough in the flat-map that the first `find()` hit matched correctly by coincidence.

The fix: on numeric-index narrowing, set `currentValueNode = section.values ?? undefined` so every subsequent string-key lookup walks through the section's field-value map. A new regression test (`addSection` describe block, 'resolves addSection target at multi-level siblings sharing the same field handle') mirrors the exact production layout — two repeater/tabs siblings in `fieldTypes` with a shared `fields` handle, a runtime tree with tabs → tab → nested tabs — and asserts the walker resolves the deepest `fields` target correctly.

### Fix B — Cycle guard on `findSectionConfigByHandle` / `findSectionConfigByHandleInField`

**File**: `src/contexts/ConfigContext.tsx`

Added a `visited: Set<SectionConfig>` parameter to the mutually recursive pair. Before descending into a section's fields (Pass 2), we check `visited.has(section)`; if so we skip it. Otherwise we add it before recursing. Pass 1 (direct handle equality at the current level) is unchanged — it always runs first, preserving the existing "prefer canonical depth-1 definition" semantics.

Concrete effect: when `repeater` is entered via `content.sections = "fieldTypes"`, it is added to `visited`; its `Fields.sections = "fieldTypes"` re-resolves to the same 37-section array, but on the recursive call repeater is skipped — iteration continues to the *sibling* unvisited sections (among them `tabs`), whose inline `Fields.sections` contains the `tab` SectionConfig. The search terminates with the correct result.

Why the visited set is safe:
- `resolveSections` is pure w.r.t. `sectionLists`; the subtree reachable from any given SectionConfig is identical regardless of path. Re-descending cannot surface anything Pass 1 did not already surface at that level.
- The set is scoped per top-level call (fresh `new Set()` in `getSectionConfig`), so concurrent or successive lookups do not share state.
- Pass 1 still runs on every recursive call, so direct handle equality always wins before any visited check.

### Combined validation

All gates still green after all follow-up fixes (A, A.1, and B):

| Gate | Result |
|---|---|
| `npm run type-check` | pass |
| `npm run lint` | pass |
| `npm run test -- --run` | 95 test files / 1596 tests pass (added 1 regression test for nested-tabs `findSectionConfigByPath` traversal) |
| `npm run build` | pass |

Browser verification of F-2 across both the single-level (Add Tab directly in a tabs component) and nested-level (Add Tab inside a tabs nested inside a tab inside a tabs) scenarios is pending a final pass by the human debugger (who has been driving with `minify: false` + sourcemaps enabled for stack-trace fidelity).

## Why this supersedes cef-8-2 generator iteration 1

The narrow fix (change `[]` to `"pickerFieldTypes"`) closed both findings but preserved the `pickerFieldTypes` / `hiddenFromPicker` / `child-section.yaml` / `tab.yaml` indirection. The ad-hoc work removes that indirection entirely while still closing both findings — it's a strictly larger, structurally cleaner change. The cef-8-2 generator iteration 1 handoff is preserved as a record of the narrower path considered.

## Files referenced

- cef-8-2 generator iteration 1: `handoffs/generator-result-1.md`
- cef-8-2 evaluator iteration 1: `handoffs/evaluator-result-1.md` (verdict `pass` on the narrow fix; browser-verified both F-1 and F-2 resolved)
- cef-8-1 audit deliverable: `../cef-8-1/handoffs/cef-8-authoring-audit.md`
- Phase 5 integration notes (rationale for the original `pickerFieldTypes` split): `../../phase5-integration-notes.md`

## Status for cef-8-2 continuation

cef-8-2's deliverable is fully satisfied pending the human's final browser pass on F-2:

- **F-1 (repeater)**: fixed and browser-verified.
- **F-2 (tabs Add Tab)**: fixed by Fix A (path walker) + Fix B (cycle guard) above. Both bugs were latent and only surfaced once `tab` moved inline. Browser verification still pending with the human's sourcemap build.

The ad-hoc scope now includes:
1. Architectural cleanup (inline `child-section` + `tab`, drop `pickerFieldTypes` / `hiddenFromPicker`).
2. Fix A: `findSectionConfigByPath` uses runtime `rootValues` to disambiguate numeric indices.
3. Fix B: `findSectionConfigByHandle` uses a visited-set to break named-list cycles.

All three are interdependent: (1) exposed the two bugs that (2) and (3) fix; collectively they land cef-8-2 on its intended outcome (both F-1 and F-2 closed) while also delivering the structural simplification the human requested mid-task.

**Recommendation for the task-index update**: on successful browser re-verification of F-2, cef-8-2 can be marked `passed` directly — no split into 8-2a / 8-2b is required because all three fixes were completed together. If browser verification surfaces any residual issue, re-queue as a single follow-up rather than splitting retroactively.
