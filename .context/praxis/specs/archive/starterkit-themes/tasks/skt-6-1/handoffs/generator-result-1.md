# Generator Result — skt-6-1

## What was implemented

Scaffolded a new, classic (non-Blade) PHP WordPress theme, **Fieldwork Classic**, at
`site/web/app/themes/fieldwork-classic/` — the pinned default name, unchanged. It is
distinct from both `site/web/app/themes/sage/` and `site/web/app/themes/fieldwork/`
(the Blade kit), neither of which was edited. The theme activates cleanly, flips the
plugin's `sek/render_mode` filter to `classic`, and renders a full page end-to-end
through a hand-written, visible recursive-descent PHP render loop that is a
behavioural mirror of the Blade `fieldwork` theme's
`sek-sections.blade.php`/`sek-section.blade.php` pair. This is also the first live
conformance test of the Phase 3 theme-agnostic preview refactor — driven end-to-end
via agent-browser against the free site's live-preview iframe — and it passed clean:
**no latent plugin/theme-bootstrap bugs were found**, so no plugin file was touched.

Every deliverable named in the prompt is present:

1. **Theme headers + bootstrap** — `style.css` (Theme Name `Fieldwork Classic`, text
   domain `fieldwork-classic`, `Requires PHP: 8.2`), `functions.php` (no Acorn — plain
   `require`s of `inc/helpers.php` + `inc/render.php`, `after_setup_theme` supports,
   nav-menu registration, asset enqueue).
2. **The render-mode flip** — `functions.php` registers
   `add_filter('sek/render_mode', function () { return 'classic'; });`
   unconditionally at theme load (not gated behind any conditional). Verified live:
   `\SEK\SectionRenderer::renderMode()` returns `'classic'` the moment the theme is
   active (`wp eval` smoke test, see Validation).
3. **The plain-PHP render loop, visible in the theme** — `inc/render.php`, exposing
   `fieldwork_render_sections(array $sections): string` and
   `fieldwork_render_section(array $section, ?string $sekAttr = null): string`, plus a
   private `fieldwork_include_block()` helper. Behaviourally cross-checked line-by-line
   against `sek-sections.blade.php` + `sek-section.blade.php`: the outer
   `data-sek-sections` wrapper; the `__global_wrapper__` branch (fires
   `do_action_ref_array('sek/render_global_section', [&$resolved, $uniqueId])`,
   recurses each resolved child with `sekAttr` forced to `''`); the allow-gate
   (`SectionRenderer::isAllowedPath()` AND a non-null
   `SectionRenderer::resolveTemplateFile()` result — the plugin's own gate, not a
   hand-rolled check); each block included with **only** `$data` and `$sekAttr` in
   scope via a static closure (matching `includeClassicTemplate()`'s contract exactly,
   phase-3-preview-contract.md §2); the `$sekAttr` default-vs-passed contract
   (explicit value wins, forcing `''` on resolved global children); the fallback
   `sek-preview-error` div carrying the raw `$sekAttr`.
4. **Full-page templates + envelope** — `page.php` + `index.php`, each fetching its
   own section data via `sek()->getData(get_the_ID())` (no `view()->share()`
   equivalent exists in classic mode) and calling `fieldwork_render_sections()`.
   Envelope split across `header.php`/`footer.php` (the idiomatic classic-theme
   `get_header()`/`get_footer()` pattern) — `header.php` emits `wp_head()`,
   `footer.php` emits `wp_footer()` and the load-bearing literal `</body>`. No
   `single.php` — the showcase is a `page`-post-type-only demo (main.yaml is the
   catch-all `'main'` config, confirmed via `ConfigLoader::getConfigForPostType()`),
   and neither `fieldwork` nor `sage` ship one either (trimmed-surface precedent from
   skt-5-1).
