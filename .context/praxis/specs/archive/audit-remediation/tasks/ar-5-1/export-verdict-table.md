# Export Verdict Table — ar-5-1 (dual-build findReferences sweep)

## Header

- **Audit date:** 2026-07-01
- **Author:** ar-5-1 generator (read-only auditor; no source edits)
- **Working-tree-clean assertion:** `git status --porcelain` returned empty at Step 0 (clean
  working tree). The only files this task creates are the deliverable (`export-verdict-table.md`)
  and the task-folder handoff/process-reflection artefacts. No `.ts`, `.tsx`, `.php`, or
  build-profile YAML was modified or staged. Git-status confirmation is re-asserted at the foot
  of this document.
- **Inputs audited (finding source, fixed candidate list — not re-discovered):**
  - `.context/praxis/audit/2026-06-12-1/syntheses/horizontal/dead-code.md` (cross-area roll-up)
  - `.context/praxis/audit/2026-06-12-1/areas/components-fields/handoffs/verifier-dead-code.md` (4)
  - `.context/praxis/audit/2026-06-12-1/areas/components-ui/handoffs/verifier-dead-code.md` (14)
  - `.context/praxis/audit/2026-06-12-1/areas/admin/handoffs/verifier-dead-code.md` (12)
  - `.context/praxis/audit/2026-06-12-1/areas/src-hooks/handoffs/verifier-dead-code.md` (16)
  - `.context/praxis/audit/2026-06-12-1/areas/src-lib/handoffs/verifier-dead-code.md` (4)
  - **50 findings total.**
- **Read-only classification inputs:** `build-profiles/free.yaml`, `build-profiles/premium.yaml`,
  `vite-plugins/feature-flags.ts`, `src/components/fields/FieldRenderer.tsx` (EAGER/LAZY
  registries + `ALL_KNOWN_FIELD_TYPES`), the four Props-candidate component files, and
  `spec.md` § Epistemic Humility (bucket taxonomy + declared non-goals).
- **Predecessor-task context (runtime-read):** `ar-4-1` (Phase 4, session-008, passed) already
  **removed** three of the 50 findings across all layers — the Popover trio
  (`PopoverHeader`/`PopoverTitle`/`PopoverDescription`), `themeStylesheetUrl`, and
  `WCE_QUERY_NAMESPACE`. Verified at runtime: `rg` returns zero hits for each of these
  identifiers in `src/`. These findings are recorded as `already-remediated` (a resolved
  subset of the actionable buckets); they are **not** re-actionable for `ar-5-2`.
