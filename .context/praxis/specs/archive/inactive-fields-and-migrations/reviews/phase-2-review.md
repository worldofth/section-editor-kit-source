# Code Review: inactive-fields-and-migrations — Phase 2: Inactive fields UI

## Summary

Phase 2 delivered a single implementation task (ifm-2-1) that builds the `InactiveFieldsPanel` component — a collapsible accordion surfacing orphaned field values (`lostValues`) at two integration sites — and threads a new per-section delete mutation through the patch/history pipeline. The architectural-decision-context override that redirected integration from `ComponentCard`/`App` to `ComponentBody`/`TopLevelFields` was executed cleanly. The scope expansion to introduce `removeSectionLostValue` (context) + `removeSectionLostValueWithPatches` (data layer) was driven directly by the `data-layer-context-flow` weight-5 lesson and is correctly wired: per-section delete records patches; top-level delete uses the plain `setLostValues` replace path (recovery surface, not undo-observed). Two generator iterations were required — iteration 1 passed all four mechanical checks but the Playwright spec asserted panel visibility without expanding the section card accordion (Radix `AccordionContent` does not mount until expanded). Iteration 2 fixed that blocker, split the serial suite into three independent fixture-isolated tests, added the copy-toast Layer-1 assertion, added a documenting unit test for the unreachable intermediate-numeric-path branch, and resolved a DnD-kit accessible-name hazard with `data-slot` + `aria-controls` locators. Final dispatch passed with 8.4× budget headroom (14 308 ms / 120 000 ms).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/components/InactiveFieldsPanel.tsx` | +148 (new) | PASS — clean accordion shape, null-when-empty guard, inline Check/X confirm mirrors `RepeaterField` |
| `src/components/InactiveFieldsPanel.test.tsx` | +195 (new) | PASS — 10 tests, module-level mocks, clipboard polyfill workaround documented |
| `src/components/ComponentBody.tsx` | +20/-3 | PASS — panel mounted outside Tabs in both branches; uses `removeSectionLostValue` |
| `src/components/TopLevelFields.tsx` | +53/-21 | PASS — panel mounted outside Tabs in both branches; uses `setLostValues` (correct top-level path) |
| `src/contexts/EditorStateContext.tsx` | +21/-2 | PASS — new method mirrors `updateField` patch-capture + `onMutationRef` notification pattern |
| `src/contexts/EditorStateContext.test.tsx` | +71 (new tests) | PASS — covers onMutation fires + lostValues property deletion when last key removed |
| `src/lib/sectionsDataLayer.ts` | +109 (new recipe) | PASS — pure function, `produceWithPatches`, three no-op branches return original ref + empty patches |
| `src/lib/sectionsDataLayer.test.ts` | +106 (new tests) | PASS — 6 tests including intermediate-numeric-path no-op |
| `tests/e2e/free/inactive-fields.spec.ts` | +415 (new) | WARN — Layer 2 readback assumes flat shape (see M1) |
| `.context/praxis/diagrams/architecture/overall-architecture.md` | +10/-2 | PASS — TopLevelFields/ComponentBody/EditorStateContext nodes updated, changelog entry added |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` exit 0, no output |
| Lint | PASS | `eslint .` exit 0, no output |
| Tests | PASS | 114 files / 1812 tests passing (19.21s) |
| Build (free) | PASS | `✓ built in 2.42s` — bundle `main-B0zygXRg.js` 588 KB |
| Build (premium) | PASS | `✓ built in 2.58s` — bundle `main-3Y5RcAln.js` 500 KB |
| Playwright (optional re-run) | SKIP | Iteration-2 evaluator dispatch passed 4/4 with 8.4× headroom; no stale-bundle suspicion (bundle timestamp 14:55 > source 13:52) |

## What's Good

- **Architectural override executed cleanly**: the static-context redirect from `ComponentCard`/`App` to `ComponentBody`/`TopLevelFields` was followed. Both real integration sites mount the panel in BOTH render branches (flat-list AND tabs-split), outside the Tabs wrapper. ComponentCard and App contain zero references to InactiveFieldsPanel.
- **Two-flavours-of-lostValues-mutation discipline is correct on both wires**: `TopLevelFields.handleDeleteLostValue` uses `setLostValues` (recovery-surface plain replace), `ComponentBody.handleDeleteLostValue` uses `removeSectionLostValue` (in-flow patch-flowing). The split is documented in the predecessor-output static context and in the disposition shifts of session-006.md.
- **History-observability trace is intact end-to-end**: `removeSectionLostValue` uses `setValuesInternal((current) => ...)`, calls `removeSectionLostValueWithPatches`, guards with `!isUndoRedoRef.current && patches.length > 0 && patches !== lastNotifiedPatchesRef.current`, updates the dedup ref, and notifies `onMutationRef.current` with description "`Remove inactive field {key}`" and affectedPaths derived from `buildAffectedPath(path)` — exactly the `updateField` pattern.
- **Data-layer recipe purity**: `removeSectionLostValueWithPatches` is pure, uses `produceWithPatches`, returns `[values, [], []]` (same reference) for all three no-op cases (missing section, missing lostValues, missing key), and deletes the `lostValues` property entirely when the last key is removed (byte-identical to a section that never had orphans).
- **Component shape**: returns `null` when empty (line 113) — not CSS-hidden; uses shadcn `Accordion` primitives — no bespoke open/close state; informational `Info` icon + muted text — no destructive iconography for a recovery surface.
- **Mock referential stability**: `toast` is mocked at module level via `vi.mock('sonner', ...)`; `mockClipboardWrite` is a module-level `vi.fn()`; `applyClipboardMock()` helper handles the legitimate `userEvent.setup()` polyfill-overwrite race and is documented as a deliberate post-setup application (not a referential-stability violation).
- **Bundle rebuild precondition satisfied**: both `build:free` and `build:premium` ran after TypeScript edits in both iterations; iteration-2 evaluator confirmed `dist/assets/main-*.js` timestamps are newer than source edits.
- **Playwright multi-layer assertion shape**: Layer 1 covers panel-visible, both-keys-visible, copy-toast-success, delete-confirm-flow, redirect-success-notice; Layer 2 reads `input[name="wce_data"]`, JSON-parses, and asserts deleted key ABSENT + kept key PRESENT in `section.lostValues`.
- **Fixture isolation**: iteration-2 spec replaced serial mode with three independent tests; each creates and cleans up its own throwaway post via REST + WP-CLI in `try/finally`.

