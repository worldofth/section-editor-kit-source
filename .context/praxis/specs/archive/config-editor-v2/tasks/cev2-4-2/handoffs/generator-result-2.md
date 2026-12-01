# Generator Result: cev2-4-2 (iteration 2)

## What was implemented

### Root Cause Fix: Breadth-First Section Lookup

The evaluator confirmed the underlying bug: `findSectionConfigByHandle` in `src/contexts/ConfigContext.tsx` used a depth-first search that checked a section's handle and then immediately recursed into its nested fields before moving to the next section in the array. With the real PHP config, `repeater` appears alphabetically before `tabs` in the sections array. Repeater's `fields` entry is `type: children` with all 34 field-type configs injected — including a copy of `tabs` whose own `fields.sections` is empty (PHP stops injection one level deep). The depth-first traversal entered repeater's injected sections, found that empty `tabs` copy at depth 2, and returned it as the canonical tabs config. `ComponentBody` then rendered the tabs fields child with `sections: []`, and `AddComponentButton` returned null — the nested picker was invisible.

The fix applies Fix C from the evaluator's suggestions: separate the loop into two passes. Pass 1 checks all sections in the current array for a direct handle match before any recursion. Pass 2 recurses into each section's nested fields. This ensures the canonical depth-1 definition (the real `tabs` with its injected 34 sub-sections) is always found before any depth-2 injected copies. The fix is minimal — only the `findSectionConfigByHandle` function changes, and it is safe for the content editor (which doesn't have duplicate handles across depths, so the order of passes is irrelevant there).

### New Regression Tests

The existing integration tests used isolated single-type page configs (`tabsOnlyPageConfig`, `repeaterOnlyPageConfig`) where the depth-first bug never surfaced because there was only one section type at root — no injected copies existed to create ambiguity. Two new constructs were added:

- `repeaterWithInjectedSections` — a realistic repeater config whose `type: children` field contains injected sections including an empty-sections `tabs` copy (mirroring PHP's one-level-deep injection)
- `multiTypePageConfig` — a page config with both `repeater` (alphabetically first, containing the injected copies) and `tabs` (canonical definition with real sub-sections) at the root level

Two new tests in the `Config editor: breadth-first getSectionConfig resolves canonical sections` describe block assert:
1. After adding a Tabs card via modal (with the multi-type config), at least 2 `Add Component` buttons appear — one at root, one nested inside the Tabs card's Fields area
2. The nested picker modal actually opens when the nested button is clicked, confirming the resolved sections are non-empty

## Files changed

- `/data/projects/wp-component-editor/src/contexts/ConfigContext.tsx` — Changed `findSectionConfigByHandle` from depth-first to breadth-first: added a separate pass 1 (direct handle match over all sections in the array) before pass 2 (recursive field descent). Updated the JSDoc comment to explain the depth-safety requirement.

- `/data/projects/wp-component-editor/src/components/ConfigEditorRecursiveNesting.integration.test.tsx` — Added `repeaterWithInjectedSections` and `multiTypePageConfig` fixtures that reproduce the PHP injection scenario (repeater alphabetically before tabs, containing an empty tabs copy at depth 2). Added a new describe block with 2 regression tests asserting the breadth-first lookup finds the canonical tabs config and renders a functional nested picker.

## Deviations

The evaluator offered three fix options (A, B, C). Fix A required a two-phase BFS/recursion hybrid with special-casing for `type:tabs` fields. Fix B required a PHP-side key rename and React-side prop update. Fix C was the simplest: complete a full direct-match pass before any recursion in `findSectionConfigByHandle`.

Fix C was chosen over Fix A and B because it required only one function to change, introduced no new abstraction, needed no PHP changes, and was fully backwards-compatible with the content editor's existing use of deep-nested sections. The evaluator explicitly labelled it "simplest but broadest" — the "broadest" qualifier refers to it being the most general solution (correct for any depth), which in this context is a benefit rather than a concern.

## Lessons applied

No lessons were prescribed in the task prompt for this iteration. The fix follows the existing code's patterns (no new functions, no new files) and the `fix-all-errors` lesson in spirit — the search algorithm was incorrect for the real-world multi-section-type config, and rather than adding a narrow workaround, the root cause was addressed directly.
