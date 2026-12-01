# Generator result: pds-1-3 (iteration 1)

## What was implemented

Both plugins no longer enqueue the Google Fonts stylesheet. The free plugin now ships the three brand faces as self-hosted variable woff2 files under `assets/fonts/`, with a `fonts.css` that declares them under the exact family names the admin CSS resolves (`Manrope`, `Bitter`, `Roboto Mono`; not Fontsource's `<Name> Variable`). The `sek-fonts` handle, screen gating and rendered look are unchanged; only the source moved. Both `enqueueFonts()` methods now point at `SEK_PLUGIN_URL . 'assets/fonts/fonts.css'` with `SEK_VERSION` (a local file needs cache-busting, unlike the old static URL). Pro uses the free plugin's constants (it declares `Requires Plugins: section-editor-kit`), and the handle dedupes so both resolve to the same file. Docblocks in both were rewritten. Each suite gained a source test (with `wp_deregister_style('sek-fonts')` first, per the prompt) plus a file-existence test.

## Step 0: baseline rows assigned to this task

Source: `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` (rows dispositioned `fix:pds-1-3`: exactly one).

| Baseline ID | Finding | Resolved by | Evidence |
|---|---|---|---|
| B051 | `WordPress.WP.EnqueuedResourceParameters.MissingVersion` on `includes/AssetLoader.php`:85 (the `sek-fonts` Google Fonts enqueue) | `enqueueFonts()` in the free plugin now enqueues a local file with `SEK_VERSION`; the CDN enqueue and `null` version are gone | `rg -F 'fonts.googleapis'` / `rg -F 'fonts.gstatic'` sweep below prints nothing; browser shows `fonts.css?ver=1.1.0`. Plugin Check was not re-run (pds-1-4 / Phase 5 own that). |

No other baseline row is assigned to this task.

## Package versions and licences

Resolved with `npm view` at task time; tarballs fetched with `npm pack` and unpacked in the session scratchpad (nothing added to any `package.json`).

| Package | Version | `npm view` licence | Package `LICENSE` file |
|---|---|---|---|
| `@fontsource-variable/manrope` | 5.3.0 | OFL-1.1 | SIL OFL 1.1, "Copyright 2019 The Manrope Project Authors" |
| `@fontsource-variable/bitter` | 5.3.0 | OFL-1.1 | SIL OFL 1.1, "Copyright 2011 The Bitter Project Authors" |
| `@fontsource-variable/roboto-mono` | 5.3.0 | OFL-1.1 | SIL OFL 1.1, "Copyright 2015 The Roboto Mono Project Authors" |

Roboto Mono was checked rather than presumed: it is OFL-1.1 too. The three licence bodies are identical apart from the copyright line, so each package's own `LICENSE` is shipped verbatim as its own file rather than collapsing them into one.

Weight axes and unicode-range were read from each package's `wght.css` (latin block): Manrope 200 800, Bitter 100 900, Roboto Mono 100 700; the latin `unicode-range` is identical across the three. These cover the weights in use (Manrope 400/600/700, Bitter 500/600, Roboto Mono 400).

## Files changed

Created under `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/assets/fonts/` (sizes in bytes):

- `manrope-latin-wght-normal.woff2` 24836 (byte-for-byte; `cmp` against the tarball file is identical; sha256 `a30ddcd3...0972`)
- `bitter-latin-wght-normal.woff2` 34072 (sha256 `0efe0fbe...a423`)
- `roboto-mono-latin-wght-normal.woff2` 32796 (sha256 `b81cd551...faf`)
- `OFL-manrope.txt` 4383, `OFL-bitter.txt` 4491, `OFL-roboto-mono.txt` 4513 (package `LICENSE` files, verbatim)
- `fonts.css` 2074 (header comment records package names and exact versions, each licence, and that the woff2 files are unmodified copies; three `@font-face` rules with weight ranges, `font-style: normal`, `font-display: swap`, latin `unicode-range`, relative `src: url('./<file>.woff2') format('woff2')`)

Modified:

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AssetLoader.php`: `enqueueFonts()` src and version, docblock rewritten
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php`: same, docblock notes the free-plugin dependency and handle dedupe
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminChromeEnqueueTest.php`: added `test_fonts_stylesheet_exists_on_disk`, `test_fonts_source_is_local_and_not_google_cdn`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/AssetLoaderTest.php`: same two test names; the source test calls `wp_deregister_style('sek-fonts')` first, then `enqueueAdminChromeForHook('config-editor_page_sek-mass-migration')` on the real pro loader

Existing positive/negative gate tests and both `setUp()` dequeue guards are untouched. No gating logic, tokens, `admin-chrome.css`, editor CSS or `package.json` was touched.

## Verification

Sweep (verbatim output):

```
sweep-done
```

`make test` (Docker site containers were up; checked with `make ps` / `make ps SITE=free` first):

```
free suite:    OK, but incomplete, skipped, or risky tests!  Tests: 667, Assertions: 3300, Skipped: 1.
premium suite: OK (316 tests, 1655 assertions)
```

The one skip is pre-existing and deliberate (`SEK\Tests\AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current`, a WPSEO_VERSION process-redefinition limit); it is not related to this task. The two new free tests were also run in isolation (`--filter test_fonts_`): all pass.

Browser self-check (agent-browser, `wordpress.free` login, `'https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config'`):

- `<link>` list contains `/app/plugins/section-editor-kit/assets/fonts/fonts.css?ver=1.1.0` and `assets/admin-chrome.css?ver=1.1.0`; no googleapis link.
- Resource timing: `fonts.css` status 200; `bitter-latin-wght-normal.woff2` 200 (Bitter is used by the page title; `getComputedStyle` h1 font-family `Bitter, Georgia, serif`).
- Manrope and Roboto Mono are not painted on this screen, so the browser (correctly, lazily) did not fetch them; after `document.fonts.load()` for both, `manrope-latin-wght-normal.woff2` and `roboto-mono-latin-wght-normal.woff2` also returned 200 and `document.fonts` reported `Manrope loaded`, `Bitter loaded`, `Roboto Mono loaded`. That confirms the family names match (no silent fallback). Direct `curl` of all four URLs: 200, `text/css` / `font/woff2`.
- Screenshot at `/tmp/claude-1000/-data-projects-wp-component-editor/3d6beddd-2610-45df-a9cc-920dc49edd8b/scratchpad/sek-config.png`. Browser closed afterwards.

The premium site (editor screens with the Pro plugin) was not browser-checked; that is the evaluator's matrix. PHPUnit covers the pro source.

## Deviations

None.

## In-scope fixes

None needed; no gate was red.

## Coordination notes

None. Font files live in the free plugin only; pro depends on them via `SEK_PLUGIN_URL`. If the free plugin is ever packaged without `assets/fonts/` (Phase 5 packaging), `test_fonts_stylesheet_exists_on_disk` in both suites is the guard to watch; the packaging task should keep `assets/fonts/` in the artifact.

## Lessons applied

- `negative-enqueue-assertion-discipline`: kept every paired positive/negative gate test and the `setUp()` `wp_dequeue_style('sek-fonts')` guard unchanged. The new source tests call `wp_deregister_style('sek-fonts')` first, because `setUp()` only dequeues and the registration persists; in the pro suite this stops the free plugin's earlier registration from satisfying the assertion on pro's behalf.
- `verify-framework-specifics-against-installed-source`: package versions come from `npm view` at task time; the file names, weight ranges, `unicode-range` and licences were read from the unpacked tarballs (`wght.css`, `package.json`, `LICENSE`), not from memory. Roboto Mono's licence was checked and is OFL-1.1.
- `test-failures-never-out-of-scope`: both PHPUnit suites are green (free 667 tests, premium 316) before handoff; the single skip is a pre-existing deliberate skip, not a failure.
