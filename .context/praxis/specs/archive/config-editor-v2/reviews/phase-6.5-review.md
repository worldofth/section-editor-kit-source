# Code Review: config-editor-v2 - Phase 6.5: Config Editor Fixes

## Summary

Phase 6.5 is a fix phase addressing issues found during manual testing after Phase 6. It spans 7 tasks (one superseded) across PHP meta-config construction, file rename infrastructure, field-type YAML additions, content-type editor rewrite, WordPress admin nav fixes, CSS fixes, and a significant architectural change replacing recursive `injectChildrenSections` with a static config + field-types payload approach.

The phase delivered: (1) editable metadata fields for sections, (2) file path editing for rename support, (3) children field-type YAML, (4) content-type editor routing through the same App/TopLevelFields pipeline as sections, (5) sidebar nav active state fix, (6) modal border clipping fix, and (7) named section references replacing recursive injection. The most significant architectural contribution is the `SectionLists` / `resolveSections` pattern that eliminates infinite recursion risk by resolving section references lazily at consumption time.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| configs/field-types/children.yaml | +108 (new) | PASS |
| configs/field-types/sections.yaml | +29 (new) | PASS |
| configs/field-types/tab.yaml | +28 (new) | PASS |
| configs/field-types/tabs.yaml | -82/+2 | PASS |
| includes/AdminPages.php | +138/-48 | PASS |
| includes/ConfigTransformer.php | +40/-30 | PASS |
| schemas/component.schema.json | +11/-4 | PASS |
| schemas/post-type.schema.json | +11/-4 | PASS |
| tests/AdminPagesTest.php | +415/-325 | PASS |
| tests/ConfigTransformerTest.php | +136/-77 | PASS |
| src/App.tsx | +22/-5 | WARN |
| src/components/ComponentSelectorModal.tsx | +1/-1 | PASS |
| src/components/ContentTypeEditor.test.tsx | -264 (deleted) | PASS |
| src/components/ContentTypeEditor.tsx | -177 (deleted) | PASS |
| src/components/FilePathSync.test.tsx | +132 (new) | PASS |
| src/components/SectionCardList.test.tsx | -214 (deleted) | PASS |
| src/components/SectionCardList.tsx | -258 (deleted) | PASS |
| src/components/fields/ChildrenField.tsx | +22/-18 | PASS |
| src/components/fields/SectionsField.tsx | +4/-3 | PASS |
| src/contexts/ConfigContext.tsx | +45/-29 | PASS |
| src/contexts/FieldTypesContext.tsx | +26 (new) | PASS |
| src/contexts/ValidationContext.tsx | +22/-16 | PASS |
| src/lib/sectionLists.ts | +36 (new) | PASS |
| src/lib/sectionsDataLayer.ts | +50/-93 | PASS |
| src/lib/validateConfig.ts | +8/-8 | PASS |
| src/main.tsx | +22/-39 | PASS |
| src/types/index.ts | +2/-2 | PASS |

Net: -455 lines (1281 added, 1736 removed). Old flat architecture fully removed.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | 0 errors |
| Lint | PASS | 0 warnings |
| Tests | PASS | 91 files, 1516 tests |
| Build | PASS | 2.06s |
| PHP tests | PASS | 305 tests, 1059 assertions |

## What's Good

1. **Clean architectural solution for recursive injection**: The `SectionLists` + `resolveSections` pattern is elegant. Field-type YAMLs use string references (`sections: "fieldTypes"` or `sections: "tab"`), PHP emits a flat `data-field-types` payload, and resolution happens lazily at consumption time. This eliminates the infinite recursion risk entirely and is simpler than the pre-processing approach.

2. **Complete removal of old architecture**: `ContentTypeEditor.tsx`, `SectionCardList.tsx`, `buildAvailableSectionsJson()`, `injectChildrenSections()`, `data-available-sections`, and the `decodeAvailableSections()` test helper are all gone. No dual-path code remains. The `refactors-replace` lesson was followed correctly.

