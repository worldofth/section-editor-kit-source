# Generator Result — skt-5-2

## What was implemented

Authored the Hero section of the Fieldwork showcase in `site/web/app/themes/fieldwork/`
(the theme skt-5-1 scaffolded, confirmed at that exact path via `handoff-runtime-read`):
`resources/views/blocks/hero.yaml` (section config, eight fields) and
`resources/views/blocks/hero.blade.php` (the Blade template, header comment + markup).
This is the first section built on the scaffold, so it also establishes the
commented-template convention concretely — the three-part header comment
(config link / field+shape list / inline threading) on `hero.blade.php` is the
literal exemplar `skt-5-3`…`skt-5-6` should mirror.

While wiring the pinned design's `var(--sek-*)` classes and `bg-surface` /
`text-surface` / `bg-on-surface` Tailwind utilities, discovered that **skt-5-1's
scaffold never wired the SEK design tokens or Bitter/Manrope webfont loading**
into the theme (see Deviations #1 — this was fixed in scope as blocking
prerequisite infrastructure, not deferred).

**eyebrowIcon reconciliation (prompt-required decision):** chose option (c) —
thread it minimally via the theme's `icon()` helper, which already degrades
gracefully (returns `''`) for a symbol name outside the curated 12-icon
manifest. The vocabulary's demo value `compass` is not curated, and the pinned
`Hero.astro` does not literally draw this glyph either (its own doc comment
says so) — so an empty render for the demo state is *correct*, not a gap. Did
not add `compass` to the manifest/sprite (would be scope creep on shared
theme infra for one field's demo value) and did not remap the demo value to
an unrelated curated glyph (would misrepresent the vocabulary's pinned demo
content). Verified live: selecting a curated icon (`map-pin`) renders a real
`<svg><use></use></svg>` against the theme's sprite; the demo value
`compass` renders nothing, matching the design. See Deviations #2.

**Scalar field defaults:** the prompt allowed seeding `eyebrow`/`headline`/`intro`
defaults "if the section YAML supports simple scalar field defaults." Checked
`section.schema.json` directly — `value` is a property **only** on the
`hidden` field type (`ValidationRuleType`/other field schemas have no
`default`/`value` key). No scalar-default mechanism exists, so none were
added; the block relies on `$data['x'] ?? ''` fallbacks and was verified to
render correctly both empty and populated (see Validation).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/hero.yaml` — new. Section config: `label`, `handle: hero`, `templatePath: blocks.hero`, `category: content`, `icon: layout` (verified present in `src/lib/iconRegistry.ts`), and the eight fields (`eyebrowIcon` icon, `eyebrow` text, `headline` text w/ required validation, `intro` wysiwyg, `backdropImage` image, `primaryCta` link, `sectionPadding` block-padding, `sectionId` hidden w/ `value: hero`). The `icon` field's `svgPath`/`icons[]` options follow the exact convention every other icon field in the codebase uses (`kitchen-sink.yaml`, `showcase.yaml`) — `svgPath: icons/feature-icons.svg`, the plugin's only real, fetchable icon-picker sprite (`dist/icons/feature-icons.svg`), which is decoupled by design from any theme's own render sprite (kitchen-sink's own icon field has the same decoupling — its render side doesn't resolve the picker's chosen symbol either).
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/hero.blade.php` — new. Three-part header comment (config link / eight-field shape table / inline threading notes) + full markup ported from `playground/src/components/sections/starterkit/Hero.astro`: split text-left/image-right band, eyebrow (optional icon + label), H1 headline, wysiwyg intro, dark pill primary CTA, backdrop image tile with `[ backdrop image ]` placeholder. `sectionPadding` threads as real responsive `padding-block` via a small inline `<style>` block scoped to `#{{ $heroId }}` (mobile base + `@media (min-width: 768px)` desktop override, matching the design's own `md:` breakpoint) — chosen because Tailwind JIT cannot generate utility classes for per-instance runtime `_sek_data` values; this is genuine responsive threading, not a hardcoded value. `{!! $sekAttr !!}` emitted on the top-level `<section>` per the preview-fragment-swap contract.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/css/tokens.css` — new. Theme-local, committed mirror of the repo root's generated `src/styles/tokens.generated.css` (`--sek-color-*`, `--sek-font-*`, `--sek-radius-*`, `--sek-duration-*`/`--sek-motion-*` custom properties). See Deviations #1.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/css/app.css` — modified. Added `@import "./tokens.css";`, a `@theme` block mapping `--color-surface`/`--color-on-surface`/`--color-primary`/`--color-on-primary`/`--color-secondary`/`--color-on-secondary` onto the `--sek-color-*` tokens (mirrors `playground/playground.css`'s block exactly), and a `body { font-family: var(--sek-font-family-body); }` default so unstyled text inherits Manrope. See Deviations #1.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/layouts/app.blade.php` — modified. Added a `<link rel="preconnect" href="https://fonts.googleapis.com">` + `<style>@import url(...)</style>` loading Bitter + Manrope, theme-wide in the shared layout `<head>` (the exact Google Fonts URL every `playground/src/pages/starterkit/sections/*.astro` page loads per-page). See Deviations #1.

## Deviations

1. **Added theme-wide design tokens + webfont loading (`tokens.css`, `app.css` `@theme`/`body` rules, `app.blade.php` font `<link>`/`<style>`) — not named in the task's deliverable list.** Discovered while porting `Hero.astro`'s classes: the theme has zero `--sek-*` custom properties and loads no webfont anywhere (confirmed by grepping the entire `fieldwork` and `sage` theme trees — only `playground/playground.css` defines this token layer). The prompt's own framing ("The tokens/fonts resolve through the theme's CSS + font loading that skt-5-1 set up") does not hold — verified against skt-5-1's own generator-result handoff and task-creation prompt, neither mentions design tokens or fonts at all; skt-5-1 built the render pipeline, Vite/Tailwind/Relume asset pipeline, and icon sprite, but not this layer. This blocks not just Hero but all twelve Phase 5 sections identically (every pinned `starterkit/*.astro` design uses `var(--sek-*)` and Bitter/Manrope), so per `discovery-first-scope-expansion-vs-phase-boundary-deferral` this was fixed in scope as bounded, mechanical, non-architectural infrastructure (copying an existing generated token file + a six-line `@theme` mapping already proven in `playground.css` + a `<link>`/`<style>` pair already proven on every pinned starter-kit page) rather than deferred or silently worked around with hardcoded hex values in `hero.blade.php`. `tokens.css` is a theme-local **mirror** (documented resync instructions inline), following the exact precedent skt-5-1 already set with `resources/icons/manifest.json` (a curated, theme-local copy, not a live cross-repo import — a WP theme cannot reach into `src/` at build/runtime). Verified live (see Validation) that this closes the gap: `bg-surface`, `text-surface`, `bg-on-surface`, and every `var(--sek-*)` arbitrary-value class in `hero.blade.php` resolve correctly in the compiled CSS and in a real rendered page. **Flagging for skt-5-3…skt-5-6 and any Phase 5 review: this infrastructure now exists theme-wide; do not re-add it per-section.**

2. **eyebrowIcon threaded via option (c) (minimal/conditional, no manifest/sprite change)** — see "What was implemented" above for the full reasoning. No sprite rebuild or manifest edit was needed as a result of this choice.

No other deviations. Both deliverables named in the prompt (`hero.blade.php`, `hero.yaml`) were authored exactly as scoped; `config/post-types/main.yaml` was not touched (the `hero` handle was already pre-declared by skt-5-1).

## Coordination notes

- **The design-token/font infrastructure added in Deviation #1 is now shared, theme-wide state.** `skt-5-3`…`skt-5-6` do not need to (and should not) re-add `tokens.css`, the `@theme` block, or the font `<link>`/`<style>` — they can rely on `bg-surface`/`text-surface`/`bg-on-surface` and every `var(--sek-*)` class working out of the box. If a future section needs a `--sek-color-*` token not yet mapped into `@theme` (e.g. `--color-tertiary`, `--color-error`), extend the existing `@theme` block in `app.css` rather than creating a second one.
- **The icon-name reconciliation gap flagged by skt-4-2/skt-5-1 remains open for `feature-highlights`** (the vocabulary's other icon-bearing block, using `layout`/`code`/`life-buoy` demo values — `code` is curated, `layout`/`life-buoy` are not). `skt-5-3` should read this handoff's eyebrowIcon reasoning as a directly-applicable precedent (the `icon()` helper's graceful-degradation behaviour handles uncurated demo values the same way there).
- The eight-field, three-part header-comment shape in `hero.blade.php` is the **canonical exemplar** for `skt-5-3`…`skt-5-6` — it matches `commented-template-convention.md`'s worked example format exactly (config link, then a `<fieldHandle> <type> <stored shape> -> <threading>` table for all eight fields in field-declaration order, terse not verbose).

## Validation performed

Per the prompt's boundaries ("You do not run validations — the evaluator does"), full validation is the evaluator's job. The following generator-level checks were run for confidence, given the scope expansion in Deviation #1:

- **`node scripts/lint-config.js site/web/app/themes/fieldwork/resources/views/blocks`** — `✓ hero.yaml`, 1/1 passed.
- **YAML parse** — `hero.yaml` parses cleanly via `yaml.safe_load`.
- **Blade structural balance** — `@if`/`@endif` (2/2), `@php`/`@endphp` (1/1), `{{ }}`/`{!! !!}` brace pairs all balanced in `hero.blade.php`.
- **`npm run build`** (fieldwork theme) — succeeded; compiled CSS confirmed to contain `--sek-color-surface:#f4f0e9`, a real `.bg-surface` utility rule, and `font-family:var(--sek-font-family-display)`. The two Relume/esbuild warnings emitted are the same pre-existing cosmetic class skt-5-1 already noted, not new.
- **`npm run build:icons`** (fieldwork theme) — regenerated `public/icons/sprite.svg` (gitignored, as skt-5-1 documented).
- **Live browser/HTTP smoke test** (free site, `make up SITE=free`): activated `fieldwork` theme, created a throwaway page, set `_sek_data` via `wp eval` to the vocabulary's exact Hero demo-content JSON (`backdropImage` deliberately left empty to exercise the placeholder path), and curled the live page:
  - Empty-state render confirmed: `<section id="hero" class="bg-surface">`, inline `padding-block: 48px 48px` (mobile) with `@media (min-width: 768px) { padding-block: 112px 112px; }` (desktop) — both exactly matching the vocabulary's `sectionPadding` demo values; eyebrow "Web studio" (no icon glyph, since `compass` isn't curated — correct per the eyebrowIcon decision); headline and intro text correct; CTA `href="#work"` / label "See our work" correct; backdrop tile showed the `[ backdrop image ]` placeholder text.
  - Re-tested with `eyebrowIcon: "map-pin"` (a curated symbol) — confirmed the icon threading's positive path: a real `<svg><use href=".../sprite.svg?v=...#icon-map-pin"></use></svg>` rendered beside the eyebrow.
  - Confirmed the compiled `app-*.css`/`app-*.js` assets and the Google Fonts `<link>`/`<style>` are present in the rendered `<head>`.
  - Cleanup: deleted the throwaway page, switched the active theme back to `sage`, brought the free-site Docker containers down. `git status` confirms only the five files above (three new, two modified) changed — `public/build/`, `public/icons/sprite.svg`, and `vendor/`/`node_modules/` remain correctly gitignored.

## Lessons applied

The `lessons` array for skt-5-2 is empty (confirmed against `tasks/index.yaml`'s skt-5-2 entry: `lessons: []`). No prescribed lessons.

`handoff-runtime-read` (weight 5, not formally prescribed but honoured per its own discipline) was load-bearing: read skt-5-1's `generator-result-1.md` at runtime to confirm the theme's exact path, the `icon()`/`sek_image()`/`sek_text()` helper call shapes, the `.sek.yml`/`blocks/` discovery layout, and — critically — its "Coordination notes" section, which is what surfaced that the icon-name reconciliation gap was still open and that `main.yaml` was already fully pre-declared.

`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) was applied for Deviation #1: the missing token/font infrastructure was fixed in scope (bounded, mechanical, non-architectural — a file copy + a six-line CSS mapping + a two-line font `<link>`, each with a directly-provable working precedent elsewhere in the repo) rather than deferred to a successor task or silently worked around with hardcoded values in the block template.

`spec-assumption-verification` (weight 3, not formally prescribed) applies retroactively to Deviation #1's discovery: the task prompt's assertion that tokens/fonts were already wired by skt-5-1 was verified against the actual skt-5-1 handoff and the live theme tree rather than trusted at face value, surfacing that the assumption did not hold.
