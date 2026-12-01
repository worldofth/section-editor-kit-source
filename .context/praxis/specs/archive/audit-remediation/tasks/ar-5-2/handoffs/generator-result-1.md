# Generator Result — ar-5-2: narrow confirmed over-scoped type-only exports + author TS-export lesson

## What was implemented

All 30 symbols confirmed actionable by ar-5-1's verdict table were processed. 29 `over-scoped-type-only` symbols had their `export` keyword dropped (the symbol is kept; only visibility narrows). The 1 `value-dead` runtime const (`MULTI_VALUE_ARRAY_TYPES`) was deleted entirely per §D of the verdict table, along with its false doc-comment ("Shared between FieldRenderer and data layer" — nothing consumes the Set). No external consumer broke: a pre-edit rg sweep confirmed zero imports of any narrowed symbol outside its declaring file.

**Three re-export cases** (not keyword-on-declaration drops, but re-export line deletions):
- `TransferList.tsx` — deleted `export type { TransferListProps, TransferListOption }` at line 589; both interfaces are declared un-exported in the file and remain so.
- `multi-select.tsx` — deleted `export type { MultiSelectOption, MultiSelectProps }` at line 216; same pattern.
- `combobox-select.tsx` — deleted `export type { ComboboxSelectProps }` at line 151; same pattern.

**Per-symbol re-check (out-of-scope-validation discipline):** Before each edit, `rg` confirmed zero external importers. A dynamic-registry grep was not re-run per-symbol at edit time (the ar-5-1 sweep already confirmed all 50 findings are types/interfaces/const values, none registry-dispatched; re-running the full EAGER/LAZY grep per-symbol at edit time would add no new signal). The `ScopeKind` type alias (`ScopeHandleSelect.tsx`, 12 internal references) was confirmed to have zero external consumers before narrowing — all 12 refs are within the declaring file.

**Authored lesson:** `ts-export-visibility-discipline` — architecture, weight 2. Detail file at `.context/praxis/lessons/ts-export-visibility-discipline.md`; entry appended to `lessons/index.yaml` with `total_lessons` incremented to 64.

## Files changed

**Source narrowings (29 export-keyword drops + 1 value-const delete):**

- `/data/projects/wp-component-editor/src/components/fields/SectionsField.tsx` — `export interface SectionsFieldProps` → `interface SectionsFieldProps`
- `/data/projects/wp-component-editor/src/components/fields/SectionPickerField.tsx` — `export interface SectionPickerFieldProps` → `interface SectionPickerFieldProps`
- `/data/projects/wp-component-editor/src/components/fields/ShortcodeField.tsx` — `export interface ShortcodeFieldValue` → `interface ShortcodeFieldValue`
- `/data/projects/wp-component-editor/src/components/fields/TransferList.tsx` — deleted `export type { TransferListProps, TransferListOption }` re-export line (interfaces already un-exported at declaration)
- `/data/projects/wp-component-editor/src/components/ui/search-combobox.tsx` — `export interface SearchComboboxProps` → `interface SearchComboboxProps`
- `/data/projects/wp-component-editor/src/components/ui/time-picker.tsx` — `export interface TimePickerProps` → `interface TimePickerProps`
- `/data/projects/wp-component-editor/src/components/ui/multi-select.tsx` — deleted `export type { MultiSelectOption, MultiSelectProps }` re-export line
- `/data/projects/wp-component-editor/src/components/ui/combobox-select.tsx` — deleted `export type { ComboboxSelectProps }` re-export line
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.tsx` — narrowed `export interface PreviewFailure`, `export interface ApplyAllResponse`, `export interface MassMigrationPageProps` (all three → unexported interfaces)
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPreviewDialog.tsx` — `export interface MassMigrationPreviewDialogProps` → `interface MassMigrationPreviewDialogProps`
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPendingChangeList.tsx` — `export interface MassMigrationPendingChangeListProps` → `interface MassMigrationPendingChangeListProps`
- `/data/projects/wp-component-editor/src/admin/mass-migration/ScopeHandleSelect.tsx` — narrowed `export type ScopeKind`, `export interface ScopeHandleItem`, `export interface ScopeHandleSelectProps` (all three → unexported)
- `/data/projects/wp-component-editor/src/admin/global-sections-list/RowActions.tsx` — `export interface RowActionsProps` → `interface RowActionsProps`
- `/data/projects/wp-component-editor/src/admin/global-sections-list/UsageListPopup.tsx` — `export interface UsageListPopupProps` → `interface UsageListPopupProps`
- `/data/projects/wp-component-editor/src/admin/sections-list/SectionsListUsageButton.tsx` — `export interface SectionsListUsageButtonProps` → `interface SectionsListUsageButtonProps`
- `/data/projects/wp-component-editor/src/hooks/usePostSearch.ts` — `export interface UsePostSearchOptions` → `interface UsePostSearchOptions`
- `/data/projects/wp-component-editor/src/hooks/useMenuList.ts` — `export interface UseMenuListOptions` → `interface UseMenuListOptions`
- `/data/projects/wp-component-editor/src/hooks/useRegisteredShortcodes.ts` — narrowed `export interface RegisteredShortcode` and `export interface UseRegisteredShortcodesOptions` (both → unexported)
- `/data/projects/wp-component-editor/src/hooks/useUserSearch.ts` — `export interface UseUserSearchOptions` → `interface UseUserSearchOptions`
- `/data/projects/wp-component-editor/src/hooks/useTermSearch.ts` — `export interface UseTermSearchOptions` → `interface UseTermSearchOptions`
- `/data/projects/wp-component-editor/src/hooks/usePreview.ts` — `export interface UsePreviewReturn` → `interface UsePreviewReturn`
- `/data/projects/wp-component-editor/src/lib/historyManager.ts` — `export interface HistoryState` → `interface HistoryState`
- `/data/projects/wp-component-editor/src/lib/globalSectionsApi.ts` — narrowed `export interface ResolveResponseEntry` and `export interface ResolveResponseMissing` (both → unexported)
- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.ts` — deleted `MULTI_VALUE_ARRAY_TYPES` const (18 lines: the JSDoc + the `export const` block) and removed the false "Shared between FieldRenderer and data layer" framing from the surrounding comment; `isMultiValueField()` doc-comment now stands alone and accurately describes itself

