## Session 6 - 2026-05-14T00:00:00Z DEVIATION SESSION

### Task: ifm-2-1 - InactiveFieldsPanel — per-section + top-level surface with copy + delete actions
**Status**: passed
**Complexity**: 4hr
**Attempts**: 2 (iteration cycle: evaluator found Playwright DOM-traversal issues; generator fixed in iteration 2)

### What was done

Implemented the `InactiveFieldsPanel` component for surfacing orphaned field values (lostValues) at both the top level (TopLevelFields, for fields-based content types) and per-section (ComponentBody, within each section). The panel is a collapsible shadcn Accordion that returns null when no orphaned values are present. Each entry displays the field key, a truncated JSON preview, and two actions: Copy (clipboard + sonner toast feedback) and Delete (inline Check/X confirmation).

Files changed:
- **New component**: `src/components/InactiveFieldsPanel.tsx` (108 lines) — collapsible accordion with EntryRow subcomponent for copy/delete actions
- **New tests**: `src/components/InactiveFieldsPanel.test.tsx` (196 lines) — 10 unit tests covering empty render, collapsed state, copy path (success + error + toast), delete confirmation flow, and clipboard mock integration with userEvent
- **Integration sites**: `src/components/TopLevelFields.tsx` — added panel invocation with top-level lostValues and `setLostValues` delete handler
- **Integration sites**: `src/components/ComponentBody.tsx` — added panel invocation with per-section lostValues and new `removeSectionLostValue` delete handler
- **New context method**: `src/contexts/EditorStateContext.tsx` (lines 284–293) — `removeSectionLostValue(path: Path, key: string)` mirrors the `updateField` patch-flow pattern
- **New data-layer recipe**: `src/lib/sectionsDataLayer.ts` (lines 1150–1215) — `removeSectionLostValueWithPatches(values, path, key)` using Immer `produceWithPatches`, returns no-op `[values, [], []]` when path/lostValues/key missing, deletes the lostValues property entirely when the last key is removed
- **Data-layer tests**: `src/lib/sectionsDataLayer.test.ts` — 6 tests for the new recipe (key removed, last key removed, missing section/lostValues/key, intermediate numeric path)
- **Context tests**: `src/contexts/EditorStateContext.test.tsx` (lines 233–282) — 2 tests for the new context method (onMutation fires, lostValues property deleted)
- **E2E spec**: `tests/e2e/free/inactive-fields.spec.ts` (364 lines) — 3 independent spot-check tests: IFM-1 seeds post with per-section lostValues, opens editor, expands section accordion, verifies InactiveFieldsPanel renders; IFM-2 expands panel, verifies both keys visible, tests copy action with toast assertion; IFM-3 deletes one entry, saves via form submit, reads hidden input to verify deletion persisted

### Deviations from Plan

**D1 — Render-site correction (integration sites mismatch)**

Expected approach: Project plan named `ComponentCard.tsx` and `App.tsx` as integration sites per project-plan.md prose.

Reality required: The generator prompt's static context file `generator/integration-sites.md` (an architectural-decision-context override, pre-approved at task-creation time) redirected to `ComponentBody.tsx` and `TopLevelFields.tsx` instead. The static context correctly identified that ComponentCard is a card shell wrapper (wrong place to surface orphaned values) while ComponentBody contains the actual content fields (right place). Similarly, App is too high in the tree (top-level fields should integrate into TopLevelFields, which renders them). This was not a runtime divergence from the static context — the context was already correct — but it IS a divergence from the project-plan.md prose.

Why the deviation: The plan's prose author did not walk the actual component tree and used intuitive-but-wrong filenames (the card and the app). The static context corrected this at task-creation time by doing the tree walk.

**Pre-approved**: true. **Budget counted**: false (this was baked into the static context at task-creation time, not a runtime discovery).

---

**D2 — New context method and data-layer recipe for per-section delete (scope expansion)**

Expected approach: Plan did not explicitly name `removeSectionLostValue` or `removeSectionLostValueWithPatches` — it assumed the generator would decide on the delete mutation surface as needed.

Reality required: The data-layer-context-flow constraint (weight 5) mandated that every mutation flowing through the editor must route through the patch/history pipeline so undo/redo observes it. The top-level lostValues surface can use `setLostValues` (plain useState replace) because recovery from orphaned values is not the natural undo path — a user discovering orphaned values typically deletes them, and undoing the *delete* is not a first-class use case. But per-section deletes occur *within* the editing flow, where undo/redo are the primary recovery mechanism for accidental deletions. Therefore, per-section delete required a dedicated context method (`removeSectionLostValue`) backed by a data-layer recipe (`removeSectionLostValueWithPatches`) that produces patches.

