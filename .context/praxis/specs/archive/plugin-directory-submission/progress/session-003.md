## Session 3 - 2026-10-02T14:30:00Z

### Task: pds-1-3 - Bundle Manrope/Bitter/Roboto Mono locally and drop the Google Fonts CDN from both plugins

**Status**: passed

**Complexity**: 2hr

### What was done

The task bundled the three brand typefaces (Manrope, Bitter, and Roboto Mono) as self-hosted variable woff2 files inside the free plugin and removed the Google Fonts CDN enqueue from both plugins.

Font files were sourced directly from the Fontsource package tarballs at pinned version 5.3.0, fetched via `npm pack` and verified byte-identical to the tarball contents. The three woff2 files (latin subset, normal style) were placed under `site/web/app/plugins/section-editor-kit/assets/fonts/` along with their three `LICENSE` files, each verbatim from the package. A new `fonts.css` file declares three `@font-face` rules with family names matching the brand tokens (`Manrope`, `Bitter`, `Roboto Mono`), weight ranges, unicode-range, and relative URLs to the woff2 files with `font-display: swap`.

The `enqueueFonts()` method in both plugins' `AssetLoader` classes was updated to enqueue the local stylesheet instead of the Google Fonts URL, using the handle `sek-fonts`, the file path `SEK_PLUGIN_URL . 'assets/fonts/fonts.css'`, and version `SEK_VERSION` (cache-busting for local files). Both `AssetLoader.php` files had their docblocks rewritten to explain the change and document the cross-plugin deduplication (the pro plugin depends on the free plugin's `Requires Plugins` header and reuses its font assets via the same handle).

Test coverage was added to both suites: each gained a source test that deregisters the free plugin's `sek-fonts` style (to isolate the pro loader's own registration), then enqueues the admin chrome, verifying that the fonts stylesheet is served locally with version 1.1.0; both suites also gained a file-existence test verifying the local `fonts.css` is present on disk. Existing positive and negative gate tests remained untouched, as did the `setUp()` dequeue guards.

### Files changed (git-tracked)

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AssetLoader.php`: Updated `enqueueFonts()` to use local fonts.css with SEK_VERSION; rewrote docblock
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminChromeEnqueueTest.php`: Added `test_fonts_stylesheet_exists_on_disk` and `test_fonts_source_is_local_and_not_google_cdn`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php`: Same enqueueFonts() change; docblock documents free-plugin dependency and handle deduplication
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php`: Added the same two test names, with the source test driving the real pro loader

Font assets (not git-tracked in git diff --stat, but present):

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/assets/fonts/manrope-latin-wght-normal.woff2` (24836 bytes)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/assets/fonts/bitter-latin-wght-normal.woff2` (34072 bytes)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/assets/fonts/roboto-mono-latin-wght-normal.woff2` (32796 bytes)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/assets/fonts/OFL-manrope.txt` (4383 bytes, package LICENSE verbatim)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/assets/fonts/OFL-bitter.txt` (4491 bytes)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/assets/fonts/OFL-roboto-mono.txt` (4513 bytes)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/assets/fonts/fonts.css` (2074 bytes, @font-face declarations with header comments recording provenance and versions)

### Validations

- **PHP Test**: PASS (free suite 667 tests + 1 deliberate skip; premium suite 316 tests)
- **Browser**: PASS (four-row matrix: free sek-config, free post editor, premium section-usage, free edit.php negative screen)

### Baseline Resolution

Baseline B051 (`WordPress.WP.EnqueuedResourceParameters.MissingVersion` on the `sek-fonts` Google Fonts enqueue) is resolved: the enqueue now points at a local file with cache-buster version `SEK_VERSION` (observed as `ver=1.1.0` in browser resource timing), and the old CDN enqueue with `null` version is gone.

### Browser Evidence Summary

The evaluator's browser matrix confirmed fonts load from local assets, not Google CDN:

- **Row 1** (free sek-config): `fonts.css` and `bitter-latin-wght-normal.woff2` loaded from plugin assets (status 200); no googleapis requests
- **Row 2** (free editor, SEK-enabled page): all three woff2 files loaded after `document.fonts.load()` confirmed family names match; `Manrope`, `Bitter`, `Roboto Mono` registered with correct weight ranges
- **Row 3** (premium section-usage): fonts served from free plugin assets; `sek-fonts-css` handle deduped (pro reuses free's registration)
- **Row 4** (negative screen, free edit.php): no fonts loaded (negative control); screen was correct
- **Curl verification**: `fonts.css` → 200 text/css; woff2 files → 200 font/woff2

### Assumption Validation Log Audit

The Assumption Validation Log in `spec.md` contains seven rows (A1–A7). The fonts bundling task (pds-1-3) does not validate any of these assumptions: A1–A7 concern theme writing (Phase 2), the custom page template (Phase 2), guarded page.php edits (Phase 2/human review), self-contained sections (Phase 2), production sites (Phase 6), PCP warnings (Phase 5), and guideline #4 (Phase 5). None are affected by the CDN-to-local-files change. All rows remain **Pending** with no status update.

### Lessons Applied

- **`negative-enqueue-assertion-discipline`**: Kept existing positive/negative gate tests and `setUp()` dequeue guards unchanged. New source tests call `wp_deregister_style('sek-fonts')` first to isolate the pro loader from the free plugin's earlier registration, ensuring the assertion cannot pass on the free plugin's behalf.
- **`verify-framework-specifics-against-installed-source`**: Package versions (5.3.0) were read from `npm view` at task time; file names, weight ranges, `unicode-range`, and license text were extracted from unpacked tarballs (`wght.css`, `package.json`, `LICENSE`), not from memory. Roboto Mono's OFL-1.1 license was verified rather than presumed.
- **`test-failures-never-out-of-scope`**: Both PHPUnit suites pass: free 667 tests (1 deliberate pre-existing skip), premium 316 tests. No new failures; the single skip is unrelated to this task.

### Next Action

Phase 1 compliance cleanup is progressing. The next task is pds-1-4 (PHP compliance sweep driven by Plugin Check baseline), which depends on pds-1-1, pds-1-2, and pds-1-3 (all now passed). The fonts task is foundational: Plugin Check rules require bundled fonts for compliance (no CDN); the removal of the Google Fonts call resolves baseline finding B051 and establishes a compliant font-loading posture for the shipped artifact.
