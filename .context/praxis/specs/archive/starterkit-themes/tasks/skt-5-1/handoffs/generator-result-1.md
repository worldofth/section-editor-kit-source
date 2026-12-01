# Generator Result — skt-5-1

## What was implemented

Scaffolded a new Sage/Blade WordPress theme, **Fieldwork**, at
`site/web/app/themes/fieldwork/` — distinct from the existing
`site/web/app/themes/sage/` dev/test theme, which was read-only throughout
(never edited). The new theme is activatable, config-discoverable, and
renders a page end-to-end via a byte-faithful copy of the sage theme's
recursive-descent section renderer.

Every deliverable named in the prompt is present:

1. **Theme headers + bootstrap** — `style.css` (Theme Name: Fieldwork, text
   domain `fieldwork`), `functions.php` (Acorn bootstrap, mirrors sage's
   shape), `composer.json` (`roots/acorn: ^5.0`, PSR-4 `App\` → `app/`).
2. **Config discovery + section allowlist** — `.sek.yml` (the same two-line
   `postTypes:`/`sections:` mapping as sage) and
   `config/post-types/main.yaml`, whose `page_tabs.content_tab.content`
   field (`type: sections`) pre-declares all twelve Fieldwork handles:
   `hero`, `feature-highlights`, `showreel`, `testimonial`, `team`,
   `pricing`, `job-listing`, `event`, `faq`, `related-articles`, `find-us`,
   `callout`. `resources/views/blocks/` was created (with `.gitkeep`) as the
   section-config discovery target for skt-5-2…skt-5-6.
3. **The render loop** — `resources/views/partials/sek-sections.blade.php`
   and `sek-section.blade.php` are byte-identical copies of sage's originals
   (verified diff-clean): the `__global_wrapper__` recursion, the
   `\SEK\SectionRenderer::isAllowedPath()` gate, the
   `@include($templatePath, ['data' => ..., 'sekAttr' => ...])` call, and
   the `$sekAttr` default-vs-passed contract are all preserved exactly.
   `content-page.blade.php` was adapted (not byte-copied) because
   Fieldwork's `main.yaml` has no `settings_tab`/`bg_color` field — the
   background-colour wrapper `<div class="{{ $bgColor }}">` was dropped and
   `sek-sections` is now included directly; the section-extraction and
   delegation logic is otherwise unchanged.
4. **Layout + base views** — `resources/views/layouts/app.blade.php`
   (`wp_head()`/`wp_footer()`/`@vite()` envelope), `page.blade.php`,
   `index.blade.php`, plus the partials/composers those views depend on
   (`partials/page-header.blade.php`, `partials/content.blade.php`,
   `partials/entry-meta.blade.php`, `sections/header.blade.php`,
   `sections/footer.blade.php`, `sections/sidebar.blade.php`, and
   `app/View/Composers/App.php` + `Post.php` — the latter was initially
   missed and caused an `ErrorException: Undefined variable $title` on the
   blog-index route; added and verified, see Deviations).
5. **Asset pipeline** — `package.json`/`vite.config.js`/`tailwind.config.js`
   mirror sage's Vite/Tailwind/Relume toolchain (base path repointed to
   `/app/themes/fieldwork/public/build/`); `npm install && npm run build`
   was actually run and produced a working `public/build/manifest.json`.
6. **Helper functions** (`app/helpers.php`) — `sek_resolve_attachment_id()`,
   `sek_image()`, `sek_image_url()` copied verbatim from sage's
   `app/helpers.php`. New `icon(string $name, string $class = ...)` helper
   resolves a stored icon symbol name to
   `<svg ...><use href="{spriteUrl}?v={mtime}#icon-{name}"></use></svg>`,
   matching the playground's `Icon.astro` contract and skt-4-2's `icon-<name>`
   symbol-id convention exactly. New `sek_static_map(array $map)` helper
   renders `{lat, lng, address}` as a static, keyless, network-free inline
   card (see Deviations for the design rationale).
7. **Icon sprite** — `resources/icons/manifest.json` (the same 12 curated
   Tabler-outline icons as the playground: arrow-right, arrow-up,
   arrow-up-right, check, chevron-down, code, download, heart-handshake,
   map-pin, palette, player-play, sparkles) + `bin/build-icons.mjs`, a
   theme-local mirror of `scripts/build-icons.mjs` using `svgstore` and
   `@tabler/icons` (added as theme devDependencies so the build is
   self-contained). **Regenerate command:** `cd site/web/app/themes/fieldwork
   && npm install && npm run build:icons` (or `node bin/build-icons.mjs`).
   The sprite artefact (`public/icons/sprite.svg`) **is gitignored** — the
   theme's `.gitignore` mirrors sage's `/public/*` exclusion — so it was
   built once here to prove the pipeline works, but will not be committed;
   downstream consumers/CI must run the regenerate command.

## Files changed

All new files under `site/web/app/themes/fieldwork/` (44 tracked files;
`vendor/`, `node_modules/`, `public/build/`, `public/icons/sprite.svg` are
gitignored build output, not tracked):

- `site/web/app/themes/fieldwork/style.css` — theme header block
- `site/web/app/themes/fieldwork/functions.php` — Acorn bootstrap
- `site/web/app/themes/fieldwork/composer.json` / `composer.lock` — PHP deps (roots/acorn)
- `site/web/app/themes/fieldwork/index.php`, `.gitignore`, `.editorconfig`
- `site/web/app/themes/fieldwork/app/setup.php` — theme_support/menus/sidebars, mirrors sage
- `site/web/app/themes/fieldwork/app/filters.php` — excerpt filter, mirrors sage
- `site/web/app/themes/fieldwork/app/helpers.php` — `sek_image*` (copied) + new `icon()` + new `sek_static_map()`
- `site/web/app/themes/fieldwork/app/Providers/ThemeServiceProvider.php` — mirrors sage
- `site/web/app/themes/fieldwork/app/View/Composers/App.php` — `siteName()`, mirrors sage
- `site/web/app/themes/fieldwork/app/View/Composers/Post.php` — `title()`/`pagination()`, mirrors sage (see Deviations)
- `site/web/app/themes/fieldwork/.sek.yml` — config-discovery mapping
- `site/web/app/themes/fieldwork/config/post-types/main.yaml` — twelve-handle section allowlist
- `site/web/app/themes/fieldwork/resources/views/blocks/.gitkeep` — section-config discovery target
- `site/web/app/themes/fieldwork/resources/views/partials/sek-section.blade.php` — byte-identical copy of sage's
- `site/web/app/themes/fieldwork/resources/views/partials/sek-sections.blade.php` — byte-identical copy of sage's
- `site/web/app/themes/fieldwork/resources/views/partials/content-page.blade.php` — adapted (no settings_tab/bg_color in our config)
- `site/web/app/themes/fieldwork/resources/views/partials/{page-header,content,entry-meta}.blade.php` — copied from sage
- `site/web/app/themes/fieldwork/resources/views/layouts/app.blade.php`, `page.blade.php`, `index.blade.php` — copied/adapted from sage, text domain `fieldwork`
- `site/web/app/themes/fieldwork/resources/views/sections/{header,footer,sidebar}.blade.php` — copied from sage
- `site/web/app/themes/fieldwork/resources/css/app.css`, `editor.css`, `relume.css` — Tailwind/Relume pipeline, copied/adapted
- `site/web/app/themes/fieldwork/resources/js/app.js` — minimal, documents the optional `sekInit`/`sekDestroy` lifecycle contract but implements no widgets (none of the 12 blocks need one yet)
- `site/web/app/themes/fieldwork/resources/js/editor.js` — copied from sage
- `site/web/app/themes/fieldwork/resources/icons/manifest.json` — 12-icon curated manifest (mirrors playground's)
- `site/web/app/themes/fieldwork/bin/build-icons.mjs` — theme-local svgstore sprite build
- `site/web/app/themes/fieldwork/package.json`, `package-lock.json`, `vite.config.js`, `tailwind.config.js`, `theme.json` — asset pipeline, adapted from sage (base path, name, + svgstore/@tabler/icons devDeps)
- `site/web/app/themes/fieldwork/public/.gitkeep`, `resources/fonts/.gitkeep`, `resources/images/.gitkeep`
- **`site/.gitignore`** — added `!web/app/themes/fieldwork/` (see Deviations — required infrastructure change, outside the theme directory)

## Deviations

1. **`site/.gitignore` was modified to add `!web/app/themes/fieldwork/`.**
   Not anticipated by the prompt, but load-bearing: `site/.gitignore` line 7
   excludes `web/app/themes/*` with only `!web/app/themes/sage/` as a
   negation. Without adding the equivalent negation for `fieldwork`, the
   entire new theme is invisible to git — `git add` would silently pick up
   nothing. This is neither an edit to the sage theme nor to the plugin
   (the two things the prompt forbids editing); it is the minimum
   infrastructure wiring needed for the new theme to be committable at all,
   following the exact precedent sage already established. Verified via
   `git add -n` dry-run: all 44 theme files now stage correctly, and
   `vendor/`, `node_modules/`, `public/build/`, `public/icons/sprite.svg`
   remain correctly gitignored by the theme's own nested `.gitignore`.

2. **`app/View/Composers/Post.php` was added** even though the prompt's
   "What to build" list under "Layout + base views" didn't name it
   explicitly. Discovered via browser smoke-test: the blog-index route
   (`index.blade.php` → `partials.page-header`) fatals with `ErrorException:
   Undefined variable $title` without it, because `$title`/`$pagination()`
   in the page-header/content-page partials are supplied by sage's `Post`
   composer, not `App`. Copied verbatim (text domain updated to
   `fieldwork`) per the in-scope override for scaffold-blocking latent
   bugs — self-contained, one logical addition, directly required for the
   "activates + renders a page" target. `Comments.php` was deliberately
   NOT copied (no `comments.blade.php` exists in this scaffold; nothing
   references it).

3. **`content-page.blade.php` was adapted, not byte-copied**, because this
   theme's `main.yaml` has no `settings_tab`/`bg_color` field (the prompt's
   deliverable-2 instruction only asked to mirror the
   `page_tabs → content_tab → content` shape, not the settings tab). The
   `$bgColor` wrapper div was dropped; the section-extraction and
   `sek-sections` delegation are otherwise unchanged. `sek-sections.blade.php`
   and `sek-section.blade.php` — the actual recursive-descent walker — are
   untouched, byte-identical copies (diffed against sage's originals to
   confirm).

4. **Static-map design decision**: `sek_static_map()` renders an inline
   styled coordinate/address card (address text + lat/lng + the `map-pin`
   icon from the curated sprite) rather than a static tile-image URL or a
   key-free OSM `<iframe>`. Chosen specifically because it requires **zero
   network calls at render time** — a third-party tile-image URL would be a
   silent external dependency that could fail in offline/CI/screenshot
   contexts (this repo's Docker environment has no guaranteed outbound
   network path from every container). Verified via `wp eval`: renders a
   deterministic `<div class="sek-static-map">…</div>` with no exceptions.

5. **`icon()` degrades gracefully via the curated manifest, not sprite
   parsing.** Rather than parsing the built SVG for `<symbol>` ids at
   request time, `icon()` checks membership in the same
   `resources/icons/manifest.json` the build script reads — cheaper, and
   the manifest is the authoritative "what's curated" list regardless of
   whether the sprite has been rebuilt yet. Verified: `icon('map-pin')`
   returns a working `<use>` reference; `icon('not-a-real-icon')` returns
   `''` (no exception, no broken markup).

6. **Sprite build script anchors `@tabler/icons`' outline directory via
   `require.resolve('@tabler/icons/outline/arrow-right.svg')`** rather than
   `require.resolve('@tabler/icons/package.json')` (which the root
   `scripts/build-icons.mjs` avoids by using a literal `ROOT`-relative path
   instead). `@tabler/icons`'s `package.json` "exports" field only maps
   `"./*"` → `"./icons/*"` and has no `"./package.json"` export, so
   resolving the package's own `package.json` subpath 404s. Anchoring on a
   known outline glyph (guaranteed present as the manifest's first entry)
   sidesteps this and works regardless of `cwd`.

7. **Trimmed the base-view surface intentionally**: no `search.blade.php`,
   `404.blade.php`, `single.blade.php`, `template-custom.blade.php`,
   `x-alert` component, or `forms/search.blade.php` were carried over —
   none are required for "theme activates + renders a page," none are
   referenced by any copied view, and the prompt scoped deliverable 4 to
   "the minimal Blade layout... so a page renders end-to-end." Adding them
   preemptively would be scope creep for templates the twelve section
   tasks will never exercise.

No other deviations. The theme name (`fieldwork`) was not changed from the
task-creation pin.

## Validation performed (generator-level smoke checks; full validation is the evaluator's job)

- **`composer install`** — ran successfully inside the free site's
  `php-cli` container (`make composer-theme install
  THEME_DIR=web/app/themes/fieldwork SITE=free`); `vendor/autoload.php`
  present.
- **`npm install && npm run build`** — ran successfully; produced a real
  `public/build/manifest.json` with hashed `app-*.css`/`app-*.js` assets
  (warnings emitted are pre-existing Relume-CSS/esbuild cosmetic warnings,
  same class as sage's build, not new).
- **`npm run build:icons`** — produced `public/icons/sprite.svg` with all
  12 `id="icon-<name>"` symbols confirmed via grep.
- **Theme activation** — `wp theme activate fieldwork` succeeded cleanly on
  the free site (no fatal, no warnings beyond WP core's own).
- **Browser/HTTP smoke test** — `curl` against the live free site: blog
  index route returned HTTP 200 after the `Post` composer fix (see
  Deviation 2); a freshly created test page (`fieldwork-showcase`, deleted
  after the check) rendered HTTP 200 through the full `page.blade.php` →
  `content-page` → `sek-sections` → (empty sections → `the_content()`
  fallback) path with no fatals.
- **Helper smoke test** — via `wp eval`: `icon('map-pin')` and
  `sek_static_map(...)` both render correctly; `icon('not-a-real-icon')`
  degrades to `''`; `sek_image`/`sek_image_url`/`sek_resolve_attachment_id`
  confirmed callable; `\SEK\SectionRenderer::isAllowedPath('blocks.hero')`
  returns `true` (confirming the render-loop gate works against the new
  theme with no theme-specific plugin changes needed — `ConfigLoader` and
  `SectionRenderer` are already theme-agnostic, driven by
  `get_template_directory()`/`apply_filters('sek/theme_directory', ...)`).
- **Allowlist-intersection behaviour confirmed**: `ConfigLoader::
  getConfigForPostType('page')` currently resolves the `sections` field's
  handle list to `[]` (empty), because none of the twelve blocks have a
  discovered YAML config yet (`resources/views/blocks/` is empty by
  design — skt-5-2…skt-5-6 populate it). This is the exact intersection
  behaviour the task-creation-result predicted ("the allowlist is
  intersected with discovered section configs") — not a bug. Raw YAML
  (`config/post-types/main.yaml`) carries all twelve handles verbatim.
- **`lint:config` (manual, not the npm script)** — ran
  `node scripts/lint-config.js site/web/app/themes/fieldwork/resources/views/blocks`
  (0 config files found, exit 0 — expected, empty dir) and `node
  scripts/lint-config.js --schema=post-type
  site/web/app/themes/fieldwork/config/post-types` (1/1 passed). The
  canonical `npm run lint:config` script remains scoped to
  `themes/sage/` only (confirmed at `package.json` — a pre-existing,
  literal-path scan, not a glob) and was **not** modified, per the
  task-creation-result's explicit design note that the evaluator should
  note-not-fail this gap. Flagging again here for visibility.
- **`make test` (both suites)** — ran on the premium site (its
  `wp_tests_lib` Docker volume was already populated from a prior session;
  the free site's volume was empty and a fresh WP-test-suite download
  failed with a network/gzip error inside that container — an environment
  limitation, not caused by this task's changes). Free-plugin suite: 514
  tests, 1604 assertions, 1 skipped, 0 failures. Premium-plugin suite: 257
  tests, 1342 assertions, 0 failures. Confirms the new theme's presence and
  `.gitignore` change did not regress the plugin's existing test suites.
- **Cleanup**: the test page/post created during the smoke test was
  deleted, the active theme was switched back to `sage` (its pre-task
  state), and all Docker containers started for this task
  (`sek_free_*`, `sek_premium_*`) were brought back down — the environment
  was left as found aside from the intended file changes.

## Coordination notes

skt-5-2…skt-5-6 must NOT edit `config/post-types/main.yaml` (this task owns
the full twelve-handle allowlist per the Phase 5 prompt-review resolution) —
they author only `resources/views/blocks/<handle>.yaml` +
`<handle>.blade.php`. The icon-name reconciliation gap flagged by skt-4-2
still applies: the fieldwork vocabulary doc's demo content names icon
symbols (`compass`, `layout`, `life-buoy`) that are **not** in the 12-icon
curated manifest (`code` **is** in the 12-set). Downstream section authors
(skt-5-2 for `hero`/`feature-highlights`, which are the two blocks using
`icon` fields) must either extend `resources/icons/manifest.json` +
rebuild, or map the demo icon name to an existing curated glyph — the
`icon()` helper here degrades gracefully either way (returns `''` for an
unmapped name), so this is a content decision, not a blocker.

## Lessons applied

The `lessons` array for this task is empty (confirmed against
`.context/praxis/specs/starterkit-themes/tasks/index.yaml`'s skt-5-1
entry). No prescribed lessons to apply.

The recursive-descent contract (`section-callsites-must-mirror-
reconciliations-recursive-descent`, weight 5, index-only visible) was
honoured by faithful, verified-byte-identical copy of the reference walker
(`sek-sections.blade.php`, `sek-section.blade.php`) rather than
re-implementing the descent — this is the correct application of that
lesson's discipline even though it wasn't formally prescribed on this task.

`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) was
applied for Deviation 2 (the missing `Post` composer): fixed in scope,
self-contained, one logical addition, directly blocking the "activates +
renders a page" acceptance target, rather than deferred.

`test-failures-never-out-of-scope` (weight 5) was considered for the free
site's `wp_tests_lib` download failure; determined NOT applicable because
the failure is an environment/network limitation unrelated to any code this
task touched (confirmed by running the same suites successfully against
the premium site's already-populated test-lib volume, which returned 0
failures across both suites) — not a red validation gate caused by this
diff.
