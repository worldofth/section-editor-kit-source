# Phase 6 Review: Content-Type Edit Experience

**Reviewer**: Phase review agent (Opus 4.6)  
**Date**: 2026-04-14  
**Scope**: Commits `f3ff113..9a32c1d` (2 implementation commits)  
**Status**: First review (no prior phase-6 review exists)

---

## Section 1: Code Findings

### Summary

Phase 6 replaced the old meta-config-driven content-type editor with a purpose-built architecture: a `ContentTypeEditor` React component with a multi-select `ComponentSelectorModal`, a `SectionCardList` with dnd-kit drag-and-drop reordering and inline delete confirmation, and a refactored PHP backend that emits flat `data-available-sections` JSON instead of the old `data-config` meta-config. The `ConfigTransformer` content-type path was rewritten to handle `preview`, `previewDebounce`, and `sections` as flat scalars instead of the legacy namespace-prefixed handle format.

Two tasks were executed: cev2-6-1 (4hr, content-type section picker with multi-select modal) and cev2-6-2 (2hr, removable section card list with confirmation). Both passed all validations. Task cev2-6-1 required 2 generator iterations (PortalContainerProvider fix). Task cev2-6-2 required 3 generator iterations (unused variable, missing confirmation click in tests, lint directive regression).

### Validation Results

| Command      | Result |
|-------------|--------|
| type-check  | PASS   |
| lint        | PASS   |
| test        | PASS (92 files, 1537 tests) |
| build       | PASS   |
| php-test    | PASS (299 tests, 1105 assertions) |

### Critical

None.

### High

None.

### Medium

**M1: `onSelect={() => {}}` creates a new function reference on every render**

In `ContentTypeEditor.tsx` line 166, the `ComponentSelectorModal` receives `onSelect={() => {}}` as a no-op callback. This creates a new function reference on every render, which may cause unnecessary re-renders in the modal's child tree. In multi-select mode, `onSelect` is not used (the modal calls `onDone` instead), but the prop is required by the interface.

**File**: `src/components/ContentTypeEditor.tsx:166`  
**Impact**: Minor performance concern. Radix Dialog's conditional rendering means this only matters when the modal is open.  
**Recommendation**: Hoist the no-op to a module-level constant: `const noop = () => {}` and pass `onSelect={noop}`. Alternatively, make `onSelect` optional in `ComponentSelectorModalProps` when `mode` is `'multi-select'`.

**M2: `sectionByHandle` Map is recreated on every render of `SectionCardList`**

In `SectionCardList.tsx` line 174, `const sectionByHandle = new Map(availableSections.map(...))` runs on every render. For small section lists this is negligible, but the pattern is inconsistent with the rest of the codebase where expensive computations are wrapped in `useMemo`.

**File**: `src/components/SectionCardList.tsx:174`  
**Impact**: Negligible with current data sizes (typical section count < 50). But the pattern sets a precedent that may be copied.  
**Recommendation**: Wrap in `useMemo(() => new Map(...), [availableSections])`.

**M3: `buildAvailableSectionsJson()` does not pass `icon`, `image`, or `description` to the React editor**

The PHP method `buildAvailableSectionsJson()` constructs available section entries with `{label, handle, category, fields: []}` but omits `icon`, `image`, and `description` even though `SectionConfig` supports them and the `ComponentSelectorModal` renders icons when present. The root cause is that `ConfigFileManager::listSections()` only extracts `{path, handle, label, category}` from YAML files.

