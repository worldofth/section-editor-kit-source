---
task_id: ifm-2-review
iteration: 1
status: passed
handoff_type: review-fix
execution_path: inline
findings_addressed: 6
findings_deferred: 0
lessons_changed: 4
templates_changed: 3
---

# Review-Fix Result — ifm-2-review (Iteration 1)

## Summary

Executed the human's REQUEST_CHANGES decision for Phase 2 review: all six code findings (M1, M2, M3, L1, L2, L3) fixed inline, all four lesson recommendations applied (two sharpenings + two new lessons), and all three template catalogue recommendations applied. Total scope: 6 code findings + 4 lesson edits + 3 template edits + 1 composition-diagram sync = 14 atomic actions across 16 files. Execution path was **inline** (single-pass; no task creation needed; the largest single fix touched 3 files, well under the 5-file inline-fix threshold).

All validation gates re-ran clean: type-check, lint, vitest (1812 tests), build:free, build:premium, and the affected Playwright spec (`tests/e2e/free/inactive-fields.spec.ts`, 7 tests across two projects).

---

## Section 1: Code Findings Addressed

### M1 — Playwright Layer-2 readback shape discrimination

**File**: `tests/e2e/free/inactive-fields.spec.ts:378-429`

**Fix**: Replaced the fixed-shape parse (`as Record<string, Array<{...}>>` keying into `wceData[FIELD_HANDLE]` directly) with the wrapper-vs-flat discrimination predicate that mirrors `HiddenInput.tsx:178-198`. The new code:

1. Parses `rawValue` as `unknown` first.
2. Checks `parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)` as the guard.
3. Applies the strict 5-condition wrapper predicate: exactly 2 top-level keys named `values` and `lostValues`, both non-null non-Array objects.
4. Assigns `wceData = (isWrapperShape ? parsedObj.values : parsedObj) as typeof wceData`.

