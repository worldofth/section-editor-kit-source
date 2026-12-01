# Generator — skt-5-1: Scaffold the Sage starter-kit theme

You are a generator scaffolding a **new** Sage/Blade WordPress theme that will render the twelve-section "Fieldwork" showcase. This task builds the theme's skeleton and shared machinery; the twelve section templates themselves are authored by the tasks that follow (skt-5-2 … skt-5-6). Your job is to leave those tasks a working, activatable theme with a render loop, config discovery, asset pipeline, and the helper functions their templates will call.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## The one boundary that matters most

The deliverable is a **NEW theme** at `site/web/app/themes/fieldwork/` — the "Fieldwork" studio kit. It is **distinct from** the existing `site/web/app/themes/sage/` theme. The existing Sage theme is your **pattern to copy from**, never a file to edit. Per the plan's Approach: "Both starter kits are new themes, distinct from the existing `site/web/app/themes/sage` dev/test theme." Do not modify anything under `site/web/app/themes/sage/`. Do not modify the plugin (`site/web/app/plugins/...`). Everything you write lands under `site/web/app/themes/fieldwork/` plus, if your icon-sprite wiring needs it, a theme-local build script and its `package.json` deps.

Theme identity: directory `fieldwork`, `style.css` Theme Name `Fieldwork`, text domain `fieldwork`. If you find a stronger name is warranted, that is a recordable deviation — but `fieldwork` is the pinned default from task creation.

## What to build

Scaffold a Sage/Blade theme with these parts. Read the existing Sage theme's equivalents first (listed under "Predecessor Output & current state") and mirror their structure into the new theme.

1. **Theme headers + bootstrap** — `style.css` header block, `functions.php`, the Acorn/Sage bootstrap the existing theme uses, `composer.json` if the existing theme carries one. The theme must activate cleanly on a free-plugin install.
2. **Config discovery + the section allowlist** — `.sek.yml` (mirror the existing theme's two-line `postTypes:` / `sections:` mapping) and a `config/post-types/` directory carrying the page post-type config the showcase page needs. **This config owns the `sections:` allowlist that gates which section handles an editor can add** — a section is not addable just by existing in `resources/views/blocks/`; its handle must appear in a `type: sections` field's `sections:` list. Mirror the existing theme's shape at `site/web/app/themes/sage/config/post-types/main.yaml` (a `page_tabs` → `content_tab` → `content` field of `type: sections` whose `sections:` list enumerates the addable handles). **Pre-declare all twelve Fieldwork handles in that allowlist** so every section becomes addable as skt-5-2 … skt-5-6 author them: `hero`, `feature-highlights`, `showreel`, `testimonial`, `team`, `pricing`, `job-listing`, `event`, `faq`, `related-articles`, `find-us`, `callout`. (Listing a handle whose section YAML/template does not exist yet is benign during Phase 5 — the allowlist is intersected with discovered section configs when the editor builds its "add section" menu, and skt-5-1's own browser bring-up adds no section; the section tasks each add only the one section they authored, which by then has a config. The section tasks therefore do NOT edit this post-type config — you own the full twelve-handle allowlist here, once, so the six authors don't diverge.) Also create the section-config directory `resources/views/blocks/` (empty or with a `.gitkeep`) so config discovery has a target.
3. **The render loop, visible in the theme** — copy the existing Sage theme's `resources/views/partials/content-page.blade.php`, `sek-sections.blade.php`, and `sek-section.blade.php` into the new theme and adapt only what the new theme's layout requires. Preserve the descent **exactly**: the `__global_wrapper__` branch, the `\SEK\SectionRenderer::isAllowedPath()` gate, the `@include($templatePath, ['data' => ..., 'sekAttr' => ...])` call, and the `$sekAttr` threading. The visible in-theme loop is part of what the kit teaches — do not replace it with a plugin render primitive. This descent is the spec's load-bearing recursive-descent contract; copying the reference walker faithfully is how you satisfy it.
4. **Layout + base views** — the minimal Blade layout (`resources/views/layouts/app.blade.php` or equivalent), `page.blade.php`/`index.blade.php`, `wp_head()`/`wp_footer()` envelope, so a page renders end-to-end.
5. **Asset pipeline** — a Vite/Tailwind toolchain mirroring the existing Sage theme's, with `wp_enqueue_*` wiring. Standard Sage build is fine here (the build-optional / shipped-pre-compiled-assets requirement is Phase 6's classic theme, not this one).
6. **Helper functions** the section templates will call:
   - `sek_resolve_attachment_id($value)`, `sek_image($attachmentId, $size, $attr)`, `sek_image_url($attachmentId, $size)` — copy from `site/web/app/themes/sage/app/helpers.php` (they delegate to `sek()`, which is a plugin-provided global; the new theme redefines these the same way).
   - `icon($name)` — a **new** helper (confirmed by skt-4-4: no `icon()`/icon-resolution helper exists anywhere in the codebase yet). It resolves a stored icon symbol name to an inline SVG `<use>` reference against the theme's sprite: `<svg ...><use href="{spriteUrl}#icon-{name}"></use></svg>`. Follow the `<use href="…#icon-{name}">` contract that `playground/src/components/elements/Icon.astro` establishes and that skt-4-2's sprite emits (symbol ids are `icon-<name>`). Because you introduce this helper, the commented-template convention (skt-4-4) says the section templates' header comments will name it for icon fields — so make its call shape final and simple here.
   - A **static-map** helper (name it clearly, e.g. `sek_static_map($map)`) that renders the `map` field's stored `{lat, lng, address}` **statically, with no Google Maps JS and no API key** (spec Requirement + assumption A4). A static tile image URL, an inline styled coordinate/address card, or an `<iframe>`-free OSM embed are all acceptable — pick one that is deterministic and needs no key at render. skt-5-6 (find-us) consumes this; you only build the helper here.