- **Method summary:**
  - **TS static exports** → LSP `findReferences` reasoning re-applied against BOTH build
    profiles (dual-build). Every flagged symbol is a *type/interface/type-alias* or a
    *runtime value const* — **none is a field component held in the EAGER/LAZY registries**, so
    the dual-build dimension here classifies WHY the reference count is low (test-only vs
    over-scoped-type-only vs value-dead vs vendored) rather than a symbol being live in premium
    only. Confirmed: no flagged symbol is feature-flag-gated-live-in-premium.
  - **Dynamic/registry references** → manual string-key grep against `FieldRenderer.tsx`. The
    registries key on field-type strings mapped to *components* (`TextField`, `ColorField`, …),
    never to the flagged *types*. No flagged symbol is reachable through a registry string key.
  - **PHP findings** → none in the candidate set. `ShortcodeFieldValue` and `themeStylesheetUrl`
    have a PHP *concept* nexus, but the flagged symbol in each case is the TypeScript export;
    the PHP side reads plain JSON and does not import the TS type (manual reasoning over the
    cited PHP + the verifier's rg evidence). No LSP-uncovered PHP export finding exists.

## Summary

**50 findings, one verdict each. Bucket counts:**

Counts are **per finding-row** (the table below has one row per finding). Note that ar-4-1's three
removal *units* map to **five** `already-remediated` rows, because the Popover trio was three
separate audit findings (`PopoverHeader`/`PopoverTitle`/`PopoverDescription`) removed in one unit.

| Verdict bucket | Count (rows) | Actionable for ar-5-2? |
|---|---|---|
| `over-scoped-type-only` | **29** | **Yes** (drop `export`, keep symbol) |
| `test-only-consumer` | 8 | No (declared non-goal) |
| `vendored-keep` | 7 | No (declared non-goal) |
| `value-dead` | 1 | Yes (confirmed truly dead — `MULTI_VALUE_ARRAY_TYPES`) |
| `already-remediated` | 5 | No (removed by ar-4-1; nothing left to narrow) |
| `false-reading` | 0 (see note) | — |
| `tree-shaken-costless` | 0 | — |
| `runtime-intentional-dynamic` | 0 | — |
| `uncertain` | 0 | — |
| **Total** | **50** | **30 actionable** |

**Note on `false-reading`:** the spec pre-classified the four Props candidates
(`SearchComboboxProps`/`TimePickerProps`/`MultiSelectProps`/`ComboboxSelectProps`) as
false-readings. My evidence *refines* that: the audit finding "the exported *Props type* has no
consumer" is **correct**, so it is not a false-reading of the finding as written — the
false-reading applies only to the *inference* "therefore something is dead/broken." The
components are live; the Props exports are simply `over-scoped-type-only`. I therefore record the
four as `over-scoped-type-only` (actionable) with an explicit finding-of-note, rather than
parking them in `false-reading` where they would be non-actionable. This is the one place my
verdicts diverge from the spec's pre-settled label, and it is surfaced deliberately (see
Findings of Note §A and Reality-Test A2).

**One-line actionable-vs-intentional verdict:** Of 50 findings, **30 are actionable**
(29 `over-scoped-type-only` + 1 `value-dead`) and **20 are decided-to-keep-or-already-done**
(8 test-only + 7 vendored + 5 already-remediated). Excluding the 5 already-remediated (whose
edits already shipped in ar-4-1), the *live* split is **30 actionable of 45 examinable = 67%**,
materially higher than the assumed ~50% — an **A1 refinement**, not a confirmation (see
Reality-Test).

## Per-finding verdict table

Ordered by area, then by the audit's finding_id. `File` paths are repo-relative.
Evidence cites the verifier's LSP `findReferences` result (re-checked for method-appropriateness)
plus the dual-build reason for the low reference count.

### Area: components-fields (4)

| Symbol | File | Verdict (bucket) | Evidence (method + dual-build reason) | Actionable for ar-5-2? |
|---|---|---|---|---|
| `SectionsFieldProps` | `src/components/fields/SectionsField.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file (decl + same-file annotation). Type-only interface; `SectionsField` is an eager registry component but the *Props type* is imported by nobody. Same in both profiles (core layout field, enabled in free + premium). | Y |
| `SectionPickerFieldProps` | `src/components/fields/SectionPickerField.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file (decl + line 122 annotation). Type-only; zero external imports both profiles. | Y |
| `ShortcodeFieldValue` | `src/components/fields/ShortcodeField.tsx` | over-scoped-type-only | LSP: 4 refs, 1 file (decl + useMemo type-arg + cast + local annotation). PHP reads shortcode wire-format as plain JSON — does not import the TS type (manual PHP reasoning + rg: 0 TS import matches). Compile-erased type; `shortcode` field is premium-only (`wordpress-shortcodes: false` in free) but the *type* export is dead in BOTH profiles regardless. | Y |
| `TransferListProps`, `TransferListOption` (re-export at line 589) | `src/components/fields/TransferList.tsx` | over-scoped-type-only | LSP: TransferListProps 3 refs / TransferListOption 8 refs, all 1 file incl. the `export type { … }` re-export line 589. Interfaces declared un-exported; only the line-589 re-export is dead. Narrowing = delete the re-export statement, keep both interfaces. | Y |

### Area: components-ui (14)

