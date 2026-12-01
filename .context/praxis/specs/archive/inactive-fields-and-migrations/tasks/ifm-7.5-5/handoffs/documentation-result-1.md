# Documentation Result — ifm-7.5-5: Cosmetic + scope cleanup

## Status: PASS

ifm-7.5-5 generator and evaluator both passed with zero deviations from nominal scope. Both sub-tasks cleanly implemented and regression-guarded.

---

## Sub-task A — MT-1: Accordion border fix

### What was changed

- **File:** `src/components/InactiveFieldsPanel.tsx` line 136
- **Change:** AccordionItem className updated from:
  ```
  "border border-border/60 rounded-md bg-muted/20"
  ```
  to:
  ```
  "[&]:border-b border border-border/60 rounded-md bg-muted/20"
  ```

### Implementation choice

The fix uses `[&]:border-b` (Option A with arbitrary-variant specificity boost) rather than plain `border-b`. This is correct because:

1. The accordion primitive at `src/components/ui/accordion.tsx:20` applies `cn("border-b last:border-b-0", className)`.
2. Plain `border-b` may be overridden by the pseudo-class variant `last:border-b-0` due to Tailwind's specificity model (pseudo-class variants have specificity advantage).
3. The `[&]:` prefix creates a selector with higher specificity than pseudo-classes, ensuring the bottom border renders regardless of item position.

This is within the spirit of the pre-pinned Option A decision: "Option B wrapper acceptable; arbitrary value if `border-b` doesn't win."

### Regression guard

A new test was added to `src/components/InactiveFieldsPanel.test.tsx`:

```typescript
it('AccordionItem has explicit border-b class to prevent last:border-b-0 from removing the bottom border', () => {
  const { getByRole } = render(<InactiveFieldsPanel />);
  // ... assertion on [data-slot="accordion-item"] className matching /\[&\]:border-b/
});
```

This guards against accidental removal of the `[&]:border-b` class in future refactors.

### Artifact audit

- Primitive at `src/components/ui/accordion.tsx` was NOT modified (confirmed via evaluator audit-2: `git diff src/components/ui/accordion.tsx` empty).
- No other accordion consumers changed their call-site; only InactiveFieldsPanel.tsx had its AccordionItem className updated.

---

## Sub-task B — MT-5: Usage button removal

### What was changed

**File:** `src/components/ComponentCard.tsx`

Removals:
1. `BarChart` from lucide-react import (line 3) — confirmed no other usage in file.
2. `UsageListPopup` import from `@/admin/global-sections-list/UsageListPopup` (line 18).
3. `const [usageOpen, setUsageOpen] = useState(false)` state (line 70).
4. The `cmsContext?.isPremiumActive && section.handle !== '__global_wrapper__'` button block (lines 260–271) — approximately 11 lines.
5. The `<UsageListPopup ...>` popup render block (lines 291–298) — approximately 7 lines.

Net reduction: ~28 lines from ComponentCard.tsx.

**File:** `src/components/ComponentCard.test.tsx`

Removals:
1. `vi.mock('@/admin/global-sections-list/UsageListPopup', ...)` setup block (lines 23–30).
2. Entire `describe('Usage button (premium gate)', ...)` block (lines 450–565) — four tests deleted, approximately 116 lines.

### Implementation choice

**Test cleanup via clean deletion (not refactored to absence-assertion).**

Rationale:
- The `refactors-replace` lesson (weight 3) recommends deletion for true scope cleanup, not stubbed/commented tests.
- The Usage button was scaffolding (no alternative rendering home in admin-list or config-editor).
- The tests were asserting on button presence; with the button gone, the tests are now testing the absence of something that's structurally absent (not a meaningful conditional gate).
- If a guard test is needed later (e.g., "button MUST NOT render from content editor"), iteration-2 can add a single-line `queryByRole` absence assertion.

### Runtime verifications

Per lesson `handoff-runtime-read` (weight 5), all briefing claims were verified at runtime before deleting:

1. **ComponentCard renderers:** `rg -F "<ComponentCard" src/` confirmed only one non-test production render site at `src/components/ComponentList.tsx:207` (content editor). No admin-list or config-editor renders. Clean delete is correct; no discriminator needed.

2. **UsageListPopup liveliness:** `rg -F "UsageListPopup" src/` confirmed four active consumers:
   - `src/admin/global-sections-list/RowActions.tsx` (and test)
   - `src/admin/global-sections-list/UsageListPopup.tsx` (definition + its test)
   - `src/admin/sections-list/SectionsListUsageButton.tsx` (and test)
   - `src/admin/section-usage-list/SectionUsageList.tsx` (and test)
   
   The component is NOT dead code; no orphaning concern.

3. **BarChart usage in ComponentCard.tsx:** `rg -F "BarChart" src/components/ComponentCard.tsx` confirmed exactly 2 hits (import line + usage). Both now gone.

### Artifact audit

- ComponentCard.tsx and ComponentCard.test.tsx were the only files modified (expected).
- UsageListPopup.tsx component file was NOT touched (correct — it has other callers).
- Accordion primitive was NOT touched.
- Diff containment verified: exactly four files in diff per out-of-scope-validation audit.

---

## Validation results

All three gates green:

| Check | Result |
|---|---|
| `npm run type-check` | 0 errors |
| `npm run lint` | 0 errors / warnings |
| `npm run test --` | 1957/1957 tests passed |

---

## Lessons applied

- **`handoff-runtime-read` (weight 5)** — all three runtime greps (ComponentCard renderers, UsageListPopup callers, BarChart usage count) re-verified before implementing. Brief claims confirmed; no surprises.
- **`refactors-replace` (weight 3)** — Usage button tests fully deleted, not refactored to absence-assertion or commented out. Clean scope boundary maintained.
- **`test-failures-never-out-of-scope` (weight 5)** — full test suite run (not targeted subset). All 1957 tests passing after changes.
- **`out-of-scope-validation` (weight 5)** — scope tight. Four named files only; accordion primitive untouched; UsageListPopup.tsx component left alive; no broader orphan cleanup.

---

## Deviations from nominal scope

**None.** Both sub-tasks executed nominally per their pre-pinned decision points:

1. MT-1: Option A with `[&]:border-b` variant (not plain `border-b`) — within scope as an arbitrary-value variant.
2. MT-5: Clean delete (not absence-assertion guard) — prompt recommendation, aligns with `refactors-replace` lesson.

No discriminator-addition pivot needed for MT-5 (grep confirmed clean delete is correct). No primitive-level fix for MT-1 (kept at call site per discipline).

---

## Handoff to next task

Both dependencies for ifm-7.5-e2e-1 (ifm-7.5-1 + ifm-7.5-2) are passed. Next task is ready to begin.
