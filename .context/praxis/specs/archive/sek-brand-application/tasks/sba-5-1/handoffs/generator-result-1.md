# Generator Result — sba-5-1: Theme Foundation

## What was implemented

`src/index.css`'s hand-authored `@theme` block (the old WP-inspired blue/grey HSL palette) is gone, replaced by an `@theme inline` block that maps every shadcn semantic slot onto a `var(--sek-*)` reference into the generated token layer (`src/styles/tokens.generated.css`, imported at the top of the file as the first import, plain unlayered `:root` vars). `@theme inline` is required — verified in the compiled dist CSS that utilities resolve with a single indirection straight to `var(--sek-color-*)` rather than double-indirecting through `var(--color-*)`, exactly as the token-pipeline research predicted for the nested `.sek-editor` scope.

The dark-mode machinery is removed in full: the `@custom-variant dark` declaration, the entire `.sek-editor.dark, .sek-editor:is(.dark *)` override block, and all 20 `dark:`-prefixed utility tokens across the 12 files the task-creation audit named (36 individual `dark:` occurrences once multi-token lines are counted). `color-scheme: light` is kept. `src/App.css` (verified unreferenced, git-tracked) is removed via `git rm`.

The radius vocabulary is deleted down to the brand's 0/2/4/pill band: the `--radius-xl/2xl/3xl/4xl` calc-derived slots (zero usages, confirmed by the pre-task audit and re-confirmed here) are gone, and `--radius`/`--radius-sm`/`--radius-md`/`--radius-lg` now resolve directly onto `--sek-radius-{sm,none,xs,sm}` per the pinned table — rendered pixel values are unchanged from the old calc ramp (0/2/4/4px).

Fonts: both `AssetLoader.php`'s `enqueue()` methods now enqueue a single `sek-fonts` Google Fonts stylesheet (Manrope 400/600/700, Roboto Mono, Bitter 500/600 — Bitter rides along for Phase 6's PHP admin titles, unused in-app) with `null` version so WP doesn't append `?ver=`. Both call sites sit inside the already-screen-gated `enqueue()` method body (free plugin's gate is the `admin_enqueue_scripts` hook-registration check in `section-editor-kit.php`; pro plugin's gate is its own in-method early return) — no new gate was added, and the identical handle means WordPress dedupes the `<link>` tag when both plugins are active. `.sek-editor`'s `font-family` now reads `var(--sek-font-family-body)` and `font-size` reads `var(--sek-font-size-sm)` (15px, up from the hardcoded 13px system-font stack). Verified in the compiled CSS that Tailwind's preflight auto-derives `--default-font-family`/`--default-mono-font-family` from `--font-sans`/`--font-mono` without any change to `preflight.css` — the flow-through the prompt anticipated held.

**Deviation beyond the prompt's named deliverables** (see Deviations below): `.sek-editor` itself carried no `background-color` rule before or after the mechanical mapping — the cream field was defined in the token layer but never painted onto the mount root, so the WP-admin `.postbox { background: #fff }` ancestor would have shown through everywhere the editor doesn't explicitly paint `bg-card`/`bg-muted`. Added `bg-background` to the `.sek-editor` base rule's existing `@apply` so the field's headline visual result — a cream, not white, working surface — actually renders.

### Final slot-mapping table (stability contract for sba-5-2 / sba-6-1)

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

## Files changed