| Symbol | File | Verdict (bucket) | Evidence (method + dual-build reason) | Actionable for ar-5-2? |
|---|---|---|---|---|
| `PopoverHeader` | `src/components/ui/popover.tsx` | already-remediated | Removed by ar-4-1 (project-authored, added fr-2-5, never consumed). Runtime `rg` confirms zero hits in `src/`. Was a `value-dead` runtime component; edit already shipped. | N |
| `PopoverTitle` | `src/components/ui/popover.tsx` | already-remediated | Removed by ar-4-1. `rg`: zero hits. | N |
| `PopoverDescription` | `src/components/ui/popover.tsx` | already-remediated | Removed by ar-4-1. `rg`: zero hits. | N |
| `SearchComboboxProps` | `src/components/ui/search-combobox.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file. Component `SearchCombobox` **is** live — imported by TaxonomyField, PostObjectField, LinkField, UserField (runtime `rg` confirmed). Only the Props *type* export is unimported. Type-only; identical both profiles. See Finding of Note §A. | Y |
| `TimePickerProps` | `src/components/ui/time-picker.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file. Component `TimePicker` live — imported by TimeField, DatetimeField. Props type export unimported. | Y |
| `MultiSelectProps`, `MultiSelectOption` (re-export line 216) | `src/components/ui/multi-select.tsx` | over-scoped-type-only | LSP: 3 refs each, 1 file incl. `export type { … }` line 216. Component `MultiSelect` live — imported by SelectField. Interfaces un-exported at decl; only line-216 re-export is dead. | Y |
| `ComboboxSelectProps` | `src/components/ui/combobox-select.tsx` | over-scoped-type-only | LSP: 3 refs, 1 file incl. export-type line 151. Component `ComboboxSelect` live — imported by BlockPaddingField, SelectField, LinkField. Props type export unimported. | Y |
| `DialogClose` | `src/components/ui/dialog.tsx` | vendored-keep | LSP: 2 refs (decl + export). Vendored shadcn/Radix Dialog sub-component; DialogContent uses `DialogPrimitive.Close` directly. Keep for upstream re-sync (spec non-goal: "No edits to vendored shadcn primitives"). | N |
| `DialogTrigger` | `src/components/ui/dialog.tsx` | vendored-keep | LSP: 2 refs. Vendored shadcn Dialog sub-component; dialogs opened programmatically here. Keep. | N |
| `PopoverAnchor` | `src/components/ui/popover.tsx` | vendored-keep | LSP: 2 refs. Vendored Radix Popover anchor primitive (distinct from the project-authored trio ar-4-1 removed; runtime `rg` confirms it survives in popover.tsx). Keep. | N |
| `SelectGroup` | `src/components/ui/select.tsx` | vendored-keep | LSP: 2 refs. Vendored shadcn Select sub-component. Keep. | N |
| `SelectLabel` | `src/components/ui/select.tsx` | vendored-keep | LSP: 2 refs. Vendored shadcn Select sub-component. Keep. | N |
| `SelectSeparator` | `src/components/ui/select.tsx` | vendored-keep | LSP: 2 refs. Vendored shadcn Select sub-component. Keep. | N |
| `CalendarDayButton` | `src/components/ui/calendar.tsx` | vendored-keep | LSP: 3 refs (decl + internal DayButton slot at 163 + export). Vendored shadcn Calendar day-button; used internally via slot. Keep. | N |

### Area: admin (12)

