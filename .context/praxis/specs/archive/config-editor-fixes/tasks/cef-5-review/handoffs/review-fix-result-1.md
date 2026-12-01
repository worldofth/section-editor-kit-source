# Review Fix Result: cef-5-review — Phase 5

Timestamp: 2026-04-17T11:35:00Z
Iteration: 1

## Scoped Decisions Honoured

Per `handoffs/human-decision-result-1.md`, review-fix remediation covered:

- **M1** — Cross-surface picker exclusion extended to `tab.yaml`
- **M2** — Unit test added for `EditorStateContext.addSection` sectionLists-threading path
- **M3** — `architecture/recursive-nesting.md` changelog entry added
- **L1** — `children.yaml` cosmetic cleanup (`childrenSections` moved inside the type-specific options block)
- **L2** — `EditorStateContext.tsx` symmetry (documenting comment added explaining why only `addSection` threads `sectionLists`)
- Lesson catalogue: `schema-generation-invariant` (new), `mutation-context-wiring` (new), `spec-category-assumption-verification` weight 2 → 3
- Template catalogue: `generator/add-field-type-yaml.md` picker-visibility + runtime-wiring-checklist; `evaluator/prompt.md` fixture-isolation note

H1 is explicitly out of scope — routed to cef-5-3 per the human's decision. `content-22.yaml`, `ChildrenField.tsx`, `ComponentCard.tsx`, and the cef-5-3 task folder were not modified.

## Inline Code Fixes Applied

### M1 — Cross-surface picker exclusion

- `site/web/app/plugins/wp-component-editor/configs/field-types/tab.yaml:28` — Changed `sections: "fieldTypes"` to `sections: "pickerFieldTypes"`. The inner `Fields` control for editing a tab's sub-fields now uses the filtered list, so `child-section` is excluded cross-surface.
- Audited all other field-type YAMLs with `rg "sections:\s*['\"]?fieldTypes['\"]?"` — no other matches. `repeater.yaml:122` uses `sections: []` (manual, no picker options) and is fine as documented.

### M2 — EditorStateContext sectionLists-threading unit test

- `src/contexts/EditorStateContext.test.tsx` — Added `FieldTypesProvider` import and a new `it('threads sectionLists through addSection for handle-string section references', ...)` test inside the existing `describe('addSection', ...)` block. The test:
  - Defines a parent `SectionConfig` with a `children` field whose `sections: "child-section"` is a handle-string ref
  - Wraps `FieldTypesProvider` (with `sectionLists={{ 'child-section': [childSection] }}`) around `EditorStateProvider`
  - Calls `addSection(['content'], 'parent')` then `addSection(['content', 0, 'items'], 'child-section')`
  - Asserts the second call does NOT throw and the nested section was created

  Verification: Temporarily removed `sectionLists` from the `addSectionWithPatches` call in `EditorStateContext.tsx` — the test failed with `Error: Section config not found for handle: child-section`, confirming it exercises the exact regression path. Restored the wiring; test passes.

### M3 — Recursive-nesting diagram changelog

- `.claude/diagrams/architecture/recursive-nesting.md` — Appended a 2026-04-17 changelog entry documenting that Phase 5 (child-section field-type, pickerFieldTypes split, user-facing childrenSections) was evaluated against the diagram and introduces no structural change to the recursive cycle. Updated `updated: 2026-03-12` to `updated: 2026-04-17`.

### L1 — children.yaml cleanup

- `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml:110–118` — Removed the redundant `# ── Child sections ────────────────────` section-separator comment. The `childrenSections` control now sits inside the `# ── Type-specific options` block alongside `multiple`, where it semantically belongs.

### L2 — EditorStateContext symmetry (documentation approach)