3. **Unified content-type/section pipeline**: Both content types and sections now route through the same `App` -> `ConfigProvider` -> `EditorStateProvider` -> `TopLevelFields` -> `FieldRenderer` path. This reduces surface area for bugs and ensures feature parity.

4. **Thorough ConfigTransformer test coverage**: The new tests cover full hierarchical round-trips (tabs -> tab -> sections/select) for content types, which the previous tests only covered as flat section lists. The `test_contentType_full_round_trip_with_tabs_and_select` test is particularly valuable.

5. **Proper security on file path editing**: `$path` is sanitized via `sanitize_text_field(wp_unslash(...))` on input, and escaped with `esc_attr()` on output. The `wce_config_original_path` hidden input enables rename detection without allowing arbitrary path manipulation.

6. **Hidden field pattern for passthrough data**: Adding `type: hidden` + `handle: sections` to `sections.yaml` to preserve the constraint list through reconciliation is a clean, minimal solution that doesn't require infrastructure changes.

7. **Nav active state implementation**: Using named public methods (not closures) for WordPress filter callbacks enables both `has_filter()` introspection and direct unit testing. The guard clause pattern (`if ($screen->id === ...`) is correctly scoped.

---

## Section 1: Code Findings

### Critical (C)

No critical issues found.

### High (H)

No high-severity issues found.

### Medium (M)

**M1: JSX indentation mismatch in App.tsx provider hierarchy**

In `src/App.tsx` lines 151-161, the `FieldTypesProvider` and `ConfigProvider` are at the same indentation level despite being nested:

```tsx
<FieldTypesProvider sectionLists={sectionLists}>
<ConfigProvider config={config} sectionLists={sectionLists}>
  ...
</ConfigProvider>
</FieldTypesProvider>
```

The `ConfigProvider` should be indented one level inside `FieldTypesProvider`. This is a readability issue that makes the provider hierarchy harder to understand at a glance, especially since the comment above documents the intended hierarchy as "FieldTypes (outermost) -> Config -> EditorState -> History -> Validation (innermost)".

**M2: `FilePathSync` component duplicated between App.tsx and test file**

The `FilePathSync` logic is implemented inline in `App.tsx` (lines 49-62) and then re-implemented in `FilePathSync.test.tsx` (lines 26-39) as `FilePathSyncConsumer`. The test file's comment explains this was a deliberate choice ("We import App and render it, but that's heavy"), but it means any change to `FilePathSync` behavior requires updating two places. The component is small enough that this risk is low, but it violates the DRY principle.

**M3: `resolveSections` handle fallback searches only the `fieldTypes` list**

In `src/lib/sectionLists.ts` line 31, the handle fallback logic is hardcoded to search only `sectionLists['fieldTypes']`:

```ts
const fieldTypes = sectionLists['fieldTypes'] ?? []
const found = fieldTypes.find(ft => ft.handle === sections)
```

If a future named list (e.g., `"customFieldTypes"`) is added, string references that target entries in that list would silently fail to resolve. The function should search all named lists as a fallback, not just `fieldTypes`. This is acceptable for now since `fieldTypes` is the only named list, but it creates a hidden assumption.

### Low (L)

**L1: `FilePathSync.test.tsx` progress session-022 mentions `src/components/FilePathSync.tsx` as a new file**

Progress session-022 lists `src/components/FilePathSync.tsx` as a new component file. That file no longer exists -- the component was inlined into `App.tsx` during cev2-6.5-7's rewrite. The test file `src/components/FilePathSync.test.tsx` still exists and tests the same behavior. This is only a documentation discrepancy (the progress session is historical), but the test file location (`src/components/FilePathSync.test.tsx`) is now misleading since the component it tests lives in `App.tsx`, not in its own file.

**L2: `tabs.yaml` lost common fields (description, showWhen, validation, adornment, triggersPreviewRefresh)**