| Symbol | File | Verdict (bucket) | Evidence (method + dual-build reason) | Actionable for ar-5-2? |
|---|---|---|---|---|
| `ApplyAllResponse` | `src/admin/mass-migration/MassMigrationPage.tsx` | over-scoped-type-only | LSP: 3 refs, 1 file (decl + union member + apiFetch cast). Type-only; admin bundle, both profiles. | Y |
| `PreviewFailure` | `src/admin/mass-migration/MassMigrationPage.tsx` | over-scoped-type-only | LSP: 4 refs, 1 file. Type-only interface. NOTE: ar-3-1 (Phase 3) added `postId`/`postTitle`/`editUrl` fields to this interface but did not change its export status — still zero external importers. See Finding of Note §C. | Y |
| `MassMigrationPageProps` | `src/admin/mass-migration/MassMigrationPage.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file. Entry point imports the component fn, not the Props type. | Y |
| `MassMigrationPreviewDialogProps` | `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file. Props type unimported by caller. | Y |
| `MassMigrationPendingChangeListProps` | `src/admin/mass-migration/MassMigrationPendingChangeList.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file. Props type unimported. | Y |
| `ScopeKind` | `src/admin/mass-migration/ScopeHandleSelect.tsx` | over-scoped-type-only | LSP: 12 refs, all 1 file. Type-alias used heavily internally; no external importer. | Y |
| `ScopeHandleItem` | `src/admin/mass-migration/ScopeHandleSelect.tsx` | over-scoped-type-only | LSP: 4 refs, 1 file. Internal data-shape interface; no external importer. | Y |
| `ScopeHandleSelectProps` | `src/admin/mass-migration/ScopeHandleSelect.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file. Props type unimported by MassMigrationPage. | Y |
| `RowActionsProps` (+ dead `editUrl` field) | `src/admin/global-sections-list/RowActions.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file. Props type unimported. The `editUrl` interface field is separately dead (never destructured; PHP supplies the Edit link). Export-narrowing is in scope for ar-5-2; the `editUrl` field removal is a distinct edit — see Finding of Note §B. | Y (export only) |
| `themeStylesheetUrl` (window augmentation) | `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` | already-remediated | Removed by ar-4-1 across all three layers (TS window type + PHP `wp_localize_script` + test fixture). Runtime `rg`: zero hits in `src/`. Was not an `export` at all (a window-augmentation property) — LSP-blind, resolved by rg + deletion. | N |
| `UsageListPopupProps` | `src/admin/global-sections-list/UsageListPopup.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file. Both callers import the component fn only. | Y |
| `SectionsListUsageButtonProps` | `src/admin/sections-list/SectionsListUsageButton.tsx` | over-scoped-type-only | LSP: 2 refs, 1 file. Entry point imports the component fn only. | Y |

### Area: src-hooks (16)