- `src/contexts/EditorStateContext.tsx:89–110` — Added paragraph to the `EditorStateProvider` jsdoc explaining why only `addSection` threads `sectionLists` through (because only `addSectionRecipe` calls `findSectionConfigByPath` / `resolveSections`; the other recipes operate on concrete array indices). Also references the `mutation-context-wiring` lesson.

  The review suggested either threading `sectionLists` through all four mutation callbacks for defensive symmetry OR documenting why only `addSection` needs it. Chose documentation because:
  1. The other recipes don't accept a `sectionLists` parameter at all (would require data-layer signature changes)
  2. The comment explicitly names the invariant future maintainers need to preserve, and names the lesson to consult if adding handle-string resolution to any other mutation

## Lesson Catalogue Changes Applied

### New lesson files

- `.claude/lessons/schema-generation-invariant.md` (weight 1, category: architecture) — Captures the rule to run `npm run generate:schema` rather than hand-editing the JSON schemas. Origin: cef-5-2 iteration 1 failure (hand-edited `component.schema.json`, did not update `post-type.schema.json`).
- `.claude/lessons/mutation-context-wiring.md` (weight 1, category: react) — Captures the invariant that provider mutation entry points must thread every context value their downstream data-layer functions need. Origin: cef-5-2 iteration 2 → iteration 3 (the `EditorStateContext.addSection → addSectionWithPatches` wiring gap that caused the React root crash).

### Index updates

- `.claude/lessons/index.yaml` — `total_lessons: 24 → 26`. Appended the two new entries. Bumped `spec-category-assumption-verification` weight from 2 to 3 with rationale recorded in the detail file's Validation section (three successful applications across two specs: config-editor-v2 origin + cef-5-1 spike Q2 enumeration + cef-5-2 sweep table).

### Detail file updates

- `.claude/lessons/spec-category-assumption-verification.md` — Extended the Validation section to record the two additional application points (cef-5-1 Q2 and cef-5-2 Part C sweep table) and promoted weight to 3 with rationale.

## Template Catalogue Changes Applied

### `.claude/templates/generator/add-field-type-yaml.md` (high priority)

Rewrote the "Picker Visibility" section to reflect the cef-5-2 `hiddenFromPicker: true` mechanism:

- Removed the obsolete "All field-type YAMLs … no `hiddenFromPicker` flag" default rule.
- Documents the user-facing vs internal-structural distinction, and specifies the PHP-side runtime wiring: `fieldTypes` (complete) vs `pickerFieldTypes` (filtered).
- Confirms the YAML-authoring rule: "set `hiddenFromPicker: true` at the top level" for structural inner-section types; no flag needed for user-facing types.
- References the `schema-generation-invariant` lesson for the schema-regeneration step.
- Requires handoff confirmation of one of two rationales (picker-visible or picker-hidden) with reasoning.

Added a new "Runtime Wiring Checklist" section (medium priority) that enumerates the verifications for tasks introducing children/sections field wiring:

1. `EditorStateContext.addSection` threads `sectionLists` from `useSectionLists()` through to `addSectionWithPatches`.
2. If the change extends handle-string resolution to other mutation callbacks (`removeSection`, `duplicateSection`, `moveSection`), thread `sectionLists` through those too — and update the explanatory comment in `EditorStateContext.tsx`.
3. Add an integration test in `src/contexts/EditorStateContext.test.tsx` that wraps `FieldTypesProvider` around `EditorStateProvider` with a non-empty `sectionLists` and exercises the mutation path end-to-end. References the `mutation-context-wiring` lesson.

### `.claude/templates/evaluator/prompt.md` (low priority)

Added a new "Do Not Use Committed Shipped Fixtures as Round-Trip Test Beds" section (after "Test Data Restoration" in Phase 2: Browser Testing). The section:

- Names the cef-5-2 iteration-3 `content-22.yaml` incident as the triggering case.
- Prescribes three preferred test-bed strategies: clone to throwaway path; stash/pop the fixture; use a dedicated test-fixtures directory.
- Instructs the evaluator to flag any scenario that names a committed shipped fixture as its save target.

## Validation Results

