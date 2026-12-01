# Session 019: Documentation — sba-5-3: Motion Ladder

**Task:** sba-5-3: Motion ladder: workhorse ease-out, reduced-motion floor, arrival stagger

**Status:** passed (iteration 1)

**Timestamp:** 2026-07-12T00:00:00Z

---

## Summary of Work

### What was implemented

The task re-materialised motion across the editor's interaction surfaces, applying the approved ease-out workhorse curve globally, collapsing durations to a 1ms floor under reduced-motion, and implementing a staggered arrival pattern on reconciliation surfaces (inactive-fields rows and section-item list). The implementation adheres to the motion policy from Decisions Register item 7: like-for-like substitution with the global ease-in-out default evicted, dnd-kit interaction-critical transitions left untouched, and Radix Presence event firing preserved (1ms minimum, never 0).

### Per-Surface Mechanism Table

The research table (sek-motion-surfaces.md) named each surface's motion source and swap eligibility. The implementation delivered:

| Surface | Mechanism used | Result |
|---|---|---|
| Accordion (`ui/accordion.tsx`, section cards) | `--animate-accordion-down`/`-up` theme-var override in `src/index.css` | 250ms workhorse ease-out; `accordion.tsx` itself unchanged — utility classes automatically reference the overridden vars |
| Accordion chevron rotate (`transition-transform duration-200`, no explicit ease) | Global `--default-transition-timing-function` swap | Workhorse curve applied automatically to ~35 unqualified transition sites |
| `animate-in`/`animate-out` (dialog:43/65, select:65, popover:33) | `--animate-in`/`--animate-out` theme-var override, easing only | Workhorse ease-out; durations unchanged (dialog's `duration-200` still wins) |
| PreviewPanel progress bar (`PreviewPanel.tsx:159`) | New named `--animate-preview-progress` theme var, consumed via `animate-preview-progress` utility class | ease-out curve, 1s duration unchanged; loop exemption via `:not()` guard |
| Skeleton pulse / spinners (`animate-pulse`, `animate-spin`) | Exempted via `:not()` guard in reduced-motion block | Loop status information preserved under reduced-motion |
| InactiveFieldsPanel arrival (per-field row) | Stagger via `useState` lazy-init map (id-keyed, capped at index 8, mount-time capture) | `animate-in fade-in-0 fill-mode-backwards` with `animationDelay: calc(var(--sek-motion-stagger-xs) * N)`, where N is frozen at mount |
| ComponentList arrival (per-section item) | Same stagger mechanism as InactiveFieldsPanel | Identical pattern, scale to section count |
| `useSortable` sites (dnd-kit) | None — untouched | Interaction-critical, left alone per Decisions Register item 7 |

### Motion Addendum to Theme Contract (Ease Vars + Default-Timing Swap)

The `@theme inline` block in `src/index.css` was extended (after sba-5-2's selection addendum) with:

- **Ease-out curve exposure**: `--ease-sek: var(--sek-ease-out)`, `--ease-sek-mid: var(--sek-ease-out-cubic)`, `--ease-sek-expo: var(--sek-ease-out-expo)` — provides the three workhorse variants as Tailwind `ease-sek`/`ease-sek-mid`/`ease-sek-expo` utilities
- **Global default swap**: `--default-transition-timing-function: var(--sek-ease-out)` — every `transition-*` utility without explicit easing now rides the workhorse curve instead of Tailwind's default `ease-in-out`
- **Animation retunes (theme-var overrides)**: 
  - `--animate-accordion-down`/`-up` — swapped innermost duration from `.2s` to `var(--sek-duration-return)` and easing to `var(--sek-ease-out)`; preserved full fallback chain so `duration-*`/`ease-*` utilities still win at call sites
  - `--animate-in`/`-out` — easing only (`.15s` duration fallback untouched; dialog's `duration-200` wins via chain)
  - `--animate-preview-progress` — new named animation (`preview-progress var(--sek-duration-mid) var(--sek-ease-out) infinite`)

All five resolve correctly in compiled `dist/assets/main-*.css` (Tailwind v4 inlines theme var *values* into generated utilities rather than emitting `var()` indirection, consistent with how sba-5-1 verified the `@theme inline` requirement).

### Reduced-Motion Exemption Shape

A `@media (prefers-reduced-motion: reduce)` block scoped to `.sek-editor *` collapses `animation-duration`, `transition-duration` to `1ms !important` (never 0, per Radix Presence requirement), and `animation-delay`, `transition-delay` to `0ms !important`.

Loop exemption uses a `:not()` guard on existing utility-class selectors (`:not(.animate-spin):not(.animate-pulse):not(.animate-preview-progress)`) rather than a marker class. This avoids touching six files that render `animate-spin`/`animate-pulse` and automatically exempts any future surface using those same Tailwind primitives without requiring author knowledge of a convention.

No `animation-iteration-count` property is set in the block (only the four duration/delay properties appear); loop surfaces keep their infinite state unchanged. dnd-kit's inline `transition` styles are deliberately caught by the `!important` rule (accessibility override), not an edit to any consumer.

**Evaluator-applied CDP emulation:** The evaluator confirmed reduced-motion compliance using agent-browser's supported `set media reduced-motion` emulation (CDP-backed, not the fallback static-review approach). Live verification: dialog durations collapsed to 1ms, preview-progress loop kept `animationDuration: 1s` and `animationIterationCount: infinite` under the exemption, non-loop transitions collapsed to 1ms.

### Stagger Implementation Shape

Both `InactiveFieldsPanel.tsx` and `ComponentList.tsx` use an identical guard mechanism to ensure stagger applies only at mount and survives reorders:

**Guard**: A `useState` lazy initializer (not a ref-based pattern) builds a `Map<id, cappedIndex>` exactly once at mount from the array present on first render. The state setter is never called, so the map is referentially frozen for the component's lifetime.

**Cap**: `Math.min(index, 8)` at map-construction time — items beyond the 8th mount-time item share the max delay.

**Delay source**: Each render looks up the CURRENT item's id in the frozen map: 
- Hit (item existed at mount): applies `animate-in fade-in-0 [slide-in-from-bottom-1 for ComponentList] fill-mode-backwards` plus `animationDelay: calc(var(--sek-motion-stagger-xs) * N)` where N = the map's captured mount-time index
- Miss (item added after mount): neither applied

This guarantees by construction: (1) items present at mount always render with their ORIGINAL delay regardless of later reorders (dnd-kit reordering changes array position but not the item's id, so the DOM node isn't remounted — the map lookup changes but the id → index binding is fixed); (2) items added after mount are never staggered; (3) unrelated re-renders never touch the map.

### Files changed

- `/data/projects/wp-component-editor/src/index.css` — Added ease vars (`--ease-sek`, `--ease-sek-mid`, `--ease-sek-expo`), `--default-transition-timing-function`, retuned `--animate-accordion-down`/`-up`/`--animate-in`/`-out`, new `--animate-preview-progress`. Added reduced-motion collapse `@media` block (lines 162-170).
- `/data/projects/wp-component-editor/src/components/PreviewPanel.tsx` — Swapped arbitrary-value animation class to named `animate-preview-progress` utility (single line).
- `/data/projects/wp-component-editor/src/components/InactiveFieldsPanel.tsx` — Added stagger mechanism (lazy-useState map, per-row delay, `fill-mode-backwards`), `STAGGER_MAX_INDEX` constant, `data-slot="inactive-field-row"` for testing.
- `/data/projects/wp-component-editor/src/components/InactiveFieldsPanel.test.tsx` — Two new tests: capped increasing delays on first expand; no re-stagger on reorder + no stagger for post-mount rows.
- `/data/projects/wp-component-editor/src/components/ComponentList.tsx` — Same stagger mechanism as InactiveFieldsPanel, `STAGGER_MAX_INDEX` constant, `data-slot="component-list-item"` for testing.
- `/data/projects/wp-component-editor/src/components/ComponentList.test.tsx` — Two new tests: capped increasing delays on first render; no re-stagger on simulated reorder + no stagger for post-mount items.

`src/components/ui/accordion.tsx` was read but required **zero edits** — retune lands entirely through the `src/index.css` theme-var override.

---

## Deviations from Plan

### Deviation 1: PreviewPanel — Named `--animate-preview-progress` Theme Var Instead of Arbitrary-Value Fix

**Type**: implementation_approach

**Expected approach:** The prompt offered two mechanisms: `animate-[preview-progress_1s_var(--sek-ease-out)_infinite]` (arbitrary-value class) or a named `--animate-preview-progress` theme var. Pick whichever compiles.

**Reality required:** Chose the named `--animate-preview-progress` theme var despite both compiling cleanly.

**Why the deviation:** The reduced-motion loop-exemption block (Deviation 3, below) uses a `:not()` guard on the three loop surfaces. A Tailwind arbitrary-value class compiles to an escaped selector (`.animate-\[preview-progress_1s_var\(--sek-ease-out\)_infinite\]`) that is fragile to hand-author in a `:not()` guard and would silently break if the animation string is ever edited again. The named var (`animate-preview-progress`) decouples the selector from the animation definition — the selector is stable regardless of what the underlying keyframe/curve/duration values become.

**Properties:**
- `pre_approved: true` — The prompt explicitly said "pick the mechanism that compiles, document which." This is resolving a choice the prompt left open, using the downstream reduced-motion block's requirements as the tiebreaker.
- `budget_counted: false` — Design-time choice resolution, not scope expansion.

---

### Deviation 2: Stagger Guard — `useState` Lazy Initializer Instead of Ref-Based Pattern

**Type**: technical_constraint

**Expected approach:** The research file's stagger snippet and the prompt's Section 6 wording ("guard with a mounted/has-animated flag") implied a ref-based guard pattern (`const hasAnimatedRef = useRef(false); const shouldStagger = !hasAnimatedRef.current` read during render).

**Reality required:** Implemented a `useState` lazy initializer (the state's value is the `Map<id, cappedIndex>`, never mutated; the setter is never called).

**Why the deviation:** Reading `ref.current` during render violates this repo's `react-hooks/refs` lint rule (enforced project-wide, discovered via `npm run lint` on first attempt — 8 errors across the two files). This is a React-Compiler-safe-patterns rule already adopted by the codebase; the underlying guard REQUIREMENT (first-render-only, keyed correctly, no extra re-render) is fully satisfied by the `useState` lazy-initializer replacement, which runs the initializer exactly once (React guarantee) and never triggers a re-render (setter never called).

The id-keyed Map additionally solved a correctness question the ref/boolean pattern would have left ambiguous: a plain `shouldStagger` boolean, if applied by array `index`, would break under "reorder + simultaneous new-item" (the reordered item's delay would follow its NEW index, not its original). The id-keyed map is a superset guarantee.

**Properties:**
- `pre_approved: true` — Falls under `test-failures-never-out-of-scope`: the ref pattern conflicts with a repo-wide lint rule in force before this task started; the fix is in-scope.
- `budget_counted: false` — Lint compliance fix within the touched file, not a scope expansion.

---

### Deviation 3: Reduced-Motion Loop Exemption — `:not()` Guard Instead of `.sek-motion-loop` Marker Class

**Type**: implementation_approach

**Expected approach:** The prompt named both as acceptable ("Exempt loop surfaces via a named exemption (e.g. a `.sek-motion-loop` class or a `:not()` guard on the known loop selectors — pick the shape the research file recommends, document it)").

**Reality required:** Chose the `:not()` guard on existing utility-class selectors (`.animate-spin`, `.animate-pulse`, `.animate-preview-progress`) rather than a marker class.

**Why the deviation:** All three loop surfaces are stable, already-present Tailwind/tw-animate utility class names requiring zero consumer-file edits. A `.sek-motion-loop` marker would have required touching seven call sites across six files to add the marker class, with the risk that a future loop surface silently fails to opt in if its author doesn't know the convention. The `:not()` guard's failure mode is opposite and safer: any future surface using the same Tailwind primitives is automatically exempted without action, and only a genuinely NEW, non-Tailwind-primitive loop animation would need this block revisited.

**Properties:**
- `pre_approved: true` — The prompt explicitly left this as a documented choice ("pick the shape the research file recommends, document it"). This is resolving that choice using structural safety as the tiebreaker.
- `budget_counted: false` — Implementation selection within the reduced-motion block, not a scope expansion.

---

### Deviation 4: Sweep-1 Comment Self-Match, Fixed In Place

**Type**: technical_constraint

**Expected approach:** The sweep checks for the literal string `ease-in-out` across source files to verify the global eviction is complete.

**Reality required:** First sweep run surfaced three hits, all inside this task's own explanatory comments in `src/index.css` (describing the eviction using the literal word "ease-in-out"), not in any live CSS value. Reworded those comments to avoid the substring (e.g., "the approved global ease-in-out eviction" → "the approved global symmetric-curve-default eviction") and re-ran — clean.

**Why the deviation:** The sweep target (`ease-in-out` as a literal string) is broad enough to match explanatory prose that names the eviction it's verifying. This is the same self-match risk sba-5-1 documented for a different sweep (the mapping-block comment prose was trimmed to avoid self-matching). Sweep hygiene on the prose itself, not a scope change.

**Properties:**
- `pre_approved: true` — Sweep self-match hygiene, standard pattern.
- `budget_counted: false` — Comment reword, not a functionality change.

---

## Disposition Shifts

### Reinforced patterns

**`handoff-runtime-read` (weight 5)**: Step 0 re-read both `sba-5-1/handoffs/generator-result-1.md` and `sba-5-2/handoffs/generator-result-2.md` (highest iteration) in full before any edit, and cross-verified the live `src/index.css` against both — confirmed zero drift from the slot-mapping table and sba-5-2's selection addendum. The ease/animation addendum was appended immediately before the block's closing brace rather than at a prompt-assumed line number.

**`refactors-replace` (weight 4)**: The old `ease-in-out` arbitrary value on PreviewPanel's progress bar was replaced outright (no dual/fallback animation kept); the tw-animate default duration/ease fallbacks were overridden in place (not shadowed by a second parallel set); the global `--default-transition-timing-function` swap evicts the ease-in-out-family default for every unqualified `transition-*` utility at once.

**`test-failures-never-out-of-scope` (weight 5)**: The `react-hooks/refs` lint violation surfaced by the ref-based stagger guard was fixed in scope rather than suppressed. Full `type-check`/`lint`/`test` suite (131 files, 2053 tests) run clean at the end, not just the touched-file subset.

**`bundle-rebuild-precondition-for-typescript-regressions` (weight 5, prescribed)**: `npm run build:premium` and `npm run build:free` were both run after all source edits landed (twice: once after the theme-var addendum, once after final comment rewording + stagger implementation), producing fresh content-hashed bundles each time. Motion is only observable in the browser against these fresh bundles.

### New patterns

The stagger implementation shape (lazy-init Map guard, id keying, mount-time index capture, zero re-render on array changes) establishes a reusable pattern for any future "first-render-only, stable-across-reorder" guard need across React components. The pattern is stronger than the implied ref/boolean shape: it avoids a lint rule, guarantees id-based keying (not position-based), and is Observable by composition rather than by mutation side-effect.

---

## Assumption Log Audit

### A2: Slot remap + field edge suffices; no structural redesign needed

**Current Status:** Pending (partial evidence recorded; full validation deferred to Phase 5 completion)

**Evidence from this task:**
- Motion was successfully re-materialised across all interaction surfaces without requiring any structural redesign of components or layout.
- No new components added; no wrapper patterns introduced; no interaction-critical changes to dnd-kit.
- Browser verification (live agent-browser, CDP-backed reduced-motion emulation) confirmed motion transitions smoothly at the workhorse curve, reduced-motion collapse preserves event firing, and arrival stagger renders correctly without DOM restructuring.

**Override decision:** Motion work provides partial evidence supporting A2's validity — the motion can be applied as a re-materialisation (like-for-like substitution per Decisions Register item 7) without structural redesign. However, A2's full validation method is "Phase 5 browser review of the COMPLETE retheme," and this is the third of four Phase 5 tasks (sba-5-1, sba-5-2, sba-5-3, sba-5-4). Task sba-5-4 (field-edge treatment for metabox and config-editor pages) remains, and the Phase 5 review gate (sba-5-review) will audit the full constellation. Leaving A2 as Pending reflects this dependency and preserves the assumption for the comprehensive retheme validation.

---

## Lessons Applied

1. **`handoff-runtime-read`** (weight 5, prescribed): Re-read sba-5-1 and sba-5-2 handoffs in full before any edit; cross-verified live `src/index.css` against both to confirm no drift.

2. **`refactors-replace`** (weight 4, prescribed): Old arbitrary-value animation replaced outright; tw-animate fallback chains overridden in place; global default-transition-timing swap evicts ease-in-out for all unqualified transitions at once.

3. **`test-failures-never-out-of-scope`** (weight 5, universal): `react-hooks/refs` lint violation (from the initial ref-based stagger guard) was fixed in scope by switching to the `useState` lazy-initializer pattern. Full suite green (type-check, lint, test × 2053).

4. **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5, prescribed): Rebuilt both premium and free bundles (twice: after theme-var addendum, after final comment rewording + stagger implementation) to ensure fresh dist artefacts for browser evaluation.

5. **`schema-generation-invariant`** (weight 3, prescribed): `src/styles/tokens.generated.css` consumed read-only, never edited. Serves as immutable token layer for `@theme inline` mapping.

---

## Validations

- **Type-check**: PASS (npm run type-check)
- **Lint**: PASS (npm run lint) — fixed react-hooks/refs errors in scope
- **Tests**: PASS (2053 passing, no failures)
- **Build**: PASS (npm run build:premium, npm run build:free)
- **Browser**: PASS (agent-browser live site verification via CDP reduced-motion emulation)

---

## Next action

Phase 5 proceeds to sba-5-4 (field-edge treatment for metabox and config-editor pages). The motion layer is complete and verified; sba-5-4 will finalize the field-edge visual fidelity. After all four Phase 5 tasks complete, sba-5-review will gate the full retheme including A2 validation.

---