The cev2-6.5-7 task trimmed `tabs.yaml` from 114 lines to 32 lines, removing all common fields: description, showWhenField/showWhenValue, validation repeater, adornment tabs, and triggersPreviewRefresh switch. These fields remain in `children.yaml` and other field types. While the prompt explicitly requested this trimming (tabs is a container, not a leaf field), this creates an asymmetry where editing a tabs field type offers fewer configuration options than editing other field types. If a user wants to add a description or conditional visibility to a tabs field, they would need to manually edit the YAML. This is a design decision, not a bug, but worth noting for future review.

**L3: Schema files updated to allow string in `sections` but only `anyOf` pattern used**

The `component.schema.json` and `post-type.schema.json` schemas were updated to allow `sections` to be either an array of `SectionConfig` or a string. The `anyOf` pattern is correct for JSON Schema validation. No issue here, just noting the schema was kept in sync with the code change.

### Process Observations

#### Common Friction Points

1. **Multi-iteration browser-only failures** (cev2-6.5-4, cev2-6.5-7): Both the largest tasks required multiple iterations where all mechanical tests passed but browser testing revealed save round-trip failures. The root cause was the reconciliation layer (`reconcileValues`) which runs before React mounts and is not exercised by unit tests. This pattern repeated across 6 generator iterations (3 for cev2-6.5-4, 3 for cev2-6.5-7).

2. **Worktree-main synchronization** (cev2-6.5-2): PHP tests run in Docker against the main worktree, but implementation happens in parallel worktrees. When the generator modifies PHP files in the main worktree but doesn't update the corresponding test files, Docker-mounted tests fail. This required a dedicated iteration to synchronize.

3. **Orchestrator post-generator fixes create test/code mismatches** (cev2-6.5-7): When the orchestrator applied a direct code fix (`tabs.yaml` changing from `sections: "fieldTypes"` to `sections: "tab"`), the PHP test still asserted the old value. The evaluator correctly caught this but it consumed an iteration.

#### Effective Patterns

1. **Precise bug location in generator prompts** (cev2-6.5-7): The generator prompt included exact code references, line numbers, and the recommended fix from the evaluator's root cause analysis. This eliminated diagnostic overhead and the generator produced correct code on the first iteration for the structural changes.

2. **Hidden field pattern for passthrough data** (cev2-6.5-7 iteration 3): Adding `type: hidden` to `sections.yaml` to preserve constraint data through reconciliation was a minimal, zero-code-change fix that the evaluator identified and the orchestrator applied directly.

3. **Single-pass pattern-matching tasks** (cev2-6.5-3, cev2-6.5-5, cev2-6.5-6): Small tasks with clear reference patterns completed in a single iteration with no issues. The children.yaml, nav fix, and CSS fix all passed on first attempt.

#### Prompt Improvement Recommendations

1. **Reconciliation contract in generator prompts**: When a task modifies field config shapes or section references, the generator prompt should explicitly flag `reconcileValues` behavior. The cev2-6.5-7 generator reflections note: "The spec prompt's 'what not to change' section should explicitly include data reconciliation contracts." This applies to `templates/generator/react-component.md` for any task touching config shapes.

2. **Browser test data restoration step**: Evaluator prompts should include a step to restore test data files after browser save round-trip tests. Both cev2-6.5-4 and cev2-6.5-7 evaluators had to restore YAML files manually after save tests modified them.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**cev2-6.5-1** (prescribed: `acceptance-criteria`)
- Generator reported applying it: test assertions verify metadata fields are present, ordered before content, and all type=text.
- Code confirms: `AdminPagesTest.php` asserts position ordering and field types, not just structural presence.
- Effective.

**cev2-6.5-2** (prescribed: `acceptance-criteria`)
- Generator reported applying it: multiple iterations were driven by precise acceptance criteria exposing gaps (missing content-type path field, missing tests).
- Code confirms: 4 new PHP tests + 9 React tests cover the acceptance criteria.
- Effective.

