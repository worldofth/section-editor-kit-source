## Session 18 - 2026-07-12T00:00:00Z DEVIATION SESSION

### Task: sba-5-2 - Component-level remap: lavender focus/selection/ring, pill primary + one-primary audit, destructive discipline, hardcoded-colour cleanup, lavender info toasts
**Status**: passed
**Complexity**: 4hr
**Iterations**: 2 (iter-1 browser failures, iter-2 fixes)

### What was done

Implemented component-level colour remap with two evaluation iterations:

**Iteration 1**: Delivered all named items (selection to lavender with new CSS slots, focus-ring verification, button pill primary with one-primary-per-surface audit catching and fixing a ComponentSelectorModal violation, checked states verification, six hardcoded-colour cleanup dispositions tokenising five rows and retaining one with rationale, lavender info toast styling). Sweep table verified cleanup completeness. Bundle builds succeeded, all 2049 tests passed, type-check and lint passed.

**Iteration 2**: Fixed two browser-checkpoint failures from iter-1 evaluation:
- Checkpoint 7 (destructive discipline): ComponentCard.tsx rest-state delete-trigger icon was ambient red (`text-destructive hover:text-destructive`, rest-state violated rules.json's button do/don't pair). Fixed by changing rest-state to neutral (`text-muted-foreground hover:text-destructive`), keeping hover and confirm-step red intact.
- Checkpoint 8 (lavender info toast): sonner.tsx's `info` classNames were authored correctly but unreachable — no `toast.info()` call site existed anywhere in the app. Fixed by reclassifying ComponentCard.tsx's clipboard-copy confirmation from `toast.success` to `toast.info`, making the lavender toast a real, reachable user action.

Test lockstep completed in iter-2: ComponentCard.test.tsx mock gained `info: vi.fn()`, `beforeEach` reset updated, affected test renamed and assertion flipped from `toast.success` to `toast.info`. Full 2049-test suite passes. Both bundles rebuild successfully after iter-2 edits.

### Cleanup-list disposition table (six rows with rationales — audit trail for sba-6-1 slot-contract readability)