---

## Section 1: Code Findings

### Critical (C)

_None._

### High (H)

_None._

The history-observability trace is correct end-to-end (see Appendix B); the multi-layer assertion shape has both layers in place (Layer 2 readback present); the bundle precondition is satisfied. No issue rises to High severity in this phase.

### Medium (M)

**M1: Playwright Layer-2 readback does not discriminate hidden-input wrapper vs flat shape**

- **File**: `tests/e2e/free/inactive-fields.spec.ts:376-383`
- **Issue**: The Layer-2 parse types the parsed JSON as `Record<string, Array<{ handle, values, lostValues? }>>` and reads `wceData[FIELD_HANDLE]` directly as the sections array. This assumes the FLAT hidden-input shape. `HiddenInput.tsx` writes the wrapper shape `{ values, lostValues }` when top-level `lostValues` is non-empty, and the flat `values` shape otherwise (HiddenInput.tsx lines 162–164). For this fixture, top-level lostValues is empty so the flat shape is what gets emitted — the test passes today.
- **Brittleness**: If Layer 2's setup ever produces top-level lostValues (e.g., a future fixture that combines per-section + top-level orphans, or a reconciler change that surfaces top-level entries unexpectedly), the readback will silently fail to find `wceData['content']` (because the array would be at `wceData.values.content`). The test would either crash on `sections.length` or assert a false-positive absence (no kept key, no deleted key — but for the wrong reason).
- **Recommended fix**: discriminate on parse, e.g.:
  ```ts
  const raw = JSON.parse(rawValue ?? '{}');
  const isWrapper = typeof raw === 'object' && raw !== null
    && 'values' in raw && 'lostValues' in raw
    && raw.values !== null && typeof raw.values === 'object' && !Array.isArray(raw.values)
    && raw.lostValues !== null && typeof raw.lostValues === 'object' && !Array.isArray(raw.lostValues);
  const wceData = (isWrapper ? raw.values : raw) as Record<string, Array<{...}>>;
  ```
  This mirrors the discrimination logic in `HiddenInput.tsx:178-198` and the predecessor-output static context's "Important — what `setLostValues` does and does NOT do" section.
- **Severity**: Medium — the test passes today and will continue to pass for this fixture; the cost of regression is a confusing failure mode, not data loss.

**M2: Section card trigger locator relies on DnD-kit click propagation rather than addressing the trigger directly**