The discrimination block has a comment crosslinking to `HiddenInput.tsx` lines 178-198 (the producer's predicate) and to the `playwright-spec-multi-layer-assertion-shape` lesson. The Layer-2 read now works for both fixture shapes; the current fixture continues to emit flat, but a future fixture combining per-section + top-level orphans will be correctly classified as wrapper.

### M2 — Section card trigger addresses DnD-kit wrapper

**Files**:
- `src/components/ComponentCard.tsx:161` — added `data-slot="section-card-trigger"` to the raw `AccordionPrimitive.Trigger`.
- `tests/e2e/free/inactive-fields.spec.ts:34-50` — updated the top-of-file Locator scoping rationale to include point 2 (`button[data-slot="section-card-trigger"]` strategy).
- `tests/e2e/free/inactive-fields.spec.ts:178-192` — replaced `getByRole('button', { name: /Kitchen Sink Free/i }).first()` with `locator('button[data-slot="section-card-trigger"]', { hasText: /Kitchen Sink Free/i }).first()` and added an inline rationale comment immediately above the click.

**Fix rationale**: The shadcn `AccordionTrigger` component emits `data-slot="accordion-trigger"` on the underlying Radix primitive (per `src/components/ui/accordion.tsx:34`), but `ComponentCard.tsx` uses `AccordionPrimitive.Trigger` directly (because it composes the header with sibling action buttons) and previously lacked any data-slot. Adding `data-slot="section-card-trigger"` lets the spec address the trigger button precisely without depending on DnD-kit click propagation through the outer `useSortable` wrapper. The locator and the trigger now agree on a stable selector that does not depend on accessible-name overlap.

### M3 — ComponentBody tabs branch wrapper symmetry

**File**: `src/components/ComponentBody.tsx:153-176`

**Fix**: Wrapped `<Tabs>...</Tabs>` and `{panel}` inside a new `<div>` so the tabs branch has a stable inner container parallel to the flat-list branch's `<div className="space-y-6">` wrapping. The outer `<div className="px-3 py-4">` is unchanged. The panel now sits inside the same stable container as the Tabs, mirroring the structural shape of `TopLevelFields.tsx:84-99`.

This is a non-load-bearing symmetry fix — current behaviour is unchanged. Future styling work that needs to group `Tabs + panel` together (e.g., a border, a background tint) now has a stable wrapper to target.

### L1 — AlertDialog primitive-availability caveat in react-component.md

**File**: `.context/praxis/templates/generator/react-component.md` (PortalContainerProvider paragraph, immediately after)

**Fix**: Added a new directive paragraph titled **"Confirm primitive availability before prescribing a Radix shape"**. It instructs the generator to inspect `src/components/ui/` for the corresponding shadcn primitive file before mirroring a "use the AlertDialog confirm pattern" brief, and to fall back to the inline Check / X confirm pattern when the primitive is not installed. Cites RepeaterField and InactiveFieldsPanel as canonical inline-pattern examples in this codebase. Cites ifm-2-1 iter-1 as the precedent for the two-minute `ls src/components/ui/` discipline.

Note: the finding's recommendation also mentioned amending the ifm-2-1 generator prompt itself. That prompt is an artefact of a completed task (the iter-1 / iter-2 work is done; the deviation is recorded; the task passed). Amending the task-specific prompt would be revisionist; the template-level fix is what propagates the improvement to future tasks.

### L2 — Session-006 recovery-surface narrative

**File**: `.context/praxis/specs/inactive-fields-and-migrations/progress/session-006.md` (Disposition Shifts → Reinforced patterns → data-layer-context-flow bullet)

**Fix**: Extended the existing data-layer-context-flow bullet with an explicit narrative: "Top-level delete is recovery-surface-exempt from undo by design — `setLostValues` plain-replace was chosen by ifm-1-3 because a user discovering top-level orphans typically deletes them and undoing the delete is not a primary use case (page-reload is the natural recovery, not Ctrl-Z). Per-section is in-flow — patches required so Ctrl-Z restores the orphan alongside any other mutation in the same history step. Both wires are correct; they are not symmetric."

The narrative gap (review readers might have inferred undo works for both delete paths) is now closed.

### L3 — Section card click rationale inline comment

**File**: `tests/e2e/free/inactive-fields.spec.ts:178-186` (inside `openEditorAndExpandSection`)

**Fix**: As a side effect of the M2 fix, the section card click site now carries a 7-line inline rationale comment immediately above the click. The comment explains why we use `data-slot="section-card-trigger"` instead of `getByRole('button', { name })` and crosslinks to the top-of-file Locator scoping rationale (point 2). This satisfies L3's request to "extract the DnD-kit click-propagation note as a 2-line comment immediately above `sectionCardTrigger.click()`".

The original spec preamble (lines 1-49) is unchanged; the new inline comment is a local explanation that future maintainers will see without needing to read the preamble in full.

---

## Section 2: Lesson Changes Applied

### Lesson 2.1 — Sharpen `data-layer-context-flow`

**Files**:
- `.context/praxis/lessons/data-layer-context-flow.md` — added a new section titled **"Decision tree: recovery surfaces vs in-flow mutations"**. Defines the two classes (recovery-surface and in-flow) with three diagnostic criteria each, lists the canonical patch-pipeline shape (`setValuesInternal`, `*WithPatches`, `onMutationRef.current?.(patches, inversePatches, description, affectedPath, [buildAffectedPath(path)])`), cites ifm-1-3 and ifm-2-1 as the two precedents in chronological order with their specific call-site details, and closes with the "when in doubt, default to in-flow" tiebreaker. The Validation paragraph at the end of the lesson was extended with a final sentence citing ifm-2-review as the codification event.
- `.context/praxis/lessons/index.yaml` — updated the summary for `data-layer-context-flow` to surface the new decision-tree rule (recovery-surface vs in-flow distinction with ifm-1-3 + ifm-2-1 precedents and the "default to in-flow when in doubt" tiebreaker).

Weight unchanged (5 — this is a sharpening, not a re-grading).

### Lesson 2.2 — New lesson `userEvent-clipboard-polyfill-collision`

**Files**:
- `.context/praxis/lessons/userEvent-clipboard-polyfill-collision.md` — new detail file. Covers the collision pattern (`userEvent.setup()` installs `Object.defineProperty(navigator, 'clipboard', ...)` between mock setup and test body), the `applyClipboardMock()` post-setup helper as the canonical workaround, a worked code snippet, the cross-link to `mock-referential-stability` (the two lessons compose — `vi.fn()` identity stays stable, only the navigator property re-applies), "When it applies" + "Counter-examples" + "Validation" sections per the template at `templates/lesson-detail.md`. Weight 2 (testing category).
- `.context/praxis/lessons/index.yaml` — appended an entry for the new lesson, incremented `total_lessons` from 46 to 48 (paired with Lesson 2.3 below).

### Lesson 2.3 — New lesson `dnd-kit-accessible-name-scope-hazard`

**Files**:
- `.context/praxis/lessons/dnd-kit-accessible-name-scope-hazard.md` — new detail file. Covers the hazard (DnD-kit's `useSortable` spreads `role="button"`; AccName algorithm concatenates descendant text; Playwright's `getByRole('button', { name })` matches the outer wrapper), generalises beyond DnD-kit to any `role="button"` wrapper with inherited descendant text, names the two mitigation strategies (data-slot for distinct triggers, aria-controls for scoped content) with the click-propagation false-positive trap warning, includes the `locator.evaluate(el => el.tagName/data-*)` diagnostic, and cites ifm-2-1 iter-2 as the precedent. Weight 3 (testing category).
- `.context/praxis/lessons/index.yaml` — appended an entry; `total_lessons` increment shared with Lesson 2.2 above (46 → 48 covers both new lessons).

### Lesson 2.4 — Sharpen `playwright-spec-multi-layer-assertion-shape`

**Files**:
- `.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md` — added a new section titled **"Layer-2 shape discrimination — wrapper vs flat readback"**. Covers the failure mode (fixed-shape parse passes today and silently fails when the producer emits the other shape), provides the byte-identical discriminator code block (5-condition predicate matching `HiddenInput.tsx:178-198`), and prescribes either copying the predicate verbatim with a producer-line crosslink comment OR extracting a shared `parseHiddenInputWrapper(raw)` helper so the read-shape-matches-write-shape dependency is mechanical. Cites ifm-2-review M1 as the codification event in the Validation paragraph.
- `.context/praxis/lessons/index.yaml` — extended the summary for `playwright-spec-multi-layer-assertion-shape` with the wrapper-vs-flat discrimination rule (ifm-2-review M1 codification).

Weight unchanged (4 — this is a sharpening, not a re-grading).

---

## Section 3: Template Catalogue Changes Applied

### Template 3.1 — `templates/generator/react-component.md`

**File**: `.context/praxis/templates/generator/react-component.md`

**Edits applied**:

1. **Confirm primitive availability** directive (added immediately after the PortalContainerProvider paragraph) — covers L1 / template recommendation #1 (AlertDialog caveat).
2. **Playwright Specs Authored Alongside React Components** section (new H2 inserted before "Boundaries") — covers two additions:
   - **Spot-check serial-mode prohibition** subsection: prohibits `test.describe.configure({ mode: 'serial' })` for spot-check-flavour specs; requires per-test fixture creation + cleanup in `try/finally`; clarifies the counter-example (genuine serial flows are a different flavour). Cites ifm-2-1 iter-1 → iter-2 as the precedent.
   - **AccordionContent expand-before-assert checklist** subsection: 3-item checklist for walking the render tree of the deliverable (parent collapsed by default? sibling DnD-kit wrapper around the trigger? click required to mount the Radix content?). Names `data-slot` + `aria-controls` as the locator strategy for nested triggers. Cites ifm-2-1 iter-1 → iter-2 (the canonical accordion-not-expanded failure shape).

### Template 3.2 — `templates/documentation/deviation.md`

**File**: `.context/praxis/templates/documentation/deviation.md` (Step 4 — Record the Deviation, after the Field semantics bullets)

**Edit**: Added a **Worked example** block with concrete deviation entries from ifm-2-1 (D1 through D4). The example covers four common shapes — pre-approved + uncounted (D1, planner divergence with rationale), pre-approved + counted (D2, scope expansion with rationale), runtime + counted (D3, with no rationale field because the description carries the load), and runtime + counted with minimal description (D4, no rationale needed). The closing paragraph explains when each shape applies and explicitly names `notes` as the orchestrator-level out-of-task-scope marker (omitted in the example because ifm-2-1 had no such entries).

This eliminates the shape-inference read-ahead step the documentation agent currently performs (per ifm-2-1 documentation process-reflection suggestion 2).

### Template 3.3 — `templates/generator/architectural-decision-context.md`

**File**: `.context/praxis/templates/generator/architectural-decision-context.md` (When to use this template, "Use when:" bulleted list)

**Edit**: Appended a fifth bullet: **"The project plan named the wrong file."** — codifies the plan-correction use case. Names the canonical shape (plan-author's prose names one file, tree walk reveals another), names the canonical documentation shape (`pre_approved: true, budget_counted: false` deviation), and cites both precedents in the inactive-fields-and-migrations spec (ifm-1-3 4th-file pattern with App.tsx; ifm-2-1 ComponentCard/App → ComponentBody/TopLevelFields). Notes that the pattern is increasingly load-bearing for specs whose plan-author did not own the component tree at planning time.

### Composition-diagram sync

**File**: `.context/praxis/templates/composition-diagram.md`

**Edits applied**:
1. Updated the `generator/react-component.md` "What it contains" paragraph to surface the new ifm-2-review additions (Confirm-primitive-availability directive + Playwright Specs Authored Alongside React Components section with the two sub-disciplines).
2. Updated the `generator/architectural-decision-context.md` "Suited for" list to include the new plan-correction bullet (with ifm-1-3 + ifm-2-1 precedents).
3. Appended a new paragraph to the `documentation/deviation.md` description noting the worked-example addition and the four shapes it covers.

---

## Validation Gates Re-Run

| Check | Status | Notes |
|-------|--------|-------|
| type-check | PASS | `npm run type-check` exit 0, no output |
| lint | PASS | `npm run lint` exit 0, no output |
| vitest | PASS | 114 files / 1812 tests passing in 21.62s |
| build:free | PASS | `✓ built in 2.75s` — bundle `main-BRg0PL2v.js` 588 KB |
| build:premium | PASS | `✓ built in 2.72s` — bundle `main-BXvy9mBo.js` 500 KB |
| Playwright (inactive-fields.spec.ts) | PASS | 7 tests / 2 projects / 14.2s — IFM-1 / IFM-2 / IFM-3 across spot-check-free and kitchen-sink-free; section-card-trigger M2 fix exercised and confirmed working |

The Playwright re-run is the load-bearing verification for M1 and M2: M1's discrimination predicate is exercised by IFM-3's Layer-2 readback (still parses the flat shape correctly because the current fixture has no top-level lostValues), and M2's data-slot trigger is exercised by `openEditorAndExpandSection`'s click in every test (7/7 pass).

Bundle rebuild precondition satisfied — `npm run build:free && npm run build:premium` ran after all TypeScript edits and before the Playwright dispatch.

## Findings Deferred

None. All six code findings were in the human's REQUEST_CHANGES scope; all six were addressed inline. All four lesson recommendations approved; all four applied. All three template recommendations approved; all three applied.

## Files Changed (16 total)

### Code fixes (3)
- `src/components/ComponentCard.tsx` — M2 fix (added `data-slot="section-card-trigger"`).
- `src/components/ComponentBody.tsx` — M3 fix (wrapped Tabs + panel in stable inner div).
- `tests/e2e/free/inactive-fields.spec.ts` — M1, M2, L3 fixes (shape discriminator + data-slot section card locator + preamble update + inline rationale comment).

### Narrative fix (1)
- `.context/praxis/specs/inactive-fields-and-migrations/progress/session-006.md` — L2 fix (recovery-surface narrative).

### Lesson edits (4)
- `.context/praxis/lessons/data-layer-context-flow.md` (sharpen).
- `.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md` (sharpen).
- `.context/praxis/lessons/userEvent-clipboard-polyfill-collision.md` (NEW).
- `.context/praxis/lessons/dnd-kit-accessible-name-scope-hazard.md` (NEW).
- `.context/praxis/lessons/index.yaml` (3 entries touched: 2 summaries updated, 2 new entries appended, `total_lessons` 46 → 48).

### Template edits (3 + 1 sync)
- `.context/praxis/templates/generator/react-component.md` — primitive-availability + Playwright section.
- `.context/praxis/templates/documentation/deviation.md` — worked example in Step 4.
- `.context/praxis/templates/generator/architectural-decision-context.md` — plan-correction use case.
- `.context/praxis/templates/composition-diagram.md` — sync (3 paragraphs touched).

### Untouched by review-fix (orchestrator-managed)
- `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-2-review/handoffs/index.yaml` — modified by an earlier step (review + human-decision entries); review-fix does NOT write to this file per its prompt boundary.

## Re-review Recommendation

A phase re-review is **recommended** to verify the M1, M2, M3 code fixes did not regress functionality, particularly:

1. The wrapper-vs-flat discrimination predicate (M1) is exercised against the current flat-shape fixture; a re-review can confirm the discrimination logic does not misclassify the flat shape as wrapper (the strict 5-condition predicate should reject any flat shape).
2. The section card trigger data-slot (M2) is exercised in every Playwright test; the re-review can confirm the locator resolves to a single element with `tagName === 'BUTTON'` and `data-slot === 'section-card-trigger'`.
3. The ComponentBody tabs-branch wrapper symmetry (M3) is structural; the re-review can confirm visual rendering is unchanged (no extra spacing introduced by the new wrapper div).

The lesson and template changes are documentation-only and do not require browser-level re-verification.

---

**Handoff written by**: review-fix subagent (iteration 1)
**Timestamp**: 2026-05-14
**Iteration**: 1
**Execution path**: inline (no task creation, no sub-phase escalation)