7. **Icon sprite for the theme** — the spec wants "one external sprite per theme + a cache-bust token, consumed via `<use href>`." Wire the theme to have its own `sprite.svg` at a theme build root, generated from a curated manifest via the svgstore pipeline (`scripts/build-icons.mjs` is the reference; the theme may reuse its output or carry a theme-local equivalent). The 12 curated Tabler symbols and their ids are pinned by skt-4-2 (see below). Note the sprite artefact may be gitignored like the playground's is — if so, ship the manifest + build step and document the regenerate command in the handoff.

## Predecessor Output & current state

Read these before writing. Line numbers are advisory — locate by structure.

**The pattern to copy from (existing Sage theme — READ ONLY, never edit):**
- `site/web/app/themes/sage/.sek.yml` — the two-line config-discovery mapping.
- `site/web/app/themes/sage/resources/views/partials/content-page.blade.php` — resolves `$sek` page data, extracts `content_tab.content[]` sections, delegates to `sek-sections`.
- `site/web/app/themes/sage/resources/views/partials/sek-sections.blade.php` — the `@foreach` over sections.
- `site/web/app/themes/sage/resources/views/partials/sek-section.blade.php` — the per-section descent: `__global_wrapper__` recursion via `do_action_ref_array('sek/render_global_section', ...)`, the `isAllowedPath` gate, `@include($templatePath, ...)`, the `$sekAttr` default-vs-passed contract. Copy this walker faithfully.
- `site/web/app/themes/sage/app/helpers.php` — the three image helpers to redefine in the new theme.
- `site/web/app/themes/sage/config/post-types/` and the theme's `functions.php`/bootstrap — the scaffold shape to mirror.

**skt-1-3 (passed) — free shortcode REST route.** `GET /sek/v1/shortcodes/registered` now exists in the free plugin, returning `{ "shortcodes": [ { "tag": string } ] }`. You do not consume it directly in the scaffold; it is what makes the block-12 `shortcode` field (skt-5-6) populate on the free site. No action here beyond awareness.

**skt-4-1 (passed) — canonical vocabulary doc.** `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` pins the twelve section handles and their `templatePath`s (Blade `blocks.<handle>` → `resources/views/blocks/<handle>.blade.php`): `hero`, `feature-highlights`, `showreel`, `testimonial`, `team`, `pricing`, `job-listing`, `event`, `faq`, `related-articles`, `find-us`, `callout`. Your render loop must resolve these Blade paths; the section YAML/templates are authored downstream. Read the doc's opening + coverage summary so your scaffold's config-discovery and `blocks/` directory expect these handles.

**skt-4-2 (passed) — Tabler sprite + 12-icon manifest.** Manifest at `playground/src/icons/manifest.json` (12 entries; local name = Tabler outline basename). Sprite build output `playground/public/icons/sprite.svg` (gitignored; regenerate with `npm run design:icons`); symbol ids are `icon-<name>`. The 12 ids: `icon-arrow-right, icon-arrow-up, icon-arrow-up-right, icon-check, icon-chevron-down, icon-code, icon-download, icon-heart-handshake, icon-map-pin, icon-palette, icon-player-play, icon-sparkles`. Icons render as **strokes inheriting `currentColor`** (fill=none, stroke=currentColor). Your `icon()` helper resolves against a sprite of these symbols. **Heads-up for the downstream section tasks (surface it in your handoff, do not fix here):** the vocabulary's demo content names icon symbols that are NOT all in this 12-set (e.g. `compass`, `layout`, `life-buoy` — note `code` IS in the 12-set) — the section authors will need to reconcile each demo icon against the curated manifest (extend the manifest + rebuild, or map to an existing glyph). Your `icon()` helper should degrade gracefully when a name has no matching symbol (render nothing or a documented fallback, not a broken `<use>`).

**skt-4-4 (passed, iter-2) — commented-template convention.** `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`. Not consumed by the scaffold, but its Hero worked example assumes `sek_text()`, `sek_image()`, and now your `icon()` helper. Skim the "three-part header comment" so the machinery you build (helper names, call shapes) matches what skt-5-2 will document.

Read the current state of these files before writing — do not assume original contents.

## Boundaries

- Do not author the twelve section templates or their YAML configs (that is skt-5-2 … skt-5-6). Create the empty `resources/views/blocks/` directory they will populate.
- Do not edit the existing `site/web/app/themes/sage/` theme or the plugin.
- Do not run git commands for staging or committing; the orchestrator commits after the pipeline.
- You do not run the validation checks — the evaluator does.

**In-scope override for scaffold-blocking latent bugs:** if theme activation on the free site surfaces a latent plugin or theme-bootstrap bug that directly blocks the "theme activates + renders a page" target, fix it in scope if it is self-contained (one logical change) and record it as a Deviation (`pre_approved: true, budget_counted: false`); if it needs an architectural reshape, stop and surface to the orchestrator. Per `discovery-first-scope-expansion-vs-phase-boundary-deferral`.

## Output

When done, return a summary in the generator-result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what was implemented, files changed, deviations (with the theme-name and any static-map/sprite design decisions named explicitly), and lessons applied (the `lessons` array is empty — state that, and note the recursive-descent contract was honoured by faithful copy of the reference walker). Name the sprite regenerate command and whether the sprite artefact is gitignored. Surface the icon-name reconciliation gap for the downstream section tasks.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
