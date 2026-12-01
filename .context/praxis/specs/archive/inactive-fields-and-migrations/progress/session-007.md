## Session 7 — 2026-05-14

### Task: ifm-2-review - Phase 2 review
**Status**: passed
**Complexity**: 1hr
**Review Path**: REQUEST_CHANGES → review-fix → documentation

---

## Summary

Phase 2 review completed with verdict **APPROVE** followed by REQUEST_CHANGES remediation. All six code findings (M1–M3 Medium, L1–L3 Low) were addressed inline during review-fix. Four lesson recommendations were applied (two sharpenings to existing lessons, two new lessons). Three template catalogue recommendations were applied. Validation gates re-ran clean across all disciplines. Phase 2 now closed cleanly; Phase 3 unblocked (dependencies ifm-1-1 + ifm-1-2 already passed).

---

## Review Summary

### Phase 2 Verdict: APPROVE

The review report at `reviews/phase-2-review.md` covered the Phase 2 implementation (ifm-2-1: InactiveFieldsPanel component + per-section delete mutation surface). All five mechanical checks passed in a fresh reviewer run:

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Tests | PASS | 1812 tests / 114 files in 19.21s |
| Build (free) | PASS | 2.42s, bundle `main-B0zygXRg.js` 588 KB |
| Build (premium) | PASS | 2.58s, bundle `main-3Y5RcAln.js` 500 KB |

The architectural-decision-context override (ComponentCard/App → ComponentBody/TopLevelFields) was executed cleanly. The history-observability trace for per-section delete is intact end-to-end. The Playwright multi-layer assertion shape covers both Layer 1 and Layer 2. Bundle rebuild precondition satisfied.

### Findings Tally

| Severity | Count | IDs |
|----------|-------|-----|
| Critical | 0 | — |
| High | 0 | — |
| Medium | 3 | M1, M2, M3 |
| Low | 3 | L1, L2, L3 |

**Phase 2 Appendix Outcomes**:
- **Appendix A (Integration Verification)**: All 6 checks Y. ComponentCard/App do NOT mount panel; ComponentBody/TopLevelFields mount panel in BOTH branches (flat-list AND tabs-split), outside Tabs wrapper.
- **Appendix B (History-Observability Trace)**: All 5 steps traced. `removeSectionLostValue` correctly uses `setValuesInternal` → `removeSectionLostValueWithPatches` → `onMutationRef`. Patch symmetry from `produceWithPatches` ensures undo round-trip. No untraced steps.
- **Appendix C (Playwright Multi-Layer Audit)**: 9/10 Y. Layer 1 covers panel-visible, both-keys-visible, copy-toast, delete-confirm, redirect-notice. Layer 2 reads hidden-input with M1 caveat (shape non-discrimination flagged but not blocking — test passes for current flat-shape fixture). Cleanup via per-test `try/finally`.

---

## Code Findings Addressed (Review-Fix)

### M1: Playwright Layer-2 readback shape discrimination

**File**: `tests/e2e/free/inactive-fields.spec.ts:378-429`

**Issue**: The Layer-2 parse assumed the flat hidden-input shape (`Record<string, Array<...>>`) and keyed directly into `wceData[FIELD_HANDLE]`. When top-level `lostValues` is non-empty, `HiddenInput.tsx` emits a wrapper shape `{ values, lostValues }`. The test passes today (current fixture has no top-level orphans) but would silently fail if a future fixture combined per-section + top-level orphans.

**Fix**: Replaced the fixed-shape parse with a wrapper-vs-flat discrimination predicate:
1. Parses `rawValue` as `unknown` first.
2. Applies 5-condition wrapper predicate: exactly 2 top-level keys `values` + `lostValues`, both non-null non-Array objects (matches `HiddenInput.tsx:178-198`).
3. Assigns `wceData = (isWrapperShape ? parsedObj.values : parsedObj)`.

The discrimination block has a crosslink to `HiddenInput.tsx` lines 178–198 and to the `playwright-spec-multi-layer-assertion-shape` lesson. Layer-2 read now works for both shapes; current fixture continues to emit flat but future fixtures will be correctly classified.

### M2: Section card trigger addresses DnD-kit wrapper

