# Predecessor output — current state ifm-7.5-5 builds on

Codebase claims here are hypotheses per lesson `handoff-runtime-read` (weight 5). Read source files at runtime to confirm.

## Sub-task A — the shared accordion primitive (DO NOT MODIFY)

`src/components/ui/accordion.tsx:20`:

```tsx
<AccordionPrimitive.Item
  data-slot="accordion-item"
  className={cn("border-b last:border-b-0", className)}
  {...props}
/>
```

`cn` is the shadcn `tailwind-merge` utility — when you pass `className="border-b"` from the consumer, it appends to the primitive's class string, and tailwind-merge resolves the conflict: `border-b last:border-b-0 border-b` keeps the explicit `border-b` (the second occurrence wins for non-pseudo classes), so the final rendered class still has both `border-b` and `last:border-b-0`. In practice for the single-item accordion case, `border-b` plus `last:border-b-0` STILL evaluates with last winning — Tailwind's specificity for pseudo-class variants depends on order in the final stylesheet, not the className string.

**Verify at runtime**. The safer override is to use an arbitrary value (`border-b-[1px]`) or a pseudo-class override (`last:border-b-[1px]`). Inspect the rendered DOM after your fix and confirm there's a visible bottom border. If `border-b` alone doesn't override, switch to `last:border-b-[1px]` or `[&:last-child]:border-b`.

### InactiveFieldsPanel.tsx usage (line ~118)

```tsx
<Accordion type="single" collapsible>
  <AccordionItem value="inactive-fields" className="border border-border/60 rounded-md bg-muted/20">
    <AccordionTrigger ...>
      ...
    </AccordionTrigger>
    <AccordionContent>
      ...
    </AccordionContent>
  </AccordionItem>
</Accordion>
```

The existing `className="border border-border/60 rounded-md bg-muted/20"` already provides a `border` (all sides). So the bottom border IS present visually — but only as part of the all-sides `border`. The complaint about `last:border-b-0` is more subtle: the primitive's `last:border-b-0` overrides the bottom edge ONLY of the all-sides border, leaving the bottom edge visually absent.

