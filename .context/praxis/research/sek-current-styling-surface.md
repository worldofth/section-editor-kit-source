# Research: current styling surface (pre-SEK retheme)

Produced during `sek-brand-application` spec creation (2026-07-09) by a codebase exploration agent. Values are a snapshot; verify at task time.

## Tailwind setup, tokens, scoping

Tailwind v4 (`tailwindcss ^4.1.18`, `@tailwindcss/vite`), CSS-first — no tailwind.config for the editor. `components.json`: `"css": "src/index.css"`, `cssVariables: true`, style "new-york", baseColor "neutral". Main entry `src/index.css`: layer order `@layer theme, base, components, utilities;`, imports `tailwindcss/theme.css`, `./css/preflight.css`, `tw-animate-css`, `shadcn/tailwind.css`.

Tokens live in an `@theme` block in `src/index.css` (lines 18-54, snapshot):
- `--color-background: hsl(220 5% 96%)` (cool grey — not cream), `--color-foreground: hsl(210 10% 14%)`
- `--color-card`/`--color-popover: hsl(0 0% 100%)` (pure white)
- `--color-primary: hsl(210 79% 42%)` (BLUE), `--color-ring` same blue
- `--color-secondary`/`--color-muted: hsl(220 5% 93%)`, `--color-accent: hsl(220 5% 90%)`
- `--color-destructive: hsl(0 65% 51%)`; `--color-border`/`--color-input: hsl(220 5% 83%)`
- `--radius: 0.25rem` (4px — NOT shadcn's default 0.625rem). Derived: `--radius-sm`=0, `--radius-md`=2px, `--radius-lg`=4px, `--radius-xl`=8px, `--radius-2xl`=12px, `--radius-3xl`=16px, `--radius-4xl`=20px (xl+ sit in the banned 6-16px band — audit/remove usages and definitions)
- Extra surfaces `--color-surface-0: #fff`, `--surface-1/2`

Scoping is three-part: (1) `.cf-section-editor { @tailwind utilities; }` (index.css:5-7); (2) scoped preflight — entire reset wrapped in `.cf-section-editor` (`src/css/preflight.css`, layer(base)); (3) `src/css/wp-overrides.css` imported UNLAYERED last (index.css:109) to beat WP's unlayered common.css — h1-h6 reset, input reset, `:focus` outline/box-shadow kill, split-layout width breakout via `:has(.cf-section-editor--preview-active)`. Base element rules at index.css:56-95: system font stack, `font-size: 13px`, `color-scheme: light`, and `.cf-section-editor * { @apply border-border outline-ring/50; }` (paints blue outline default on every element).

## shadcn/ui inventory

`src/components/ui/`: accordion, button, calendar, checkbox, combobox-select, dialog, input, label, multi-select, popover, radio-group, search-combobox (+test), select, skeleton, slider, sonner (+test), switch, tabs, textarea, time-picker, toggle-group, toggle, tooltip. Stock new-york style; Radix via unified `radix-ui` package; animations from **tw-animate-css** (NOT tailwindcss-animate).

Key current values: button `rounded-md` (2px) + `bg-primary` blue + `focus-visible:ring-ring/50 ring-[3px]` blue; input `rounded-md`, `selection:bg-primary` (BLUE TEXT SELECTION — brand wants lavender), blue 3px focus ring; dialog content `rounded-lg` (4px), overlay `bg-black/50`, `animate-in fade-in-0 zoom-in-95 duration-200`; accordion trigger `rounded-md`, content `animate-accordion-down/up`, chevron `transition-transform duration-200`; select item `rounded-sm` (0px), content slide/fade/zoom animate-in; tabs list `rounded-lg`, trigger `rounded-md`; switch `rounded-full` (pill ok), `data-[state=checked]:bg-primary` blue; checkbox `rounded-[4px]` hardcoded (ok), blue checked; slider thumb `bg-white` hardcoded.

Radius verdict: base 4px means common classes already land on brand vocabulary (sm→0, md→2, lg→4, full→pill). Only xl+ derivations violate.

## PortalContainerProvider

`src/contexts/PortalContainerContext.tsx`; `App.tsx:176,191-192` passes the app's outer `<div ref={setPortalContainer} className="text-foreground">` (inside `.cf-section-editor__root`) as the container. dialog/select/tooltip/popover/combobox/multi-select all pass `container={portalContainer}` — portals render INSIDE the scope, so a scoped retheme reaches them automatically.

## Hardcoded colours outside the token block

- `src/App.css` — legacy Vite starter (logo spin, #646cff) — apparently unused; DELETE (verify).
- `ColorField.tsx` — swatch fallback `#e5e7eb` (line 70), `color:'white'` + drop-shadow (111), defaults `#000000` (124,131) — the empty-state swatch/defaults are brand chrome; the picker itself is user data.
- `ComponentCard.tsx:184` — "Inline" badge `border-blue-400/60 bg-blue-50 text-blue-700` + dark: variants — hardcoded blue, must move to tokens.
- Admin islands (`src/admin/**`, rendered OUTSIDE `.cf-section-editor` scope): `mass-migration.css` (#f0f6fc/#bdd7f0/#1d4ed8 info, #fff5f5/#f5c6c6/#c53030 error, #888, #e0e0e0, #fff), `MassMigrationPage.tsx` (#f0f0f1, #c3c4c7, #50575e, #646970, #888), `MassMigrationPendingChangeList.tsx` (#d63638, #00a32a, #888), `ScopeHandleSelect.tsx` (#d63638, #646970), `SectionUsageList.tsx` (#888) — WP-admin palette hexes; islands need a scope wrapper + tokenisation.
- `ui/slider.tsx:54` thumb `bg-white`; `GalleryField.tsx:164` `bg-black/60 text-white`.
- PHP error placeholders `#e53e3e` (SectionRenderService.php, PreviewController.php) — dev/error chrome.

## Fonts

Editor: explicit system stack at index.css:58, `font-size: 13px`. No @font-face, no font imports, no Manrope/Bitter/Roboto Mono anywhere. PHP admin pages: plain WP admin markup (wp-heading-inline, wp-list-table, form-table, button-primary, notice), no custom font CSS, no dedicated PHP-admin stylesheet — both plugins enqueue only the Vite-manifest CSS + `mass-migration.css`. Bitter-on-PHP-titles is fully greenfield.

## Motion (current)

- Explicit: `duration-200` (accordion chevron, section chevron, dialog); `transition-all` / `transition-[color,box-shadow]` / `transition-shadow` widespread.
- One easing literal: `PreviewPanel.tsx:158` `animate-[preview-progress_1s_ease-in-out_infinite]` (ease-in-out banned; keyframe at index.css:97 with reduced-motion variant).
- tw-animate-css defaults: `--animate-in/out` = `.15s ease` (generic ease, off-ladder); `--animate-accordion-down/up` and collapsible = `.2s ease-out` (family ✓, duration off-ladder).
- Tailwind transition utilities default: `cubic-bezier(0.4,0,0.2,1)` (ease-in-out family) at 150ms — DECIDED: global swap of `--default-transition-timing-function` to brand workhorse.
- dnd-kit: no component sets transition/animation props; useSortable default `transform 200ms ease`; DragOverlay used with `dropAnimation={null}` everywhere (ComponentList.tsx:219, TransferList.tsx:577). DECIDED: leave dnd-kit untouched (interaction-critical).
- Distinct easings in use: `ease` (tw-animate + dnd-kit), `ease-out` (accordion/collapsible), `ease-in-out` (PreviewPanel — banned), `cubic-bezier(0.4,0,0.2,1)` (all transition-*), `linear` (App.css legacy).

## Preview iframe isolation

`PreviewPanel.tsx` fetches rendered site HTML and writes into a sandboxed iframe contentDocument — separate document, structural isolation; brand cannot leak in. Live preview currently flag-gated OFF (`__FEATURE_LIVE_PREVIEW__: 'false'` in vite.config.ts).

## Dark mode (to strip)

`@custom-variant dark` (index.css:11); full dark token block under `.cf-section-editor.dark, …:is(.dark *)` (index.css:64-91); ~20 `dark:` utility variants across src/**/*.tsx; NOTHING toggles `.dark` (no setTheme/classList/matchMedia). DECIDED: strip block + variants during retheme.

## Mount / DOM contract

```
<div class="cf-section-editor" data-post-type data-field-id>
  <script type="application/json" data-config>…</script>
  <script type="application/json" data-cms>…</script>
  <script type="application/json" data-field-types>…</script>
  <input name="…" type="hidden" value="…">
  <div class="cf-section-editor__root"></div>
</div>
```
Emitted by free `AdminPages.php::renderEditorPage()` (~313-441) and `MetaBox.php`; `initSectionEditors()` (main.tsx:63) mounts on ALL instances; App's inner div is both styled root and portal host. Config-editor pages and premium islands reuse the contract. DECIDED: class becomes `.sek-editor` (+ `__root`, `--preview-active`).
