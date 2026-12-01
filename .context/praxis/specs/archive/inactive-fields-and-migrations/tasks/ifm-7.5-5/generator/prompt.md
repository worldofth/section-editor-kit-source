# Generator — ifm-7.5-5: Cosmetic + scope cleanup (MT-1 + MT-5)

You are a generator implementing two unrelated UI fixes from Phase 7.5 in a single pass. The human-decision routing batched these because they are both small and they share a "trim something off the content editor's section accordion" theme. Treat them as two distinct sub-tasks within the same generator run; the deliverables are the union.

## Working directory

All commands run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Sub-task A — MT-1: Inactive Fields accordion border renders incorrectly

### Symptom

The user reported (from the Phase 7 review's human-decision routing for MT-1):

> Inactive Fields accordion uses `last:border-b-0` which renders incorrectly. Fix the class.

The root cause: the shared Accordion primitive at `src/components/ui/accordion.tsx:20` applies `border-b last:border-b-0` to every `AccordionItem`. In the InactiveFieldsPanel (`src/components/InactiveFieldsPanel.tsx`), the Accordion is configured with `type="single"` and contains EXACTLY ONE `AccordionItem`. Because it is both the first and the last item, `last:border-b-0` wins and the panel's accordion ends up with no border-bottom — visually flat against whatever follows it. The user wants a visible boundary.

### The fix

Do NOT modify `src/components/ui/accordion.tsx` — that file is the shared primitive used by every Accordion in the codebase (verify via `rg -F "from '@/components/ui/accordion'"` to see the consumer list). Stripping `last:border-b-0` there would re-add bottom borders to every other accordion's final item, which is probably undesirable.

Instead, fix it at the InactiveFieldsPanel call site. Two reasonable shapes:

- **Option A (preferred)** — Add `border-b` explicitly to the `<AccordionItem>` in InactiveFieldsPanel via the `className` prop. `cn("border-b", existing-classes)` overrides the primitive's `last:border-b-0` by applying `border-b` after it in the className order. Verify by inspection that Tailwind's specificity resolves correctly (or use an arbitrary value like `border-b-[1px]` if needed).
- **Option B** — Wrap the AccordionItem in a styled container with its own `border-b`. More structure for the same visual outcome.

Option A is the smaller change. Go with it unless inspection reveals a styling conflict.

### Acceptance for sub-task A

A unit test that asserts the rendered AccordionItem has `border-b` in its className (or via a more specific DOM assertion — the rendered output has a visible bottom border style). The existing `InactiveFieldsPanel.test.tsx` is the right home; one new test or one assertion on an existing test.

## Sub-task B — MT-5: Usage button on section accordion in the content editor

### Symptom

The user reported (from the Phase 7 review's human-decision routing for MT-5):

> A "usage" button appears on the section accordion inside the content editor (`ComponentCard.tsx`). It was either left behind from an earlier feature or was never intended for the editing surface. Remove it from the content-editor accordion (keep it wherever else it lives if it has a home in the admin / config-editor surfaces — confirm by grep before deleting).

### The grep result (already done — predecessor-output.md captures)

`ComponentCard` is rendered in EXACTLY ONE place at HEAD: `src/components/ComponentList.tsx:207`, which is the content editor's section list. There is NO admin-list or config-editor rendering of ComponentCard. The codebase has separate Usage button mechanisms for the sections-list admin page (`src/admin/sections-list/SectionsListUsageButton.tsx`) and the global-sections admin list (`src/admin/global-sections-list/UsageListPopup.tsx`); the Usage button inside `ComponentCard` was redundant or leftover.

Confirm this finding at runtime before deleting — lesson `handoff-runtime-read` (weight 5). Run `rg -F "<ComponentCard" src/` and check the hits; non-test hits should all be in `ComponentList.tsx`. If there's a non-test hit elsewhere, the briefing was wrong and you need to rescope (the MT-5 finding then becomes "add an editor-context discriminator" rather than "remove entirely").

### The fix (assuming the grep finding holds)

Delete the Usage button render block from `ComponentCard.tsx`:

- The button itself (lines ~260-271): the `cmsContext?.isPremiumActive && section.handle !== '__global_wrapper__'` conditional and the `<Button>` containing `<BarChart>`.
- The corresponding `<UsageListPopup>` render block (lines ~291-298): the popup component the button opens.
- The `usageOpen` state and `setUsageOpen` setter (line ~70).
- The `UsageListPopup` import (line 18).
- The `BarChart` import from `lucide-react` (line 3) IF `BarChart` is not used elsewhere in the file — check.

Per lesson `refactors-replace` (weight 3), default to removing rather than commenting-out or leaving stub references. The button has no editor-surface home; clean delete.

Update the existing `ComponentCard.test.tsx` tests that cover the Usage button (the "Usage button (premium gate)" describe block around line 450). Those tests assert the button renders when premium is active — after the deletion, the button never renders. Either delete those tests entirely (they're no longer testing meaningful behaviour) OR refactor them to assert the button is absent (defensive — guards against the deletion being reverted accidentally).

The cleaner outcome: delete the obsolete tests. If the reviewer pushes back wanting a guard test, iter-2 can add a single "Usage button is not rendered in ComponentCard" assertion.

### Acceptance for sub-task B

- Grep confirms no rendered `<BarChart>` from `ComponentCard.tsx` and no `<UsageListPopup>` import from that file.
- The `UsageListPopup` and `BarChart` imports are removed (if no other ComponentCard use remains).
- The `usageOpen` state is removed.
- The corresponding tests are deleted or refactored to assert absence.
- The build and lint pass; the existing test suite passes.

## Read these files first

1. `predecessor-output.md` (this folder) — verbatim slices of the affected lines + the grep finding for ComponentCard usage sites.
2. `src/components/InactiveFieldsPanel.tsx` — the AccordionItem usage at ~line 118. Full file is 148 lines.
3. `src/components/ComponentCard.tsx` — the full file (301 lines). Especially lines 18, 70, 260-271, 291-298.
4. `src/components/ComponentCard.test.tsx` — the existing Usage button test describe block. Determine whether to delete or refactor.
5. `src/components/InactiveFieldsPanel.test.tsx` — the existing tests for the panel. The MT-1 test goes here.
6. `src/components/ui/accordion.tsx` — the shared primitive (DO NOT MODIFY; confirm the `last:border-b-0` class is at line 20).

## What you must deliver

1. **InactiveFieldsPanel.tsx** — `<AccordionItem>` className includes `border-b` explicitly (or equivalent Option B). Visual border restored.

2. **ComponentCard.tsx** — Usage button block + popup + state + imports removed. The component shrinks by ~30 lines.

3. **InactiveFieldsPanel.test.tsx** — one new test (or assertion) for the border presence.

4. **ComponentCard.test.tsx** — obsolete Usage button tests deleted or refactored to assert absence. The "Usage button (premium gate)" describe block goes away or shrinks to a single absence-assertion.

5. **Generator-result handoff** + process reflection. Document any deviation, especially:
   - If you went with Option B (wrapper container) instead of Option A (className).
   - If the grep finding was wrong and MT-5's scope changed (add discriminator instead of delete).
   - If `BarChart` is used elsewhere in ComponentCard.tsx and the import must stay.

## What you do NOT do

- Do NOT modify `src/components/ui/accordion.tsx`. That's the shared primitive; modifying it changes every other accordion in the app.
- Do NOT touch `src/admin/sections-list/SectionsListUsageButton.tsx` or `src/admin/global-sections-list/UsageListPopup.tsx`. Those are separate features; the latter is the popup component that ComponentCard's deleted button opened, but the popup component itself stays alive (used by the global-sections admin list page).
- Do NOT touch any other usage-related surface (the `UsageButton` in section-usage-list, the `UsageListPopup` itself as a standalone component). MT-5 is specifically about ComponentCard's redundant button.
- Do NOT add the section-callsite recursive descent (that's ifm-7.5-1's MT-4 fix). Out of scope here.
- Do NOT touch the clipboard handler (that's ifm-7.5-4's MT-2 fix). Out of scope here.
- Do NOT run `git commit`. Orchestrator owns commits.
- Do NOT pass baseline test failures (lesson `test-failures-never-out-of-scope` weight 5).

## Validation gates

```
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
```

Full test suite, not targeted — the ComponentCard deletion may surface unexpected test failures elsewhere if the import graph touches `UsageListPopup`. Lesson `test-failures-never-out-of-scope` weight 5.

## Output format

Write `handoffs/generator-result.md` + `handoffs/process-reflection-generator.md` per the templates.