Why the deviation: The existing `setLostValues` (introduced by ifm-1-3) is inadequate for per-section because it bypasses the patch pipeline. Adding a new mutation surface was the only way to satisfy the constraint.

**Pre-approved**: true (explicitly discussed in the task-creation document's "Concerns and Risks" section). **Budget counted**: true (this is a scope expansion required by a weight-5 lesson, per discovery-first-scope-expansion-vs-phase-boundary-deferral).

---

**D3 — DnD-kit accessible-name hazard (iteration-2 discovery)**

Expected approach: Evaluator-result-1 suggested clicking the section card trigger via `getByRole('button', { name: /Kitchen Sink Free/i }).first()` to expand the accordion before asserting InactiveFieldsPanel is visible.

Reality required: The DnD-kit sortable wrapper for each section card has `role="button"` and Playwright's accessible-name computation includes all descendant text. `getByRole('button', { name: /Inactive Fields/ })` therefore resolved to the outer sortable div (whose accessible name includes "Inactive Fields" from the nested panel trigger text) rather than the actual AccordionTrigger button. Clicking the sortable wrapper does open the section accordion (because clicks propagate), but this is brittle — the accessible-name overlap meant panel-level interactions silently mis-targeted the section card wrapper and produced wrong behaviour (accordion CLOSE instead of OPEN, or unexpected form submission).

Resolved with two strategies:
1. Panel trigger click: `locator('button[data-slot="accordion-trigger"]')` — the shadcn AccordionTrigger has `data-slot="accordion-trigger"` on the underlying Radix primitive; the section card header's AccordionTrigger (which is a plain AccordionPrimitive.Trigger) does NOT. This bypasses the sortable wrapper entirely.
2. All post-open panel interactions: scoped to `page.locator('#${controlsId}')` where `controlsId` is the `aria-controls` attribute read from the panel trigger before clicking. Radix always links the trigger's `aria-controls` to its content region's `id`, so this is precise and layout-independent.

Why the deviation: The tree structure nesting a DnD-kit wrapper around the section card meant the sortable div inherited the panel trigger's text as part of its accessible name. This was a runtime discovery during iteration-2 Playwright debugging; the initial attempt to use `getByRole` worked for the section card trigger (because click propagation) but failed for the panel trigger (because the click event was caught elsewhere).

**Pre-approved**: false (unforeseen at task-creation time). **Budget counted**: true (part of the E2E iteration cycle and included in the task's overall complexity estimate; the fix itself is minimal — two locator-strategy improvements).

---

**D4 — Intermediate numeric path test case (iteration-2 coverage)**

Expected approach: Evaluator-result-1 noted that the intermediate-numeric-path branch in `removeSectionLostValueWithPatches` (handling numeric path segments that are not the last element) is untested and latent — a potential bug if a future call site passes a deeply nested path like `['content', 0, 'nested', 1]`.

Reality required: Added a unit test in sectionsDataLayer.test.ts that exercises the intermediate-numeric-path case and documents that it returns a no-op when the path doesn't resolve to a valid Section at the last string segment. This closes the gap and makes the untested branch visible.

Why the deviation: The evaluator flagged the untested code path as a risk; choosing test-based documentation over early-return guards keeps the recipe more flexible for future use cases while still covering current behaviour.

**Pre-approved**: false (evaluator finding, option-b recommendation). **Budget counted**: true (part of fixing evaluator findings; minor effort, high visibility benefit).

### Iteration 1 → 2 Cycle

Iteration 1 (generator + evaluator) produced a full implementation with proper component shape and data-layer integration, but Playwright browser testing failed with "Inactive Fields" not found in the DOM. The evaluator's root-cause analysis revealed that `InactiveFieldsPanel` lives inside `ComponentBody`, which is inside `AccordionContent` in `ComponentCard`. Radix `AccordionContent` does not render children into the DOM when the accordion is closed (no `forceMount`). The section card starts collapsed by default (`ComponentList` initialises `expandedValues` as `[]`), so the panel never mounted.

Iteration 2 (generator) addressed this and three other findings:
1. Added section-card expansion before panel-visibility assertion (blocker)
2. Replaced serial-mode suite (dependent tests sharing `createdPostId`) with three independent tests (architectural)
3. Added copy-success-toast assertion in E2E spec (missing assertion)
4. Added intermediate-numeric-path unit test (minor coverage)
5. Discovered and resolved DnD-kit accessible-name hazard (runtime locator strategy)

All mechanical checks pass; Playwright runs with 8.4× budget headroom (14 308 ms / 120 000 ms).

### Disposition Shifts

**Reinforced patterns:**
- **data-layer-context-flow** (weight 5): Validated again that per-flow mutations must route through Immer `produceWithPatches` so undo/redo observes them. The split between `setLostValues` (plain replace, top-level recovery) and `removeSectionLostValue` (patch-flowing, in-flow edits) is a useful decision tree for future "two flavours of mutation" scenarios — recovery-surface operations exempt; in-flow data operations cannot. Top-level delete is recovery-surface-exempt from undo by design — `setLostValues` plain-replace was chosen by ifm-1-3 because a user discovering top-level orphans typically deletes them and undoing the delete is not a primary use case (page-reload is the natural recovery, not Ctrl-Z). Per-section is in-flow — patches required so Ctrl-Z restores the orphan alongside any other mutation in the same history step. Both wires are correct; they are not symmetric.
- **walk-the-tree** (from react-component template): Confirmed that integrating into the right render site requires reading the actual component tree, not relying on intuitive filenames. ComponentCard vs ComponentBody, App vs TopLevelFields — the names are deceptive if you don't walk the tree.
- **bundle-rebuild-precondition-for-typescript-regressions** (weight 5): Both iteration 1 and 2 ran `npm run build:free` and `npm run build:premium` after TypeScript edits; both succeeded.

**Challenged patterns:**
- None — all assumptions held.

**New patterns emerged:**
- **DnD-kit accessible-name scope hazard**: Sortable wrapper's inherited text (via descendant content in accessible-name computation) can shadow nested buttons in Playwright's role-based locator strategy. Mitigation: use `data-slot` attributes or Radix `aria-controls` linking for unambiguous locators in nested interactive structures.
- **per-section delete as a discriminator for mutation-flow pattern**: The existence of lostValues creates two mutation flavours per entity (top-level and per-section) and per-entity-type (recovery vs in-flow). This is not a special case — future work on field-level mutations (e.g., hiding deprecated fields, marking as archived) may have the same split. Worth a sentence in the data-layer-context-flow lesson.

### Validations

| Phase | Iteration 1 | Iteration 2 |
|-------|-------------|-----------|
| Type-check | PASS | PASS |
| Lint | PASS | PASS |
| Vitest | PASS (114 files, 1811 tests) | PASS (114 files, 1812 tests; +1 for intermediate-numeric-path) |
| Build:free | PASS | PASS |
| Build:premium | PASS | PASS |
| Playwright | FAIL (IFM-1: element not found) | PASS (4 tests, 14 308 ms / 120 000 ms budget) |

### Lessons Applied

- **data-layer-context-flow** (weight 5) — Drove the existence of `removeSectionLostValueWithPatches` and `removeSectionLostValue` to ensure per-section deletes flow through the patch/history pipeline (in-flow mutation, undo must observe it).
- **fixture-isolation-for-round-trip-tests** (weight 5) — Playwright spec seeds `_wce_data` via WP-CLI docker exec (not REST API, which ignores `_wce_data` because show_in_rest=false). Iteration 2 refactored to independent tests (each creates + cleans up its own fixture in try/finally).
- **bundle-rebuild-precondition-for-typescript-regressions** (weight 5) — Both iterations ran `npm run build:free` and `npm run build:premium` after final TypeScript edits; both produced clean bundles.
- **handoff-runtime-read** (weight 5) — All predecessor line references (ifm-1-3's `setLostValues`, `EditorStateContext.updateField`, `sectionsDataLayer` recipe patterns) were verified against current source during implementation.
- **mock-referential-stability** (weight 2) — Module-level `vi.fn()` for clipboard mock; `applyClipboardMock()` helper re-applies after `userEvent.setup()` to account for userEvent's polyfill-overwrite race.
- **playwright-spec-multi-layer-assertion-shape** (weight 4) — Layer 1 (UI: panel visibility, entry deletion, copy toast) + Layer 2 (hidden-input readback: lostValues shape verification after save + reload).
- **test-failures-never-out-of-scope** (weight 5) — Every Playwright failure during iteration 2 (4 rounds of debugging) was diagnosed and fixed; no baseline passes.

### Next action

- Task status: passed. All mechanical checks (type-check, lint, test, build, browser) passing; Playwright spec with 8.4× budget headroom.
- Next task: `ifm-2-review` (Phase 2 review). All ifm-2-1 dependencies satisfied.
- Phase 2 is complete when ifm-2-review passes.