| Symbol | File | Verdict (bucket) | Evidence (method + dual-build reason) | Actionable for ar-5-2? |
|---|---|---|---|---|
| `UsePostSearchOptions` | `src/hooks/usePostSearch.ts` | over-scoped-type-only | LSP: 2 refs, 1 file. Options interface; consumers pass inline object literals. | Y |
| `PostSearchResult` | `src/hooks/usePostSearch.ts` | test-only-consumer | LSP: 8 refs / 3 files — 2 same-file + LinkField.test.tsx + PostObjectField.test.tsx. Only external consumers are `.test.tsx`. Declared non-goal (leave). | N |
| `UseMenuListOptions` | `src/hooks/useMenuList.ts` | over-scoped-type-only | LSP: 2 refs, 1 file. Options interface. | Y |
| `MenuResult` | `src/hooks/useMenuList.ts` | test-only-consumer | LSP: 5 refs / 2 files — 2 same-file + MenuField.test.tsx only. Test-only. | N |
| `WCE_QUERY_NAMESPACE` | `src/hooks/useRegisteredShortcodes.ts` | already-remediated | Removed by ar-4-1 (inlined `'wce'` literal, deleted the export const). Runtime `rg`: zero hits. Was a `value-dead`/over-scoped runtime const; edit shipped. | N |
| `RegisteredShortcode` | `src/hooks/useRegisteredShortcodes.ts` | over-scoped-type-only | LSP: 3 refs, 1 file. Type-only interface; no external importer. `shortcode` field is premium-only but the type is dead in both profiles. | Y |
| `UseRegisteredShortcodesOptions` | `src/hooks/useRegisteredShortcodes.ts` | over-scoped-type-only | LSP: 2 refs, 1 file. Options interface. | Y |
| `UseUserSearchOptions` | `src/hooks/useUserSearch.ts` | over-scoped-type-only | LSP: 2 refs, 1 file. Options interface. | Y |
| `UserSearchResult` | `src/hooks/useUserSearch.ts` | test-only-consumer | LSP: 5 refs / 2 files — 2 same-file + UserField.test.tsx only. Test-only. | N |
| `UseTermSearchOptions` | `src/hooks/useTermSearch.ts` | over-scoped-type-only | LSP: 2 refs, 1 file. Options interface. | Y |
| `TermSearchResult` | `src/hooks/useTermSearch.ts` | test-only-consumer | LSP: 6 refs / 2 files — 2 same-file + TaxonomyField.test.tsx only. Test-only. | N |
| `UsePreviewOptions` | `src/hooks/usePreview.ts` | test-only-consumer | LSP: 4 refs / 2 files — 2 same-file + usePreview.test.ts (import + helper param). Only external consumer is the paired test. Test-only. | N |
| `UsePreviewReturn` | `src/hooks/usePreview.ts` | over-scoped-type-only | LSP: 2 refs, 1 file (decl + return annotation). Return-type interface; no external importer (App.tsx destructures inline). | Y |
| `GlobalSectionRef` | `src/hooks/useGlobalSectionOrphanReconciliation.ts` | test-only-consumer | LSP: 14 refs / 2 files — 4 same-file + 10 in the paired test. File comment: "exported for testing." Declared non-goal. | N |
| `collectFromValues` | `src/hooks/useGlobalSectionOrphanReconciliation.ts` | test-only-consumer | LSP: 13 refs / 2 files — 5 same-file + 8 in the paired test. Explicit "// Walk helpers — module-level, exported for testing." Non-goal. | N |
| `collectFromSections` | `src/hooks/useGlobalSectionOrphanReconciliation.ts` | test-only-consumer | LSP: 5 refs / 2 files — 2 same-file + 3 in the paired test. Same "exported for testing" comment. Non-goal. | N |

### Area: src-lib (4)

| Symbol | File | Verdict (bucket) | Evidence (method + dual-build reason) | Actionable for ar-5-2? |
|---|---|---|---|---|
| `MULTI_VALUE_ARRAY_TYPES` | `src/lib/sectionsDataLayer.ts` | value-dead | LSP: 1 ref (declaration only) + rg: 1 file, 1 match. A **runtime `Set` value const** superseded by `isMultiValueField()`; genuinely zero references anywhere. The one confirmed truly-dead runtime value. See Finding of Note §D — `ar-5-2` may delete the const entirely (not just narrow the export). | Y |
| `HistoryState` | `src/lib/historyManager.ts` | over-scoped-type-only | LSP: 1 ref (declaration only). Type-only interface; internal state shape leaked through an unnecessary export. Test occurrences are `setHistoryState` (a local fn name), not the type. | Y |
| `ResolveResponseEntry` | `src/lib/globalSectionsApi.ts` | over-scoped-type-only | LSP: 2 refs, 1 file (decl + `ResolveResponse` union member). Type-only; consumers use `ResolveResponse` and narrow via the `exists` discriminant. | Y |
| `ResolveResponseMissing` | `src/lib/globalSectionsApi.ts` | over-scoped-type-only | LSP: 2 refs, 1 file (decl + union member). Type-only; same pattern as the sibling above. | Y |

## Findings of Note

### §A — The four "custom Props interface" candidates (spec pre-classified `false-reading`)

`SearchComboboxProps`, `TimePickerProps`, `MultiSelectProps`, `ComboboxSelectProps`. I confirmed
each **component** is live by runtime `rg` (not by trusting the pre-classification):

- `SearchCombobox` ← TaxonomyField, PostObjectField, LinkField, UserField
- `TimePicker` ← TimeField, DatetimeField
- `MultiSelect` ← SelectField
- `ComboboxSelect` ← BlockPaddingField, SelectField, LinkField

