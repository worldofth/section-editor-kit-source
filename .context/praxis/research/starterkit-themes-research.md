# Research — Starter Kit Themes

Consolidated findings from the five research agents run during `create-spec` for the
`starterkit-themes` spec. Each section is the distilled, decision-relevant output; file paths are
authoritative at spec-authoring time and must be runtime-verified before implementation
(lesson `handoff-runtime-read`).

---

## 1. Preview refactor seam (Blade coupling)

The Blade coupling for rendering + preview is three lines:

- `SectionRenderService::callView()` — `view($templatePath, ['data' => $values, 'sekAttr' => $sekAttr])->render()`.
  The single funnel for per-section rendering. Both `renderSection()` (fragments/popup) and
  `renderSectionInstance()` (the REST `/render-content` walker) route through it.
- `PreviewController::renderTemplate()` — `view()->share('_sek_data', …)` then
  `view('page'|'single')->render()`. Renders the whole theme envelope through Blade layout
  inheritance (`layouts/app.blade.php` → `wp_head`/`@vite`/`@yield` → `wp_footer`).

Full-page and popup preview both call `renderTemplate()`. Detection-warning injection
(`injectDetectionWarnings`) and preview-script injection (`injectPreviewScripts`) are already
theme-agnostic string `str_replace('</body>', …)` operations — no change needed (but they silently
no-op if the theme omits a literal `</body>`).

**No Sage-vs-classic discriminator exists.** The plugin unconditionally assumes `view()`. The only
theme-awareness is the `sek/theme_directory` filter (config discovery only). Recommendation: an
explicit theme-registered render-mode filter, NOT `function_exists('view')` sniffing (Acorn can be
present under a classic theme).

**Allow-gate / security.** `SectionRenderer::isAllowedPath()` accepts prefixes `blocks.` / `sections.`.
Today it is safe only because Blade's view-finder sandboxes resolution. A raw `include` of a resolved
`.php` file needs added hardening: reject `..`/leading-slash/null-byte; `realpath()`-under-theme-base
assertion; is-regular-file check; `.php`-only. Resolve `blocks.hero` → `{themeDir}/blocks/hero.php`,
`extract` `$data`/`$sekAttr`, `include` under `ob_start()`.

**Blast radius.** `callView` also serves the non-preview REST `/render-content` route (Yoast
consumer) — the branch is not preview-exclusive.

**Tests.** The suite runs without a Sage theme, so `view()` is undefined; tests override
`renderTemplate` / `renderFragmentView` / `callView` to avoid Blade — meaning the `view()` calls are
currently unit-untested. New tests needed for: dotted-path→`.php` resolution, traversal rejection,
missing-file→`sek-preview-error` parity, `$sekAttr` echo by an included stub, full-page via
`load_template`, and the discriminator (make it an overridable protected method).

---

## 2. Field-tier audit (free migration)

Gating clears four layers, but the operative ones are `build-profiles/free.yaml` group booleans and
(the overlooked one) the picker YAMLs. Per-field verdict:

| Field | Status | Verdict | Notes |
|---|---|---|---|
| post-object | premium (`wordpress-relational`) | CLEAN FLIP | `/wp/v2/search` (WP core) |
| taxonomy | premium (same) | CLEAN FLIP | `/wp/v2/{taxonomy}` (WP core) |
| user | premium (same) | CLEAN FLIP | `/wp/v2/users` (WP core) |
| menu | premium (same) | CLEAN FLIP | `/wp/v2/menus` (WP core, needs `edit_theme_options`) |
| address | premium (`compound-fields-premium` **and** `google-maps`) | CLEAN FLIP + caveat | needs Maps key; no premium PHP |
| map | premium (same two groups) | CLEAN FLIP + caveat | needs Maps key + map id |
| location | premium (same two groups) | CLEAN FLIP + caveat | needs Maps key + map id |
| oembed | premium (`wordpress-content`; wysiwyg is force-enabled, oembed is not) | CLEAN FLIP | theme must resolve stored URL (`wp_oembed_get`); free plugin has no auto-embed |
| shortcode | premium (`wordpress-shortcodes`) | ENTANGLED | `/sek/v1/shortcodes/registered` is pro-only — port to free `RestController` |
| global-section | premium | STAYS PREMIUM | custom DB table, 7 REST routes, repository; free `ConfigLoader` rejects nested global-section |

**Mechanical change:** set `wordpress-relational`, `wordpress-content`, `wordpress-shortcodes` → true,
and BOTH `compound-fields-premium` AND `google-maps` → true in `free.yaml`. Relocate the eight picker
YAMLs from `section-editor-kit-pro/configs/field-types/` into `section-editor-kit/configs/field-types/`
(watch the collision-warning path if copied rather than moved). Port the shortcode REST route. Sync
`vite-plugins/feature-flags.d.ts` (stale — omits the shortcodes group). Verify the PHP
`ExtensionRegistry` isn't a second picker source for these types.

**Maps key** is currently the build-time `VITE_GOOGLE_MAPS_KEY` (`GoogleMapsProvider.tsx`) — per the
spec decision this becomes a runtime global (Phase 2), so a pre-built free plugin can accept a key
without rebuild.

---

## 3. Sage render/preview contract → classic twin