5. **Helper functions** — `inc/helpers.php`: `sek_resolve_attachment_id()`,
   `sek_image()`, `sek_image_url()` (delegate to `sek()`, byte-identical logic to
   `fieldwork`'s), `icon()` (manifest-membership check, not sprite parsing;
   `<svg><use href="{spriteUri}?v={mtime}#icon-{name}"></use></svg>`, degrades to `''`
   for an uncurated name or missing sprite), `sek_static_map()` (deterministic
   address/coords card + `map-pin` glyph, zero Google Maps JS, zero API key, returns
   `''` when lat/lng is null). No `sek_url()` helper — mirrors `fieldwork`, which has
   none. `sek_text()`, `sek_compose_shortcode_value()`, `sek()` are NOT redefined
   (they're the plugin's globals).
6. **Icon sprite** — `resources/icons/manifest.json` (the same 12 curated
   Tabler-outline icons as `fieldwork`/the playground) + `bin/build-icons.mjs`
   (theme-local `svgstore` + `@tabler/icons` pipeline, same
   `require.resolve('@tabler/icons/outline/arrow-right.svg')` anchor precedent).
   **Regenerate:** `cd site/web/app/themes/fieldwork-classic && npm install && npm run
   build:icons`. Ran it; produced `public/icons/sprite.svg` with all 12
   `id="icon-<name>"` symbols (grep-confirmed).