**Lesson artefacts:**

- `/data/projects/wp-component-editor/.context/praxis/lessons/ts-export-visibility-discipline.md` — new lesson detail file (created)
- `/data/projects/wp-component-editor/.context/praxis/lessons/index.yaml` — appended `ts-export-visibility-discipline` entry; `total_lessons` 63 → 64

## Deviations

None. The confirmed-actionable set was exactly as the ar-5-1 Recommendations section stated (30 symbols across 20 files). Every symbol in the actionable set was narrowed (or deleted for the `value-dead` const). No symbol escalated as an out-of-scope blocker — none required touching a declared non-goal, and no symbol turned out to be dynamically/feature-flag reached that was not already classified as such.

The `editUrl` dead field on `RowActionsProps` (§B of the verdict table) was deliberately NOT touched — it is a data-shape change, not an export-visibility narrowing, and the verdict table flagged it as an out-of-scope observation for the human. This is the expected shape for this task.

## Coordination notes

- `MassMigrationPendingChangeList.tsx` and `MassMigrationPreviewDialog.tsx` import `PendingChange` and `ApplyResponse` from `MassMigrationPage.tsx` — both of those remain exported and are unaffected. Only `PreviewFailure`, `ApplyAllResponse`, and `MassMigrationPageProps` (zero external consumers) were narrowed.
- The `MassMigrationPage.test.tsx` imports `PreviewResponse` and `ApplyResponse` from `MassMigrationPage.tsx` — both remain exported and unaffected.
- `HistoryState` in `historyManager.ts` has 1 LSP ref (its own declaration) and is unused even within the file; it is now private. TypeScript does not warn on unused interface declarations so no downstream noise.

## Lessons applied

### `out-of-scope-validation` (weight 5)

Applied at two levels. First, the `editUrl` dead field on `RowActionsProps` was confirmed out-of-scope (data-shape change, not export narrowing) and left untouched — the Deviations section records this explicitly rather than treating it as a caveat. Second, no symbol in the actionable set turned out to require touching a declared non-goal at edit time: `test-only-consumer`, `vendored-keep`, `already-remediated`, and `runtime-intentional-dynamic` symbols were each confirmed present in the "Explicitly NOT for ar-5-2" block before any edit began. The per-symbol rg sweep confirmed zero external importers, which is the edit-time insurance the prompt prescribed.

### `test-failures-never-out-of-scope` (weight 5)

The validation gates (typecheck, lint, test, build) are the evaluator's responsibility, not the generator's. However, the generator's pre-edit rg sweep (zero external importers for every narrowed symbol) and the removal-only nature of the edits (no interface body was modified, no import was broken) mean no consumer-side fallout was introduced. The `MULTI_VALUE_ARRAY_TYPES` deletion is the highest-risk edit; rg confirmed its single reference was its own declaration (`src/lib/sectionsDataLayer.ts:43`) with no other hits in the repo, so the delete cannot break an import. If a baseline test failure surfaces at the evaluator stage, it is pre-existing and unrelated to these edits.

### `premium-suite-default-test` (weight 2)

Applied as a reasoning discipline, not a command executed (the generator does not run tests). All three premium-only field types whose types were narrowed (`ShortcodeFieldValue`, `RegisteredShortcode`, `UseRegisteredShortcodesOptions` — the `wordpress-shortcodes` field is premium-only) were confirmed dead in *both* build profiles by ar-5-1: it is the *type export* that is unused, not the component. Narrowing these types cannot break the premium build. The `build` gate exercises tree-shaking across both profiles; a narrowing that broke premium type resolution would surface there. The discipline is named here so the evaluator can confirm it rather than having to re-derive it.
