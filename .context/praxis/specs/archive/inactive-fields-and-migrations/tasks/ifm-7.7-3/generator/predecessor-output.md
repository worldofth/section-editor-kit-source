# Predecessor Output — ifm-7.5-5

Authoring-time snapshot of what the immediate predecessor produced. Re-read each file at runtime per the `handoff-runtime-read` discipline.

## ifm-7.5-5 — Cosmetic + scope cleanup (PASS, iteration 1)

Files produced or modified:

- `src/components/InactiveFieldsPanel.tsx` (line 136 at the time): `AccordionItem` className updated to `"[&]:border-b border border-border/60 rounded-md bg-muted/20"`. The `[&]:` arbitrary-variant prefix creates a selector with higher specificity than the `last:border-b-0` pseudo-class on the accordion primitive at `src/components/ui/accordion.tsx:20`, ensuring bottom borders are always rendered regardless of position in the accordion.
- `src/components/InactiveFieldsPanel.test.tsx` — added a regression-guard test asserting the `[&]:border-b` class is present on the AccordionItem.
- `src/components/ComponentCard.tsx` — removed BarChart import, UsageListPopup import, usageOpen state, usage button render, UsageListPopup render
- `src/components/ComponentCard.test.tsx` — removed UsageListPopup mock and the entire "Usage button (premium gate)" test describe block

Deviations: none.

Evaluator verdict: PASS (iteration 1). 1957/1957 tests pass.

## InactiveFieldsPanel current state at HEAD (2026-05-20)

The component file `src/components/InactiveFieldsPanel.tsx` lives at HEAD with the following key shape (verify by reading at runtime; line numbers may have shifted):

```tsx
export function InactiveFieldsPanel({ entries, onDelete }: InactiveFieldsPanelProps) {
  const keys = Object.keys(entries)
  if (keys.length === 0) return null

  return (
    <div className="mt-4">
      <Accordion type="single" collapsible>
        <AccordionItem
          value="inactive-fields"
          className="[&]:border-b border border-border/60 rounded-md bg-muted/20"  // line ~136
        >
          <AccordionTrigger className="px-3 py-2.5 text-[13px] hover:no-underline">
            ...
          </AccordionTrigger>
          <AccordionContent>
            ...
            {keys.map((key) => (
              <EntryRow ... />
            ))}
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
```

The `[&]:border-b` class is intentionally applied to override the AccordionPrimitive's `last:border-b-0`.

## Accordion primitive

`src/components/ui/accordion.tsx` (around line 20 per ifm-7.5-5 comments) is the shadcn primitive. The primitive applies `last:border-b-0` as part of its default styling — meaning the LAST AccordionItem in an Accordion has no bottom border. InactiveFieldsPanel wraps a SINGLE AccordionItem (it's always the last and only item), so without `[&]:border-b` the bottom border is missing.

## Multi-instance surfaces — where InactiveFieldsPanel is rendered

InactiveFieldsPanel is consumed at TWO sites:

1. **Top-level surface** — `src/components/TopLevelFields.tsx` (or wherever top-level orphans render). For fields-based content-types, top-level lostValues from `reconcileValues()` get surfaced here. The user's manual repro tested THIS surface (Bug C report: "user flagged that they tested the field outside a section instead of inside during manual test").

2. **Per-section surface** — `src/components/ComponentBody.tsx` (or equivalent). Each section card renders its per-section InactiveFieldsPanel for that section's orphaned values.

Both surfaces use the SAME component (`InactiveFieldsPanel`); the fix at line 136 propagates to both. The regression sweep must confirm both surfaces render correctly.

## The user's repro context

The user surfaced Bug C during the ifm-7.6-review human-decision step. Their verbatim concern (paraphrased here, see `tasks/ifm-7.6-review/handoffs/human-decision-result-1.md` for the full quote):

- The accordion's last item is missing the `border-b-0` modifier again
- The user tested at the TOP-LEVEL InactiveFieldsPanel surface (outside a section)
- Either the fix regressed, or a different surface inside InactiveFieldsPanel is affected

The triage question this task answers:

1. Is `[&]:border-b` still present in `InactiveFieldsPanel.tsx`? (Verify by reading the file.)
2. If yes, has the AccordionPrimitive changed in a way that overrides the `[&]:` specificity? (Read `src/components/ui/accordion.tsx`.)
3. If both classes are intact, is the visual regression on a different InactiveFieldsPanel surface (e.g., a wrapper component's styling, a parent element's bottom-border, a Tailwind purge issue)?