**Files**:
- `src/components/ComponentCard.tsx:161` — added `data-slot="section-card-trigger"` to `AccordionPrimitive.Trigger`.
- `tests/e2e/free/inactive-fields.spec.ts:34–50` — updated preamble Locator scoping rationale to include `button[data-slot="section-card-trigger"]` strategy.
- `tests/e2e/free/inactive-fields.spec.ts:178–192` — replaced `getByRole('button', { name: /Kitchen Sink Free/i }).first()` with `locator('button[data-slot="section-card-trigger"]', { hasText: /Kitchen Sink Free/i }).first()` + inline rationale comment.

**Issue**: The test used `getByRole('button', { name })` which resolved to the DnD-kit sortable wrapper (which spreads `role="button"` and inherits descendant text), not the actual `AccordionPrimitive.Trigger` button. The click worked via propagation through the wrapper, but was brittle — if DnD-kit's activation logic changed, the section card would fail to expand without revealing the actual cause.

**Fix**: Added `data-slot="section-card-trigger"` to the trigger primitive so the spec can address it precisely via `locator('button[data-slot="section-card-trigger"]')`. The locator now agrees with the trigger button on a stable selector independent of DnD-kit behaviour. An inline comment immediately above the click explains the rationale and crosslinks to the preamble.

### M3: ComponentBody tabs branch wrapper symmetry

**File**: `src/components/ComponentBody.tsx:153–176`

**Issue**: The flat-list branch wraps the field list in a `<div className="space-y-6">`, providing a stable inner container. The tabs branch had no inner wrapper — just `<Tabs>` and `{panel}` as direct siblings inside the outer `<div className="px-3 py-4">`. This asymmetry with `TopLevelFields.tsx:84–99` means future styling work that needs to target `Tabs + panel` together has no stable wrapper.

**Fix**: Wrapped `<Tabs>` and `{panel}` in a new `<div>` so both render branches now have a stable inner container. This is non-load-bearing (visual output unchanged) but provides symmetry for future styling needs.

### L1: AlertDialog primitive-availability caveat

**File**: `.context/praxis/templates/generator/react-component.md` (new paragraph after PortalContainerProvider)

**Issue**: The generator prompt instructed "mirror RepeaterField's AlertDialog pattern" but AlertDialog is not installed in this project. RepeaterField actually uses an inline Check/X confirm pattern. The generator correctly inferred the actual pattern from the source tree but at a small confirmation cost.

**Fix**: Added a new directive paragraph **"Confirm primitive availability before prescribing a Radix shape"**. It instructs the generator to inspect `src/components/ui/` for the corresponding shadcn primitive before mirroring a "use the AlertDialog confirm pattern" brief, and to fall back to the inline Check/X pattern when not installed. Cites RepeaterField and InactiveFieldsPanel as canonical inline examples. Cites the two-minute `ls src/components/ui/` discipline.

### L2: Session-006 recovery-surface narrative

**File**: `.context/praxis/specs/inactive-fields-and-migrations/progress/session-006.md` (Disposition Shifts → Reinforced patterns → data-layer-context-flow bullet)

**Issue**: The session's data-layer-context-flow bullet named the two-flavours-of-lostValues-mutation decision tree as a useful precedent but did not call out that the top-level path's `setLostValues` is undoable-via-page-reload-only, not via Ctrl-Z. Future readers might infer that undo works for both delete paths.

**Fix**: Extended the bullet with explicit narrative:

> Top-level delete is recovery-surface-exempt from undo by design — `setLostValues` plain-replace was chosen by ifm-1-3 because a user discovering top-level orphans typically deletes them and undoing the delete is not a primary use case (page-reload is the natural recovery, not Ctrl-Z). Per-section is in-flow — patches required so Ctrl-Z restores the orphan alongside any other mutation in the same history step. Both wires are correct; they are not symmetric.

The narrative gap is now closed. Both patterns are validated; readers understand the distinction.

### L3: Section card click rationale inline comment

**File**: `tests/e2e/free/inactive-fields.spec.ts:178–186` (inside `openEditorAndExpandSection`)

**Issue**: The spec's top-of-file preamble (lines 1–49) comprehensively explains the DnD-kit click-propagation rationale, but the actual click in the helper (line 179) had no nearby comment. Future maintainers might edit the click without reading the preamble.