7. **Build-optional Tailwind + shipped assets (A5)** — `resources/css/{app.css,
   tokens.css, relume.css}` + `tailwind.config.js` mirror `fieldwork`'s token/font
   layer and Relume-preset class vocabulary, compiled via the Tailwind v4 **CLI**
   (`@tailwindcss/cli`, not the Vite plugin `fieldwork` uses — this theme has no dev
   server) into a committed `public/css/app.css`. Enqueued via standard
   `wp_enqueue_style()`/`wp_enqueue_script()` in `functions.php`, keyed off
   `filemtime()` for cache-busting — no `@vite`, no Acorn. Ran `npm install && npm run
   build` — produced a real 216 KB minified `public/css/app.css` (4 cosmetic
   `max-width: 100%` optimizer warnings, same class as `fieldwork`'s own build
   warnings per skt-5-1's precedent — not new, not errors) and the 12-symbol sprite.
8. **Config discovery + the section allowlist** — `.sek.yml`
   (`postTypes: config/post-types` / `sections: blocks` — note `blocks`, not
   `resources/views/blocks`, per the plain-PHP top-level-`blocks/`-dir convention the
   prompt specifies) and `config/post-types/main.yaml`, whose `page_tabs.content_tab.
   content` field (`type: sections`) pre-declares all twelve Fieldwork handles
   verbatim. `blocks/.gitkeep` created as the discovery target for skt-6-2…skt-6-5.
   **Config-schema lint gap closed**: extended the root `package.json`'s `lint:config`
   block-pass glob to add `site/web/app/themes/fieldwork-classic/blocks` as an
   explicit positional dir alongside the existing
   `site/web/app/themes/*/resources/views/blocks` glob. Ran `npm run lint:config` from
   the repo root: both passes stay green — 24/24 section YAMLs pass (13 fieldwork + 11
   sage; fieldwork-classic's empty `blocks/` correctly reports "No config files
   found", not a failure) and 5/5 post-type YAMLs pass (fieldwork-classic's
   `main.yaml` included).

## Files changed

New files under `site/web/app/themes/fieldwork-classic/` (24 tracked files after
`.gitignore` exclusions — `node_modules/` is excluded by the theme's own
`.gitignore`; confirmed via `git add -n`, all 24 stage correctly):

- `site/web/app/themes/fieldwork-classic/style.css` — theme header block
- `site/web/app/themes/fieldwork-classic/functions.php` — render-mode flip, theme
  supports, asset enqueue, `inc/` requires
- `site/web/app/themes/fieldwork-classic/index.php`, `.gitignore`, `.editorconfig`
- `site/web/app/themes/fieldwork-classic/header.php`, `footer.php` — envelope split
  (`wp_head()`/`wp_body_open()` in header; the literal `</body>` + `wp_footer()` in
  footer)
- `site/web/app/themes/fieldwork-classic/page.php` — showcase full-page template
- `site/web/app/themes/fieldwork-classic/inc/render.php` — the visible recursive-
  descent render loop (`fieldwork_render_sections()`, `fieldwork_render_section()`,
  `fieldwork_include_block()`)
- `site/web/app/themes/fieldwork-classic/inc/helpers.php` — `sek_image*()`,
  `icon()`, `sek_static_map()`
- `site/web/app/themes/fieldwork-classic/.sek.yml` — config-discovery mapping
  (`blocks`, not `resources/views/blocks`)
- `site/web/app/themes/fieldwork-classic/config/post-types/main.yaml` — twelve-handle
  section allowlist
- `site/web/app/themes/fieldwork-classic/blocks/.gitkeep` — section-config discovery
  target for skt-6-2…skt-6-5
- `site/web/app/themes/fieldwork-classic/resources/css/{app.css,tokens.css,
  relume.css}` — build-optional Tailwind source (tokens.css/relume.css are verbatim
  copies of `fieldwork`'s)
- `site/web/app/themes/fieldwork-classic/tailwind.config.js` — Relume preset, verbatim
  copy of `fieldwork`'s
- `site/web/app/themes/fieldwork-classic/resources/icons/manifest.json` — 12-icon
  curated manifest, verbatim copy of `fieldwork`'s
- `site/web/app/themes/fieldwork-classic/bin/build-icons.mjs` — theme-local svgstore
  sprite build
- `site/web/app/themes/fieldwork-classic/package.json`, `package-lock.json` — CLI
  Tailwind + svgstore + `@tabler/icons` toolchain
- `site/web/app/themes/fieldwork-classic/public/css/app.css` — **committed**, compiled
  output
- `site/web/app/themes/fieldwork-classic/public/icons/sprite.svg` — **committed**,
  built sprite
- `site/web/app/themes/fieldwork-classic/public/js/app.js` — **committed**, minimal
  placeholder documenting the optional `sekInit`/`sekDestroy` lifecycle contract (no
  widgets registered — none of the twelve blocks need one yet, mirrors `fieldwork`'s
  own `resources/js/app.js`)

Infrastructure files modified (outside the theme directory, both load-bearing —
see Deviations):

- `site/.gitignore` — added `!web/app/themes/fieldwork-classic/`
- `package.json` (repo root) — extended the `lint:config` block-pass glob

No plugin file was modified (see "Live preview conformance" below — the conformance
test passed clean).

## Deviations

1. **`site/.gitignore` negation** (`pre_approved: true`, `budget_counted: false` per
   the prompt's explicit instruction). Added `!web/app/themes/fieldwork-classic/`
   immediately after the existing `!web/app/themes/fieldwork/` line. Without it the
   entire new theme is invisible to git. Verified via `git add -n
   site/web/app/themes/fieldwork-classic`: all 24 files stage; `node_modules/` (theme's
   own `.gitignore`) remains excluded.

2. **`package.json` `lint:config` glob extension** (`pre_approved: true,
   budget_counted: false` — the prompt names this the preferred path over the
   evaluator hand-validation fallback). Added
   `site/web/app/themes/fieldwork-classic/blocks` as an explicit positional dir to the
   block-schema pass. Confirmed both passes green post-edit (24/24 section YAMLs,
   5/5 post-type YAMLs — see "What was implemented" §8 for the exact counts).

3. **`.gitignore` does NOT blanket-exclude `/public/*`** the way `fieldwork`'s does —
   per the prompt's A5 instruction, this theme's compiled CSS/JS/sprite are shipped
   and must be committed. `public/css/app.css`, `public/js/app.js`, and
   `public/icons/sprite.svg` are all tracked; only `node_modules/` is excluded.
   Regenerate command: `cd site/web/app/themes/fieldwork-classic && npm install && npm
   run build` (runs `build:css` via `@tailwindcss/cli` then `build:icons` via
   `svgstore`). The committed artefacts are sufficient on their own — no build step is
   required to run the theme.

4. **Tailwind toolchain uses the CLI (`@tailwindcss/cli`), not the Vite plugin**
   `fieldwork` uses. This theme has no Acorn/Vite dev-server integration by design
   (plain classic theme, no `@vite` blade directive equivalent), so the CLI
   (`tailwindcss -i resources/css/app.css -o public/css/app.css --minify`) is the
   natural build-optional fit: it produces the same committed static CSS output
   `wp_enqueue_style()` needs, with no runtime dependency on a dev server or Acorn
   asset manifest. `tailwind.config.js` (Relume preset) and `resources/css/
   {tokens.css,relume.css}` are verbatim copies of `fieldwork`'s so the class
   vocabulary the section tasks (skt-6-2…skt-6-5) will use compiles identically in
   both themes.

5. **Envelope split across `header.php`/`footer.php`** rather than a single
   monolithic `page.php`/`index.php` emitting the full `<html>` document inline. This
   is the idiomatic classic-WordPress-theme pattern (`get_header()`/`get_footer()`)
   and satisfies the envelope contract identically: `PreviewController::
   renderClassicTemplate()` buffers the FULL output of whichever template
   `load_template()` resolves, including anything that template pulls in via
   `get_header()`/`get_footer()` — so the literal `</body>` and `wp_head()`/
   `wp_footer()` calls only need to exist SOMEWHERE in the combined buffered output,
   not literally inside `page.php` itself. Verified live (see Validation) — the
   preview iframe's buffered HTML contains all three anchors and both injectors fire.

6. **`page.php`'s "should I render sections vs. `the_content()` fallback" condition**
   uses `\SEK\SectionRenderer::isPreviewContext()` where the Blade
   `content-page.blade.php` uses `isset($_sek_data)`. Classic full-page render has no
   `view()->share()` equivalent, so there is no `$_sek_data` variable to test
   `isset()` against. `isPreviewContext()` is the classic-native analog of the same
   underlying signal Blade's check relies on — "are we in an override/preview
   render?" — both are true exactly when `SectionRenderer::setOverride()` is active
   (i.e., during `renderFullPage()`/`renderPopupPage()`), false on a live page render.
   Verified live: with the test page's empty `_sek_data`, the live (non-preview) HTTP
   render correctly falls through to `the_content()` and omits `data-sek-sections`;
   the preview-iframe render (override active) correctly emits the `data-sek-sections`
   wrapper even with zero sections.

7. **Static-map and icon design choices mirror `fieldwork`'s exactly** (inline
   deterministic card for the static map — zero network calls, matters for
   reproducible screenshots/CI; manifest-membership check rather than sprite parsing
   for `icon()`) — same rationale as skt-5-1's Deviations 4–5, not re-derived
   independently; behavioural parity with the Blade theme was the explicit goal so
   both kits render the showcase identically.

8. **No `single.php`.** The showcase demo is `page`-post-type only. `main.yaml`
   registers as WordPress's catch-all `'main'` config (confirmed via
   `ConfigLoader::getConfigForPostType()`'s fallback-to-`'main'` logic when no
   post-type-specific config exists), and neither `sage` nor the Blade `fieldwork`
   theme ships a `single.blade.php` either (skt-5-1's trimmed-surface precedent). A
   non-page post type falls through `locate_template(['single.php', 'singular.php',
   'index.php'])` to `index.php`, which handles it gracefully (its own
   `sek()->getData()`/`fieldwork_render_sections()` call, same as `page.php`).

No other deviations. The theme name (`fieldwork-classic`) was not changed from the
task-creation pin.

## Live preview conformance (the crucible) — clean pass, zero plugin fixes needed

Per `live-user-reproductions-belong-to-agent-browser-not-playwright`, agent-browser
against the free site (`.context/praxis/config/commands.json` →
`wordpress.free`) was the browser-gate throughout — no Playwright spec was authored.

**Sequence driven:**
1. `make up SITE=free` (Docker preflight) → `make isAccessible SITE=free` confirmed
   HTTP 200.
2. `wp theme activate fieldwork-classic` on the free site — **succeeded cleanly, no
   fatal**.
3. `wp eval` smoke test (pre-browser): `SectionRenderer::renderMode()` → `'classic'`;
   `isAllowedPath('blocks.hero')` → `true`; a traversal payload
   (`blocks...\/../../wp-config`) through `resolveTemplateFile()` → `null` (rejected
   before any filesystem touch); `icon('map-pin')` and `sek_static_map(...)` both
   render correctly.
4. End-to-end render-loop smoke test: authored a throwaway (never committed, deleted
   immediately after) `blocks/_smoketest.php`, called `fieldwork_render_sections()`
   directly via `wp eval` with a real section-instance array. Confirmed: default
   `sekAttr` is `''` outside preview context; forcing `SectionRenderer::setOverride()`
   flips it to `' data-section-id="{id}"'` exactly as the contract specifies; a
   disallowed `templatePath` correctly falls to the `sek-preview-error` div. Deleted
   the throwaway file immediately after (never part of git status — confirmed by the
   final `git status --porcelain` check).
5. `curl` against the live page (`/sek-section-editor-test-page/`, post id 5, empty
   `_sek_data`) — HTTP 200; exactly one literal `</body>` and one `</html>`; Bitter/
   Manrope Google Fonts import present; `public/css/app.css` correctly enqueued with
   a `filemtime()`-derived `?ver=`; `data-sek-sections` correctly ABSENT (live,
   non-preview render with empty section data → the documented `the_content()`
   fallback, not a bug).
6. **agent-browser, logged in via the `wp-login-flow`**: navigated to
   `post.php?post=5&action=edit`. Screenshot confirms the preview iframe renders the
   theme's actual header/footer chrome ("SEK Free" title, "© 2026 SEK Free" footer)
   with **no fatal error, no PHP warning surfaced in the iframe** (the two `Deprecated:
   strpos()`/`str_replace()` notices visible at the top of the screenshot are
   pre-existing WordPress-core deprecations on the wp-admin chrome itself, unrelated
   to this theme — confirmed by their file path, `wp-includes/functions.php`). The
   editor correctly shows "No sections added yet. Add one below to get started." —
   the expected allowlist-intersected-with-zero-discovered-configs empty state
   (`AddComponentButton.tsx` returns `null`/the empty-state copy when
   `availableSections.length === 0`), same as skt-5-1's precedent.
7. Inspected the preview iframe's buffered document directly (`contentDocument`):
   `data-sek-sections` wrapper present (even with zero sections — confirms Deviation
   6's `isPreviewContext()` branch fires correctly); the injected preview-script
   `<script type="module" src="...">` tag present; the injected `<script
   data-sek-preview>` config tag present; `body` class carries
   `wp-theme-fieldwork-classic`, confirming the correct theme rendered the preview.
   **Both injectors fired** — direct confirmation that `injectDetectionWarnings()` and
   `injectPreviewScripts()`'s `str_replace('</body>', ...)` anchors found their
   target in this theme's buffered output.

**Traversal gate**: confirmed via the `wp eval` smoke test in step 3 (the per-section
include path's gate). Per-section *fragment* rendering through the live preview
POST endpoint gets its first real exercise once blocks land in skt-6-2 — correctly
out of reach here since `blocks/` is empty by design (no addable sections yet).

**Result: no latent plugin or theme-bootstrap bug surfaced.** The Phase 3 preview
refactor's classic-branch contract (render-mode flip, `includeClassicTemplate()`
closure scope, the no-`_sek_data`-share full-page difference, the `</body>` injection
anchor, the five-part traversal gate) held exactly as documented against this real
non-Blade theme with zero plugin edits required. Per
`discovery-first-scope-expansion-vs-phase-boundary-deferral`, the discipline was
applied faithfully — the absence of a fix isn't a shortcut, it's the outcome of
actually running the full conformance sequence above and finding it clean.

**No TypeScript was touched** (`bundle-rebuild-precondition-for-typescript-
regressions` — not applicable; no `.ts`/`.tsx` file in the plugin's editor bundle
was edited, so no `npm run build:free && npm run build:premium` rebuild was
required).

**Cleanup**: the throwaway smoke-test block file was deleted; the active theme was
switched back to `sage` (pre-task state, confirmed via `wp theme list`); the
free-site Docker containers brought up for this task were brought back down
(`make down SITE=free`); the browser session was closed (`agent-browser close`).
Final `git status --porcelain` shows only `package.json`, `site/.gitignore` modified
and `site/web/app/themes/fieldwork-classic/` untracked — no plugin file, no `sage/`
file, no `fieldwork/` file appears.

## Coordination notes

skt-6-2…skt-6-5 must NOT edit `config/post-types/main.yaml` (this task owns the full
twelve-handle allowlist, mirroring the skt-5-1 precedent for `fieldwork`) — they
author only `blocks/<handle>.yaml` + `blocks/<handle>.php`. Each block template must
be included via ONLY `$data`/`$sekAttr` (see `inc/render.php`'s
`fieldwork_include_block()`) and must self-emit `{$sekAttr}` on its top-level element
(matching the Blade `{!! $sekAttr !!}` convention) — the plugin's
`injectDetectionWarnings()`/fragments-mode fallback-wrapper both key off a literal
`data-section-id="{escaped-id}"` substring match in the rendered HTML.

The same icon-name reconciliation gap skt-5-1 flagged for `fieldwork` applies here
too: the vocabulary doc's demo content names icon symbols (`compass`, `layout`,
`life-buoy`) not present in the 12-icon curated manifest (`code` **is** in the
12-set). `icon()` degrades gracefully (`''`) for any unmapped name — this is a
content decision for the section-authoring tasks, not a blocker, and not something
this task resolves.

`blocks/.gitkeep` will need to be removed (or simply become moot) once skt-6-2 adds
the first real `blocks/*.yaml`/`*.php` pair — no action needed from this task.

## Lessons applied

- **`section-callsites-must-mirror-reconciliations-recursive-descent`** (weight 5):
  `inc/render.php`'s `fieldwork_render_section()` was authored by direct,
  line-by-line cross-check against `sek-section.blade.php` (the __global_wrapper__
  action-fire + recursion, the allow-gate order, the `$sekAttr` default-vs-passed
  contract), not re-derived from the prose description. The Blade reference walker
  itself does not recurse into a rendered section's own nested `sections`/`children`
  fields (confirmed by reading `callout.blade.php`, whose `embeddedCta` field is a
  `type: sections` value that the block reads directly via `$data['embeddedCta'][0]
  ['values']`, never re-invoking the section partial) — so mirroring the reference
  walker byte-for-byte, rather than inventing a deeper generic recursion the source
  doesn't have, IS the correct application of the lesson here. This was cross-checked
  explicitly, not assumed.
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral`** (weight 3): the
  live-preview conformance crucible was run to completion (Docker up → theme activate
  → `wp eval` smoke tests → agent-browser full-page preview → iframe-document
  inspection → cleanup) rather than stopping at "theme activates cleanly." No bug
  surfaced needing an in-scope fix — the discipline's honest outcome when the
  conformance test is actually run through to its end and comes back clean, not a
  shortcut taken to avoid running it.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): not
  triggered — no `.ts`/`.tsx` file was edited (zero plugin TypeScript touched, since
  the conformance pass found no bug requiring a TS-layer fix). Noted explicitly per
  the prompt's instruction to enumerate all four prescribed lessons even where a
  lesson's precondition didn't fire.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4):
  agent-browser was the sole browser-gate for the conformance test (login flow →
  post-edit navigation → iframe inspection → screenshot). No Playwright spec was
  authored inside this task, matching the lesson's explicit carve-out instruction.
