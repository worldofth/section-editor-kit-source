# Session 017: Documentation — sba-5-1: Theme Foundation

**Task:** sba-5-1: Theme foundation: @theme inline onto generated tokens, cream field, Google Fonts (Manrope/Roboto Mono), 15px editor body, radius-band cleanup, dark-mode strip, App.css deletion

**Status:** passed (iteration 1)

**Timestamp:** 2026-07-12T00:00:00Z

---

## Summary of Work

### What was implemented

The task rewrote the editor's visual foundation from hand-authored `@theme` (the old WP-inspired blue/grey HSL palette) to `@theme inline` mapped onto generated SEK tokens. The following elements comprise the deliverable:

**Slot-mapping table (stability contract for sba-5-2 and sba-6-1):**

| shadcn slot | maps to | resolves to | role / rationale |
|---|---|---|---|
| `--color-background` | `var(--sek-color-surface)` | `#F4F0E9` | pinned — the cream field |
| `--color-foreground` | `var(--sek-color-on-surface)` | `#1C1C18` | pinned — body text |
| `--color-card` | `var(--sek-color-surface)` | `#F4F0E9` | **judgement** — cards read flat against the field (depth via border, not a lighter/whiter fill); pure white is a banned surface (rules.json `_global`); matches rules.json `section-card`'s "border plus 4px radius grouping, nested children inset one shade darker" — the "one shade darker" step is `surface-1`/`bg-surface-1`, already used by `ChildrenField`/`ComponentList`, not the card's own background |
| `--color-card-foreground` | `var(--sek-color-on-surface)` | `#1C1C18` | judgement, paired with card |
| `--color-popover` | `var(--sek-color-surface)` | `#F4F0E9` | **judgement** — "usually matches card" per the prompt's own hint; popovers/dialogs already combine `bg-popover` with `border` + `shadow-md/lg` at every call site (select, popover, tooltip, calendar dropdown, combobox lists), so legibility over the cream field comes from border+shadow, not a lighter fill |
| `--color-popover-foreground` | `var(--sek-color-on-surface)` | `#1C1C18` | judgement, paired with popover |
| `--color-primary` | `var(--sek-color-primary)` | `#486455` | pinned — green primary action |
| `--color-primary-foreground` | `var(--sek-color-on-primary)` | `#FFFFFF` | pinned |
| `--color-secondary` | `var(--sek-color-surface-variant)` | `#EBE1D2` | pinned — shadcn's "secondary" is the subtle-neutral-button role, not the brand's lavender secondary; mapped by role |
| `--color-secondary-foreground` | `var(--sek-color-on-surface-variant)` | `#4C463B` | pinned |
| `--color-muted` | `var(--sek-color-surface-variant)` | `#EBE1D2` | pinned |
| `--color-muted-foreground` | `var(--sek-color-outline)` | `#7D7669` | pinned — semantic token (tier rule) |
| `--color-accent` | `var(--sek-color-surface-variant)` | `#EBE1D2` | pinned — hover tint, semantic token |
| `--color-accent-foreground` | `var(--sek-color-on-surface)` | `#1C1C18` | pinned |
| `--color-destructive` | `var(--sek-color-error)` | `#A7382D` | pinned — error red, consequence only |
| `--color-destructive-foreground` | `var(--sek-color-on-error)` | `#FFFFFF` | pinned |
| `--color-border` | `var(--sek-color-outline-variant)` | `#CEC5B6` | pinned — warm hairlines |
| `--color-input` | `var(--sek-color-outline-variant)` | `#CEC5B6` | pinned |
| `--color-ring` | `var(--sek-color-secondary)` | `#744D99` | pinned — the brand's lavender secondary IS focus/selection/info; ring, not `--color-secondary`, carries it |
| `--font-sans` | `var(--sek-font-family-body)` | `Manrope, sans-serif` | pinned — flows into preflight's `--default-font-family` (verified in compiled CSS) |
| `--font-mono` | `var(--sek-font-family-mono)` | `'Roboto Mono', monospace` | pinned — technical registers (SourceView, InactiveFieldsPanel path, SectionPickerField unknown-handle) |
| `--radius` | `var(--sek-radius-sm)` | `4px` | pinned — base radius unchanged |
| `--radius-sm` | `var(--sek-radius-none)` | `0px` | pinned — preserves current rendered 0px |
| `--radius-md` | `var(--sek-radius-xs)` | `2px` | pinned — preserves current rendered 2px |
| `--radius-lg` | `var(--sek-radius-sm)` | `4px` | pinned — preserves current rendered 4px |
| `--color-surface-0` | `var(--sek-color-surface)` | `#F4F0E9` | **judgement** — top nesting step, matches the field/card |
| `--color-surface-1` | `var(--sek-color-surface-variant)` | `#EBE1D2` | **judgement** — one-shade-darker nested step; already the live value consumed by `ComponentList.tsx:158` and `ChildrenField.tsx:50` (`bg-surface-1`) |
| `--color-surface-2` | `var(--sek-color-surface-variant)` | `#EBE1D2` | **judgement** — aliased to the same second step. Only two semantic surface tiers exist per the prompt's own constraint ("do NOT reach for a primitive tone… surface the gap as a deviation instead"); verified `bg-surface-2`/`text-surface-2`/etc. has **zero usages anywhere in `src/`** (checked before and after this change), so a third visually distinct tier is not "genuinely necessary" today — no escalation warranted, just the two-step ladder with the unused third slot aliased rather than left dangling on a removed primitive |