**Render loop (Sage):** `page.blade.php`/`single.blade.php` → `content-page`/`content-single`
(`$sek = $_sek_data ?? sek()->getData(get_the_ID())`; page reads `page_tabs.content_tab.content`,
single reads flat `content`) → `sek-sections` (foreach) → `sek-section` (computes `$sekAttr`,
handles `__global_wrapper__` recursion via `do_action_ref_array('sek/render_global_section', …)`,
gates on `isAllowedPath` + `View::exists`, `@include($templatePath, ['data' => …, 'sekAttr' => …])`)
→ block. Nesting recurses data-driven (a block re-includes `sek-sections` for its child arrays);
`SectionRenderService::descendFields` is the config-type-driven PHP walker (sections/children/tabs).

**Helpers:** all `sek_*` are plain WP-core PHP (no Blade). BUT `sek_text` / `sek()` are in the
**plugin** (`includes/helpers.php`, always loaded), while `sek_image` / `sek_image_url` /
`sek_resolve_attachment_id` are in the **Sage theme** (`app/helpers.php`) — the classic theme must
redefine those. There is **no `sek_url`** anywhere (blocks emit URLs raw); define one if wanted.
`$sekAttr` is a per-section computed string, not a helper; every top-level block element must print it.

**Config discovery** (`.sek.yml` + `ConfigLoader`) is engine-neutral: rooted at
`apply_filters('sek/theme_directory', get_template_directory())`, reads `sections:` (scanned
recursively for `*.yml`, registered by `handle`) and `postTypes:` (`main.yaml` fallback). A classic
theme just needs its own `.sek.yml` + sections dir + `config/post-types`. `templatePath` is resolved
to a file **by Blade** today — the classic resolver is the Phase 3 plugin work.

**Assets:** the plugin never enqueues front-end theme assets — 100% the theme's job via
`wp_enqueue_*` on `wp_enqueue_scripts`. Because preview renders the full theme template, the theme's
own enqueues also style the preview iframe.

**Icons:** `scripts/build-icons.mjs` (svgstore) is reusable; it reads a flat SVG folder + a
`manifest.json` and emits one external sprite + a cache-bust token. Currently sources Font Awesome.
**Nothing renders the icon field to an SVG anywhere today** — the theme must add an `icon()` helper
mapping the stored symbol name to `<use href="…#icon-{name}">`.

**Classic theme must provide:** its own `.sek.yml` + configs; a plain-PHP render loop mirroring the
Sage descent (incl. `__global_wrapper__` recursion, `isAllowedPath` gate, `$sekAttr` emission); its
own image/`sek_url`/`icon()` helpers; `wp_enqueue_*` asset loading; its own sprite.

---

## 4. Demo-content importer

**Decisive finding:** no WXR/OCDI importer remaps IDs inside a post-meta JSON blob — they only touch
`post_content`, featured images, and menus. Since references live in `_sek_data`, a custom
old→new ID remap pass is required regardless, which points to a lightweight programmatic seeder.

**Recommended shape:** an admin-button-triggered `SEK_Demo_Importer` service (capability + nonce)
reading static theme fixtures that use **placeholder tokens** (`@@att:hero`, `@@post:case-study-1`,
`@@term:`, `@@user:`, `@@menu:`) instead of real IDs — human-readable, diffable, and immune to the
"integer that looks like an ID but isn't" problem. Insert entities in dependency order (terms →
author → attachments → posts → menu), build token→new-ID maps, string-replace tokens in the payload,
then `update_post_meta($page, '_sek_data', wp_slash(wp_json_encode($remapped)))` once.

**Media:** bundle demo images inside the theme (sourced from pinned Picsum `/id/{id}/{w}/{h}.jpg` at
authoring time for determinism) and sideload from local files via `download_url()` +
`media_handle_sideload()`; set `_source_url` and a `_sek_demo_content` marker on every created entity.

**Pitfalls:** idempotency (version option + marker meta; look up terms/menus by slug before
creating); opt-in "remove demo content" action (never auto-delete on theme switch); sideloading
performance (bundle locally, run sequentially with per-image error handling); `wp_slash()` before
writing meta.

**Verify at implementation:** whether the plugin exposes a canonical validated `_sek_data` writer to
use instead of raw `update_post_meta`.

---

## 5. Icon set choice

Constraints: must ship as a flat folder of individual SVGs (svgstore-compilable), ~24px line style
(not FA's 512px solid), redistribution-safe license.

**svgstore gotcha (applies to all outline sets):** `build-icons.mjs` force-stamps
`fill="currentColor"` on the `<symbol>`, which overrides an outline set's root `fill="none"` and
flood-fills stroke-based icons into solid blobs. Fix: drop the fill override / stamp `fill="none"` +
`stroke="currentColor"`. Fill-based sets don't need this; outline sets do.

**Decision: Tabler Icons** (`@tabler/icons`, flat `icons/outline/*.svg`) — MIT (no attribution),
24×24 / 2px outline (holds up next to bold Bitter display type), ~6,180 icons with a parallel
`filled/` folder for accent moments, one-line source swap. Runner-up: **Lucide** (`lucide-static`,
ISC, ~1,740, cleanest but no filled companion). Avoid: **Remix** (custom non-OSI license + nested
folders) and **Heroicons** (no clean raw-SVG npm package; 1.5px too light).

Per the spec: curate to a ~12-icon `manifest.json` (only the icons the showcase uses), not the full
set. Pin the Tabler version (older releases embedded a transparent bounding rect; current `main`
does not).