| # | Site | Before | Disposition | Rationale |
|---|---|---|---|---|
| 1 | `ComponentCard.tsx` Inline badge | `border-blue-400/60 bg-blue-50 text-blue-700` | **MUST — tokenised** → `border-ring/30 bg-selection text-selection-foreground` | The badge is informational; per rules.json's "toast" precedent (info = lavender) and the prompt's own suggested candidate ("selection/secondary-container tones"), it now uses the new `--color-selection`/`--color-selection-foreground` pair with a subtle `ring`-tinted hairline border, consistent with the tinted-surface idiom used elsewhere (ComponentCard's own drag/destructive states). |
| 2 | `slider.tsx` thumb | `bg-white` | **MUST — tokenised** → `bg-background` | Pure white is a banned surface; the thumb sits on the `bg-muted` track inside the cream field, so `bg-background` (the cream surface token) is the correct resolution per the prompt's own named candidate. |
| 3 | `GalleryField.tsx` remove-button scrim | `bg-black/60` | **JUDGEMENT — tokenised** → `bg-foreground/60` | `--color-foreground` resolves to `--sek-color-on-surface` (`#1C1C18`, warm near-black), visually near-identical to `bg-black/60` as a darkening scrim over an arbitrary user photo, but now token-derived instead of a raw Tailwind primitive. The scrim only needs to darken enough for the white "×" icon on top to read against any image content — direction-of-contrast doesn't matter here (unlike row 6), so tokenising loses nothing. The icon's own `text-white` (not named in this row) was left untouched. |
| 4 | `ColorField.tsx` fallback swatch | `backgroundColor: '#e5e7eb'` | **MUST — tokenised** → `backgroundColor: 'var(--sek-color-surface-variant)'` | Inline `style` (dynamic value vs. fallback), so a CSS var reference is the natural fix — `--sek-color-surface-variant` (`#EBE1D2`) is the muted/outline-variant token the prompt named as the candidate, and the token layer is imported unlayered at `:root` scope (per sba-5-1), so the var resolves correctly wherever this component renders. |
| 5 | `ColorField.tsx` swatch overlay border | `border-black/10` | **JUDGEMENT — tokenised** → `border-foreground/10` | A subtle hairline for visual separation of the swatch tile; direction-of-contrast is not load-bearing (a translucent near-black hairline reads the same against most arbitrary swatch colours as pure black did), so tokenising to `--color-foreground` at 10% opacity carries no functional cost and removes the raw primitive. |
| 6 | `ColorField.tsx` swatch icon | `color: 'white'` + `filter: drop-shadow(0 0 1px rgba(0,0,0,0.5))` | **JUDGEMENT — retained as-is, with rationale** | Unlike rows 3/5, this icon must stay legible against *both* very light and very dark arbitrary user-picked swatch colours simultaneously. The white-ink + black-halo combination is a bidirectional-contrast trick: white reads on dark swatches, the drop-shadow halo adds an edge on light swatches. Any single token colour only solves contrast in one direction. This is a genuine functional-legibility exception. Retained unchanged. |

### One-primary-per-surface audit (key violation found and fixed in iter-1)

**ComponentSelectorModal** — three simultaneously-eligible primary variants in one surface: grid-view toggle, list-view toggle, and footer "Done" button. The view-mode toggles are pressed/selected-state indicators (not calls-to-action); demoted both toggles' active state from `default` to `secondary` (shadcn's neutral-button role, the established "quiet emphasis" mapping per sba-5-1's table). The footer's "Done" button is the surface's genuine single primary action and kept as `default` (now pill, per the pill-primary rule). All other surfaces (EditorToolbar, ComponentCard, ClipboardTab, GlobalSectionsTab, HistoryPanel, SaveValidator, config-editor page header) either had zero competing primaries or were out of scope per documented boundaries. AddComponentButton and InsertionPoint left as `outline` (plausible candidates for future promotion per the brand's "primary pill button" caregiver-moment treatment, but neither is a violation — design call beyond this task's named audit scope).

### Mapping-table ADDENDUM (new slots for sba-6-1 slot-contract readability)

| shadcn slot | maps to | resolves to | role / rationale |
|---|---|---|---|
| `--color-selection` | `var(--sek-color-secondary-container)` | `#F0DBFF` | new — text-selection background; the lavender family's container step (softer than bare secondary), so highlighted text reads as a tint. |
| `--color-selection-foreground` | `var(--sek-color-on-secondary-container)` | `#2C0050` | new, paired with `--color-selection`. |

No other slot in sba-5-1's table was touched. Combined with sba-5-1's 13-slot table, the full contract now spans 15 slots for Phase 5 edge completeness.

### Assumption Validation Log audit

**A2 (Slot remap + field edge suffices)** — Component-level evidence accumulates: all 13 sba-5-1 slots (field surfaces, focus ring, buttons, checked states, toast error) plus the 2 new sba-5-2 slots (text selection, inline badge) have landed and are verified live in browser checkpoints against the rules.json `form-control`, `button`, and `toast` entries. The remap is sufficient for component-class deliverables within the CSS-and-cva-variant scope this task owns. Whether this suffices for the field-edge and admin-islands full contract remains pending — Phase 5 review will synthesise full-surface browser evidence (sba-5-3 motion, sba-5-4 field-edge, sba-6-1 admin-island tokenisation) before A2 closure.

**A7 (Amber resolves by absence)** — No amber was introduced anywhere during this task's component-level edits. Verified: hardcoded colours were tokenised (not swapped for amber), no amber tokens were referenced, no amber surfaces added. Amber resolution by absence accrues as partial evidence here; Phase 8 browser walk is the closure instrument for A7.

### Validations

- Type-check: PASS (iter-1 and iter-2)
- Lint: PASS (iter-1 and iter-2)
- Test: PASS (iter-1: 2049 tests; iter-2: 2049 tests, ComponentCard.test.tsx mock/reset/assertion updated in lockstep)
- Build: not-applicable (both builds succeeded as Boundaries-sanctioned smoke check)
- Browser: iter-1 FAILED (checkpoints 7, 8), iter-2 PASSED (all checkpoints including re-verified 7, 8, and spot-check 1)

### Deviations from Plan

**Expected approach**: All six hardcoded-colour rows were named in the task prompt as known candidates; destructive cva variant rewrite, one-primary-per-surface audit, and lavender info toast styling were explicit Section 3/6 deliverables.

**Reality required (iter-1)**: All items landed; evaluation found 2 browser checkpoints failing — rest-state delete icon was ambient red (violating rules.json button discipline) and lavender info toast was unreachable (no call site existed).

**Reality required (iter-2)**: Generator fixed both findings within the prompt's original scope (`ComponentCard.tsx` was already open for the badge rewrite; the toast reclassification used an existing call site the evaluator explicitly suggested).

**Why the iteration**: Evaluator-driven loop is standard for browser-checkpoint validation stages. The iter-1 findings were not scope deviations (both sites were within task scope) or plan deviations (both fixes apply rules.json discipline the prompt itself invoked); they were verification-loop corrections flagging completeness gaps the iter-1 audit missed.

**What assumption was wrong**: Iter-1's destructive-discipline pass audited `button.tsx`'s `destructive` cva variant correctly, but did not catch the independent `text-destructive` class hardcoded outside the cva system in ComponentCard.tsx's rest-state trigger — a separate site the audit should have swept while the file was open for the inline badge. Iter-1's toast architecture audit did not surface that zero app call sites existed for `toast.info()`, leaving the styled-but-unreachable dead code unnoticed until evaluator browser walk.

**Impact on remaining tasks**: None — sba-5-2 passes after iter-2 fixes; sba-5-3 is unblocked. The full slot contract (15 slots) is now ready for sba-6-1's admin-island scope extension.

### Disposition Shifts

**Reinforced patterns**:
- Browser evaluation (evaluator Phase 2 checkpoint walk) is a load-bearing correctness gate even after mechanical checks pass — it exposes completeness gaps (ambient-red antonym, unreachable dead code) that grep sweeps miss.
- Audit completeness (ComponentCard.tsx file-wide scope during destructive-discipline pass, call-site enumeration for toast channels) requires explicit mechanical discipline (file-level grep, codebase-wide call-site walk) rather than inductive coverage.

**Challenged patterns**: None — both iter-1 findings validated that the prompt's approach (rules.json discipline, hardcoded-colour cleanup, one-primary-per-surface audit, live browser walk) correctly surfaces real issues.

**New patterns emerged**:
- Tinted-surface idiom (using container/on-container semantic pairs for informational surfaces like badges, toasts, destructive-confirm moments) is stable and visually coherent — same pattern (e.g., `bg-destructive/15 text-destructive` for the destructive-confirm tint, `bg-selection text-selection-foreground` for the badge, `bg-selection! text-selection-foreground! border-selection!` for info toast) applied consistently across surfaces.
- Portal-location-independence for sonner: the `!` important-modifier in sonner.tsx's toastOptions.classNames was necessary to override sonner's own unlayered runtime stylesheet — this is a discoverable edge case in scope-layers CSS precedence that required explicit documentation in-code.

### Lessons Applied

- **`handoff-runtime-read`** (weight 5, Step 0 mandatory): iter-1 generator read `sba-5-1/handoffs/generator-result-1.md` in full and cross-verified slot-mapping table against live `src/index.css` before any edit. Confirmed zero drift — handoff's described state matched the file exactly.
- **`refactors-replace`** (weight 4): badge blue classes, slider thumb `bg-white`, ColorField fallback hex, ColorField border, destructive variant's ambient-red rest state, delete-trigger icon's rest-state red, and the toast.success→info reclassification all replaced outright — no dual/fallback path, no commented-out old values.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): iter-1 ran both bundles after source edits; iter-2 ran both bundles again before evaluator re-verification. Bundles postdate source edits; browser walk used freshly rebuilt bundles.
- **`portal-container-radix`** (cited in prompt as binding for toast work): iter-1 verified sonner v1.7.4 does NOT use `createPortal` (renders in-place in React tree, position:fixed is CSS-only). Separate verification: sonner's unlayered runtime stylesheet requires `!` important-modifier on utility classes to guarantee override — documented inline at toastOptions.classNames definition.
- **`test-failures-never-out-of-scope`** (weight 5): both iterations ran all affected test files after edits; ComponentCard.test.tsx was updated in iter-2's lockstep (mock, reset, assertion) rather than skipped or weakened. Full 2049-test suite passes both iterations. No test failure was dodged.
- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 4): ComponentCard.tsx rest-state delete-trigger audit during destructive-discipline should have enumerated all destructive affordances in-file (trigger vs. confirm-step) — iter-1 missed the trigger; iter-2 fixed it. Toast call-site enumeration (`rg -n "toast\.(success|error|info|warning|message)\("`) discovered zero `toast.info()` sites, surfacing the reachability gap.

### Next action

- sba-5-2 passes; sba-5-3 unblocked (depends on sba-5-2).
- Phase 5 review will synthesise full-surface colour/motion/field-edge evidence (sba-5-1 theme foundation, sba-5-2 component remap, sba-5-3 motion, sba-5-4 field edge) before marking phase complete.
- Assumption log A2/A7 remain pending pending Phase 5 review synthesis + Phase 8 browser walk.

---