Resolution: explicitly add `border-b` to the className (or an arbitrary value if `border-b` doesn't win). Verify visually.

### Consumer list (DO NOT BREAK)

`rg -F "from '@/components/ui/accordion'"` should return:
- `src/components/InactiveFieldsPanel.tsx` — the panel under fix.
- `src/components/ComponentCard.tsx` — section accordion items (already uses `border border-border` className).
- Possibly others (e.g., HistoryPanel, MigrationsEditor).

Verify the list at runtime. The fix must not change behaviour at any other consumer.

## Sub-task B — ComponentCard's Usage button (TO REMOVE)

`src/components/ComponentCard.tsx`:

### Import (line 18)
```tsx
import { UsageListPopup } from '@/admin/global-sections-list/UsageListPopup'
```

### Lucide import (line 3) — verify BarChart usage in the file
```tsx
import { useState, useContext } from 'react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { ChevronDownIcon, GripVertical, Copy, Trash2, Check, X, ClipboardCopy, BarChart } from 'lucide-react'
```

Run `rg -F "BarChart" src/components/ComponentCard.tsx` after removing the button to confirm zero remaining hits, then remove `BarChart` from the lucide import.

### State (line ~70)
```tsx
const [usageOpen, setUsageOpen] = useState(false)
```

Remove. The `useState` import stays — `isConfirmingDelete` still uses it.

### Render block (lines ~260-271)
```tsx
{cmsContext?.isPremiumActive && section.handle !== '__global_wrapper__' && (
  <Button
    type="button"
    variant="ghost"
    size="icon"
    className="h-6 w-6"
    onClick={() => setUsageOpen(true)}
    aria-label={`Usage for ${config.label}`}
  >
    <BarChart className="h-3.5 w-3.5" />
  </Button>
)}
```

Remove the entire conditional block.

### UsageListPopup render (lines ~291-298)
```tsx
{cmsContext?.isPremiumActive && section.handle !== '__global_wrapper__' && (
  <UsageListPopup
    open={usageOpen}
    onOpenChange={setUsageOpen}
    endpoint={`/wce/v1/sections/${encodeURIComponent(section.handle)}/usage`}
    title={`Pages using "${config.label}"`}
  />
)}
```

Remove the entire conditional block.

### `UsageListPopup` stays alive elsewhere — DO NOT delete the component itself

The `UsageListPopup` component lives at `src/admin/global-sections-list/UsageListPopup.tsx`. It is used by the global-sections admin list page (per its file path and its dedicated tests). Only the import + usage from `ComponentCard.tsx` is being removed. The component file stays untouched.

Verify after the change: `rg -F "UsageListPopup" src/` should still return hits in `src/admin/global-sections-list/` (the component definition + its tests + its real usage somewhere in the admin list rendering). If the only remaining hits are the test files and the definition (i.e., nobody renders it), then the component is now dead code and you should surface it as a finding for future cleanup — but DO NOT delete it in this task.

## ComponentCard rendering sites (the grep finding)

Per `rg -F "<ComponentCard" src/` at HEAD:

- `src/components/ComponentList.tsx:207` — THE content editor's section list. The only non-test render.
- `src/components/ComponentCard.test.tsx` — multiple lines (the test file).
- `src/components/RecursiveNesting.integration.test.tsx` — integration test (also content-editor flavoured).
- No admin-list or config-editor renders.

**Conclusion**: the Usage button in ComponentCard never had an alternative home. The grep finding supports a clean delete, not a discriminator addition.

**Verify at runtime** by re-running `rg -F "<ComponentCard" src/` yourself. If the runtime list differs from the briefing (e.g., an admin-list ComponentCard rendering was added since the briefing was authored), pivot to the discriminator approach. Document the deviation.

## Existing tests touched by sub-task B

`src/components/ComponentCard.test.tsx` has a describe block around line 450:

```tsx
describe('Usage button (premium gate)', () => {
  it('renders Usage button when isPremiumActive is true', ...)
  it('does not render Usage button when isPremiumActive is false', ...)
  it('does not render Usage button for __global_wrapper__ section', ...)
  it('Usage button click opens UsageListPopup', ...)
})
```

After the deletion, these tests fail (asserting on a button that no longer renders).

Options:

- **Delete the entire describe block** — cleanest, the button is gone and the tests have no behaviour to verify.
- **Refactor to single absence assertion** — keep a "Usage button is not rendered" test guarding against accidental re-introduction.

The deletion is cleaner. The refactor is defensive. Generator's choice; document.

`vi.mock('@/admin/global-sections-list/UsageListPopup', ...)` at line ~27 of the test file can also be removed (no longer needed if the import is gone from ComponentCard.tsx). Verify no other use in the test file.

## Cross-task awareness

Tasks run sequentially via `work-next`, one at a time. ifm-7.5-5 has no dependencies (per the task index: `dependencies: []`) so it runs as soon as `work-next` picks it up; execution order across the phase is determined by `work-next`'s priority logic.

ifm-7.5-4 also touches `src/components/InactiveFieldsPanel.tsx` (clipboard fix in `handleCopy` around line 28). The two tasks edit different parts of the file (this task: `<AccordionItem>` className at ~line 118; 7.5-4: `handleCopy` at ~line 28-35), semantically orthogonal. Whichever runs second simply works against the first's committed state — no coordination required.

ifm-7.5-1, 7.5-2, 7.5-3 touch different files entirely. No overlap.

## Lessons embedded in this task

Per the task's `lessons` array in the global tasks index: none explicitly prescribed. Implicitly relevant:

- `refactors-replace` (weight 3) — clean delete for MT-5, not commented-out stub.
- `handoff-runtime-read` (weight 5) — verify the grep finding at runtime before deleting.
- `out-of-scope-validation` (weight 5) — keep the scope tight (only the named files); don't sweep through other Usage-related surfaces.
- `test-failures-never-out-of-scope` (weight 5) — fix any baseline test failure.
- `dnd-kit-accessible-name-scope-hazard` (weight 3) — relevant only if test locator strategy needs refactoring after the button deletion (unlikely — Button removal simplifies the locator surface, doesn't complicate it).
