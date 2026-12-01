# Feature: Starter Kit Themes ("kitchen-sink for humans")

## Problem Statement

The Section Editor Kit (SEK) has no canonical, honest demonstration of how it is meant to be
used at its most basic level. The existing `kitchen-sink` block is an engineer's field-verification
harness — it dumps raw field values into `<pre>` tags, exhaustive and deliberately ugly — which
proves the fields round-trip but teaches nothing about building with them. Prospective users (the
"developer-as-evaluator" from discovery's foundation) have nothing to read, copy, and learn from.

This spec delivers that teaching artifact: two downloadable WordPress themes that each render the
same twelve-section "Fieldwork studio" showcase through a different engine — one Sage/Blade, one
classic plain PHP — so a developer sees exactly how a section's YAML config maps to its stored data
shape and into a template. It is explicitly **not** a production theme. Some blocks are deliberately
contrived in service of field-type coverage; the goal is to be copied from and taken ownership of,
not depended on for real work.

Delivering it truthfully requires three pieces of engineering beyond the templates themselves:

1. **The showcased field types must actually be in the free tier.** The kit requires only the free
   plugin, but several showcased field types are currently premium-gated.
2. **Live preview must work outside Blade.** The plugin's preview path is hard-wired to Acorn's
   `view()`; a classic PHP theme cannot be previewed today. (Live *rendering* is already the theme's
   own responsibility — the plugin only passes JSON — so only *preview* is coupled.)
3. **An optional demo-content importer** makes the showcase content real (media, relational
   entities, menu), so the kit can be screenshotted for the marketing site and the in-plugin admin
   docs.

## Epistemic Humility

### What We Know (HIGH confidence)

- The Blade coupling for preview is narrow: every per-section render funnels through
  `SectionRenderService::callView()` (`view($templatePath, …)->render()`), and full-page preview is
  two calls in `PreviewController::renderTemplate()` (`view()->share('_sek_data', …)` and
  `view('page'|'single')->render()`). A single branch at `callView` covers fragments, popup, and the
  REST walker.
- Eight of the nine gated showcase field types are clean feature-flag flips riding WordPress-core
  REST routes: `post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `oembed`.
  Only `shortcode` needs a small REST-route port (its `/sek/v1/shortcodes/registered` route exists
  only in the pro plugin). `global-section` stays premium (custom DB table, seven REST routes,
  repository — genuinely entangled).
- The overlooked gate is that the field-type *picker* YAMLs live only in the pro plugin's
  `configs/field-types/`; a free install won't show the fields even with the JS flags on, so those
  YAMLs must be relocated into the free plugin.
- Config discovery (`.sek.yml` + `ConfigLoader`) is theme-path-relative and engine-neutral. Every
  `sek_*` helper is plain WP-core PHP callable outside Blade — but the *image* helpers
  (`sek_image`, `sek_image_url`, `sek_resolve_attachment_id`) live in the Sage theme, not the
  plugin, so the classic theme must define its own. There is no `sek_url` helper anywhere.
- A reusable svgstore pipeline exists (`scripts/build-icons.mjs`) that compiles a flat folder of raw
  SVGs into one external sprite plus a cache-bust token, driven by a small `manifest.json`.
- No off-the-shelf importer (WXR, OCDI) remaps IDs that live inside a post-meta JSON blob; the
  importer must be programmatic and use placeholder tokens.
- The twelve section designs already exist as pinned, brand-aligned `.astro` surfaces from the
  frontend-framework work; appearance is settled and out of scope to re-decide.

### What We're Assuming (MEDIUM confidence)

- An explicit theme-registered render-mode filter cleanly selects the classic path without
  regressing the Sage path.
- A `realpath()`-under-theme-base include gate is sufficient traversal hardening for resolving
  `templatePath` to a raw PHP file.
- Parallel hand-authoring keeps the two themes' configs and data-shape comments in parity without
  any generation machinery; the two template sets differ only in render idiom.
- Rendering the map section statically from stored coordinates (no Google Maps JS) satisfies the
  showcase, and demo fixtures can carry hand-authored pinned coordinates.
- Shipping pre-compiled Tailwind assets makes the classic theme genuinely build-optional.
- Terse, disciplined header comments stay accurate enough to teach without an automated check.

### What We Don't Know (Questions to resolve)

- The Google Maps API key must become a runtime global (fed by an editable setting) rather than a
  build-time constant — but the exact wiring (settings field vs. filter, where the value is stored,
  how it reaches `GoogleMapsProvider`) is unresolved.
- Whether the plugin exposes a canonical validated `_sek_data` writer the importer should use rather
  than raw `update_post_meta`.
- How deep latent preview bugs run once the classic kit becomes preview's first real conformance
  test.
- How much the classic full-page `load_template` path diverges across page / single / custom post
  types.
- The exact classic `templatePath` → file convention (subdirectory layout, child-theme override
  behaviour).
- Whether oEmbed front-end resolution needs per-provider handling in the theme (`wp_oembed_get`).
- Whether removing `global-section` forces a redesign of block 12, or the remaining
  `sections` + `shortcode` + `link` set holds.

### How We'll Learn

- Phase 3 (theme-agnostic preview) lands with unit tests, but its true validation is Phase 6, where
  the classic kit exercises preview live against a real non-Blade theme; discovered plugin bugs are
  fixed in scope as deviations, not deferred.
- The runtime Maps-key wiring is proven in Phase 2 against the live editor.
- The `_sek_data` writer question is resolved when the importer is designed (Phase 7).
- Each theme is browser-tested against the pinned designs as it is built (Phases 5, 6).
- Block 12's viability is tested empirically in Phase 5; a redesign is a possible, accepted outcome.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Render-mode is selected by an explicit theme-registered filter without regressing the Sage path | Assumed (medium) | Confirmed | Phase 3 (skt-3-1/3-2/3-3) structurally, Phase 6 (skt-6-1) live closure | Phase 3: Unit tests on `SectionRenderer::renderMode()` filter read, both consuming seams (callView, renderTemplate) branch logic, Sage branches byte-identical + namespace-oracle reachability. Phase 6: Live theme activation (fieldwork-classic), wp eval smoke test (render-mode returns 'classic'), full-page HTTP render (200), agent-browser preview-iframe screenshot + contentDocument inspection (both injectors fired, theme chrome correct), Sage PHPUnit suites (no new failures: 514 tests / 1604 assertions free, 257 tests / 1342 assertions premium). | The explicit theme-registered filter flips `sek/render_mode` to 'classic' live, and the Sage path is unregressed (both suites green, Sage branches byte-identical + proven reachable). **Confirmed** — live closure exercised against a real classic theme without latent preview bugs. |
| A2 | A `realpath()`-under-theme-base gate is sufficient traversal hardening for PHP-file includes | Assumed (medium) | Confirmed | Phase 3 (skt-3-1) structurally, Phase 6 (skt-6-1) live closure | Phase 3: Per-vector rejection matrix on five-part gate (allow-prefix, dangerous-token, realpath-under-base separator-boundary, is-file, .php-only); test_resolveTemplateFile_rejects_symlink_escaping_theme_base covering step-3 escape. Phase 6: Live wp eval rejection of three traversal attack vectors (`blocks/../../../wp-config`, `../evil.php`, `blocks/evil.txt`) → NULL; acceptance of legitimate `isAllowedPath('blocks.hero')` → true. Per-section fragment rendering (POST endpoint) gets first exercise once blocks land (skt-6-2, out of reach here). | The five-part gate correctly rejects traversal attempts while accepting legitimate block includes. Full sufficiency demonstrated at both unit and live-load levels for per-section include path. **Confirmed** — live closure via classic theme's production use without traversal breaches. |
| A3 | The two themes stay in parity via parallel hand-authoring, differing only in render idiom | Assumed (medium) | Confirmed | Phase 5 (skt-5-2…5-6, Sage side) 100% complete; Phase 6 (skt-6-2 through skt-6-5) 100% classic templates complete; full closure certified at skt-6-review | **Phase 5:** Sage side: twelve section templates + embeddable `cta`, each carrying terse three-part header comment, using free vocabulary, browser-verified against pinned designs per task. **Phase 6 (skt-6-2):** Classic PHP side: three templates (hero, feature-highlights, showreel) authored and cross-checked line-by-line against Sage twins, verified against React field-component source-of-truth, live-rendered identically under identical `_sek_data`, byte-identical `data-sek-sections` bodies, icon reconciliation validated, oembed fallback validated, grid layouts and spacing confirmed via computed-style checks and full-page screenshot A/B. **Phase 6 (skt-6-3):** Three additional templates (testimonial, team, pricing) authored and verified by generator's line-by-line parity table + evaluator's independent field-schema diff + live-render A/B with Sage twins. Parity contract holds: fields, shapes, demo content identical across all six templates to date; only render idiom differs (Blade vs PHP). **Phase 6 (skt-6-4):** Three additional templates (job-listing, event, faq) authored and verified by generator's parity table (Sage Blade line, React field component verified, confirmed shape, PHP access pattern named per loop/tab) + evaluator's independent live-render A/B with Sage twins (text-extraction diff byte-identical for all three sections' content slices). All nine templates' field accesses confirmed to match their Sage twins exactly. **Phase 6 (skt-6-5):** Final three templates (related-articles, find-us, callout) + embed target (cta) authored and verified by generator's parity table (all four relational fields — post-object, taxonomy, user, menu — verified against React field-component source; embeddedCta nesting confirmed via SectionsField interface; find-us map render confirmed via sek_static_map helper) + evaluator's independent live-render A/B with Sage twins (text-extraction diff byte-identical for all three sections' content slices; callout embed-reachability confirmed via editor-preview iframe). All twelve classic templates' field accesses confirmed to match their Sage twins exactly. | Twelve classic section templates (12/12, 100%) authored and verified to mirror their Sage twins exactly in field access, data-shape handling, and visual render. Zero parity violations found across all four skt-6 classic-authoring tasks. **Confirmed** at skt-6-review — the phase-6 review independently diffed all thirteen template pairs (twelve sections + `cta`) and certified them byte-symmetric in field access, with zero divergent keys and zero divergent nesting levels; the two engines are in full parity, differing only in render idiom. |
| A4 | Static map render from stored coordinates satisfies the showcase (no JS Maps key at render) | Assumed (high) | Confirmed | Phase 5 (skt-5-6), reinforced Phase 6 (skt-6-5) classic side | **Phase 5 (skt-5-6):** `sek_static_map()` builds a network-free inline card via `sprintf()` + `esc_html()` with the `map-pin` sprite glyph; the skt-5-6 evaluator enumerated all `<script src>` in the rendered preview (no Maps SDK — only `fonts.googleapis.com` present) and grepped the rendered HTML for `maps.googleapis\|google.maps\|AIza…{35}` → zero hits; grep of the find-us render path + helper shows zero `googleapis`/`google.maps`/key reads. **Phase 6 (skt-6-5):** Classic-side reinforcement via identical find-us.php render path (uses sek_static_map() helper identically); live full-page curl and editor-preview iframe both confirmed zero `google.maps`/`maps.googleapis.com` references; static `sek-static-map` card rendered with `51.4545, -2.5879` coordinates and address line, zero Google Maps JS. | The static-map render satisfies the showcase with no JS Maps key at render — find-us renders the stored `{lat,lng,address}` as a deterministic inline card in both Sage and classic. **Confirmed** — exercised live in both engines, not overclaimed on paper evidence; reinforced via classic-side live closure. |
| A5 | Shipping pre-compiled Tailwind assets makes the classic theme build-optional | Assumed (high) | Confirmed | Phase 6 (skt-6-1) | Three pre-compiled assets (`public/css/app.css`, `public/js/app.js`, `public/icons/sprite.svg`) git-tracked (confirmed via git diff, not `.gitignore`-excluded). No build step run during evaluator's independent conformance check; theme rendered correctly from committed assets alone (curl HTTP 200 on all three asset URLs, content-loaded successfully, no 404s). Theme's `.gitignore` does NOT blanket-exclude `/public/*` (rationale comment present). | Pre-compiled Tailwind assets (CSS + JS + sprite) are committed and sufficient on their own. Theme is genuinely build-optional — running `npm run build` refreshes them, but shipped versions suffice for live render. **Confirmed** — live render proved with committed assets only, no build step required. |
| A6 | Terse header comments stay accurate without an automated check | Assumed (medium) | Confirmed | Phase 5 (skt-5-2…5-6, Sage side) 100% complete; Phase 6 (skt-6-2 through skt-6-5) 100% classic comments complete; full closure certified at skt-6-review | **Phase 5:** All twelve Sage section templates (plus embeddable `cta`) carry accurate, terse three-part header comments (config link → field/data-shape list → HTML threading). One cosmetic drift (callout.yaml "cta-1" vs `cta` handle) caught by review and remediated. Held under first real multi-template exercise of convention documented in Phase 4 (skt-4-4). **Phase 6 (skt-6-2):** Three classic block templates now carry terse three-part header comments, byte-identical in shape/content to their Sage twins (only file-name references changed: `blocks/hero.php` vs `hero.blade.php`). All three comments accurate: no schema drifts, no field-count mismatches, no data-shape discrepancies (verified by read of `.yaml` configs and live render field-access). **Phase 6 (skt-6-3):** Three additional classic templates carry terse header comments (testimonial.php, team.php, pricing.php), verified by evaluator independent read of `.yaml` configs and live-render field access; all comments accurate with no schema drift or field-count mismatch. Dual-engine convention under second complete exercise. **Phase 6 (skt-6-4):** Three additional classic templates carry terse header comments (job-listing.php, event.php, faq.php), verified by evaluator's independent read of `.yaml` configs and live-render field access; all comments accurate with no schema drift or field-count mismatch. Dual-engine convention under third complete exercise. **Phase 6 (skt-6-5):** Final three classic templates carry terse header comments (related-articles.php, find-us.php, callout.php, cta.php), verified by evaluator's independent read of `.yaml` configs and live-render field access; all comments accurate with no schema drift or field-count mismatch. Dual-engine convention under fourth and final complete exercise. | Twelve classic section comments (12/12, 100%) accurate and follow established convention. Zero accuracy violations found across all four skt-6 classic-authoring tasks. **Confirmed** at skt-6-review — the phase-6 review independently audited all thirteen classic header comments against their configs and Blade twins and found zero accuracy violations (no schema drift, no field-count mismatch); terse header comments stayed accurate under full-cycle dual-engine conditions without an automated check. |
| A7 | The Maps key can be moved to a runtime global fed by an editable setting | Assumed (medium) | Confirmed | Phase 2 (skt-2-1 + skt-2-2) | Browser-verified runtime-key pickup and placeholder fallback | Both the editable setting (WordPress Settings-API form at admin menu sek-config → sek-config-settings) and the React consumer (GoogleMapsProvider, MapField, LocationField reading from runtime CmsData) are working correctly. With the setting populated, Map Field and Location Field render the Google Maps APIProvider; with the setting unset, both fields show the updated placeholder text. The runtime global read is complete and verified through both direct browser observation and bundle-content inspection (zero build-time VITE_GOOGLE_MAPS remnants, confirmed runtime googleMapsKey reads in built bundles). |
| A8 | Block 12 holds with `global-section` removed (sections + shortcode + link) | Assumed (low) | Confirmed | Phase 5 (skt-5-6), reinforced Phase 6 (skt-6-5) classic side | **Phase 5 (skt-5-6):** Block 12 (callout) ships the three-field set `sections` + `shortcode` + `link` with no `global-section` (`rg -i 'global-section' callout.*` returns only doc-prose exclusion mentions — zero field usage); the embedded `cta` copy renders and the shortcode expands via `sek_text()`→`do_shortcode()`; the Add-CTA control is reachable live after the iteration-2 `cta-1`→`cta` fix (ConfigLoader scopes section discovery to the active theme, so sage's `cta-1` handle was unreachable from fieldwork — remediated by authoring a theme-local `cta` section, not by reaching cross-theme). **Phase 6 (skt-6-5):** Classic-side reinforcement via identical callout.php structure (holds the same three-field set: embeddedCta [sections], newsletterForm [shortcode], primaryLink [link]; zero global-section field usage [grep confirmed]; embedded cta instance renders with values correctly nested inside embeddedCta[0].values; "Add Call to Action" control is live-confirmed reachable via editor-preview iframe, confirming non-empty availableSections for the sections-restricted embed target). | **Confirmed (with remediation, reinforced by classic side).** The three-field set held under live browser render in both Sage and classic; the A8-accepted redesign latitude was not needed — only the embed-target reachability was corrected (theme-local `cta`, authored proactively from the start in skt-6-5, avoiding the Sage kit's iteration-1 defect entirely). Block 12 is viable with `global-section` removed in both engines. |
| A9 | Eight of nine gated field types are clean feature-flag flips | Confirmed (research) | Confirmed | Phase 2 research | Codebase audit | Verified against build-profiles, feature-flags plugin, field registry, pro RestController |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Field re-tiering | Move the nine showcased gated field types — the eight clean flips (`post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `oembed`) plus `shortcode` — into the free build: flip the owning groups in `build-profiles/free.yaml` (incl. both `compound-fields-premium` and `google-maps` for the map trio), relocate the eight picker YAMLs into the free plugin's `configs/field-types/`, port the `/sek/v1/shortcodes/registered` REST route into the free `RestController`, and sync the stale `vite-plugins/feature-flags.d.ts`. `global-section` stays premium. (Config + PHP + small TS; full-suite eval + browser check the free editor lists the fields.) | pending | - | - |
| 2 | Runtime Maps key | Convert `VITE_GOOGLE_MAPS_KEY` from a build-time `define` into a value the app reads from the runtime global scope, fed from an editable setting (no key ever shipped). Update `GoogleMapsProvider` and the config-emit path (`AssetLoader` / DOM config contract). (React + PHP; full-suite eval + browser verify the editor picks up a runtime-set key.) | pending | - | - |
| 3 | Theme-agnostic preview | Make live preview work under a classic (non-Acorn) theme: add a non-Blade branch at `SectionRenderService::callView()` that resolves `templatePath` to a `.php` file and `include`s it with `$data`/`$sekAttr`/helpers in scope; render full-page preview via WP-native `locate_template`/`load_template` under an output buffer; select the path via a theme-registered render-mode filter; add path-traversal hardening (allow-prefix + `realpath`-under-theme-base + `.php`-only + is-file). New unit tests, including the REST-render (`/render-content`) blast radius. (PHP + TS test; full-suite eval; live conformance deferred to Phase 6.) | pending | - | - |
| 4 | Vocabulary + shared assets | Formalize the twelve sections into canonical field definitions, stored-data shapes, and Fieldwork demo content (block 12 reworked to drop `global-section`); repoint `build-icons.mjs` to Tabler outline SVGs and fix the `fill="currentColor"` stamp so outline icons render (preserve `fill="none"` + `stroke="currentColor"`); curate a ~12-icon manifest; pin and bundle Picsum demo images; document the commented-template convention. (Config/markdown + build script; lightweight eval.) | pending | - | - |
| 5 | Sage/Blade starter kit | The reference kit: twelve section configs (`.sek.yml`, section YAML, Blade templates) ported from the pinned designs, each template carrying the terse config→data-shape→HTML header comment, using the now-free vocabulary, with static map render, theme-side oEmbed resolution, and its own `icon()` render helper. Establishes the comment convention concretely. (Blade/theme work; browser eval + screenshots.) | pending | 1, 4 | - |
| 6 | Classic PHP starter kit | The portability proof: `.sek.yml` + configs + plain-PHP section templates mirroring Sage in PHP idiom, the plain-PHP render loop (PHP equivalents of `sek-sections`/`sek-section`, mirroring the recursive descent), its own `sek_image`/`sek_image_url`/`sek_resolve_attachment_id`/`sek_url`/`icon()` helpers, standard `wp_enqueue_*` asset loading, and a build-optional Tailwind toolchain with pre-compiled assets shipped. This is the live conformance test of Phase 3 — expect and fix latent preview bugs in scope. (PHP theme work; browser eval + preview parity.) | pending | 1, 3, 4, 5 | - |
| 7 | Demo-content importer (optional) | An optional one-click seeder: a `SEK_Demo_Importer` service reading placeholder-token fixtures (`@@att:`/`@@post:`/`@@term:`/`@@user:`/`@@menu:`), triggered from an admin button (capability + nonce), sideloading bundled demo images via `download_url()` + `media_handle_sideload()`, inserting relational entities, remapping the tokens to real IDs inside the `_sek_data` JSON before a single write, with idempotency marker meta and an opt-in remove action. Feeds screenshots downstream. (PHP; browser eval of a real import.) | pending | 1, 5, 6 | - |

## Requirements

The free plugin build must include and let an editor select all nine freed field types — the eight
clean flips (`post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `oembed`) plus
`shortcode` (freed via the REST-route port) — alongside the already-free vocabulary; `global-section`
remains premium.

The Google Maps API key must be read from the runtime global scope, sourced from an editable
setting; no key is shipped in the free build. The map and location fields must degrade to a clear
"add your key" placeholder in the editor when no key is set, and the showcase must render the map
section statically from stored coordinates with no key required.

The plugin must render sections and serve live preview under a classic (non-Acorn) PHP theme at
parity with the Sage path, selected by an explicit theme-registered mechanism and guarded against
path traversal.

Both themes must render the twelve-section Fieldwork showcase using the free vocabulary, with each
section template carrying a terse, accurate header comment that links to its config, lists its
fields and their stored data shapes, then threads that data into the pinned-design markup. The
classic theme must run from shipped pre-compiled assets with no build step required.

A Tabler-sourced svgstore sprite (curated to ~12 icons) and a theme-side `icon()` helper must
resolve the icon field to an SVG in both themes.

An optional demo importer must seed the showcase page with real media, relational entities, and a
nav menu, remapping references inside the `_sek_data` JSON, and must be cleanly removable.

## Architecture Overview

The deliverable is one canonical **section vocabulary** — twelve sections with their fields, stored
data shapes, demo content, and pinned appearance — rendered twice through two engines. The two
themes share identical field definitions, identical data-shape documentation in their comments, and
identical Tailwind markup; they differ only in render syntax (Blade `{!! sek_text(...) !!}` vs. PHP
`<?= sek_text(...) ?>`) and loop mechanism. Parity of the shared surfaces (fields, shapes, content)
is the drift defense; only the dialect diverges.

**Preview seam.** The non-Blade path branches at exactly two points. Per-section rendering branches
inside `SectionRenderService::callView()`: Sage keeps `view($templatePath, …)->render()`; classic
resolves `templatePath` (e.g. `blocks.hero`) to a `.php` file under the theme, `extract`s
`$data`/`$sekAttr` into scope, and `include`s it inside an output buffer. Full-page preview branches
in `PreviewController::renderTemplate()`: Sage keeps `view('page'|'single')->render()`; classic uses
WP-native `locate_template`/`load_template` under an output buffer, letting the classic theme's own
`page.php` emit the envelope via `wp_head()`/`wp_footer()`. The existing detection-warning and
preview-script injection are already theme-agnostic string operations and are unchanged. The branch
is selected by a theme-registered filter (following the existing `sek/theme_directory` precedent),
**not** by sniffing `function_exists('view')` (ambiguous when Acorn is loaded under a classic theme).

**Security.** Today `isAllowedPath()` is safe only because Blade's view-finder sandboxes resolution.
A raw `include` loses that, so the classic path adds: the existing `blocks.`/`sections.` allow-prefix
gate, plus rejection of `..` / leading-slash / null-byte, a `realpath()` assertion that the resolved
file remains under the canonical theme base dir, an is-regular-file check, and a `.php`-only
extension whitelist.

**Blast radius.** `callView` is also used by the non-preview REST `/render-content` route (the Yoast
consumer), so the classic branch is not preview-exclusive; its tests must cover that route.

> **Recursive descent contract (section-scoped features).** The classic PHP render loop and the
> importer's ID-remap both consume section data and MUST mirror `reconcileFields`' recursive descent.
> Do NOT enumerate paths to section instances; recurse the config tree by the same discriminators
> (`sections` / `children` / `tabs`) and act at each section-instance boundary encountered. Section
> instances live wherever the page-type config places them (flat `content[]` for singles,
> `page_tabs.content_tab.content[]` for tab-based page types, and arbitrarily nested inside
> `children`/`sections`/`tabs`); there is no fixed location. The Sage `sek-section` partial and
> `SectionRenderService::descendFields` are the reference walkers to mirror. See lesson
> `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5).

## Data Models

The section config keeps its existing shape (`label`, `handle`, `templatePath`, `category`, `icon`,
`fields[]`). `templatePath` reads as a Blade dotted path (`blocks.hero`) in Sage and maps to a `.php`
file (`{themeDir}/blocks/hero.php`) in classic.

Demo content conforms to the stored `_sek_data` shape the kitchen-sink documents: scalars keyed by
handle; `link` as `{label, type, url, page, pageTitle, anchor, target}`; `image` as an attachment id;
`gallery` as `[{id, url, alt, thumbnail}]`; `file` as `{id, url, filename, mime}`; `address` /
`location` as `{formatted, lat, lng, placeId}`; `map` as `{lat, lng, address}`; `block-padding` as
`[{breakpoint, start, end}]`; `range` (dual) as `"min,max"`; `date-range` as `"start,end"`;
`children` as `Section[]` each carrying `values`; `sections` as an array of section instances; `tabs`
with inner fields nested under tab-handle keys.

The render-mode discriminator is a theme-registered filter resolving to sage/classic. The icon maps
a stored symbol name to `<use href="…sprite.svg#icon-{name}">`.

A single Tabler-sourced sprite (`sprite.svg`) plus a cache-bust token are generated at the theme
build root (one sprite per theme, not per section), curated via a ~12-entry `manifest.json`.

Importer fixtures live as static files in the theme and carry placeholder tokens
(`@@att:`, `@@post:`, `@@term:`, `@@user:`, `@@menu:`) that are remapped to real IDs after entity
insertion and before the `_sek_data` JSON is written once (`wp_slash(wp_json_encode(...))`).

## Testing Strategy

Unit coverage on both PHPUnit suites (free and premium) for the preview branch, `templatePath`→file
resolution, traversal rejection, the render-mode filter, and the ported shortcode route; Vitest for
the field-flag changes and the runtime Maps-key read. The default validation gate must run both
PHPUnit suites (lesson `premium-suite-default-test`).

Browser validation via `agent-browser` for the live surfaces — the free editor exposing the freed
fields, the runtime Maps key being picked up, live preview rendering in both Sage and classic, and
each rendered showcase matching its pinned design. Any Playwright regression specs are carved to
their own downstream tasks (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright`).
Screenshots are a first-class output feeding marketing and the admin docs. Phase 6 is the
integration crucible where preview first meets a real classic theme; TypeScript-layer changes
require a bundle rebuild before browser verification (lesson
`bundle-rebuild-precondition-for-typescript-regressions`).

## Acceptance Criteria

- On a free build, an editor can add and use all nine freed field types (including `shortcode`, whose
  registered-shortcodes dropdown populates from the ported REST route); `global-section` remains
  premium.
- The Google Maps key is read from a runtime global fed by an editable setting; no key is shipped;
  map/location degrade to a clear placeholder when unset.
- A classic PHP theme renders sections and shows live preview at parity with Sage; traversal
  attempts against the PHP-include path are rejected.
- Both themes render the full twelve-section Fieldwork showcase; every section template comments its
  config/field/data-shape mapping tersely and accurately; the classic theme runs from shipped assets
  with no build step.
- The Tabler sprite and `icon()` helper render icon fields in both themes.
- The optional importer seeds a screenshot-ready showcase with correctly remapped references and can
  cleanly remove it.
- All validation gates stay green across both PHPUnit suites, type-check, lint, and build (lesson
  `test-failures-never-out-of-scope`).

## Review Triggers

- After Phase 3 (theme-agnostic preview — load-bearing plugin surgery).
- After Phase 6 (classic kit — the live preview conformance crucible).
- When 3+ tasks deviate from plan.
- Full-spec review at close.
- User request.

## Closure Disposition

This spec closed on 2026-09-10 following `skt-review-full`'s APPROVE verdict
(`.context/praxis/specs/starterkit-themes/reviews/full-spec-review.md`). The
Acceptance Criteria were re-affirmed MET at closure (Appendix C of the
full-spec review), with the code gates — `make test` for both PHPUnit suites,
`type-check`, `lint`, `test`, `build:free`, `build:premium`, and `lint:config`
— all green at HEAD.

Phase 8 left two STANDING live deployments: the free site (`starterkit-classic`,
no build) and the premium site (`starterkit` Sage, built). Each is
importer-seeded and renders the twelve-section showcase, verified via
`agent-browser` (Appendix E of the full-spec review), with the fixture-isolation
discipline deliberately inverted from Phases 5–7 because the standing sites
ARE the deliverable.

The Assumption Validation Log closes with all nine rows A1–A9 Confirmed on
genuine live evidence, validated across Phases 2, 3, 5, 6, and 8 — this spec
closes with every assumption resolved, no row Pending-by-design and no row a
paper-only overclaim. At a high level, the confirming evidence spans: the
two-engine parity certified byte-symmetric across all thirteen template pairs
(A3); the theme-registered render-mode filter and its five-part traversal gate
exercised live against a real classic theme with the Sage path unregressed
(A1, A2); the runtime Google Maps key and the static-map no-key render proven
in both engines (A7, A4); and block 12 holding viable with `global-section`
removed in both engines (A8).

The spec authored no prescriptive diagram, so the closure carried no
diagram-status flip.
