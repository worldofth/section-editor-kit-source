# Generator — skt-6-2: Classic PHP templates for sections 1-3 (hero, feature-highlights, showreel)

You are a generator authoring the first three section templates of the Fieldwork showcase in
the **classic PHP** starter-kit theme skt-6-1 scaffolded. Each is a plain-PHP block template +
a section YAML config + demo values. These are the plain-PHP **parity mirror** of the Sage
Blade blocks authored in Phase 5 — the two engines render the same vocabulary; only the dialect
differs.

Working directory: `/data/projects/wp-component-editor/`. Classic theme path: confirm from
skt-6-1's handoff (default `site/web/app/themes/fieldwork-classic/`).

## The sections (vocabulary doc sections 1, 2, 3)

Read `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` sections 1-3
for the exact field lists, stored `_sek_data` shapes, and demo content. Read the matching
pinned designs for appearance: `playground/src/components/sections/starterkit/Hero.astro`,
`FeatureHighlights.astro`, `Showreel.astro`.

- **hero** (`blocks.hero`) — the convention exemplar block (Sage's skt-5-2 established it).
  Eyebrow/heading/CTA-link fields plus an image and an `eyebrowIcon`.
- **feature-highlights** (`blocks.feature-highlights`) — `features` is a **repeater** of
  `{icon, title, description}` rows → card grid.
- **showreel** (`blocks.showreel`) — `reel` (**oembed**, embed URL), `gallery` (**gallery**,
  `[{id,url,alt,thumbnail}]`), `deckFile` (file, `{id,url,filename,mime}`), `posterImage`
  (image, attachment id).

## The parity discipline — cross-source-schema-parity (prescribed lesson, weight 5, load-bearing)

This is the phase's defining discipline. Each classic `blocks/<handle>.php` must be
**byte-symmetric in behaviour** with its Sage Blade twin: the same field keys, the same nesting
depth, the same helper calls, the same rendered output — differing ONLY in dialect. Parity is
the drift defense; a divergent key or nesting level renders blank with no compile-time signal
AND breaks the two-theme parity contract.

For each section:

1. **Runtime-read the Sage Blade block as the canonical source** —
   `site/web/app/themes/fieldwork/resources/views/blocks/<handle>.blade.php` — and mirror its
   field access exactly. Where Sage reads `$data['features']` and loops `$row['icon']`, your PHP
   reads the same keys at the same depth.
2. **Cross-check the stored shape against the source-of-truth React field component** (not the
   Blade alone, not kitchen-sink — Blade static analysis is insufficient): the repeater row
   shape via the repeater field component, `gallery` via `GalleryField.tsx`. Confirm the exact
   `values`-nesting where it applies. **These field components live at `src/components/fields/`
   in the repo-root editor source (e.g. `src/components/fields/GalleryField.tsx`) — NOT under
   `site/web/app/plugins/`.**
3. **Pin the canonical source in each template's header comment** implicitly via the accurate
   field/data-shape list — the shapes must match the vocabulary doc + the Sage twin verbatim.

Embed a **candidate/decision/reason parity table** in your handoff: one row per section (and per
loop), naming the field, the Sage Blade line you mirrored, the React component you verified
against, the confirmed shape, and the PHP access pattern you used. This makes the parity audit
legible at a glance (the evaluator re-greps field access across the Blade/PHP pair).

## Dialect translation rules

- `{!! sek_text($x) !!}` → `<?= sek_text($x) ?>`; `{{ $x }}` → `<?= esc_html($x) ?>` (match the
  Sage escaping decision per field).
- `@foreach ($rows as $row)` → `<?php foreach ($rows as $row): ?>` … `<?php endforeach; ?>`.
- `@if` → `<?php if (…): ?>` … `<?php endif; ?>`.
- **`$sekAttr` on the top-level element:** Sage emits `{!! $sekAttr !!}` on the root
  `<section>`; the classic equivalent is `<section<?= $sekAttr ?>>` — `$sekAttr` is already
  pre-escaped and carries its own leading space, so do NOT wrap it in `esc_attr()` or add a
  space. Missing it silently breaks preview fragment-swap.
- Helpers: `sek_text()` (text/wysiwyg/shortcode/link-label), `sek_image()` (image, bare
  attachment id), `icon()` (skt-6-1's helper) for icon fields. Links read inline as
  `$data['field']['url']` / `['label']` (there is no `sek_url`).

## Block-include contract

Each block is included with **only `$data` and `$sekAttr` in scope** (skt-6-1's render loop and
the plugin's `includeClassicTemplate` closure both enforce this). Do not reference any other
variable — the preview path will not provide it.

## Cluster-specific gotchas

- **oembed front-end resolution is the theme's job** (showreel `reel`). The plugin stores only
  the embed URL; resolve it theme-side with `wp_oembed_get($url)` (guard for false/empty) —
  mirror exactly what the Sage showreel did. Name it in the header comment's threading line.
- **Icon reconciliation.** feature-highlights' demo icons (e.g. `layout`, `code`, `life-buoy`)
  are only partly in the 12-symbol manifest. Mirror the reconciliation the Sage side already
  made (read the Sage block + its skt-5-3 handoff): map to an existing symbol / extend the
  theme manifest + rebuild (never hand-edit the sprite — `schema-generation-invariant`) /
  render per design. `icon()` must degrade gracefully on an unknown symbol.
- **`@relume` max-width classes.** The Sage templates converted named `max-w-6xl`/`max-w-5xl`
  to arbitrary rem values because `@relume_io/relume-tailwind` overrides the `maxWidth` scale.
  The classic theme ships the same Tailwind vocabulary — mirror the Sage template's
  already-converted classes; do not reintroduce the non-compiling named forms.
- **Rebuild + commit the compiled CSS in the same pass (deliverable checklist item).** A new
  template that introduces Tailwind classes not already present in `public/css/app.css` renders
  unstyled from the committed (stale) CSS. Run `npm run build:css` and commit the refreshed
  `public/css/app.css` in the **same pass** as the templates — do not leave it for the browser
  gate to catch (the skt-6-2 iter-1 failure was exactly a missed rebuild).

## Predecessor: skt-6-1 (classic scaffold) + the Sage twins (Phase 5)

Runtime-read skt-6-1's `handoffs/generator-result-*.md` (theme path, helper names + call
shapes, the render loop + block-include contract, the shipped-assets/sprite wiring) and, per
section, the Sage `blocks/<handle>.blade.php` + its authoring handoff (skt-5-2 for hero,
skt-5-3 for feature-highlights/showreel) — the parity source + any icon/oembed precedent.
`handoff-runtime-read`: these are authoritative over task-creation-time assumptions.

## Live crucible — in-scope fixes

This is the live conformance phase. If adding/previewing these sections surfaces a latent
preview/plugin bug (a per-section classic-branch defect — this cluster is the first real
exercise of the plugin's `includeClassicTemplate` fragment path), fix it in scope if bounded
and record it as a Deviation (`discovery-first-scope-expansion-vs-phase-boundary-deferral`); an
architectural reshape is a stop-and-surface. If a fix touches `.ts`/`.tsx`, rebuild the bundle
(`build:free && build:premium`) before any agent-browser re-check
(`bundle-rebuild-precondition-for-typescript-regressions`). Use **agent-browser**, not
Playwright, as the browser gate (`live-user-reproductions-belong-to-agent-browser-not-playwright`).

## Section registration & demo values

- **Registration:** the `hero`, `feature-highlights`, `showreel` handles are already in the
  classic theme's post-type `sections:` allowlist (skt-6-1 pre-declared all twelve). Do NOT
  edit the post-type config — author only the three `blocks/<handle>.php` + `<handle>.yaml`
  pairs.
- **Demo values:** real media/attachments do not exist yet (the importer is Phase 7). Do NOT
  bake attachment ids or compound-field content as YAML defaults — record the vocabulary's
  demo-content JSON in your handoff as the values the evaluator enters at test time; simple
  scalar text defaults (eyebrow/heading) for legibility are fine. Every template must render
  correctly whether its fields are empty (placeholder) or populated.
- **Manual smoke-test envelope:** when hand-building a `_sek_data` payload for a `wp eval` smoke
  test, follow `.context/praxis/specs/starterkit-themes/conventions/classic-sek-data-smoke-test.md`
  — `wp_json_encode` the value before `update_post_meta` (the plugin reads it with `json_decode`),
  and give each section record the full `{id, handle, templatePath, values}` envelope (`render.php`
  reads `templatePath` directly, with no handle→config lookup).

## Boundaries

Author only these three sections in the classic theme. Do not edit `site/web/app/themes/sage/`
or `site/web/app/themes/fieldwork/` (redefining a helper or extending the classic theme's own
icon manifest is in scope; editing the other themes is not). Plugin edits are allowed ONLY as
bounded in-scope preview-bug fixes recorded as Deviations. Do not run git. You do not run the
validation gates (you do run agent-browser during implementation to confirm parity).

## Output

Generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): what was
implemented, files changed, the **parity table** (per section/loop: Sage line mirrored, React
component verified, confirmed shape, PHP access), deviations (icon reconciliations, oembed
approach, any stored-shape correction, any in-scope preview fix), lessons applied (enumerate
`cross-source-schema-parity` by id with concrete evidence — which templates you mirrored
against which Sage twins, and the field-access parity confirmed). Then a process reflection to
`handoffs/process-reflection-generator.md`.