**Fix**: As a side effect of the M2 fix, the section card click site now carries a 7-line inline rationale comment immediately above the click. The comment explains why we use `data-slot="section-card-trigger"` instead of `getByRole` and crosslinks to the preamble. Future maintainers will see the rationale without needing to read the entire preamble.

---

## Lesson Recommendations Applied

### Lesson 2.1: Sharpen `data-layer-context-flow`

**File**: `.context/praxis/lessons/data-layer-context-flow.md` + `lessons/index.yaml`

**Change**: Added a new section titled **"Decision tree: recovery surfaces vs in-flow mutations"**. Defines the two classes with diagnostic criteria, lists the canonical patch-pipeline shape, cites ifm-1-3 and ifm-2-1 as chronological precedents with call-site details, and closes with "when in doubt, default to in-flow" tiebreaker.

Recovery-surface operations (user-visible "remove this orphan" where page-reload is natural recovery) may use plain `setX` replacers. In-flow data operations (anything the user might naturally undo) must flow through `produceWithPatches`.

**Index summary updated** to surface the decision-tree rule with both precedents and the tiebreaker.

**Weight**: Unchanged (5 — sharpening, not re-grading).

### Lesson 2.2: New lesson `userEvent-clipboard-polyfill-collision`

**Files**: `.context/praxis/lessons/userEvent-clipboard-polyfill-collision.md` (NEW) + `lessons/index.yaml`

**Content**: Covers the collision pattern (`userEvent.setup()` overwrites `navigator.clipboard` property between mock setup and test body), the `applyClipboardMock()` post-setup helper as canonical workaround, a worked code snippet, cross-link to `mock-referential-stability` (the two lessons compose), and "When it applies" + "Counter-examples" + "Validation" sections per the lesson template.

**Why separate from `mock-referential-stability`**: The polyfill collision is specific to `userEvent` + `navigator.clipboard`. The referential-stability principle is unchanged. Mixing the workaround into the broader lesson would muddy a clean rule.

**Weight**: 2 (testing category).

**Index**: Appended new entry; `total_lessons` 46 → 48 (paired with Lesson 2.3).

### Lesson 2.3: New lesson `dnd-kit-accessible-name-scope-hazard`

**Files**: `.context/praxis/lessons/dnd-kit-accessible-name-scope-hazard.md` (NEW) + `lessons/index.yaml`

**Content**: Covers the hazard (sortable wrapper spreads `role="button"`; AccName algorithm concatenates descendant text; `getByRole('button', { name })` matches outer wrapper), generalises beyond DnD-kit to any `role="button"` wrapper with inherited descendant text, names two mitigation strategies (data-slot for distinct triggers, aria-controls for scoped content), warns of the click-propagation false-positive trap, and cites ifm-2-1 iter-2 as precedent.

**Why a separate lesson, not a sharpening**: no existing lesson covers role-inheritance scope hazards. The pattern is a class (any role-button wrapper) not DnD-kit-specific.

**Weight**: 3 (testing category).

**Index**: Appended new entry; `total_lessons` 46 → 48 (paired with Lesson 2.2).

### Lesson 2.4: Sharpen `playwright-spec-multi-layer-assertion-shape`

**Files**: `.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md` + `lessons/index.yaml`

**Change**: Added a new section titled **"Layer-2 shape discrimination — wrapper vs flat readback"**. Covers the failure mode (fixed-shape parse passes today and silently fails when the producer emits the other shape), provides the byte-identical discriminator code block (5-condition predicate matching `HiddenInput.tsx:178–198`), and prescribes either copying verbatim with a producer-line crosslink comment OR extracting a shared `parseHiddenInputWrapper(raw)` helper so the read-shape-matches-write-shape dependency is mechanical.

**Priority: High**. This is the canonical brittleness the lesson exists to catch. Sharpening now closes the gap before Phase 4 (which will likely have more setup variants).

**Weight**: Unchanged (4 — sharpening, not re-grading).

**Index summary updated** with the wrapper-vs-flat discrimination rule and ifm-2-review M1 as codification event.

---

## Template Catalogue Recommendations Applied

### Template 3.1: `templates/generator/react-component.md`

**Edits applied**:

1. **Confirm primitive availability directive** (added after PortalContainerProvider paragraph) — covers L1. Instructs generator to check `src/components/ui/` for Radix primitive before prescribing it; fallback to inline Check/X when not installed. Cites ifm-2-1 iter-1 → iter-2 precedent.

