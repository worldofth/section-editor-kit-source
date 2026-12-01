# Generator — skt-5-3: Sage sections 2-4 (feature-highlights, showreel, testimonial)

You are a generator authoring three section templates of the Fieldwork showcase in the Sage theme skt-5-1 scaffolded, following the commented-template convention skt-5-2 established on the Hero block. Each section is a Blade template + a section YAML config + demo values.

Working directory: `/data/projects/wp-component-editor/`. Theme path: confirm from skt-5-1's handoff (default `site/web/app/themes/fieldwork/`).

## The sections (vocabulary doc sections 2, 3, 4)

Read `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` sections 2-4 for the exact field lists, stored shapes, and demo content. Read the matching pinned designs for appearance: `playground/src/components/sections/starterkit/FeatureHighlights.astro`, `Showreel.astro`, `Testimonial.astro`.

- **feature-highlights** (`blocks.feature-highlights`) — `eyebrow` (text), `heading` (text), `features` (**repeater** of `{icon, title, description}` rows → 3-column card grid).
- **showreel** (`blocks.showreel`) — `eyebrow` (text), `reel` (**oembed**, embed URL), `gallery` (**gallery**, `[{id,url,alt,thumbnail}]` → 2×2 grid), `deckFile` (file, `{id,url,filename,mime}`), `posterImage` (image, attachment id).
- **testimonial** (`blocks.testimonial`) — `quote` (wysiwyg), `attribution` (text), `portrait` (image, attachment id), `rating` (**range single**, number string → `n / 5`).

## The convention (mirror skt-5-2's exemplar)

Every template carries the three-part header comment in fixed order — config link, field+data-shape list (`<handle>  <type>  <stored shape>`, shapes copied verbatim from the vocabulary doc), inline threading — per `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`. Read skt-5-2's `handoffs/generator-result-*.md` (latest) and its `hero.blade.php` to match the exemplar's exact comment style, terseness, and helper-call idiom. Terse and accurate, not verbose.

## Threading rules

- Emit `{!! $sekAttr !!}` on the **top-level** element of every section — preview fragment-swap depends on it. Missing it silently breaks preview.
- `sek_text()` for text/wysiwyg; `sek_image()` for image (bare attachment id); `icon()` (skt-5-1's helper) for icon fields.
- Port each pinned `.astro`'s Tailwind + `var(--sek-*)` tokens into the Blade markup; the theme provides the tokens.

## sweep-table-in-handoff (prescribed lesson — load-bearing)

This cluster has the phase's first `@foreach`-over-field-values loops. Before writing any loop, confirm the loop variable's stored shape against the **source-of-truth React field component**, not by reading the Blade alone (Blade static analysis is insufficient):

- `features` (repeater) — confirm the row shape against the repeater field component and the vocabulary's `{icon,title,description}`. Access `$row['icon']`, `$row['title']`, `$row['description']`.
- `gallery` — confirm `[{id,url,alt,thumbnail}]` against `GalleryField.tsx`. Access `$item['url']`, `$item['alt']`, etc.

Embed a candidate/decision/reason **sweep table** in your handoff: one row per loop, naming the field, the React component you verified against, the confirmed shape, and the access pattern you used. This makes the sweep auditable by structure.

## Cluster-specific gotchas

- **oembed front-end resolution is the theme's job.** `reel` stores only the embed URL; the plugin does not resolve it. Resolve it theme-side with `wp_oembed_get($url)` (guard for false/empty). Name this in the header comment's threading line.
- **Icon reconciliation continues.** feature-highlights' demo icons are `layout`, `code`, `life-buoy` — only `code` is in skt-4-2's 12-symbol manifest. Reconcile each (map to an existing symbol / extend the theme manifest + rebuild / render per design) exactly as skt-5-2 did for `compass`; keep the header comment accurate to what you do. `icon()` must degrade gracefully on an unknown symbol.
- **`rating`** is a single `range` stored as a number string (e.g. `"5"`) — render as `n / 5`, not as a dual `"min,max"` band.
- **`deckFile`** (file) reads `{id,url,filename,mime}` — the download link uses `.url` + `.filename`.

## Predecessor: skt-5-2 (Hero, convention exemplar) + skt-5-1 (scaffold)

Runtime-read skt-5-2's `handoffs/generator-result-*.md` and `hero.blade.php` (the convention exemplar + any icon reconciliation precedent) and skt-5-1's handoff (theme path, helper names, static-map helper, sprite wiring). `handoff-runtime-read`: these are authoritative over task-creation-time assumptions.

## Section registration & demo values

- **Registration:** the `feature-highlights`, `showreel`, and `testimonial` handles are already in the fieldwork post-type config's `sections:` allowlist (skt-5-1 pre-declared all twelve). Do NOT edit the post-type config — author only the three `blocks/<handle>.blade.php` + `<handle>.yaml` pairs.
- **Demo values in Phase 5:** real media/attachments do not exist yet (synthetic attachment ids; the importer is Phase 7). Do NOT bake attachment ids or compound-field content as YAML defaults — record the vocabulary's demo-content JSON in your handoff as the values the evaluator will enter at test time; you may seed simple scalar text defaults (eyebrow/heading) for legibility. Every template must render correctly whether its fields are empty (placeholder) or populated.

## Boundaries

Author only these three sections in the new theme. Do not edit the existing `site/web/app/themes/sage/` theme or the plugin (redefining a helper or extending the theme's own icon manifest is in scope; editing the plugin is not). Do not run git. You do not run validations.

## Output

Generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): what was implemented, files changed, the **sweep table**, deviations (icon reconciliations, oembed approach, any stored-shape correction), lessons applied (enumerate `sweep-table-in-handoff` by id with concrete evidence — which loops it fired on and which React components you verified against). Then a process reflection to `handoffs/process-reflection-generator.md`.
