# Regression Target — ifm-7.7-3

This file frames the bug, the multi-instance triage discipline, and the acceptance criteria.

## Bug — symptom

The InactiveFieldsPanel accordion's last item (the only item, since the panel wraps a single AccordionItem) is missing the bottom border. The user reports the regression manifesting at the top-level orphan surface (outside a section card).

ifm-7.5-5 previously fixed this by adding `[&]:border-b` to the AccordionItem className. The fix should still be in place — verify first; do not assume regression.

## Triage discipline — three-step diagnostic before fix

### Step 1 — Confirm the regression at HEAD

Read `src/components/InactiveFieldsPanel.tsx`. Confirm:

- Is the AccordionItem className still `[&]:border-b border border-border/60 rounded-md bg-muted/20`? Or has someone subsequently edited it?
- If `[&]:border-b` is intact, the fix is still in source; the regression is elsewhere

Read `src/components/ui/accordion.tsx` (the AccordionPrimitive). Confirm:

- Does AccordionItem in the primitive still carry `last:border-b-0`?
- Has a recent edit changed the primitive's default styling in a way that overrides `[&]:` specificity?

### Step 2 — Identify the regression locus

Three possible diagnoses:

- **Locus A — source-level regression**: someone reverted or weakened the `[&]:border-b` modifier. Fix: restore it. Add a more explicit regression-guard test if needed.
- **Locus B — primitive override**: the AccordionPrimitive changed in a way that overrides `[&]:` specificity (e.g., a Tailwind purge config change, an `!important` introduced upstream). Fix: strengthen the override (more specific selector, or change the strategy entirely).
- **Locus C — different surface**: the regression isn't on the AccordionItem at all. Maybe the parent wrapper, the AccordionContent's bottom padding, or a different surface inside the panel. Diagnose by reading the rendered output (via Vitest snapshot or by inspecting screenshots / the live editor).

### Step 3 — Multi-instance verification

InactiveFieldsPanel is rendered at two surfaces:

- Top-level (`TopLevelFields.tsx` or wherever) — the surface the user tested
- Per-section (`ComponentBody.tsx` or equivalent)

The fix MUST apply to both. The component is shared; a fix that lands at the component level (in `InactiveFieldsPanel.tsx`) propagates to both. A fix that lands at a wrapper level needs to be applied to both wrappers OR be elevated to the shared component.

The regression test must cover BOTH surfaces or assert at the component-level so the assertion holds for both consumers. The discipline: a single `InactiveFieldsPanel` rendering test pinning the `[&]:border-b` class on the AccordionItem covers both surfaces simultaneously.

## Acceptance criteria

1. `InactiveFieldsPanel.tsx` renders an AccordionItem whose computed className includes both `[&]:border-b` and `border-b-0` resolved correctly (the `[&]:` modifier wins; the visible border is rendered)
2. `InactiveFieldsPanel.test.tsx` carries a regression-guard test asserting the `[&]:border-b` class is present on the rendered AccordionItem (the ifm-7.5-5 regression test should still be there; verify by re-reading the test file)
3. Both rendering surfaces (top-level and per-section) display the bottom border correctly
4. Mechanical gates (type-check, lint, test) pass

## What this task does NOT do

- Does NOT modify the AccordionPrimitive (`src/components/ui/accordion.tsx`) unless the diagnosis identifies Locus B and the primitive change is the proximate cause. Even then, prefer to extend the InactiveFieldsPanel-side override before touching the shared primitive.
- Does NOT add browser validation. The Vitest assertion + the ifm-7.5-5 regression-guard pattern is sufficient for this 30-minute scope. The user's manual visual confirmation post-merge is the final acceptance signal.
- Does NOT broaden scope to "fix all accordion border bugs in the project". If the regression is in a non-InactiveFieldsPanel accordion consumer, that's a separate task.

## Triage outcomes — what to report in the handoff

The generator's handoff must include a section "Bug C triage findings" with:

- The state of `InactiveFieldsPanel.tsx` line 136 at HEAD (className verbatim)
- The state of `src/components/ui/accordion.tsx` AccordionItem default styling (verbatim or paraphrased with line cite)
- The identified locus (A / B / C) with one-sentence rationale
- The fix shape applied (restore `[&]:border-b`, strengthen the override, fix a different surface, or — if no regression is reproducible — document the no-op)

If the regression is NOT reproducible at HEAD (the fix is intact, the primitive is unchanged, both surfaces render correctly in Vitest snapshots), document the no-op in the handoff and recommend the user re-test to clarify the symptom. This is a legitimate outcome — the user may have observed a stale-bundle artifact or a different surface they conflated with InactiveFieldsPanel.

## Lessons (none prescribed in index)

The task's `lessons` array is empty in `tasks/index.yaml`. The relevant pattern is the component-level regression-guard discipline used in ifm-7.5-5; mirror that test shape if extending the test coverage.
