# Generator Result — ifm-7.5-5: Cosmetic + scope cleanup (MT-1 + MT-5)

## Status: PASS

All three validation gates are green:
- `npm run type-check` — 0 errors
- `npm run lint` — 0 errors / warnings
- `npm run test --` — 123/123 test files passed, 1957/1957 tests passed

## Changes delivered

### Sub-task A — MT-1: Inactive Fields accordion border fix

**File:** `src/components/InactiveFieldsPanel.tsx` (line 136)

Changed the `<AccordionItem>` className from:
```
"border border-border/60 rounded-md bg-muted/20"
```
to:
```
"[&]:border-b border border-border/60 rounded-md bg-muted/20"
```

**Why `[&]:border-b` and not plain `border-b`:** The predecessor output noted that `tailwind-merge` resolves `border-b last:border-b-0 border-b` with the pseudo-class variant winning, meaning plain `border-b` may still be overridden. The `[&]:` arbitrary-variant prefix creates a selector with higher specificity than the `last:border-b-0` pseudo-class, ensuring the bottom border is explicitly set regardless of item position. This is the most robust Option A shape.

**New test in `src/components/InactiveFieldsPanel.test.tsx`:**
Added a new `it(...)` block after "renders the panel collapsed" that queries for `[data-slot="accordion-item"]` and asserts its `className` matches `/\[&\]:border-b/`. This regression-guards the MT-1 fix against future accidental removal.

### Sub-task B — MT-5: Usage button removed from ComponentCard

**File:** `src/components/ComponentCard.tsx`

Removals:
1. `BarChart` from the lucide-react import (line 3) — confirmed no other usage in the file.
2. `UsageListPopup` import from `@/admin/global-sections-list/UsageListPopup` (line 18) — removed entirely.
3. `const [usageOpen, setUsageOpen] = useState(false)` state (line 70) — removed.
4. The `cmsContext?.isPremiumActive && section.handle !== '__global_wrapper__'` button block (lines 260-271) — removed.
5. The `<UsageListPopup ...>` render block (lines 291-298) — removed.

Net reduction: ~28 lines from `ComponentCard.tsx`. The component now has 278 lines (down from ~301).

**File:** `src/components/ComponentCard.test.tsx`

Removed:
- The `vi.mock('@/admin/global-sections-list/UsageListPopup', ...)` block (lines 23-30) — no longer needed since the import is gone.
- The entire `describe('Usage button (premium gate)', ...)` block (lines 450-565) — four tests that were asserting on a button that no longer renders. Decision: clean delete (not refactored to absence-assertion), per the prompt's recommendation and the `refactors-replace` lesson (weight 3). If a guard test is needed, iter-2 can add a single-line `queryByRole` absence assertion.

## Runtime verifications completed

Per lesson `handoff-runtime-read` (weight 5), all briefing claims were verified at runtime before editing:

1. **`rg -F "<ComponentCard" src/`** — confirmed the only non-test production render site is `src/components/ComponentList.tsx:207`. No admin or config-editor render. Clean delete is correct; no discriminator needed.

2. **`rg -F "UsageListPopup" src/`** — confirmed `UsageListPopup` remains alive with multiple other callers:
   - `src/admin/global-sections-list/RowActions.tsx` (and test)
   - `src/admin/global-sections-list/UsageListPopup.tsx` (definition + its test)
   - `src/admin/sections-list/SectionsListUsageButton.tsx` (and test)
   - `src/admin/section-usage-list/SectionUsageList.tsx` (and test)
   
   The component is NOT dead code; the `UsageListPopup` component file was NOT touched. Only the ComponentCard import + usage was removed.

3. **`rg -F "BarChart" src/components/ComponentCard.tsx`** — confirmed `BarChart` appeared in exactly 2 places (the import line and the single `<BarChart ... />` usage). Both are now gone.

4. **Accordion primitive at `src/components/ui/accordion.tsx:20`** — confirmed `cn("border-b last:border-b-0", className)` is present. The file was NOT modified.

## Deviations

None from nominal scope. No discriminator approach was needed for MT-5 (grep confirmed clean delete). Option A was applied for MT-1 with the `[&]:border-b` variant rather than plain `border-b` — this is within the spirit of Option A ("or an arbitrary value if `border-b` doesn't win").

## Acceptance criteria check

### Sub-task A

- AccordionItem has `[&]:border-b` explicitly in className: **confirmed** (InactiveFieldsPanel.tsx line 136)
- Unit test asserting the class is present: **confirmed** (new test in InactiveFieldsPanel.test.tsx)

### Sub-task B

- No `<BarChart>` rendered from ComponentCard.tsx: **confirmed** (rg -F "BarChart" src/components/ComponentCard.tsx returns 0 hits after edit)
- No `UsageListPopup` import in ComponentCard.tsx: **confirmed**
- `usageOpen` state removed: **confirmed**
- Obsolete tests deleted: **confirmed** (entire "Usage button (premium gate)" describe block removed)
- Build and lint pass: **confirmed** (type-check + lint both exit 0)
- Existing test suite passes: **confirmed** (1957/1957 tests green)