- **File**: `tests/e2e/free/inactive-fields.spec.ts:176-179`
- **Issue**: The `openEditorAndExpandSection` helper uses `getByRole('button', { name: /Kitchen Sink Free/i }).first()` to open the section card accordion. As documented in the spec's own preamble (lines 35-44) and generator-result-2 deviation D3, the DnD-kit sortable wrapper has `role="button"` and its accessible name includes all descendant text — so this locator actually resolves to the outer sortable div, not the AccordionTrigger button. The click works only because the click event propagates from the sortable wrapper to the trigger inside it.
- **Why it works**: The first click on a DnD-kit handle/wrapper does not initiate drag — sortable interactions are activated by movement after pointerdown, not by click. So a Playwright click ends up firing as a synthetic click that propagates through the wrapper to the AccordionTrigger inside.
- **Brittleness**: If DnD-kit's activation logic ever changes (e.g., `dnd-kit` updates that consume click events instead of propagating), the section card would silently fail to expand and panel assertions would time out without revealing the actual cause. The fix would be the same pattern already used for the panel trigger: `locator('button[data-slot="accordion-trigger"]', { hasText: /Kitchen Sink Free/i })` to address the trigger directly. The section card's AccordionTrigger does not currently have `data-slot` (per the spec comment), but using `[aria-controls]` introspection on the trigger button — already done for the panel — would work the same way for the section card.
- **Recommended fix**: in `openEditorAndExpandSection`, address the section card trigger directly via the underlying `<button>` inside the sortable wrapper. Either: (a) use `locator('button:has-text("Kitchen Sink Free")')`, or (b) use a CSS attribute on the section card trigger (would require a small `data-slot` addition to the section card's AccordionTrigger). The current pattern works but is documented as relying on DnD-kit's click-propagation behaviour, which is exactly the brittleness the iteration-2 fix for the panel trigger was trying to eliminate.
- **Severity**: Medium — current behaviour works reliably (4/4 passes with 8.4× headroom) and is documented in the spec's preamble; the fix is small but not urgent.

**M3: ComponentBody's tabs render branch does not wrap output in a top-level container before the panel**

- **File**: `src/components/ComponentBody.tsx:155-170`
- **Issue**: The tabs render branch closes with `</Tabs>` followed by `{panel}`, both inside the outer `<div className="px-3 py-4">`. The flat-list branch wraps the field list in a `<div className="space-y-6">` so the field list has consistent vertical spacing and the panel sits below it with the `mt-4` margin from `InactiveFieldsPanel`'s own outer div. The tabs branch's `<TabsContent>` siblings each have their own padding (`py-4`), so the panel ends up with combined `py-4` (Tabs internal) + `mt-4` (panel internal). Visually this is fine, but it differs from `TopLevelFields.tsx`'s tabs branch, which wraps `Tabs` + `panel` in a `<div>` (line 84-99). The asymmetry is minor but means `ComponentBody`'s tabs branch lacks a stable container element if future styling needs to wrap both children.
- **Recommended fix**: optional — wrap the tabs + panel in a `<div>` mirror of `TopLevelFields.tsx:84-99` for consistency. Not load-bearing today; flagged for cross-site symmetry.
- **Severity**: Medium / leaning Low — visual symmetry, not a correctness issue.

### Low (L)

**L1: AlertDialog reference in task prompt produced a real friction point**

- **File**: `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-2-1/generator/prompt.md` (and the parent `react-component.md` template's RepeaterField confirm-flow paragraph)
- **Issue**: The generator prompt instructed "mirror `RepeaterField`'s AlertDialog pattern" but the shadcn AlertDialog primitive is not installed in this project. `RepeaterField` actually uses an inline `confirmingDeleteId` + Check/X pattern (no Radix portal). The generator correctly inferred this from the actual component tree and applied the inline pattern, but the prompt's directive sent the generator on a brief confirmation excursion (per generator process-reflection suggestion 2).
- **Recommended fix**: amend the generator prompt (or the `react-component.md` template if this is template-level) to reference the inline confirm-flow pattern as the default with an explicit "AlertDialog only if installed" caveat. The catalogue should also surface that this project does NOT have AlertDialog installed.
- **Severity**: Low — no code defect; small prompt-design improvement.

**L2: Audit-trail gap — top-level setLostValues bypassing patch pipeline is a pre-existing limitation but not narrated in ifm-2-1's session**

- **File**: `src/components/TopLevelFields.tsx:30-32` (handleDeleteLostValue) — pre-existing behaviour of `setLostValues` from ifm-1-3
- **Issue**: The progress session for ifm-2-1 (session-006.md, "Reinforced patterns" / "Disposition Shifts") names the two-flavours-of-lostValues-mutation decision tree as a useful precedent, but does not call out that the top-level path's `setLostValues` is undoable-via-page-reload-only, not via Ctrl-Z. Anyone reading the session might infer that undo works for both delete paths. The evaluator-result-2 explicitly noted that the top-level path bypasses the patch pipeline ("This is a pre-existing limitation of `setLostValues` ... noted for completeness; not a new finding this iteration"). The progress session's narrative could surface this more clearly to future readers.
- **Recommended fix**: amend session-006.md's "Disposition Shifts → Reinforced patterns" to include one explicit line: "Top-level delete is recovery-surface-exempt from undo by design — `setLostValues` plain-replace was chosen by ifm-1-3 because a user discovering top-level orphans typically deletes them and undoing the delete is not a primary use case. Per-section is in-flow — patches required."
- **Severity**: Low — narrative gap, not a code defect.

**L3: Spec preamble is informative but the actual section-card click rationale is embedded in a 50-line comment block**

- **File**: `tests/e2e/free/inactive-fields.spec.ts:1-49`
- **Issue**: The spec's top-of-file comment block is comprehensive (multi-layer rationale, fixture-isolation, accordion-collapse rationale, DnD-kit hazard, bundle precondition). Future maintainers may not read all 49 lines before editing the spec. The DnD-kit click-propagation rationale (used by `openEditorAndExpandSection`) is at lines 35-44, but the actual click in the helper is at line 179 with no nearby comment.
- **Recommended fix**: optional — extract the DnD-kit click-propagation note as a 2-line comment immediately above `sectionCardTrigger.click()` in `openEditorAndExpandSection`. Crosslink to the top-of-file note. Not load-bearing; ergonomics only.
- **Severity**: Low.

### Process Observations

#### Common Friction Points

From the three process-reflection files (generator, evaluator, documentation):

1. **Clipboard mock + userEvent polyfill collision** (4 debug iterations) — the generator's process-reflection cites this as the single biggest friction point in iteration 1. The `mock-referential-stability` lesson at weight 2 is correct in spirit, but the jsdom/userEvent interaction (where `userEvent.setup()` installs its own `navigator.clipboard` polyfill via `Object.defineProperty`) is a non-obvious wrinkle. The applyClipboardMock helper resolved it.
2. **AlertDialog prescription** (1 mismatch) — see L1.
3. **DnD-kit accessible-name hazard** (iteration-2 Playwright discovery, 4 rounds of debugging per "test-failures-never-out-of-scope" application) — not in any pre-existing lesson; emerged at runtime and was resolved with `data-slot` + `aria-controls` locators.
4. **Serial-suite habit** — the generator initially produced a serial suite (`test.describe.configure({ mode: 'serial' })`); the evaluator's spot-check-flavour requirement was explicit but the generator defaulted to serial. The evaluator-result-1 caught it.
5. **Section card accordion collapsed by default** (iteration-1 Playwright blocker) — `ComponentList` initialises `expandedValues` as `[]`; Radix `AccordionContent` does not render children when closed; the generator did not click the trigger before asserting panel visibility. Iteration-2 fixed.
6. **Diagram node ID lookup friction** (documentation step) — the diagram uses node IDs (COMPONENT_TREE, EDITOR_CTX) not component names. The documentation prompt could surface a node-name map.
7. **Deviations YAML shape inference** (documentation step) — the prompt names "canonical shape" but doesn't provide an inline code-block example.
8. **Permission-denials for docker exec / make isAccessible** (evaluator iteration 2) — the evaluator hit two permission denials for routine pre-dispatch checks. Workaround was to defer to prior evaluator-result-1's confirmation and to infer from the passing Playwright run that the prerequisites were satisfied.

#### Effective Patterns

- **Static context for architectural-decision overrides** — the `integration-sites.md` file successfully redirected the generator from the plan-named-but-wrong sites (ComponentCard / App) to the right sites (ComponentBody / TopLevelFields). The generator did not re-derive the override and did not silently default to the plan's prose. This is the canonical use case for the `architectural-decision-context.md` template shape.
- **Predecessor-output static context with verbatim ifm-1-3 API surface** — the predecessor file's "Important — what setLostValues does and does NOT do" block was directly load-bearing for the new context-method scope expansion. No re-derivation cost.
- **`buildAffectedPath` reuse for the new context method** — `removeSectionLostValue` reused the existing helper, keeping the affectedPaths convention consistent across all mutation surfaces.
- **`try/finally` per-test fixture cleanup** — iteration-2's independent tests each delete their fixture in `finally`. No `afterEach`/`afterAll` shared state.
- **Bundle rebuild ran in BOTH iterations** — even though iteration 2 only changed `.spec.ts` and `.test.ts` files (no TypeScript source), the evaluator re-ran builds and verified bundles. Strict adherence to the weight-5 lesson.
- **Test failures diagnosed, not bypassed** — every Playwright failure during iteration 2 (4 rounds) was diagnosed and fixed. No `test.skip` or `test.fixme` markers on the delete/copy assertions.

#### Prompt Improvement Recommendations

1. **Clipboard-mock-with-userEvent caveat in `mock-referential-stability` or as a new dedicated lesson** — see Section 2 for the recommendation.
2. **AlertDialog availability annotation in `react-component.md`** — the template should annotate which Radix primitives are installed in this project. Reduces "mirror AlertDialog pattern" excursions when the primitive isn't available.
3. **Inline YAML example for deviations array shape** in `templates/documentation/deviation.md` Step 4 — see Section 3 for the recommendation.
4. **Diagram node-name map** in the architecture diagram's preamble (as a mermaid comment block) — see Section 3.
5. **Section-card accordion-collapsed-by-default caveat** in `react-component.md`'s Playwright section when the deliverable is inside an AccordionContent that does NOT use `forceMount` — see Section 3 for whether to codify this as a new lesson or as a template-specific note.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

For ifm-2-1, the global tasks index `lessons:` field is empty. Universal lessons load via the harness. The progress session's `### Lessons Applied` narrative (session-006.md lines 113–121) names seven lessons:

| Lesson | Weight | Code evidence | Verdict |
|--------|--------|---------------|---------|
| `data-layer-context-flow` | 5 | `removeSectionLostValue` + `removeSectionLostValueWithPatches` exist; method uses `setValuesInternal` + `produceWithPatches` + `onMutationRef`. Trace in Appendix B. | Applied correctly |
| `fixture-isolation-for-round-trip-tests` | 5 | Per-test fixture creation + cleanup in `try/finally`; WP-CLI docker exec for `_wce_data` seeding (not REST API, which drops `_wce_data`). | Applied correctly |
| `bundle-rebuild-precondition-for-typescript-regressions` | 5 | Both iterations ran `build:free` + `build:premium`; iteration-2 evaluator confirmed bundle timestamps newer than source. | Applied correctly |
| `handoff-runtime-read` | 5 | Generator process-reflection lists `predecessor_reads` for ifm-1-3 generator-result-1; line references in predecessor-output.md confirmed against source during implementation. | Applied correctly |
| `mock-referential-stability` | 2 | `vi.fn()` declared at module level; sonner mock at module level. Per-test re-application of `Object.defineProperty(navigator, 'clipboard', ...)` is the documented workaround for userEvent's polyfill-overwrite, not a violation. | Applied correctly with documented exception |
| `playwright-spec-multi-layer-assertion-shape` | 4 | Layer 1: panel-visible, both-keys-visible, copy-toast, delete-flow, redirect-notice. Layer 2: hidden-input readback parse + assert deleted-absent + kept-present. | Applied (with shape-discrimination caveat — see M1) |
| `test-failures-never-out-of-scope` | 5 | Every Playwright failure in iteration 2 (4 rounds) was diagnosed and fixed; no `test.skip` or `test.fixme` on copy/delete assertions. | Applied correctly |

No lessons claimed-but-contradicted-by-code. No lessons prescribed-but-not-narrated. The audit trail is accurate.

### Suggested Actions

**Action 1 — Sharpen `data-layer-context-flow` with the "two flavours of mutation per recovery surface" decision tree (priority: medium)**

- **Current state**: the lesson (weight 5) is canonical for "every mutation flowing through the editor must route through the patch/history pipeline so undo/redo observes it." But ifm-2-1 surfaced a legitimate split: top-level `setLostValues` (plain replace, no patches — recovery-surface exempt) vs. per-section `removeSectionLostValue` (patches — in-flow). The lesson detail file should document this decision tree explicitly so future "two flavours" scenarios (e.g., field-level hiding of deprecated fields, archive surfaces) have a precedent.
- **Recommendation**: add a section to `data-layer-context-flow.md` titled "Decision tree: recovery surfaces vs in-flow mutations". Recovery-surface operations (a user-visible "remove this orphan" action where the natural recovery is page-reload, not Ctrl-Z) may use plain `setX` replacers. In-flow data operations (anything the user might naturally undo as part of editing) must flow through `produceWithPatches`. Cite ifm-1-3 (top-level `setLostValues` introduction) + ifm-2-1 (per-section `removeSectionLostValue` introduction) as the precedent.
- **Why not a new lesson**: the principle is the same — the data layer is the source of truth for what gets observed. The split is a clarification of "when does the lesson apply" rather than a new pattern.

**Action 2 — New lesson: `userEvent-clipboard-polyfill-collision` (priority: medium)**

- **Current state**: `mock-referential-stability` (weight 2) prescribes module-level mocks. `@testing-library/user-event`'s `setup()` installs its own `navigator.clipboard` polyfill via `Object.defineProperty(window.navigator, 'clipboard', ...)` between `beforeEach` completion and test-body start. A module-level `Object.defineProperty(navigator, 'clipboard', { value: { writeText: mockFn } })` gets overwritten and the test sees a different reference. Diagnosing this required 4 debug test files and console.log tracing in iteration 1 (generator process-reflection).
- **Recommendation**: create a new lesson `userEvent-clipboard-polyfill-collision.md` at weight 2 in the `testing` category. The lesson should: (a) name the collision pattern, (b) cite ifm-2-1 as the precedent, (c) provide the `applyClipboardMock()` post-setup-application helper as the canonical workaround, (d) cross-link to `mock-referential-stability` (the `vi.fn()` reference is still module-level — only the `navigator.clipboard` assignment moves).
- **Why a separate lesson, not a sharpening of `mock-referential-stability`**: the polyfill collision is specific to `userEvent` + `navigator.clipboard`. The referential-stability principle is unchanged. Mixing the polyfill workaround into the broader lesson would muddy a clean rule.

**Action 3 — New lesson: `dnd-kit-accessible-name-scope-hazard` (priority: medium)**

- **Current state**: no lesson covers this. DnD-kit's sortable wrapper has `role="button"` and its accessible name includes all descendant text. `getByRole('button', { name: /<some text> /})` may match the outer sortable div rather than a button nested inside it. The iteration-2 fix (use `data-slot` attribute + `aria-controls` for nested triggers) is precise and layout-independent.
- **Recommendation**: create a new lesson `dnd-kit-accessible-name-scope-hazard.md` at weight 3 in the `testing` category. The lesson should: (a) name the hazard, (b) cite ifm-2-1 as the precedent, (c) document the two-strategy mitigation (data-slot for distinct triggers, aria-controls for scoped content), (d) warn that click-propagation through the sortable wrapper may make the wrong-locator pattern look like it works for some clicks (which is exactly how the panel-trigger case differed from the section-card case — see M2).
- **Generalisation hint**: the hazard is not unique to DnD-kit; any wrapper that exposes `role="button"` and inherits descendant text into its accessible name will exhibit it. The lesson should note this as a class of pattern, not just a DnD-kit specific.

**Action 4 — Sharpen `playwright-spec-multi-layer-assertion-shape` with hidden-input shape discrimination (priority: high)**

- **Current state**: the lesson (weight 4) prescribes Layer 1 + Layer 2. Layer 2's "on-disk readback" is described but the shape-discrimination rule is not embedded in the lesson detail. The current ifm-2-1 spec assumes the FLAT shape (M1) and works for this fixture but does not discriminate.
- **Recommendation**: amend `playwright-spec-multi-layer-assertion-shape.md` to require shape discrimination in the Layer-2 readback whenever the production code emits a wrapper-vs-flat dichotomy. Provide the discrimination snippet (matching `HiddenInput.tsx:178-198` truthy-keys-and-typeof check). Cite M1 as the precedent.
- **Severity rationale**: this is the canonical failure mode the lesson exists to catch — a Layer-2 readback that passes today but breaks the day the wrapper-vs-flat dichotomy flips for a different fixture. Sharpening the lesson now closes the gap before Phase 4 (which will likely have more setup variants).

**Action 5 — No deprecations recommended**

The lessons applied in Phase 2 (data-layer-context-flow, fixture-isolation-for-round-trip-tests, bundle-rebuild-precondition, handoff-runtime-read, mock-referential-stability, playwright-spec-multi-layer-assertion-shape, test-failures-never-out-of-scope) all carried their weight. None are candidates for deprecation or weight-down.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

For ifm-2-1:

1. **Prompt effectiveness** — The generator produced what the task-creation reasoning intended. The architectural-decision-context override worked: the generator integrated into `ComponentBody`/`TopLevelFields`, not `ComponentCard`/`App`. The data-layer-context-flow constraint was applied as a scope expansion (new context method + new recipe), as the task-creation handoff anticipated. The Playwright multi-layer assertion shape was applied in spec (both layers present).
2. **Prompt issues** — The two friction points traceable to prompt content:
   - **AlertDialog reference** (L1). The prompt instructed "mirror RepeaterField's AlertDialog pattern" but AlertDialog is not installed. RepeaterField uses inline Check/X. The generator correctly inferred the actual pattern from the source tree but at a small confirmation cost.
   - **Serial-mode flavour mismatch** (resolved iteration 2). The generator produced a serial suite. The evaluator prompt specifies spot-check (independent specs). The generator-prompt could explicitly prohibit `test.describe.configure({ mode: 'serial' })` for spot-check tasks and require per-test fixture isolation.
3. **Template catalogue usage** — `react-component.md` was the right template choice. The architectural-decision-context shape for `integration-sites.md` was load-bearing (the generator did not re-derive the override). The predecessor-output shape with absolute paths + verbatim API surface from ifm-1-3 was load-bearing (the "Important — what setLostValues does and does NOT do" block drove the new context-method scope expansion).
4. **Validations accuracy** — `[type-check, lint, test, browser]` were correct and complete. No `php-test` because no PHP changes. No `build` because the evaluator's Phase 2 already requires `build:free` + `build:premium` for the Playwright dispatch under the bundle-precondition discipline. No `lint-config` because no YAML config changes. The evaluator caught all four iteration-1 findings (one blocker, one structural, one missing assertion, one minor latent-bug); the generator addressed each in iteration 2.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ifm-2-1 | templates/base/standard-pipeline.yaml | 7 customisations (per manifest.yaml) | None — all customisations are load-bearing adaptations rather than template overrides |

### Pattern Observations

- **Customisation candidates**: Phase 2 has only one implementation task — cross-task customisation patterns within this phase are unlikely. Cross-spec patterns observed:
  - **"Plan-correction via architectural-decision-context"** — the `architectural-decision-context.md` template covers the case where the natural implementation site is the wrong site. ifm-2-1's `integration-sites.md` is a clean instance of this pattern (plan named ComponentCard, real site is ComponentBody). The template's "Suited for" section could explicitly name "the project plan named the wrong file" as a first-class use case. The task-creation handoff already flags this as a candidate for catalogue evolution.
- **Context removal candidates**: Both static context files (`integration-sites.md`, `predecessor-output.md`) were load-bearing. The generator's process-reflection (predecessor_reads) explicitly cites them. Neither is a candidate for removal.
- **Optional step candidates**: N/A — standard pipeline tasks have a fixed shape.
- **Handoff format candidates**: The generator-result-1 and generator-result-2 handoffs are well-structured and captured the deviations clearly (D1–D4 with pre_approved/budget_counted classification, runtime discovery rationale for D3/D4). The documentation step had no trouble assembling the deviations YAML — minor friction was that the canonical shape was not provided as an inline example (see Recommendation 3 below).

### Specific Recommendations

**Recommendation 1 (priority: medium)**
- **Template**: `templates/generator/react-component.md`
- **Change**: add a "Confirm primitive availability" caveat to the inline confirm-pattern paragraph. Specifically, when the template references `AlertDialog` as a confirm pattern, instruct the generator to verify the primitive is installed in the consumer codebase before prescribing it. If not installed, refer to the inline Check/X pattern as the fallback.
- **Evidence**: ifm-2-1 generator process-reflection suggestion 2 ("AlertDialog is not installed... the prompt should note to check whether AlertDialog is available in ui/ before prescribing it, or should reference the inline Check/X confirm pattern as the fallback").
- **Rationale**: prevents the small confirmation excursion observed in iteration 1.

**Recommendation 2 (priority: medium)**
- **Template**: `templates/generator/react-component.md` Playwright section (and/or a sibling `templates/generator/playwright-spot-check.md` if one exists)
- **Change**: add an explicit prohibition on `test.describe.configure({ mode: 'serial' })` for spot-check-flavour Playwright specs, with a requirement that each test create + clean up its own fixture in `try/finally`. Provide the canonical pattern as a code snippet.
- **Evidence**: ifm-2-1 evaluator-result-1 Finding 2 (serial-mode mismatch with spot-check expectation). The generator-prompt's spot-check requirement was present but the generator defaulted to serial.
- **Rationale**: would prevent one of the four iteration-1 findings.

**Recommendation 3 (priority: medium)**
- **Template**: `templates/documentation/deviation.md`
- **Change**: Step 4 currently names "canonical shape" for the deviations YAML array but does not provide an inline code-block example. Add a YAML snippet showing the exact structure: `description` (required, full prose), `pre_approved` (boolean), `budget_counted` (boolean), `notes` (optional, when budget_counted=false), `rationale` (optional, when description is too compressed).
- **Evidence**: ifm-2-1 documentation process-reflection suggestion 2 ("Provide deviations YAML template in documentation prompt Step 4").
- **Rationale**: eliminates the shape-inference read-ahead step the documentation agent currently performs.

**Recommendation 4 (priority: low)**
- **Template**: architecture diagrams (`.context/praxis/diagrams/architecture/overall-architecture.md` and similar)
- **Change**: add a mermaid comment block at the top of architecture diagrams mapping component names to mermaid node IDs. E.g., `%% Node ID Reference: TopLevelFields rendering → COMPONENT_TREE; ComponentBody → SECTION_COMPONENT; EditorStateContext → EDITOR_CTX`. The documentation step then reads the comment block before deciding which node to edit.
- **Evidence**: ifm-2-1 documentation process-reflection suggestion 1 ("Improve diagram-update guidance — the mermaid diagram uses node IDs, not component names").
- **Rationale**: eliminates the "which node represents X?" lookup cost. Not load-bearing, ergonomics only.

**Recommendation 5 (priority: low)**
- **Template**: `templates/generator/react-component.md` Playwright section
- **Change**: when the deliverable is rendered inside an Accordion / AccordionContent (Radix or similar) that does NOT use `forceMount`, the spec must click the trigger to expand before asserting child visibility. Add a checklist item.
- **Evidence**: ifm-2-1 evaluator-result-1 Finding 1 (Playwright blocker). The generator did not click the section card trigger before asserting "Inactive Fields" visibility.
- **Rationale**: prevents the canonical iteration-1 Playwright failure. Could alternatively be captured as a new low-weight lesson (`radix-accordion-content-mount-on-expand-only`) cited in the template's Playwright section.

**Recommendation 6 (priority: low)**
- **Template**: `templates/generator/architectural-decision-context.md` (the template that `integration-sites.md` adapts)
- **Change**: add "plan named the wrong file" as a first-class "Suited for" use case in the template's preamble. Cite ifm-2-1 as the precedent.
- **Evidence**: ifm-2-1 task-creation result, "Catalogue Notes for the Phase Review" — explicitly flagged the "plan-correction" sub-pattern as a candidate for clearer guidance.
- **Rationale**: the architectural-decision-context shape is increasingly used for plan corrections; surfacing this explicitly in the template's "Suited for" section makes it more discoverable.

---

## Phase 2-Specific Analyses

### Appendix A: InactiveFieldsPanel Integration Verification

- `src/components/TopLevelFields.tsx` mounts `<InactiveFieldsPanel entries={lostValues} onDelete={...} />` — **Y** (lines 64-66 declare `const panel = (...)`; mounted at line 71 in the flat-list branch and line 96 in the tabs branch).
- `src/components/ComponentBody.tsx` mounts `<InactiveFieldsPanel entries={section.lostValues ?? {}} onDelete={...} />` — **Y** (line 138 declares `const panel = (...)`; mounted at line 145 in the flat-list branch and line 171 in the tabs branch).
- Both renders are OUTSIDE the Tabs (Content/Options) wrapper, not inside one tab — **Y** for both files. TopLevelFields tabs branch (line 84-99): `<Tabs>...</Tabs>` then `{panel}` as siblings inside an outer `<div>`. ComponentBody tabs branch (line 155-170): `<Tabs>...</Tabs>` closes at line 169, then `{panel}` at line 170, both inside the outer `<div>`.
- Both renders appear in BOTH render branches of each integration site (flat list AND tabs split) — **Y** for both files.
- `src/components/ComponentCard.tsx` does NOT mount the panel — **Y** (Grep `InactiveFieldsPanel` in ComponentCard.tsx returned zero hits).
- `src/App.tsx` does NOT mount the panel — **Y** (Grep returned zero hits).

No "N" verifications. The architectural-decision-context override was executed cleanly.

### Appendix B: Per-Section Delete History-Observability Trace

1. **UI action**: `ComponentBody.tsx`'s `handleDeleteLostValue` calls `removeSectionLostValue(basePath, key)` (not `setLostValues`, not `setValues`) — **Y** (line 110).
2. **Context method**: `EditorStateContext.tsx`'s `removeSectionLostValue` (lines 284-293):
   - Uses `setValuesInternal((current) => { ... })` — **Y** (line 285).
   - Calls `removeSectionLostValueWithPatches(current, path, key)` to capture forward + inverse patches — **Y** (line 286).
   - Calls `onMutationRef.current?.(...)` with the patches when `!isUndoRedoRef.current && patches.length > 0` — **Y** (line 288).
   - Uses `lastNotifiedPatchesRef` dedup guard — **Y** (line 287: `patches !== lastNotifiedPatchesRef.current`; line 289: `lastNotifiedPatchesRef.current = patches`).
3. **Data-layer recipe**: `sectionsDataLayer.ts`'s `removeSectionLostValueWithPatches`:
   - Returns `readonly [ValuesRoot, Patch[], Patch[]]` — **Y** (line 1142, return type).
   - Uses `produceWithPatches` from immer — **Y** (line 1182).
   - Returns original values + empty patches for the three no-op cases — **Y**: missing section (lines 1148, 1163, 1176), missing lostValues (line 1180), missing key (line 1181). All three paths return `[values, [], []]` (same reference).
4. **History propagation**: HistoryProvider's registered `onMutationRef` receives the patches and records an entry. This is unchanged from existing recipes — `removeSectionLostValue` uses the same `onMutationRef.current?.(patches, inversePatches, description, affectedPath, [buildAffectedPath(path)])` signature as `updateField`/`addSection`/`removeSection`/etc. (verified in EditorStateContext.test.tsx's new tests via the `mutationSpy` callback).
5. **Undo behaviour**: An undo (via `useUndoRedoShortcuts`) applies the inverse patches via `_applyPatchesInternal`. The deleted key would reappear in `section.lostValues`. The new context-method tests in `EditorStateContext.test.tsx:233-282` cover the onMutation-fires path and the lostValues-property-deletion path; they do not explicitly cover the undo round-trip, but the patches captured by `produceWithPatches` are symmetric (forward = `delete`; inverse = `add` with original value) so the round-trip is structural. The Playwright spec does not exercise undo either. Coverage gap is documented (no explicit undo test) but the patch symmetry is verified by the existing Immer recipe pattern shared with `updateFieldWithPatches`.

No "N" or untraced step. The history-observability trace is intact.

### Appendix C: Playwright Spec Multi-Layer Audit

`tests/e2e/free/inactive-fields.spec.ts`:

- **Layer 1 (UI)**: Entry-visible assertion present — **Y** (IFM-1 line 250 asserts `button[data-slot="accordion-trigger"]` with hasText "Inactive Fields" is visible; IFM-2 lines 281-282 assert `panelContent.getByText(KEPT_KEY)` and `panelContent.getByText(DELETED_KEY)` are visible).
- **Layer 1 (UI)**: Copy-success toast assertion present — **Y** (IFM-2 lines 300-302: `page.getByText('Copied to clipboard').first()` is visible within 5 000 ms after copy click; clipboard permissions granted at line 274).
- **Layer 1 (UI)**: Delete confirm flow assertion present — **Y** (IFM-3 lines 331-346: delete button click → confirm button click → assertion at line 349 that `DELETED_KEY` count is 0).
- **Layer 1 (UI)**: After-delete entry-absent assertion present — **Y** (IFM-3 line 349: `panelContent.getByText(DELETED_KEY)` has count 0; line 351: KEPT_KEY still visible).
- **Layer 2 (on-disk readback)**: After save + reload, the spec reads the hidden input's `.getAttribute('value')` and `JSON.parse`s it — **Y** (lines 370-376).
- **Layer 2 (on-disk readback)**: The parsed payload's shape is discriminated (wrapper vs flat) — **N** (M1 finding). The parse types the value as `Record<string, Array<...>>` and reads `wceData[FIELD_HANDLE]` directly, assuming the flat shape. Works for this fixture; brittle for future fixtures that combine per-section + top-level orphans.
- **Layer 2 (on-disk readback)**: Deleted key is asserted ABSENT from the parsed `lostValues` — **Y** (lines 394-397: `expect(lostValues).not.toHaveProperty(DELETED_KEY)`).
- **Layer 2 (on-disk readback)**: Kept key is asserted PRESENT in the parsed `lostValues` — **Y** (lines 400-403: `expect(lostValues).toHaveProperty(KEPT_KEY)`).
- **Cleanup**: The spec restores any fixture it modified via REST DELETE in `finally` per-test — **Y** (lines 254-261, 304-311, 405-412; per-test cleanup, not `afterEach`, but functionally equivalent for fixture isolation).
- **Bundle precondition**: The Playwright dispatch was run after `npm run build:free && npm run build:premium` in the most recent iteration loop — **Y** (evaluator-result-2 confirms both builds ran before the dispatch; bundle file timestamps newer than source at evaluator review time, and confirmed again in this review: source `EditorStateContext.tsx` 13:51, source `InactiveFieldsPanel.tsx` 13:52, bundle `main-B0zygXRg.js` 15:05; all source edits predate all bundle compilations).

Only one "N": Layer 2 shape discrimination (M1, Medium). All other layer items are present.

---

## Recommendation: APPROVE

The Phase 2 implementation is sound. All five mechanical checks pass cleanly. The architectural-decision-context override was executed correctly (panel mounts in `ComponentBody`/`TopLevelFields`, not `ComponentCard`/`App`). The history-observability trace for per-section delete is intact end-to-end (Appendix B). The Playwright multi-layer assertion shape covers both Layer 1 and Layer 2. The bundle rebuild precondition is satisfied. Iteration 1 → 2 cycle resolved four findings cleanly; the documentation step recorded deviations and lessons accurately.

The three Medium findings are improvements rather than blockers:
- **M1** (Layer 2 shape non-discrimination) is the canonical brittleness the multi-layer lesson exists to catch and should be addressed via Recommendation 4 in Section 2 (sharpening the lesson rather than re-iterating the task).
- **M2** (section card trigger relies on DnD-kit click propagation) is documented in the spec preamble and works reliably today; a future polish pass can replace the locator.
- **M3** (ComponentBody tabs-branch wrapper asymmetry with TopLevelFields) is visual symmetry only.

The three Low findings are narrative/template improvements (L1 AlertDialog prompt-wording, L2 progress-session decision-tree clarification, L3 inline-comment ergonomics). None block phase closure.

The lesson and template recommendations in Section 2 and Section 3 should be applied during Phase 2 closure. Specifically: sharpening `data-layer-context-flow` with the recovery-surface-vs-in-flow decision tree, sharpening `playwright-spec-multi-layer-assertion-shape` with the wrapper-vs-flat discrimination rule, and adding the new `userEvent-clipboard-polyfill-collision` and `dnd-kit-accessible-name-scope-hazard` lessons would close gaps that were load-bearing in this phase and will likely recur.

**Verdict: APPROVE.** Proceed with phase closure (apply lesson + template recommendations as part of the close-out work; the findings in Section 1 do not require code changes before merging).