The audit finding "the exported *Props type* has no external consumer" is **true** (LSP: 2–3 refs,
all same-file). So the correct read is not "the finding is a false reading" but "the finding is a
*type-only over-scope*, and the accompanying inference that something is dead/broken is the false
part." I therefore classify all four as **`over-scoped-type-only` (actionable)**, with this note
recording that the components are demonstrably live. This is the single divergence from spec.md's
pre-settled `false-reading` label; it is surfaced here for the review gate rather than acted on,
and it feeds directly into the A2 reality-test (there is no feature-flag false-reading cluster —
these four are plain type over-scope, live in both profiles).

### §B — `RowActions.editUrl` dead interface field (admin-dead-code-9)

`RowActionsProps` is `over-scoped-type-only` for the *export* (actionable). Separately, its
`editUrl` field is a dead prop: never destructured in the component body, silently discarded by
callers (`index.tsx` passes it; the PHP markup actually supplies the Edit link). Removing the
`editUrl` field is a **distinct edit** from narrowing the export — it touches the interface body
plus two call sites (`index.tsx`, `RowActions.test.tsx`). `ar-5-2`'s stated scope is
export-keyword narrowing ("drop `export`, keep symbol"). The `editUrl` field removal is a
data-shape change, not an export-visibility narrowing; I flag it as an **out-of-scope observation
for the human** (see below) rather than folding it into the ar-5-2 narrowing set. The export
narrowing on `RowActionsProps` itself remains actionable.

### §C — `PreviewFailure` was extended by ar-3-1 but not narrowed

Phase 3 (`ar-3-1`) added `postId`/`postTitle`/`editUrl` to `PreviewFailure` (the HTTP response
carries them) but deliberately kept the interface's export status unchanged. My sweep confirms it
still has zero external importers (LSP: 4 refs, all same-file). It is cleanly
`over-scoped-type-only` and actionable — no conflict with the Phase 3 work, which changed the
interface *body*, not its visibility.

### §D — `MULTI_VALUE_ARRAY_TYPES` is the only true `value-dead`

Unlike every other actionable finding (all type-only), this is a **runtime `Set` value**. LSP
shows 1 reference (the declaration) and rg shows a single file, single match — it is superseded by
`isMultiValueField()` and referenced by nothing. For a runtime value, "drop the export keyword"
leaves a dead private const; the cleaner ar-5-2 action is to **delete the const entirely** (and
tidy the misleading "Shared between FieldRenderer and data layer" doc-comment the verifier noted).
I record it as `value-dead` + actionable and leave the delete-vs-narrow choice explicit for
ar-5-2.

### §E — No `runtime-intentional-dynamic`, no `tree-shaken-costless`, no `uncertain`

I checked every flagged symbol against the `FieldRenderer.tsx` EAGER/LAZY registries and the lazy
`import('./XField')` string keys. **Zero** flagged symbols are field components or are reached via
a registry string key — all 50 are types/interfaces/type-aliases or plain value consts, and the
registries hold *components*, not types. Consequently no finding lands in
`runtime-intentional-dynamic`. No finding is `tree-shaken-costless` in the sense of "a value the
build removes and narrowing buys nothing" — the type-only exports are compile-erased regardless of
`export`, so narrowing them is a source-hygiene action with no runtime delta (this is why they are
`over-scoped-type-only`, the actionable-but-runtime-neutral bucket, not `tree-shaken-costless`).
Nothing was `uncertain`: every finding resolved with an LSP/rg/manual-PHP evidence line.

## Recommendations for ar-5-2 (the formal narrowing scope)

`ar-5-2` should drop the `export` keyword (keeping the symbol) on the following **29
`over-scoped-type-only` symbols**, and additionally handle the **1 `value-dead`** const. For the
two re-export cases, the narrowing is deleting the `export type { … }` statement (the interfaces
are already declared un-exported).