**cev2-6.5-4** (prescribed: `acceptance-criteria`, `refactors-replace`, `portal-container-radix`)
- `acceptance-criteria`: Applied. The round-trip failure was caught by the acceptance criterion of "hierarchy preserved on save."
- `refactors-replace`: Applied. Old `ContentTypeEditor`, `SectionCardList`, `buildAvailableSectionsJson` fully deleted.
- `portal-container-radix`: Applied "for free" -- routing through `App.tsx` inherits the existing `PortalContainerProvider`.
- All three effective despite the task ultimately being superseded.

**cev2-6.5-7** (no lessons prescribed)
- Generator self-reported applying `refactors-replace` and `fix-all-errors` (from reflection).
- Code confirms: `injectChildrenSections` method and all 7+ tests referencing it were removed. All PHP test errors (3 errors + 4 failures) were fixed, not just the failures.
- Lessons were effective even though not formally prescribed.

### Suggested Actions

1. **New lesson: reconciliation-awareness** (weight 2, category: architecture)
   - Summary: "Data reconciliation (reconcileValues) runs before React mounts and uses config shape to decide what to preserve vs discard -- changing config shapes can cause silent data loss at save time that only browser testing catches"
   - Rationale: This pattern caused cev2-6.5-4 to fail 3 times and cev2-6.5-7 to require 2 additional iterations. Unit tests don't exercise this path because they mock configs with real section arrays. Only end-to-end testing through PHP->JSON->React->PHP catches it.

2. **Increase `acceptance-criteria` from 3 to 4**
   - Rationale: Applied successfully in 4 tasks this phase (cev2-6.5-1, cev2-6.5-2, cev2-6.5-4, cev2-6.5-7). It was the lesson most consistently responsible for catching real issues. The round-trip reinforcement added in Phase 4 proved essential here.

3. **New lesson: worktree-test-sync** (weight 2, category: testing)
   - Summary: "When modifying PHP implementation files in the main worktree, update corresponding test files in the same worktree -- Docker mounts main, not the parallel worktree"
   - Rationale: Caused a wasted iteration in cev2-6.5-2. This is specific to the worktree-based parallelism model.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**cev2-6.5-1** (task-creation-result exists):
- Prompt effectiveness: Generator produced exactly what was intended -- minimal PHP meta-config change, no React changes, tests verifying acceptance criteria. Single-pass success.
- Template catalogue usage: `generator/general.md` with PHP cross-boundary context was the right choice. The task was primarily PHP with React pipeline reuse.
- Validations: Correct and complete. Browser testing was noted as limited by worktree isolation, which was acceptable.

**cev2-6.5-4** (task-creation-result exists):
- Prompt effectiveness: The generator correctly performed the refactoring (deletion + rerouting), but the save round-trip failed due to infrastructure bugs outside the task's scope (missing field-type configs, `injectChildrenSections` recursion bug).
- Prompt issues: The prompt didn't account for the `injectChildrenSections` recursion depth limit and its interaction with the content-type hierarchy. This was genuinely unknowable at task creation time.
- Validations: Browser scenarios were the right gate. The fact that mechanical tests passed while browser tests failed for 3 iterations validates the inclusion of browser testing.