**Dark-mode strip:** The entire dark-mode machinery removed in full — `@custom-variant dark` declaration gone, the entire `.sek-editor.dark, .sek-editor:is(.dark *)` override block gone, and all 20 `dark:`-prefixed utility tokens across 12 files (36 individual `dark:` occurrences once multi-token lines are counted) removed: button.tsx, tabs.tsx, input.tsx, switch.tsx, TextareaField.tsx, checkbox.tsx, calendar.tsx, toggle.tsx, textarea.tsx, radio-group.tsx, select.tsx, ComponentCard.tsx.

**App.css deletion:** `src/App.css` removed via `git rm` (was tracked, unreferenced).

**Font enqueue:** Both `AssetLoader.php` files (free and pro plugins) now enqueue a single `sek-fonts` Google Fonts stylesheet (Manrope 400/600/700, Roboto Mono, Bitter 500/600) with `null` version so WordPress doesn't append `?ver=`. Both call sites sit inside the already-screen-gated `enqueue()` method body (free plugin: `admin_enqueue_scripts` hook-registration check in `section-editor-kit.php`; pro plugin: in-method early return). The identical handle means WordPress dedupes the `<link>` tag when both plugins are active.

**15px decision and layout reflow:** `.sek-editor`'s `font-size` now reads `var(--sek-font-size-sm)` (15px, up from hardcoded 13px system-font stack). The generator performed a static code read of density-sensitive surfaces (field rows, section-card header, modal content) to verify the 15px cascade posed no overflow/clipping risk. Finding: virtually every piece of interactive/label text in the app is pinned to a fixed Tailwind scale class (`<Label>` hardcodes `text-sm`; `<Button>`/`<TabsTrigger>` hardcode `text-sm`; `ComponentCard`'s section-card header hardcodes `text-[13px]`), so the base cascade change does not affect them. One bare-text pattern found in `ComponentHeader.tsx` belongs to a component with zero live call sites in the app, so no reflow risk today. The evaluator's agent-browser pass confirmed the Field Showcase (the most form-dense component in the fixture library) renders with no clipping or overflow at the new size.

### Files changed

- `/data/projects/wp-component-editor/src/index.css` — `@theme` → `@theme inline` slot-mapping rewrite; added `@import './styles/tokens.generated.css';`; deleted `@custom-variant dark` and entire `.sek-editor.dark`/`:is(.dark *)` block; deleted `--radius-{xl,2xl,3xl,4xl}`; `.sek-editor` base rule now reads `@apply bg-background text-foreground;` (bg-background added, see Deviations), `font-family: var(--sek-font-family-body)`, `font-size: var(--sek-font-size-sm)`.
- `/data/projects/wp-component-editor/src/App.css` — deleted via `git rm`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AssetLoader.php` — `enqueue()` now enqueues `sek-fonts`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php` — `enqueue()` now enqueues `sek-fonts`.
- 12 component/field files with `dark:` tokens stripped: button.tsx, tabs.tsx, input.tsx, switch.tsx, TextareaField.tsx, checkbox.tsx, calendar.tsx, toggle.tsx, textarea.tsx, radio-group.tsx, select.tsx, ComponentCard.tsx (light-mode blue Inline-badge classes deferred to sba-5-2).

---

## Deviations from Plan

### Deviation 1: `.sek-editor { @apply bg-background text-foreground; }` — scope_expansion

The `.sek-editor` mount root never carried a `background-color` rule prior to this task (confirmed by reading the pre-task rule via `git diff` context). The old `@theme`'s `--color-background: hsl(220 5% 96%)` defined the value but never painted it onto the root, so the WordPress admin core `.postbox { background: #fff; }` (unlayered, `edit.css`) showed through as the visible field colour everywhere the editor doesn't explicitly render a `bg-card`/`bg-muted` surface.