- `/data/projects/wp-component-editor/src/index.css` — `@theme` → `@theme inline` slot-mapping rewrite (table above); added `@import './styles/tokens.generated.css';`; deleted `@custom-variant dark` and the entire `.sek-editor.dark`/`:is(.dark *)` block; deleted `--radius-{xl,2xl,3xl,4xl}`; `.sek-editor` base rule now reads `@apply bg-background text-foreground;` (bg-background added, see Deviations), `font-family: var(--sek-font-family-body)`, `font-size: var(--sek-font-size-sm)`; `preview-progress` keyframes, `.sek-editor * { @apply border-border outline-ring/50; }`, the `@source not` lines, the three-part scope structure, and the trailing `wp-overrides.css` import are byte-identical to before.
- `/data/projects/wp-component-editor/src/App.css` — deleted via `git rm` (tracked, unreferenced).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AssetLoader.php` — `enqueue()` now enqueues `sek-fonts` (Google Fonts, Manrope/Roboto Mono/Bitter) alongside the existing bundle enqueue.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php` — `enqueue()` now enqueues the same `sek-fonts` handle, placed after the existing early-return screen gate and the CSS-enqueue loop.
- `/data/projects/wp-component-editor/src/components/ui/button.tsx` — stripped 4 `dark:` tokens across 4 class-string lines (default/destructive/outline/ghost variants + the shared aria-invalid ring line); no other change.
- `/data/projects/wp-component-editor/src/components/ui/tabs.tsx` — stripped `dark:` tokens across 3 lines (trigger text color, line-variant active-state border/bg, active-state text/border/bg).
- `/data/projects/wp-component-editor/src/components/ui/input.tsx` — stripped `dark:bg-input/30` and `dark:aria-invalid:ring-destructive/40`.
- `/data/projects/wp-component-editor/src/components/ui/switch.tsx` — stripped `dark:data-[state=unchecked]:bg-input/80` (root) and 2 tokens on the thumb.
- `/data/projects/wp-component-editor/src/components/fields/TextareaField.tsx` — stripped `dark:text-orange-400` and `dark:bg-orange-900/30` from the character-count over-limit styling.
- `/data/projects/wp-component-editor/src/components/ui/checkbox.tsx` — stripped 3 `dark:` tokens from the single class-string line.
- `/data/projects/wp-component-editor/src/components/ui/calendar.tsx` — stripped `dark:hover:text-accent-foreground` from the day-button class string.
- `/data/projects/wp-component-editor/src/components/ui/toggle.tsx` — stripped `dark:aria-invalid:ring-destructive/40`.
- `/data/projects/wp-component-editor/src/components/ui/textarea.tsx` — stripped `dark:aria-invalid:ring-destructive/40` and `dark:bg-input/30`.
- `/data/projects/wp-component-editor/src/components/ui/radio-group.tsx` — stripped `dark:aria-invalid:ring-destructive/40` and `dark:bg-input/30`.
- `/data/projects/wp-component-editor/src/components/ui/select.tsx` — stripped `dark:aria-invalid:ring-destructive/40`, `dark:bg-input/30`, `dark:hover:bg-input/50` from the trigger class string.
- `/data/projects/wp-component-editor/src/components/ComponentCard.tsx` — stripped `dark:border-blue-400/40 dark:bg-blue-950/50 dark:text-blue-300` from the Inline badge; the light-mode blue classes (`border-blue-400/60 bg-blue-50 text-blue-700`) are untouched, per the prompt's instruction (sba-5-2 retokens them).

## Sweep table