**cev2-6.5-7** (task-creation-result exists):
- Prompt effectiveness: Highly effective. Exact code references and the evaluator's recommended fix enabled the generator to produce correct structural changes on the first iteration. The 3 iterations were for secondary issues (reconciliation data loss, test assertion mismatch), not the primary fix.
- Prompt issues: The initial prompt assumed the pre-processing approach (Option B from evaluator). The orchestrator had to rewrite prompts twice to arrive at the string-reference approach. This suggests the task creation was premature -- the correct approach emerged only after two rewrites.
- Template catalogue usage: `generator/general.md` was appropriate for a cross-cutting PHP+React infrastructure fix.
- Validations: Stripping TypeScript checks for a "PHP-only" task was incorrect -- the final implementation modified 10+ TypeScript files. The evaluator adapted by running all checks anyway.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cev2-6.5-1 | standard-pipeline | 2: PHP cross-boundary, browser scenarios | None |
| cev2-6.5-2 | standard-pipeline | 0 (standard) | 3-iteration cycle due to worktree sync |
| cev2-6.5-3 | standard-pipeline | 0 (standard) | None |
| cev2-6.5-4 | standard-pipeline | 4: react-component+refactor, removal checklist, extended browser, 3 lessons | Superseded after 3 failures |
| cev2-6.5-5 | standard-pipeline | 0 (standard) | None |
| cev2-6.5-6 | standard-pipeline | 0 (standard) | None |
| cev2-6.5-7 | standard-pipeline | 3: evaluator stripped to PHP+YAML, exact code refs, docs resets cev2-6.5-4 | Prompt rewritten 2x by orchestrator |

### Pattern Observations

- **Customisation candidates**: The evaluator template needed customisation for 2 tasks (cev2-6.5-4 and cev2-6.5-7) with "extended browser scenarios." Both needed hierarchical save round-trip verification. Consider a `evaluator/with-round-trip-gate.md` variant that includes the standard save round-trip browser scenarios.

- **Optional step candidates**: None. All pipeline steps were used across all tasks.

- **Handoff format candidates**: The evaluator's iteration handoffs in cev2-6.5-7 provided excellent root cause analysis (identifying the reconciliation path, the specific data loss, and the fix). This format should be preserved.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/generator/react-component.md`
- **Change**: Add a "Data Reconciliation Impact" section that flags when config shape changes could affect `reconcileValues` behavior. Include the note: "If your changes modify field.sections, field.type, or the shape of config fields, verify that reconcileValues (which runs before React mounts) still correctly preserves existing data."
- **Evidence**: cev2-6.5-4 failed 3 iterations, cev2-6.5-7 required 2 extra iterations, both due to reconcileValues behavior not anticipated by the generator.
- **Rationale**: Generators consistently miss the pre-mount reconciliation step because it's infrastructure-level code that's invisible from the component perspective.

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/prompt.md`
- **Change**: Add a "Test Data Restoration" step after browser save round-trip scenarios: "After save round-trip testing, restore any modified data files to their HEAD state to prevent side effects on subsequent test runs."
- **Evidence**: cev2-6.5-4 evaluator reflection mentions restoring content-22.yaml; cev2-6.5-7 evaluator restored main.yaml after save test.
- **Rationale**: Prevents cross-iteration contamination and eliminates a common manual step.

**Recommendation 3** (priority: medium)
- **Template**: Task creation process (not a template file)
- **Change**: When a task's validation array says "no TypeScript checks" but the task description involves React infrastructure, flag this as a potential mismatch. cev2-6.5-7's manifest stated "Evaluator stripped to php-test + lint-config-field-types + browser only (no TypeScript checks -- this task modifies PHP and YAML only)" but the final implementation modified 10+ TypeScript files.
- **Evidence**: cev2-6.5-7 manifest vs actual changes.
- **Rationale**: Validation scoping at task creation time may not account for implementation discovery.

---

## Recommendation: APPROVE

The phase delivers significant architectural improvements (unified content-type/section pipeline, elimination of recursive injection) with thorough test coverage and clean removal of old code. All validation checks pass. No critical or high-severity issues found.

The medium findings (M1: indentation, M2: test duplication, M3: hardcoded fallback list) are minor and can be addressed in future work. The architectural decisions are sound and the `SectionLists` / `resolveSections` pattern is a clean solution to the infinite recursion problem.

The phase's most notable challenge -- cev2-6.5-4's 3-failure supersession and subsequent resolution via cev2-6.5-7 -- demonstrates the system's ability to detect, diagnose, and correctly resolve deep infrastructure bugs through the iterative evaluation process. The final solution (string references resolved at consumption time) is simpler and more maintainable than any of the intermediate approaches.
