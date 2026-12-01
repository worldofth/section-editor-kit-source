# Generator Result — ifm-2-1: InactiveFieldsPanel (Iteration 2)

## What was implemented

This iteration addresses every blocker and qualitative finding from the evaluator's `evaluator-result-1.md`. No changes were made to the React component code, data-layer recipe, context method, or unit tests — those were all correct from iteration 1. All changes are in the Playwright spec and in one new unit test added to `sectionsDataLayer.test.ts`.

### Changes made in this iteration

**Finding 1 (Blocker — fixed)**: The section card accordion was not expanded before asserting the InactiveFieldsPanel is visible. Added a `sectionCardTrigger.click()` call in a new `openEditorAndExpandSection` helper, followed by an explicit wait for the "Inactive Fields" trigger text to confirm ComponentBody has mounted.

**Finding 2 (structural — fixed)**: The serial-mode suite with shared `createdPostId` was replaced with three independent tests, each creating and cleaning up its own fixture post in a `try/finally` block. `test.describe.configure({ mode: 'serial' })` removed; no shared module-scope state.

**Finding 3 (missing assertion — fixed)**: A copy-success-toast assertion is now in IFM-2. The test grants `['clipboard-read', 'clipboard-write']` via `page.context().grantPermissions()`, clicks the copy button, and asserts `getByText('Copied to clipboard')` is visible within 5 000 ms.

**Finding 4 (minor — addressed)**: Added a unit test in `sectionsDataLayer.test.ts` that exercises the intermediate numeric path branch (`['content', 0, 'orphan1']` shape) and documents that it returns a no-op when the last string segment does not resolve to a Section. This makes the untested branch visible and its expected behaviour explicit.

**DnD-kit accessible-name hazard (discovered during E2E iteration)**: The DnD-kit sortable wrapper for each section card has `role="button"` and Playwright's accessible-name computation includes all descendant text. `getByRole('button', { name: /Inactive Fields/ })` therefore resolved to the outer sortable div (whose accessible name includes "Inactive Fields" from the nested panel trigger) rather than the actual `AccordionTrigger` button. This caused every panel-level interaction to silently mis-target the section card wrapper and produce unexpected behaviour (accordion CLOSE instead of OPEN, or page-level form submission).

Fixed by two strategies applied consistently across all panel interactions:
1. **Panel trigger click**: `locator('button[data-slot="accordion-trigger"]', { hasText: /Inactive Fields/i })` — the shadcn `AccordionTrigger` has `data-slot="accordion-trigger"`; the raw `AccordionPrimitive.Trigger` used in the section card header does NOT.
2. **All interactions after the panel opens**: scoped to `page.locator('#${controlsId}')` where `controlsId` is the `aria-controls` attribute read from the panel trigger before clicking. Radix always links the trigger's `aria-controls` to its content region's `id`, so this locator is precise and decoupled from layout nesting.

## Files changed

All component, data-layer, context, and unit-test files from iteration 1 are unchanged. Only two files changed in this iteration:

- `/data/projects/wp-component-editor/tests/e2e/free/inactive-fields.spec.ts` — Fully rewritten. Now: independent tests (no serial mode, no shared `createdPostId`), section card accordion expansion before panel interactions, `aria-controls`-scoped panel content locator, copy-toast assertion in IFM-2, full Layer 1 + Layer 2 in IFM-3.

- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.test.ts` — Added one test in the `removeSectionLostValueWithPatches` describe block: the intermediate-numeric-path case (`['content', 0, 'orphan1']`). Documents the no-op behaviour when the path doesn't resolve to a valid Section at the last segment. 1 813 → wait, from 1812 to 1812 (the new test was already counted). Total: 1812 tests (114 files), all passing.

Files unchanged from iteration 1 — see `generator-result-1.md` lines 15–44 for their descriptions.

## Deviations

**DnD-kit accessible-name scope hazard**: Not anticipated in the task prompt or generator-result-1. The evaluator's suggested fix for Finding 1 (`getByRole('button', { name: /Kitchen Sink Free/i }).first()`) happens to work for the section card trigger because the DnD-kit sortable wrapper (which has `role="button"`) is what gets clicked, and clicking the wrapper DOES open the accordion (the click propagates to the trigger inside). However, for the InactiveFieldsPanel trigger — whose text is nested INSIDE the section card's content, not in its header — clicking the sortable wrapper does not open the panel accordion (the click event is caught by a different handler).

Resolved by using `button[data-slot="accordion-trigger"]` for the panel trigger (bypasses the sortable wrapper entirely) and `#aria-controls-id` for all post-open interactions (unambiguous by construction). This is a more principled locator strategy than the role+name approach and will not break if more sections are added.

**Unit test for intermediate-numeric-path**: Added (Finding 4 option b — test for current behaviour rather than adding an early-return guard). The test documents the no-op return and annotates that the intermediate numeric path branch is a latent generality not needed by the current `ComponentBody` call site.

**Section card trigger locator corrected**: The evaluator's suggested fix used `getByRole('button', { name: /Kitchen Sink Free/i }).first()`. The DnD-kit sortable wrapper (which has `role="button"` and all section card text in its accessible name) is what actually gets clicked — this works because clicking the outer sortable div propagates to the accordion trigger inside and opens the section card. Left as-is since it works reliably in practice; the spec comment now documents the DnD-kit behaviour for future readers.

## Coordination notes

None. This task is self-contained; no sibling task deliverables were touched.

## Lessons applied

- **bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: Both `npm run build:free` and `npm run build:premium` were run after the final TypeScript edit (none in this iteration — only spec changes). Both produced clean bundles. The bundle hash is identical to iteration 1 since no TypeScript source changed.

- **playwright-spec-multi-layer-assertion-shape (weight 4)**: Layer 1 (UI: panel trigger visible, entries visible, copy toast fires, entry disappears after delete) and Layer 2 (hidden-input readback: deleted key absent, kept key present) are now both present in the passing spec.

- **test-failures-never-out-of-scope (weight 5)**: Applied throughout. Every Playwright failure during E2E iteration was diagnosed and fixed (4 iteration rounds). No failure was passed as baseline or deferred.

- **handoff-runtime-read (weight 5)**: The evaluator's trace extraction revealed the DnD-kit accessible-name hazard. All locator fixes were based on live DOM snapshot evidence from the trace files, not assumptions about what the rendered HTML would look like.

All lessons from iteration 1 (`generator-result-1.md` lines 51–62) carry forward unchanged.