**components-fields (4):**
- `SectionsFieldProps` — `src/components/fields/SectionsField.tsx`
- `SectionPickerFieldProps` — `src/components/fields/SectionPickerField.tsx`
- `ShortcodeFieldValue` — `src/components/fields/ShortcodeField.tsx`
- `TransferListProps` + `TransferListOption` — `src/components/fields/TransferList.tsx` (delete the
  `export type { … }` re-export at ~line 589; interfaces already un-exported)

**components-ui (4 Props types):**
- `SearchComboboxProps` — `src/components/ui/search-combobox.tsx`
- `TimePickerProps` — `src/components/ui/time-picker.tsx`
- `MultiSelectProps` + `MultiSelectOption` — `src/components/ui/multi-select.tsx` (delete the
  `export type { … }` at ~line 216)
- `ComboboxSelectProps` — `src/components/ui/combobox-select.tsx` (delete the `export type { … }`
  at ~line 151)

**admin (11):**
- `ApplyAllResponse`, `PreviewFailure`, `MassMigrationPageProps` — `src/admin/mass-migration/MassMigrationPage.tsx`
- `MassMigrationPreviewDialogProps` — `src/admin/mass-migration/MassMigrationPreviewDialog.tsx`
- `MassMigrationPendingChangeListProps` — `src/admin/mass-migration/MassMigrationPendingChangeList.tsx`
- `ScopeKind`, `ScopeHandleItem`, `ScopeHandleSelectProps` — `src/admin/mass-migration/ScopeHandleSelect.tsx`
- `RowActionsProps` — `src/admin/global-sections-list/RowActions.tsx` (export only; `editUrl`
  field removal is a separate out-of-scope observation, §B)
- `UsageListPopupProps` — `src/admin/global-sections-list/UsageListPopup.tsx`
- `SectionsListUsageButtonProps` — `src/admin/sections-list/SectionsListUsageButton.tsx`

**src-hooks (7):**
- `UsePostSearchOptions` — `src/hooks/usePostSearch.ts`
- `UseMenuListOptions` — `src/hooks/useMenuList.ts`
- `RegisteredShortcode`, `UseRegisteredShortcodesOptions` — `src/hooks/useRegisteredShortcodes.ts`
- `UseUserSearchOptions` — `src/hooks/useUserSearch.ts`
- `UseTermSearchOptions` — `src/hooks/useTermSearch.ts`
- `UsePreviewReturn` — `src/hooks/usePreview.ts`

**src-lib (4):**
- `HistoryState` — `src/lib/historyManager.ts`
- `ResolveResponseEntry`, `ResolveResponseMissing` — `src/lib/globalSectionsApi.ts`
- `MULTI_VALUE_ARRAY_TYPES` — `src/lib/sectionsDataLayer.ts` (**`value-dead`** — prefer deleting
  the const entirely + fixing the doc-comment on `isMultiValueField`, per §D)

**Total narrowing scope: 30 symbols across 24 files** (29 export-keyword drops + 1 value-const
delete; 3 of the 30 involve deleting an `export type { … }` re-export line).

**Explicitly NOT for ar-5-2 (decided-to-keep, 20 findings):**
- 7 `vendored-keep`: `DialogClose`, `DialogTrigger`, `PopoverAnchor`, `SelectGroup`,
  `SelectLabel`, `SelectSeparator`, `CalendarDayButton`.
- 8 `test-only-consumer`: `PostSearchResult`, `MenuResult`, `UserSearchResult`,
  `TermSearchResult`, `UsePreviewOptions`, `GlobalSectionRef`, `collectFromValues`,
  `collectFromSections`.
- 5 rows (3 removal units) `already-remediated` (shipped in ar-4-1): Popover trio,
  `themeStylesheetUrl`, `WCE_QUERY_NAMESPACE`.

## Out-of-scope observations

1. **`RowActions.editUrl` dead field (§B).** Beyond the export narrowing, the `editUrl` field on
   `RowActionsProps` is a dead prop (never read; PHP supplies the link). Removing it is a
   data-shape edit touching `RowActions.tsx`, `global-sections-list/index.tsx`, and
   `RowActions.test.tsx` — outside export-visibility narrowing. Surfaced for a human decision, not
   narrowed here or silently folded into ar-5-2.
