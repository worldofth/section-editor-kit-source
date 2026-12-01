# Review Fix: Phase 6.5

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| Critical: sections.yaml sections handle type:hidden | Critical | Task created | cev2-6.5-fix-1 — new section-picker field type using ComponentSelectorModal multi-select mode |
| M1: JSX indentation mismatch in App.tsx | Medium | Fixed | Corrected ConfigProvider indentation inside FieldTypesProvider |
| M2: FilePathSync logic duplication | Medium | Fixed | Extracted to src/components/FilePathSync.tsx; test now imports real component |
| M3: resolveSections hardcoded fallback | Medium | Fixed | Now searches all named lists via Object.values(sectionLists) |

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|
| L1: Progress session-022 references deleted file | Low | Human chose no action |
| L2: tabs.yaml lost common fields | Low | Not applicable — intentional design decision per user request |
| L3: Schema anyOf pattern | Low | No action needed |

## Lesson Changes Applied
- **New: reconciliation-awareness** (weight 2, category: architecture) — created `lessons/reconciliation-awareness.md` + appended to `lessons/index.yaml`
- **New: worktree-test-sync** (weight 2, category: testing) — created `lessons/worktree-test-sync.md` + appended to `lessons/index.yaml`
- **Increased: acceptance-criteria** weight from 3 to 4 in `lessons/index.yaml`
- `total_lessons` incremented from 19 to 21

## Template Catalogue Changes Applied
- **T1**: Added "Data reconciliation impact" paragraph to `templates/generator/react-component.md` — warns generators about reconcileValues when modifying config shapes
- **T2**: Added "Test Data Restoration" section to `templates/evaluator/prompt.md` — instructs evaluators to restore data files after browser save round-trip tests
- **T3**: Added "Validation Scoping Mismatch Check" section to `templates/composition-diagram.md` — guides create-next-task to verify validation arrays match technology footprint
- Composition diagram sync: reviewed Template Reference list — no new template files were created, so no additions/removals needed. The changes were content additions to existing templates and a new guidance section within composition-diagram.md itself.

## Task Created
- **cev2-6.5-fix-1**: "Fix: sections.yaml sections handle needs section picker UI instead of hidden field"
  - Phase: 6.5
  - Complexity: 2hr
  - Approach: New `section-picker` field type using ComponentSelectorModal in multi-select mode
  - Dependencies: none
  - Validations: type-check, lint, test, build

## Validation
- Type-check: PASS (0 errors)
- Lint: PASS (0 warnings)
- Tests: PASS (91 files, 1516 tests)

## Recommendation
Run the cev2-6.5-fix-1 task via work-next, then re-run the phase 6.5 review to verify all remediations.