2. **Playwright Specs Authored Alongside React Components** (new H2 section before "Boundaries"):
   - **Spot-check serial-mode prohibition** subsection: prohibits `test.describe.configure({ mode: 'serial' })` for spot-check specs; requires per-test fixture creation + cleanup in `try/finally`. Cites ifm-2-1 iter-1 → iter-2 as precedent.
   - **AccordionContent expand-before-assert checklist** subsection: 3-item checklist for walking render tree (parent collapsed by default? sibling DnD-kit wrapper around trigger? click required to mount Radix content?). Names `data-slot` + `aria-controls` as locator strategy. Cites ifm-2-1 iter-1 → iter-2 canonical accordion-not-expanded failure.

### Template 3.2: `templates/documentation/deviation.md`

**Edit**: Added **Worked example** block in Step 4 (after Field semantics bullets) with four concrete deviations from ifm-2-1 (D1–D4). The example covers:
- D1: pre-approved + uncounted (planner divergence with rationale)
- D2: pre-approved + counted (scope expansion with rationale)
- D3: runtime + counted (no rationale field — description carries load)
- D4: runtime + counted with minimal description

Closing paragraph explains when each shape applies and names `notes` as the orchestrator-level out-of-task-scope marker. Eliminates the shape-inference read-ahead step the documentation agent currently performs.

### Template 3.3: `templates/generator/architectural-decision-context.md`

**Edit**: Appended fifth bullet to the "Use when:" list: **"The project plan named the wrong file."** — codifies the plan-correction use case. Names the canonical shape (plan-author prose names one file; tree walk reveals another), names the canonical documentation shape (`pre_approved: true, budget_counted: false` deviation), and cites both precedents (ifm-1-3 App.tsx 4th-file pattern; ifm-2-1 ComponentCard/App → ComponentBody/TopLevelFields). Notes that the pattern is increasingly load-bearing for specs whose plan-author did not own the component tree at planning time.

### Composition-diagram sync

**File**: `.context/praxis/templates/composition-diagram.md`

**Edits applied**:
1. Updated the `generator/react-component.md` "What it contains" paragraph to surface the new ifm-2-review additions (Confirm-primitive-availability + Playwright Specs Authored Alongside section).
2. Updated the `generator/architectural-decision-context.md` "Suited for" list to include the new plan-correction bullet.
3. Appended paragraph to `documentation/deviation.md` description noting the worked-example addition and four shapes covered.

---

## Validation Gates (Review-Fix Re-Run)

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Vitest | PASS | 1812 tests / 114 files in 21.62s |
| Build (free) | PASS | 2.75s, bundle `main-BRg0PL2v.js` 588 KB |
| Build (premium) | PASS | 2.72s, bundle `main-BXvy9mBo.js` 500 KB |
| Playwright | PASS | 7 tests / 2 projects / 14.2s — IFM-1/IFM-2/IFM-3 across spot-check-free and kitchen-sink-free; section-card-trigger M2 fix exercised and confirmed working |

Bundle rebuild precondition satisfied — `npm run build:free && npm run build:premium` ran after all TypeScript edits before Playwright dispatch.

---

## Phase 2 Closure Summary

| Item | Status |
|------|--------|
| **All Phase 2 tasks passed** | YES: ifm-2-1 (passed), ifm-2-review (passed) |
| **Code findings remediated** | YES: 6/6 (M1–M3, L1–L3) applied inline during review-fix |
| **Lessons applied/created** | YES: 4 recommendations (2 sharpenings + 2 new lessons) applied |
| **Templates updated** | YES: 3 recommendations (react-component, deviation, architectural-decision-context) + sync |
| **Validation gates re-run** | YES: all disciplines passed (type-check, lint, vitest, build, playwright) |
| **Phase 3 dependencies satisfied** | YES: ifm-1-1 (passed), ifm-1-2 (passed) — ifm-3-1 can begin |

**Phase 2 now closed cleanly.** Phase 3 (TS migration runner) unblocked.

---

**Documentation step completed by**: documentation subagent (iteration 1)
**Timestamp**: 2026-05-14
**Review path**: review (APPROVE) → human-decision (REQUEST_CHANGES) → review-fix (applied) → documentation (session + closout)
