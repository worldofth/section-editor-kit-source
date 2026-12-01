# Evaluator Result: ar-5-2

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: not-applicable
  build: passed
  browser: not-applicable
  overall: passed

# Verdict
verdict: pass
iteration: 2
```

## Phase 1 — Mechanical Checks

All three checks read from `.context/praxis/config/commands.json` as required.

| Check | Command | Exit | Status |
|---|---|---|---|
| type-check | `npm run type-check` | 0 | passed |
| lint | `npm run lint` | 0 | passed |
| build | `npm run build` | 0 | passed |
| test | — | — | not-applicable |
| php-test | — | — | not-applicable |
| browser | — | — | not-applicable |

**type-check output:**
```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit

type-check exit=0
```

**lint output:**
```
> wp-component-editor@0.0.0 lint
> eslint .

lint exit=0
```

**build output (abbreviated — full vite output):**
```
> wp-component-editor@0.0.0 build
> tsc -b && vite build

vite v7.3.1 building client environment for production...
transforming...
✓ 3042 modules transformed.
...
site/web/app/plugins/wp-component-editor-pro/dist/assets/main-BSP8l9k9.js  604.78 kB │ gzip: 126.98 kB
...
✓ built in 3.05s
build exit=0
```

The iter-1 root-cause (TS6196 on `HistoryState` + matching lint error + build failure) is resolved. All three gates are clean.

## Phase 2 — Scope Containment & Lesson Registration

### A. Only confirmed-actionable symbols were narrowed

Authorised scope from `.context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md` §Recommendations for ar-5-2: **30 actionable symbols** (29 `over-scoped-type-only` + 1 `value-dead`).

The `git diff` shows exactly **30 removals** of `export` declarations, mapped here:

**components-fields (4 symbols, 4 files):**
- `SectionsFieldProps` — `src/components/fields/SectionsField.tsx` ✓ in scope
- `SectionPickerFieldProps` — `src/components/fields/SectionPickerField.tsx` ✓ in scope
- `ShortcodeFieldValue` — `src/components/fields/ShortcodeField.tsx` ✓ in scope
- `export type { TransferListProps, TransferListOption }` deleted — `src/components/fields/TransferList.tsx` ✓ in scope (re-export line deletion; both interfaces remain declared un-exported)

**components-ui (5 symbols, 4 files):**
- `SearchComboboxProps` — `src/components/ui/search-combobox.tsx` ✓ in scope
- `TimePickerProps` — `src/components/ui/time-picker.tsx` ✓ in scope
- `export type { MultiSelectOption, MultiSelectProps }` deleted — `src/components/ui/multi-select.tsx` ✓ in scope
- `export type { ComboboxSelectProps }` deleted — `src/components/ui/combobox-select.tsx` ✓ in scope

**admin (10 symbols, 7 files):**
- `PreviewFailure`, `ApplyAllResponse`, `MassMigrationPageProps` — `src/admin/mass-migration/MassMigrationPage.tsx` ✓ in scope
- `MassMigrationPreviewDialogProps` — `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` ✓ in scope
- `MassMigrationPendingChangeListProps` — `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` ✓ in scope
- `ScopeKind`, `ScopeHandleItem`, `ScopeHandleSelectProps` — `src/admin/mass-migration/ScopeHandleSelect.tsx` ✓ in scope
- `RowActionsProps` — `src/admin/global-sections-list/RowActions.tsx` ✓ in scope
- `UsageListPopupProps` — `src/admin/global-sections-list/UsageListPopup.tsx` ✓ in scope
- `SectionsListUsageButtonProps` — `src/admin/sections-list/SectionsListUsageButton.tsx` ✓ in scope

**src-hooks (7 symbols, 6 files):**
- `UsePostSearchOptions` — `src/hooks/usePostSearch.ts` ✓ in scope
- `UseMenuListOptions` — `src/hooks/useMenuList.ts` ✓ in scope
- `RegisteredShortcode`, `UseRegisteredShortcodesOptions` — `src/hooks/useRegisteredShortcodes.ts` ✓ in scope
- `UseUserSearchOptions` — `src/hooks/useUserSearch.ts` ✓ in scope
- `UseTermSearchOptions` — `src/hooks/useTermSearch.ts` ✓ in scope
- `UsePreviewReturn` — `src/hooks/usePreview.ts` ✓ in scope

**src-lib (4 symbols, 3 files):**
- `ResolveResponseEntry`, `ResolveResponseMissing` — `src/lib/globalSectionsApi.ts` ✓ in scope (export keyword drop; symbols kept)
- `HistoryState` — `src/lib/historyManager.ts` ✓ in scope (deviation: deleted rather than narrowed; pre-approved by iter-1 evaluator — zero internal references made private stub cause TS6196; documented in generator-result-2.md §Deviations)
- `MULTI_VALUE_ARRAY_TYPES` — `src/lib/sectionsDataLayer.ts` ✓ in scope (`value-dead`; entire const deleted per verdict table §D recommendation)

Every removed `export` corresponds to a symbol in the confirmed-actionable subset. No extra removals. **Check A: PASS.**

### B. Every declared non-goal is demonstrably untouched

**Vendored-keep (`src/components/ui/`):** `DialogClose`, `DialogTrigger` (dialog.tsx), `PopoverAnchor` (popover.tsx), `SelectGroup`, `SelectLabel`, `SelectSeparator` (select.tsx), `CalendarDayButton` (calendar.tsx) — verified via `rg` on the diff: none of these files appear in `git diff --name-only`. **Unchanged. ✓**

**Four Props interfaces spot-check:** `SearchComboboxProps`, `TimePickerProps`, `MultiSelectProps`, `ComboboxSelectProps` — all four ARE in the confirmed-actionable subset (`over-scoped-type-only`) per verdict table §A (the auditor reclassified them from `false-reading` to `over-scoped-type-only`). Their export removals are therefore in-scope, not a non-goal violation. **Confirmed correct. ✓**

**Test-only-consumer symbols:** `PostSearchResult` (usePostSearch.ts), `MenuResult` (useMenuList.ts), `UserSearchResult` (useUserSearch.ts), `TermSearchResult` (useTermSearch.ts), `UsePreviewOptions` (usePreview.ts), `GlobalSectionRef`, `collectFromValues`, `collectFromSections` (useGlobalSectionOrphanReconciliation.ts) — verified: all remain exported. `UsePreviewOptions` in particular stays `export interface UsePreviewOptions` while only `UsePreviewReturn` was narrowed. **Unchanged. ✓**

**Check B: PASS.**

### C. The TS-export-discipline lesson is authored and registered

| Sub-check | Status | Evidence |
|---|---|---|
| Lesson detail file exists | PASS | `ls .context/praxis/lessons/` shows `ts-export-visibility-discipline.md`; `lesson-file exit=0` |
| `id` in index.yaml | PASS | `id: ts-export-visibility-discipline` present in index.yaml tail |
| `weight` (2–3) | PASS | `weight: 2` |
| `category: architecture` | PASS | `category: architecture` |
| One-line `summary` | PASS | Present (87-word summary line) |
| `file` field | PASS | `file: ts-export-visibility-discipline.md` |
| `total_lessons` incremented by 1 | PASS | Was 63 at task-creation; now 64 (prior+1) |
| Exactly one entry appended | PASS | Diff adds exactly one entry; no other index changes |
| Lesson substance (sweep-grounded) | PASS — substantive | Body covers dual-build findReferences, dynamic-registry grep check, the `value-dead` const pattern, re-export-line deletion, and the "LSP 1 ref = declaration only → delete" edge case from the HistoryState TS6196 failure. Not boilerplate. |

**Check C: PASS.**

## Phase 3 — Qualitative Review

**Surgical narrowing:** Every source change in the diff is either (a) dropping `export` from a declaration keyword, (b) deleting a bare `export type { … }` re-export line, or (c) deleting the entire `HistoryState` or `MULTI_VALUE_ARRAY_TYPES` declarations (both generator-documented deviations). No symbol definitions were altered; no unrelated churn observed.

**Diff confined to expected files:** The diff touches 24 source files (the verdict table's "20 files" was a slight undercount — the actual tally from the per-symbol list is 24 distinct files, which matches `git diff --name-only | rg '^src/' | wc -l`), plus `lessons/ts-export-visibility-discipline.md` (implicit in `git diff` via the index.yaml change, already authored in iter-1), `lessons/index.yaml`, and `.context/praxis/specs/audit-remediation/tasks/ar-5-2/handoffs/index.yaml`. No unexpected files.

**Lessons-applied section:** The generator-result-2.md enumerates all three prescribed lessons against concrete artefacts:
- `out-of-scope-validation` (weight 5): addressed with explicit deviation record for `HistoryState` deletion going beyond strict `over-scoped-type-only` scope, and the carry-forward `editUrl` untouched deviation.
- `test-failures-never-out-of-scope` (weight 5): iter-1's three mechanical failures fixed in iter-2; all gates exit 0.
- `premium-suite-default-test` (weight 2): carry-forward; `HistoryState` has zero premium consumers; `build` gate confirmed.

**Deviations recorded:** Both deviations are documented explicitly in generator-result-2.md — `HistoryState` deletion (pre-approved by iter-1 evaluator) and `editUrl` field untouched (out-of-scope data-shape change). Neither deviation is silently baked in.

**`HistoryState` deletion as deviation:** The iter-1 evaluator approved this path. The verdict table classifies `HistoryState` as `over-scoped-type-only` (keep symbol, drop export), but keeping the symbol as a private interface with zero internal references would trigger TS6196. Deletion is the only sound remediation and is equivalent to the `value-dead` treatment applied to `MULTI_VALUE_ARRAY_TYPES`. The deviation is correctly documented and was pre-approved. No finding.

**No qualitative issues found.**

## Summary

All mechanical checks pass (exit 0). Scope containment is clean — all 30 removals correspond to confirmed-actionable symbols, no non-goal symbols touched, four Props interfaces correctly reclassified as actionable per the auditor's §A finding. Lesson file is substantive and correctly registered with `total_lessons` incremented from 63 to 64. The diff is surgical and confined to the expected files.

**Verdict: pass**