| Sweep | Command | Result |
|---|---|---|
| `dark:` in `.tsx` | `rg -n 'dark:' src --glob '*.tsx'` | exit=1, zero hits |
| `@custom-variant` | `rg -F '@custom-variant' src/index.css` | exit=1, zero hits |
| banned radius derivations | `rg -n 'radius-(xl\|2xl\|3xl\|4xl)' src/` | exit=1, zero hits |
| old HSL palette | `rg -n 'hsl\(' src/index.css` | exit=1, zero hits |
| `App.css` reference | `rg -n "App\.css" src/` | exit=1, zero hits |
| tokens import | `rg -F 'tokens.generated.css' src/index.css` | exit=0, exactly one hit (trimmed the mapping-block comment prose so it doesn't self-match) |
| `@theme inline` | `rg -F '@theme inline' src/index.css` | exit=0, exactly one hit |
| `sek-fonts` in both `AssetLoader.php` files | `rg -F 'sek-fonts' <free> <pro>` | exit=0, one hit each file |
| `.dark` class toggling in JS/TS | `rg -n "'\.dark'\|classList.*dark\|setTheme\|matchMedia.*dark" src --glob '*.tsx' --glob '*.ts'` | zero hits — confirms no runtime code ever toggled `.dark` (consistent with the research doc), so the strip has no dangling caller |
| `rounded-(xl\|2xl\|3xl\|4xl)` in `src/` | re-run of the pre-task audit | zero hits (unchanged) |
| `bg-surface-2` / any `-surface-2` utility usage | `rg -n 'surface-2' src/` (excluding `index.css` itself) | zero hits, both before and after this change — grounds the surface-2 judgement-cell aliasing decision above |

## Deviations

1. **`.sek-editor { @apply bg-background text-foreground; }`** — added `bg-background` to the existing `@apply text-foreground;` line. Before this change, `.sek-editor` (the literal mount-root `<div>` emitted by `MetaBox.php`/`AdminPages.php`) never set its own `background-color` at any point in the file's history — the old `@theme`'s `--color-background: hsl(220 5% 96%)` was defined but never painted onto the editor root, so the WP-admin core `.postbox { background: #fff; }` (unlayered, `edit.css`) showed through as the visible field colour everywhere the editor doesn't explicitly render a `bg-card`/`bg-muted` surface. This is a pre-existing gap (confirmed by reading the pre-task `.sek-editor` rule — it never had a background declaration), not a regression introduced by the mapping. Because the task's headline deliverable is literally "the cream field" and this gap directly breaks that visual outcome (the field would render WP-admin white, not `#F4F0E9`, in the evaluator's agent-browser pass), I fixed it in scope rather than deferring it. Verified in the compiled dist CSS: `.sek-editor { background-color: var(--sek-color-surface); ... }`. Per `test-failures-never-out-of-scope`: `pre_approved: true`, `budget_counted: false` — this is squarely inside Deliverable 1 (the theme rewrite), not a Boundaries-adjacent file.
2. **Judgement cells** (`--color-card`/`--color-card-foreground`, `--color-popover`/`--color-popover-foreground`, `--color-surface-0/1/2`) — resolved as documented in the slot-mapping table above; no candidate outside the prompt's own candidate lists was used. The `surface-2` alias-to-`surface-variant` (rather than a fresh third tone) is the one judgement call the prompt flagged as needing explicit escalation if a third tier proved "genuinely necessary" — it did not (zero live usages of any `-surface-2` utility), so no escalation is raised; the two-step ladder with a harmless alias is the resolution.
3. **Layout sanity pass (13px → 15px reflow)**: reasoned through the density-sensitive surfaces named in the prompt (field rows, section-card header, modal content) by reading the actual class strings rather than eyeballing a browser render (browser verification is the evaluator's job per the manifest's phase-review customisation). Findings: virtually every piece of interactive/label text in the app is pinned to a fixed Tailwind scale class (`<Label>` hardcodes `text-sm`; `<Button>`/`<TabsTrigger>` hardcode `text-sm`; `ComponentCard`'s section-card header hardcodes `text-[13px]` directly, unaffected by the base cascade change) rather than inheriting `.sek-editor`'s base font-size. The one bare-text pattern found (`ComponentHeader.tsx`'s `<span className="flex-1 text-left font-medium">{config.label}</span>`, no explicit size) belongs to a component with **zero live call sites** (`rg -n "ComponentHeader" src/ --glob '*.tsx'` outside its own file/test returns nothing) — it is not mounted anywhere, so it carries no reflow risk today. No overflow/clipping fix was needed from this pass; the evaluator's agent-browser pass against the docker site remains the arbiter for anything this static read could miss.

## Coordination notes

`src/index.css`'s slot-mapping table above is the stability contract sba-5-2 (component-level colour classes) and sba-6-1 build on verbatim, per the task prompt. No sibling task's deliverable file was touched. The `--sek-*` token layer itself (`src/styles/tokens.generated.css`) was consumed read-only, never edited, per `schema-generation-invariant`.

## Lessons applied

- **`refactors-replace`** (prescribed, weight 4): the old `@theme` HSL block, the entire dark-mode block (`@custom-variant` + `.sek-editor.dark`/`:is(.dark *)`), the banned radius derivations, and `src/App.css` are all deleted outright — no dual palette, no commented-out HSL values "for reference," no `.dark`-class fallback path. Verified via the sweep table (`hsl(` sweep, `@custom-variant` sweep, `App.css` sweep, radius sweep) that zero traces of the old approach remain.
- **`portal-container-radix`** (prescribed, weight 2): `PortalContainerProvider` wiring in `App.tsx` was read but not touched — no `container={document.body}` regression introduced. Portalled overlays (dialog, select, popover, tooltip, combobox, multi-select) all continue to render inside the `.sek-editor` scope via the existing `portalContainer` ref, so the retheme reaches them automatically through the same mechanism as before; nothing in this task's diff changes that wiring.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (prescribed, weight 5): explicitly noting for the evaluator — `npm run build:premium` and `npm run build:free` were both run after all source edits landed (twice, once before and once after the `bg-background` deviation fix) as this task's Boundaries-sanctioned smoke check, and both produced fresh content-hashed `dist/assets/main-*.{js,css}` bundles. Any browser observation the evaluator performs must rebuild both profiles first (or trust the bundles left in `dist/` from this session's final rebuild) — a stale bundle from before this session would show none of these changes.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (prescribed, weight 4): no Playwright spec was authored or modified in this task. The visual gate (cream field, green primary, lavender ring, 15px body, dark-mode absence) is the evaluator's agent-browser pass against the live docker site, per the manifest's phase-review customisation note.

## Boundaries confirmation

`npm run build:premium` and `npm run build:free` both completed successfully (`tsc -b && vite build`, no errors) as the Boundaries-sanctioned smoke check — full type-check/lint/test/build validation is the evaluator's job, not run here beyond this smoke check. `git status --short` shows exactly the files enumerated above (12 `.tsx`/`.php`/`.css` edits, one `D  src/App.css`); no `dist/` artefacts are tracked (both plugins' `dist/` directories are gitignored) and no git commit was made.