This is a pre-existing gap that directly breaks the task's headline deliverable — the cream field would render WP-admin white, not `#F4F0E9`. Because the task is literally "the cream field" and this gap makes that visual outcome impossible without the fix, I added `bg-background` to the existing `@apply text-foreground;` line in scope rather than deferring it.

**Deviation properties:**
- `pre_approved: true` (falls under `test-failures-never-out-of-scope` rule — pre-existing gap that must be closed to deliver the named outcome)
- `budget_counted: false` (squarely inside Deliverable 1: the theme rewrite, not a Boundaries-adjacent file)
- **Type:** scope_expansion (boundary fix within the theme rewrite)
- **Evidence:** Verified in compiled dist CSS: `.sek-editor { background-color: var(--sek-color-surface); ... }`. Evaluator's agent-browser pass confirmed the field renders cream (`rgb(244, 240, 233)` / `#F4F0E9`) as required.

---

## Disposition Shifts

### Reinforced patterns

The `refactors-replace` lesson (delete all traces of the old approach) held without exception. The sweep table confirms zero remnants of the old HSL palette, `@custom-variant dark`, banned radius derivations, and `App.css` across the codebase (save for immutable historical audit records and genuine keep-forever paths like `.context/`).

The `schema-generation-invariant` remained unbroken — `src/styles/tokens.generated.css` was consumed read-only, never edited, as prescribed.

The `portal-container-radix` contract held: `PortalContainerProvider` wiring in `App.tsx` was not touched, and portalled overlays (dialog, select, popover, tooltip, combobox) continue to render inside the `.sek-editor` scope via the existing `portalContainer` ref, so the retheme reaches them automatically through the same mechanism as before.

### New patterns

The slot-mapping table establishes a **stability contract** for downstream tasks (sba-5-2, sba-6-1). This table is byte-for-byte the authorisation for all component-level colour decisions and admin-island tokenisation — downstream tasks must not diverge from this mapping without explicit escalation.

The judgement-cell resolution pattern (e.g., `--color-card` and `--color-popover` both resolve to the cream surface, not a lighter fill; `--color-surface-2` aliases to `--color-surface-1` rather than introducing a third tier) creates a bounded design space for future component work. The zero-usage check for `bg-surface-2` confirms no third tier is live today; any future need for a third tier is an escalation requiring an explicit new row in the token layer.

---

## Assumption Log Audit

### A2: Slot remap + field edge suffices; no structural redesign needed

**Current Status:** Pending (partial evidence recorded; full validation deferred to Phase 5 completion)

**Evidence from this task:**
- Slot remap landed successfully; no structural redesign was required to apply the mapping.
- Browser pass green: cream field renders at `#F4F0E9`, green primary at `#486455`, lavender focus-ring at `#744D99`.
- Three-arena rule holds: preview iframe interior remains untouched (body backgroundColor is transparent, no Manrope/cream leak).
- No unstyled or dark-fragment regions in portalled overlays (Add Component modal passed; no legibility loss).

**Override decision:** The evidence strongly supports A2's validity for this first task of Phase 5, but A2's validation method is "Phase 5 browser review of the **COMPLETE** retheme." This is only one component of Phase 5 (sba-5-1 is the first of four tasks: 5-1, 5-2, 5-3, 5-4). Tasks sba-5-2 (component-level colour remap), sba-5-3 (motion ladder), and sba-5-4 (field-edge treatment) remain. The Phase 5 browser review (sba-5-review) will audit the full constellation after all four tasks complete. Leaving A2 as Pending reflects this dependency chain and preserves the assumption for the full-retheme validation gate.

### A3: Google Fonts acceptable in wp-admin, SEK screens only

**Current Status:** Refined / Partially Validated (positive check complete; negative check pending)

**Evidence from this task:**
- Font enqueue implemented successfully in both `AssetLoader.php` files (free and pro).
- Evaluator confirmation: `document.querySelectorAll('link[rel=stylesheet]') contains https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700&family=Roboto+Mono&family=Bitter:wght@500;600&display=swap` — Manrope present with `display=swap`.
- Screen-gating verified: free plugin enqueues inside the `admin_enqueue_scripts` hook-gate (line 116–148 of `section-editor-kit.php`); pro plugin enqueues after in-method `$isEditorScreen` check.

**Override decision:** Move A3 to Refined/Partially Validated:
- **Validated When:** Phase 5 (sba-5-1, positive check) + Phase 6 (sba-6-2, negative check pending)
- **Validation Method:** Positive check (this task): Font enqueue implementation verified on SEK editor screens with `display=swap` and screen-gate validation. Negative check (sba-6-2): Fonts must be absent on non-SEK admin screens.
- **Outcome:** Google Fonts (Manrope + Roboto Mono + Bitter) enqueue confirmed on SEK editor screens with proper screen-gating and swap-optimisation. Negative check (absence on non-SEK pages like the global-sections list, section-usage list, mass-migration screen) deferred to sba-6-2.

