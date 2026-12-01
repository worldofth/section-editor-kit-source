# Session 028: Review Fix — Phase 6.5

**Task**: cev2-6.5-review (review-fix step)
**Date**: 2026-04-15
**Type**: review-fix

## Summary

Applied inline fixes for M1, M2, M3 findings from the Phase 6.5 review. Created task cev2-6.5-fix-1 for the critical finding (sections.yaml sections handle type:hidden). Applied all approved lesson changes and template catalogue updates.

## Inline Fixes Applied

### M1: JSX indentation mismatch in App.tsx
Fixed the `ConfigProvider` indentation inside `FieldTypesProvider` to match the documented provider hierarchy. All providers now have consistent indentation reflecting their nesting depth.

### M2: FilePathSync logic duplication
Extracted `FilePathSync` from inline definition in `App.tsx` to its own file at `src/components/FilePathSync.tsx`. Updated `App.tsx` to import it. Updated `FilePathSync.test.tsx` to import and use the real `FilePathSync` component instead of re-implementing the logic in a `FilePathSyncConsumer`.

### M3: resolveSections hardcoded fallback
Changed the handle fallback in `src/lib/sectionLists.ts` to search all named lists (via `Object.values(sectionLists)`) instead of only the `fieldTypes` list. This removes the hidden assumption that `fieldTypes` is the only named list.

## Task Created

- **cev2-6.5-fix-1**: "Fix: sections.yaml sections handle needs section picker UI instead of hidden field" — creates a new `section-picker` field type using ComponentSelectorModal in multi-select mode.

## Lesson Changes Applied

1. **New: reconciliation-awareness** (weight 2, category: architecture)
2. **New: worktree-test-sync** (weight 2, category: testing)
3. **Increased: acceptance-criteria** weight from 3 to 4

## Template Catalogue Changes Applied

1. **T1**: Added "Data reconciliation impact" section to `templates/generator/react-component.md`
2. **T2**: Added "Test Data Restoration" step to `templates/evaluator/prompt.md`
3. **T3**: Added "Validation Scoping Mismatch Check" section to `templates/composition-diagram.md`

## Validation

- Type-check: PASS (0 errors)
- Lint: PASS (0 warnings)
- Tests: PASS (91 files, 1516 tests)