2. **`MULTI_VALUE_ARRAY_TYPES` doc-comment (§D).** The const carries a "Shared between
   FieldRenderer and data layer" comment that is false (nothing consumes the Set). If ar-5-2
   deletes the const, the comment goes with it; noted so the delete is complete.
3. **`test-only-consumer` exports are a *pattern*, not a defect.** Eight interfaces/functions are
   exported solely for their paired `.test` files (three explicitly annotated "exported for
   testing"). Per spec these are a declared non-goal. If the project ever adopts a
   `ReturnType`/`Parameters` inference convention or a dedicated test-utils re-export module, this
   surface could shrink — but that is a convention decision for a human, not this sweep.

## Reality-Test / Assumption Notes

Grounded in the actual bucket counts above.

### A1 — "Full export sweep roughly matches the sample's ~half-actionable split." → **Refined**

The full sweep of 50 findings yields **30 actionable** (29 `over-scoped-type-only` + 1
`value-dead`) vs **20 decided-to-keep-or-already-done** (7 vendored + 8 test-only + 5
already-remediated rows, mapping to ar-4-1's 3 removal units). Excluding the 5 already-remediated
rows, the live split is **30 / 45 = 67% actionable**, materially above the assumed ~50%. The
assumption is **Refined, not
Confirmed**: the actionable share is higher than the sample predicted, driven by a large, uniform
`over-scoped-type-only` cluster (Props/Options/Return interfaces exported "alongside their owning
component/hook" but never imported) that the small verification sample under-weighted. This higher
actionable share is a **benign refinement** — the actionable items are all runtime-neutral
export-keyword drops, so a larger actionable count does not raise risk; it just means ar-5-2's
mechanical scope is bigger than assumed. This is the expected deviation shape the plan anticipated
("a materially different split is the expected deviation").

### A2 — "No feature-flag false-reading cluster larger than the ~3–5 flagged lazy exports." → **Confirmed (strengthened)**

**Zero** findings are feature-flag false-readings. Every one of the 50 flagged symbols is a
type/interface/type-alias or a runtime value const; **none is a field component held in the
EAGER/LAZY registries**, and none is reachable via a `FieldRenderer.tsx` string-key/lazy-import
path. Symbols whose *owning field* is premium-only (`ShortcodeFieldValue`, `RegisteredShortcode`,
`UseRegisteredShortcodesOptions` — `wordpress-shortcodes` is disabled in free) are dead in **both**
profiles anyway, because it is the *type* export that is unused, not the component. So there is no
feature-flag false-reading cluster at all — A2 holds, and is in fact stronger than assumed (the
"~3–5 flagged lazy exports" it hedged against turned out to be zero in this candidate set). The
four Props candidates (§A) are plain type over-scope live in both profiles, not feature-flag
false-readings, so they do not count against A2.

**Net:** A1 → **Refined** (67% actionable vs assumed ~50%); A2 → **Confirmed/strengthened** (zero
feature-flag false-readings). The documentation step should advance A1 to *Refined* and A2 to
*Confirmed* in the spec.md Assumption Validation Log using these numbers. (This task does not edit
spec.md.)

## Git-status confirmation

`git status --porcelain` at task start: clean. At handoff, the only paths created/modified are:
- `.context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md` (this deliverable)
- `.context/praxis/specs/audit-remediation/tasks/ar-5-1/handoffs/generator-result-1.md`
- `.context/praxis/specs/audit-remediation/tasks/ar-5-1/handoffs/process-reflection-generator.md`

No `.ts`, `.tsx`, `.php`, or `build-profiles/*.yaml` source file was modified or staged. No
`export` keyword was dropped, no symbol deleted, no drift "cleaned up" — every finding received a
recorded verdict, not an edit. The narrowing is deferred to `ar-5-2` behind the human review of
this table.