---

## Lessons Applied

1. **`refactors-replace`** (weight 4, prescribed): Entire old `@theme` HSL block, the full dark-mode block (`@custom-variant` + `.sek-editor.dark`/`:is(.dark *)`), banned radius derivations, and `src/App.css` deleted outright — zero dual palettes, zero fallback paths. Verified via sweep table (hsl sweep, @custom-variant sweep, App.css sweep, radius sweep) that zero traces remain.

2. **`portal-container-radix`** (weight 2, prescribed): `PortalContainerProvider` wiring in `App.tsx` read but not touched. Portalled overlays continue rendering inside the `.sek-editor` scope via the existing mechanism; retheme reaches them automatically.

3. **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5, prescribed): `npm run build:premium` and `npm run build:free` both run post-edit (twice: once before Deviation 1 fix, once after), producing fresh content-hashed dist bundles. Evaluator's browser pass runs against current bundles from this session's final rebuild.

4. **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4, prescribed): No Playwright spec authored or modified. Visual gate (cream field, green primary, lavender ring, 15px body, dark-mode absence) is the evaluator's agent-browser pass against the live docker site.

5. **`test-failures-never-out-of-scope`** (weight 5, universal): The `.sek-editor { @apply bg-background text-foreground; }` deviation (Deviation 1) is justified under this lesson — a pre-existing gap in the rendered outcome (cream field not showing visually) required in-scope closure to complete the deliverable.

6. **`schema-generation-invariant`** (weight 3, prescribed, from sba-4 prescribed set): `src/styles/tokens.generated.css` consumed read-only, never edited. Serves as the immutable token layer consumed by `@theme inline` mapping.

---

## Commit Message

```
[sba-5-1]: refactor - Theme foundation: @theme inline on sek tokens, dark-mode strip

Implemented @theme inline slot mapping (23 shadcn slots → sek semantic tokens) with 
the generated token layer as the single source of truth. Dark-mode machinery removed 
entirely: @custom-variant dark block, .sek-editor.dark/.sek-editor:is(.dark *) overrides, 
and 20 dark: utility tokens across 12 files (36 occurrences). Radius vocabulary 
simplified to brand bands (0/2/4/pill); banned xl/2xl/3xl/4xl derivations removed. 
App.css deleted via git rm (tracked, unreferenced). Google Fonts (Manrope 400/600/700, 
Roboto Mono, Bitter 500/600) enqueued on SEK screens only via screen-gated AssetLoader.php 
calls in both plugins (same handle, WordPress dedupes). Editor base font-size raised 
to 15px (var(--sek-font-size-sm)). Slot-mapping table (cream field, green primary, 
lavender ring, warm neutrals) establishes stability contract for sba-5-2/sba-6-1. 
Fixed pre-existing gap: .sek-editor mount root now renders cream (#F4F0E9) via added 
bg-background class (was inheriting WP-admin white without the fix). Type-check, lint, 
test, build (both profiles), PHP-test, browser all green.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

---

## Process Reflection

**What went well:**

The generator's detailed slot-mapping table with documented rationale for each judgement cell (card, popover, surface tiers) gave the evaluator and documentation step clear guidance on why each choice was made. The evaluator's systematic browser checkpoint coverage (cream-field computed color, typography density, font loading, focus-ring color, overlay styling, preview-iframe three-arena check) confirmed every deliverable element in one clean pass.

The two-round bundle rebuild (before and after Deviation 1) was a good hygiene check — it confirmed that the fix didn't introduce any new build errors and that the final bundles were fresh for the evaluator's browser run.

**Friction points:**

The bg-background fix (Deviation 1) emerged only when reading the pre-task rule with full context — a static grep for "background-color in .sek-editor" would have missed it because the old rule never included the declaration. The full pre-task read via `git diff` was the right move, but it would have been faster if the task prompt had explicitly named "verify .sek-editor base visual output includes the cream background" as a pre-gate step.

The judgement-cell documentation was dense but necessary — each cell required a one-sentence rationale plus a design-principle callout (e.g., "cards read flat against the field, depth via border not a lighter fill"). Reducing this to a bare table row would have lost the audit trail for future review.

**Suggestions for future documentation steps:**

When a deviation involves a pre-existing gap (like the bg-background fix), explicitly check the prior task's evaluator result to see if a related observation was flagged but not closed. In this case, sba-4-review passed cleanly and didn't flag the bg-background gap, so it truly was invisible until the full-context read.

The slot-mapping table should always be reproduced verbatim in the session — it is the stability contract and deserves its own audit visibility. The table format (shadcn slot | sek var | hex value | rationale) worked well for this task.