**File**: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:285-293`  
**Impact**: Content-type modal shows sections without icons, images, or descriptions. The section editor's modal gets these from the field-type YAML configs directly, so they work there. This is a pre-existing limitation of `listSections()` that Phase 6 inherits, but Phase 6 is the first consumer that exposes it to users.  
**Recommendation**: Track as a future enhancement. Expanding `listSections()` to include `icon`, `image`, `description` from the YAML parse is straightforward but out of scope for this phase.

**M4: Content-type `editorToConfig` treats `false` preview as omitted**

In `ConfigTransformer.php` line 52, `if ($preview !== null && $preview !== '')` — when `preview` is `false` (boolean), this condition evaluates to `false` because `false !== null && false !== ''` is `true` in PHP. Wait -- actually `false !== ''` is `true` in PHP strict comparison (they are different types). So `$preview = false` passes both checks and `$this->toBool(false)` returns `false`. This is correct.

However, there is a subtle asymmetry: `configToEditor` at line 124 sets `$editor['preview'] = (bool) $preview` for any non-null preview, but `editorToConfig` at line 52 also skips empty string. If the React editor sends `preview: ""` (empty string), it would be silently dropped. The React code always sends a boolean from `useState`, so this is currently safe, but the asymmetric handling is worth noting.

**Impact**: None with current React code. The asymmetry is defensive but could mask bugs if the data shape changes.  
**Recommendation**: No action needed. Document the intentional filtering.

### Low

**L1: Inconsistent JSX indentation in `ContentTypeEditor.tsx`**

The `PortalContainerProvider` wrapper at lines 109-173 has unusual indentation — the outer `<div ref={setPortalContainer}>` and `<PortalContainerProvider>` are at the same indent level as the inner `<div className="space-y-6">`, rather than the inner div being indented relative to its parents.

**File**: `src/components/ContentTypeEditor.tsx:108-173`  
**Impact**: Cosmetic. Code is correct but reads oddly.  
**Recommendation**: Re-indent so inner content is consistently nested within the portal wrapper.

**L2: `isDraggingPlaceholder` prop in `SectionCardProps` interface is defined but never passed**

The `SectionCardProps` interface declares `isDraggingPlaceholder?: boolean` (line 31) but no caller passes it. The prop was removed from the function signature destructuring in iteration 2 to fix a lint error, but left in the interface.

**File**: `src/components/SectionCardList.tsx:31`  
**Impact**: Dead interface field. No runtime effect since it's optional.  
**Recommendation**: Remove the `isDraggingPlaceholder` field from `SectionCardProps`.

**L3: Drag-and-drop test coverage is minimal**

The `SectionCardList.test.tsx` drag-and-drop test section contains a single test that only verifies `onReorder` is not called on initial render. The comment acknowledges "dnd-kit drag events are not easily simulatable in jsdom" but no meaningful drag logic is tested. The `handleDragEnd` callback with `arrayMove` logic is completely untested at the unit level.

**File**: `src/components/SectionCardList.test.tsx:186-207`  
**Impact**: Low — the dnd-kit integration follows the established `ComponentList` pattern, and browser testing covers the end-to-end flow. But the `handleDragEnd` boundary condition (fromIndex === -1, toIndex === -1 guard) is not exercised.  
**Recommendation**: Accept as-is. The pattern matches `ComponentList` which also lacks unit-level drag tests.

**L4: Removed `exhaustive-deps` eslint-disable in `usePreview.ts` is correct but unrelated to Phase 6**

The diff removes an `eslint-disable-next-line react-hooks/exhaustive-deps` comment from `usePreview.ts` line 213. This was identified as genuinely unused (the deps array already lists the correct dependencies). The removal happened during cev2-6-2 iteration 2 cleanup. While the fix is correct, it touches a file unrelated to Phase 6 scope.

**Impact**: Positive — cleaning up stale lint suppressions.  
**Recommendation**: No action needed. The `fix-all-errors` lesson was correctly applied.

### Phase 5 Review Flagged Issue: Content-Type Test Coverage (M1)

The Phase 5 review flagged that the content-type transformer path had minimal test coverage (1 test, simple text only). Phase 6 comprehensively addressed this:

- **8 new ConfigTransformerTest.php tests** replace the single `test_roundTrip_contentType_passthrough` with purpose-built tests: empty sections round-trip, multiple sections round-trip, preview+debounce preservation, preview-off round-trip, `editorToConfig` structural verification, `configToEditor` extraction, empty fields handling, and full editor-to-config-to-editor round-trip.
- **AdminPagesTest.php tests** were rewritten to verify the new `data-available-sections` output shape instead of the old `data-config` meta-config structure. Tests cover: emits available-sections JSON, empty section list, no meta-config emission, label/handle/category shape, empty handle filtering, missing label fallback, and shape contract stability.
- **React tests**: 12 tests in `ContentTypeEditor.test.tsx` and 12 tests in `SectionCardList.test.tsx` cover the full UI interaction surface.

**Verdict**: The Phase 5 M1 concern is fully resolved.

### Process Observations

**Friction patterns across tasks:**
1. **Large file deletion** (cev2-6-1 generator): The 250+ line `unflattenTypeOptionsToEditorLegacy` method required multiple Read+Edit cycles due to repeated string patterns. Prompts involving dead code removal should specify exact method names to remove.
2. **Modal viewport size** (cev2-6-1 evaluator): The modal rendered below the fold in the browser testing viewport, leading to an extended investigation before discovering it was `position: static`. Evaluator prompts should include viewport sizing guidance for modal-heavy UIs.
3. **ESLint disable directive timing** (cev2-6-2): Removing what appeared to be an "unused directive" in iteration 2 caused a regression in iteration 3 because the underlying lint rule fires at different times across passes. Generators should verify directive necessity by temporarily removing and re-running lint before permanent removal.
4. **Three iterations for cev2-6-2**: What was estimated as a 2hr task required 3 generator/evaluator iterations (unused variable, missing confirmation click, lint regression). The iteration count is reasonable given the cross-cutting nature of the changes.

**Effective patterns:**
1. The `PortalContainerProvider` fix in iteration 2 of cev2-6-1 was a clean, targeted fix that correctly followed the `App.tsx` pattern.
2. The task creation handoffs accurately predicted risks — both the ConfigTransformer boundary and the portal container issue were identified as likely failure points.
3. Browser testing in cev2-6-1 caught the `position: static` modal issue that all mechanical checks missed — reinforcing the value of browser validation for UI components.

---

## Section 2: Lesson Recommendations

### Lesson Alignment Verification

#### cev2-6-1 (sessions 18): Applied `refactors-replace`, `barrel-files`, `mock-referential-stability`, `premature-abstraction`

| Lesson | Prescribed | Self-reported | Code evidence |
|--------|-----------|---------------|---------------|
| refactors-replace | No (empty lessons array) | Applied — removed old methods | Confirmed: `injectSectionOptions`, `populateSectionsOptionsRecursive`, `transformFieldsToEditorLegacy`, `unflattenTypeOptionsToEditorLegacy`, `addIdsToSimpleFieldsLegacy` all removed. Old tests replaced. |
| barrel-files | No | Applied — used direct imports | Confirmed: imports use `@/components/ComponentSelectorModal`, `@/contexts/PortalContainerContext`, `@/lib/utils` — no barrel imports. |
| mock-referential-stability | No | Applied — module-level mockSections | Confirmed: `mockSections` defined at module level in test file. |
| premature-abstraction | No | Applied — no extracted utilities | Confirmed: `syncToInput` is a `useCallback` inside the component, not an extracted utility. |

All four lessons were correctly applied despite not being prescribed in the task's `lessons` array.

#### cev2-6-2 (session 19): Applied `fix-all-errors`, `barrel-files`, `mock-referential-stability`, `premature-abstraction`

| Lesson | Prescribed | Self-reported | Code evidence |
|--------|-----------|---------------|---------------|
| fix-all-errors | No | Applied — fixed usePreview.ts lint | Confirmed: stale `exhaustive-deps` directive removed from `usePreview.ts`. |
| barrel-files | No | Applied — direct imports | Confirmed: `SectionCardList.tsx` uses direct paths. |
| mock-referential-stability | No | Applied — module-level mocks | Confirmed: `mockSections` at module level in test file. |
| premature-abstraction | No | Applied — inlined icon rendering | Confirmed: `createElement(getIcon(config.icon), ...)` used inline. |

### Suggested Lesson Actions

1. **Portal container requirement**: Consider adding a lesson documenting that any component mounting a Radix Dialog or overlay must wrap in `PortalContainerProvider` due to the scoped Tailwind CSS configuration. This was discovered during cev2-6-1 iteration 1 and could prevent future iteration waste.

2. **ESLint directive removal**: The cev2-6-2 iteration 2/3 cycle around removing an `eslint-disable` directive that appeared unused but was actually needed is a pattern worth documenting. Suggested: "Before removing an eslint-disable comment, verify by removing it and running lint — 'unused directive' warnings can be false positives due to timing between lint passes."

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### cev2-6-1: Content-type section picker with multi-select modal

**Plan vs execution**: The task creation handoff accurately described the cross-boundary nature (React + PHP) and correctly predicted the ConfigTransformer boundary as the highest-risk area. The actual failure point was the PortalContainerProvider requirement, which was not predicted but was resolved cleanly in iteration 2.

**Template effectiveness**: The `react-component.md` template adapted with PHP sections worked well. The predecessor output section (documenting cev2-3-1 modal API, cev2-5-1 transformer changes, and AdminPages patterns) gave the generator enough context to wire the integration correctly on the first attempt.

#### cev2-6-2: Removable section card list with confirmation

**Plan vs execution**: The task creation handoff correctly identified the two key patterns to follow (ComponentCard confirmation, ComponentList dnd-kit). The prompt's guidance to "read cev2-6-1's actual implementation" was effective — the generator discovered the actual parent component interface rather than relying on stale prompt assumptions.

**Template effectiveness**: The `react-component.md` template was a natural fit for this pure React component task. Three iterations was higher than expected for a 2hr task, but all three failures were mechanical (unused variable, missing test click, lint directive) rather than architectural.

### Manifest Summary

| Task | Base template | Customizations |
|------|--------------|----------------|
| cev2-6-1 | generator/react-component.md | Added PHP integration sections (AdminPages, ConfigTransformer), predecessor output for 3 chains |
| cev2-6-2 | generator/react-component.md | Referenced ComponentCard + ComponentList as pattern exemplars, predecessor discovery via git log |

### Pattern Observations

1. **Cross-boundary tasks benefit from explicit data shape documentation**: The cev2-6-1 prompt documented the exact JSON shapes at each boundary (PHP → script tag → React), which prevented the most likely failure mode (data shape mismatch). This pattern should be standardized for any task touching both PHP and React.

2. **Browser validation is essential for overlay components**: The PortalContainerProvider issue in cev2-6-1 was invisible to all mechanical checks. Tasks involving modals, dialogs, or fixed-position elements should always include browser validation.

3. **Predecessor discovery via reading actual code > prompt descriptions**: The cev2-6-2 prompt instructed the generator to read cev2-6-1's actual output rather than describing it in detail. This avoids stale descriptions and is more reliable.

### Specific Recommendations

1. **Add PortalContainerProvider to task creation checklist**: Any task that introduces a new component mounting a Radix Dialog should include a note about the PortalContainerProvider requirement in the generator prompt.

2. **Evaluator viewport sizing**: Add `agent-browser set viewport 1280 900` as a standard pre-step in the evaluator prompt for tasks with browser validation involving modals.

3. **ESLint directive verification step**: Add to the generator template: "When removing eslint-disable comments that appear unused, verify by running lint without the comment before committing the removal."

---

## Recommendation

**APPROVE**

Phase 6 is well-executed. The content-type editor architecture is clean, the ConfigTransformer content-type path is correct with comprehensive round-trip tests, and the Phase 5 review's M1 concern (thin content-type test coverage) is fully resolved. The new `SectionCardList` follows established dnd-kit patterns from `ComponentList` and the inline delete confirmation matches `ComponentCard`.

The four medium findings (M1-M4) are all minor — M1 and M2 are small performance cleanups, M3 is a pre-existing limitation inherited from `listSections()`, and M4 is a defensive-but-asymmetric filter that is safe with current code. The low findings (L1-L4) are cosmetic. None block approval.

All validations pass: type-check, lint, 1537 JS tests, build, 299 PHP tests.