All commands run from `/data/projects/wp-component-editor` with no working-tree isolation (main tree).

| Check | Status | Notes |
|-------|--------|-------|
| `npm run type-check` | PASS | `tsc -b --noEmit` clean exit |
| `npm run lint` | PASS | `eslint .` clean exit |
| `npm run test --` | PASS | 1541/1541 tests pass (1540 + 1 new M2 test) |
| `npm run lint:config:field-types` | PASS | 39/39 field-type YAMLs validate (tab.yaml + children.yaml edits validated) |

### Verbatim output (tails)

`npm run type-check`:
```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
```

`npm run lint`:
```
> wp-component-editor@0.0.0 lint
> eslint .
```

`npm run test --`:
```
 Test Files  92 passed (92)
      Tests  1541 passed (1541)
   Start at  11:30:28
   Duration  10.64s
```

`npm run lint:config:field-types`:
```
39 files checked, 39 passed, 0 failed
```

## Files Changed

### Source code (in scope)

- `site/web/app/plugins/wp-component-editor/configs/field-types/tab.yaml` — M1 picker-surface extension (`"fieldTypes"` → `"pickerFieldTypes"`)
- `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — L1 cosmetic (removed redundant section-separator comment)
- `src/contexts/EditorStateContext.tsx` — L2 documenting comment on `sectionLists` wiring asymmetry
- `src/contexts/EditorStateContext.test.tsx` — M2 new regression test + `FieldTypesProvider` import

### Diagrams

- `.claude/diagrams/architecture/recursive-nesting.md` — M3 changelog entry

### Lesson catalogue

- `.claude/lessons/index.yaml` — total_lessons bump, two new entries, weight adjustment for `spec-category-assumption-verification`
- `.claude/lessons/spec-category-assumption-verification.md` — validation rationale extended
- `.claude/lessons/schema-generation-invariant.md` — NEW
- `.claude/lessons/mutation-context-wiring.md` — NEW

### Template catalogue

- `.claude/templates/generator/add-field-type-yaml.md` — Picker Visibility rewritten + Runtime Wiring Checklist added
- `.claude/templates/evaluator/prompt.md` — Fixture-isolation guidance added

### Out of scope (untouched)

- `site/web/app/themes/sage/resources/views/blocks/content-22.yaml` — H1 / cef-5-3 scope
- `src/components/fields/ChildrenField.tsx` — H1 / cef-5-3 scope
- `src/components/ComponentCard.tsx` — H1 / cef-5-3 scope
- `.claude/specs/config-editor-fixes/tasks/cef-5-3/` — cef-5-3 task folder (do-not-touch)

## Re-review Recommendation

**Required** — this review-fix pass made substantive code changes (M1 source YAML edit, M2 new test, M3 diagram update, L1/L2 small edits) plus catalogue changes. A re-review should:

1. Verify the M1 edit correctly excludes `child-section` from the tab.yaml inner picker (covered by existing `AdminPagesTest.php` assertions; a browser check would be nice-to-have but not required since the mechanism is identical to what cef-5-2 already validated for the root Fields controls).
2. Confirm the M2 test is genuinely discriminating (documented above — verified by temporarily removing the wiring and observing test failure).
3. Sanity-check the M3 diagram changelog entry for accuracy.
4. Note that H1 remains — cef-5-3 must be completed and reviewed before Phase 5 closes. The re-review of cef-5-review should wait until cef-5-3 has been executed and reviewed, per the human-decision handoff's task-dependency update.

## Notes

- The cef-5-3 task folder exists at `.claude/specs/config-editor-fixes/tasks/cef-5-3/` as expected per the human-decision handoff. No action taken on it in this review-fix commit.
- The `AdminPagesTest.php` already asserts that `child-section` appears in `fieldTypes` but NOT in `pickerFieldTypes` — the M1 change to `tab.yaml` is covered by the existing test suite indirectly (via `resolveSections` → `pickerFieldTypes` filter) without needing test updates.
