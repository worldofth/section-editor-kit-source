# Evaluator Result: pds-4-2

next_step: none

status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: passed

Scratch dir: /tmp/tmp.f3l0OzRaEx. Docker preflight: `make isAccessible SITE=free` and `SITE=premium` both returned HTTP 200.

## Phase 1: mechanical

- `make test` exit=0. Free: `Tests: 798, Assertions: 4523, Skipped: 1.` Premium: `OK (317 tests, 1659 assertions)`. The only runtime notices are the known `wp_is_block_theme was called incorrectly` PHP Notices (same as the pds-4-1 baseline); no Fatal, Warning or Deprecated.
- `make check-pot` exit=0 (both plugins "up to date").
- Version tests, `--testdox`, one file per invocation. Free `DocsLinksTest.php`: `Sek version is 1 2 0`, `OK (19 tests, 19 assertions)`. Pro `VersionGateTest.php` (cross-dir bootstrap shape): `Sek version is 1 2 0`, `Sek pro requires sek version is 1 1 0`, `OK (2 tests, 2 assertions)`. Both diffs touch only the method name and the `SEK_VERSION` assertion; `SEK_PRO_REQUIRES_SEK_VERSION` is untouched.
- `.pot` diff: only `Project-Id-Version: Section Editor Kit 1.2.0` and the `Description of the plugin` msgid, which equals the new header `Description:` (verified verbatim). Msgid-set diff shows only that one msgid replaced. No `section-editor-kit-pro/languages` change in `git diff --stat`.

## Phase 2: format and release gate

1. Version agreement: `readme.txt:7: Stable tag: 1.2.0`, `section-editor-kit.php:6: Version: 1.2.0`, `section-editor-kit.php:25: define('SEK_VERSION', '1.2.0')`. `Requires at least: 6.7` and `Requires PHP: 8.2` match in both files. `Tested up to: 7.1`; `core version` reports `7.1.2`.
2. Header block order is correct (Contributors, Tags, Requires at least, Tested up to, Requires PHP, Stable tag, License, License URI, blank, short description). Tags: 5. Short description (line 11): 147 characters, no markup.
3. `plugin_readme` check (slug from list-checks, `--checks=plugin_readme`): exit=0, `Success: Checks complete. No errors found.` Pass S verbatim command: exit=0; rows are exactly `.phpunit.result.cache` hidden_files ERROR (B004), `phpunit.xml.dist` application_detected ERROR (B005), `.gitignore` hidden_files WARNING (B044). B043 gone.
4. Zero Pro mention: TIER_B_TOKENS sweep `SWEEP_DONE exit=1`. Broad sweep (`pro|premium|upgrade|migration|global section|chunk`): hits are only line 21 "provides", 92 "protection/proxy", 121 "Upgrade Notice" heading, 129 "provided". No premium reference. Positive control: `Section Editor Kit` count 3.
5. Placeholder sweep `SWEEP_DONE exit=1`. URLs: cloud.google.com/maps-platform/terms 200, policies.google.com/privacy 200, gnu.org/licenses/gpl-2.0.html unreachable from this host (TLS handshake reset, curl exit 35, also for gnu.org root; a local network issue, not a readme defect; it is the standard wp.org license URI). No docs or marketing URL.
6. `npm run package:free` exit=0. `npm run check:package` exit=1: PASS main-file, no-source-maps, no-dev-cruft, no-symlinks, vendor-no-dev, premium-denylist, source-parity, freshness; `FAIL placeholder-urls` with only `section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');`. `-- --allow-placeholder-urls` exit=0 (`OK (placeholder-urls BYPASSED, not releasable)`). `cmp build/section-editor-kit/readme.txt …/readme.txt` exit 0.
7. Scope: `git diff --stat` touches only readme.txt, main php (Description, Version, SEK_VERSION; `Plugin URI` and `SEK_DOCS_BASE_URL` unchanged), the free .pot, the two test files, and handoffs.

## Phase 3: truthfulness (rebuilt independently)

All TRUE with executing code:
- Demo install writes: `starter/` tree is exactly `sek.yml`, `sections/sek-{hero,feature-highlights}.{yaml,php}`, `post-types/page.yaml`, `page-templates/sek-starter-template.php` = 7 files, matching readme lines 49-53 and FAQ "seven files". `plan()` (StarterInstaller.php:111-129) adds `page-php-edit` (offered) and `demo-content`; no item listed that is not written, none omitted.
- Demo page: DemoDescriptor.php:99-110 (slug `sek-starter-demo`, title "SEK starter", template `sek-starter-template.php`, `imageTokens: ['@@att:hero']`, one image only, matching "the page's hero image"). Template Name `SEK Starter` at starter template line 3.
- Blockers (StarterInstaller.php:542-586): `no-theme-dir`, `block-theme` (`templates/index.html`, `block-templates/index.html`), `filesystem-method`, `file-mods-disallowed`, `target-exists`, `config-dir-occupied`, `already-installed`; readme says "for example" so non-exhaustive is fine.
- Clipboard bounds: ClipboardRepository.php:29 (`MAX_ENTRIES_PER_USER = 50`), :41/:75-78 (`LIST_LIMIT = 100`, `LIMIT %d`), :148-152 FIFO eviction of oldest.
- `sek_migrations_sweep_chunk_size` sweep over the free plugin excluding tests: `SWEEP_DONE exit=1`. Migrations paragraph absent.
- Render mode: SectionRenderer.php:93 `apply_filters('sek/render_mode', 'classic')`; only literal `'sage'` selects Blade (docblock :78-81). Upgrade Notice and FAQ name the filter and `'sage'`.
- Field types: all named types are `true` in `dist/feature-flags.json` and have `configs/field-types/*.yaml` (menu, post-object, taxonomy, user, oembed, repeater, tabs, address, map, location, etc.). `global-section` is false and not claimed.
- Fonts: `rg fonts.googleapis` excluding tests `exit=1`.
- Outbound sweep (`wp_remote_|https://|http://` over includes and main file): only header URIs, `SEK_DOCS_BASE_URL`, `schemas.sek` JSON Schema `$id`, and `picsum.photos` identity-key strings in DemoImporter.php:377-388 (never requested). No service call in PHP. No `wp_enqueue_scripts` hook anywhere in `includes/` or the main file, consistent with "nothing loaded from Google on the front end"; Google Maps disclosure states key-gated, admin-only, what is sent, and links Google terms and privacy (both 200).
- Screenshots: block lists four shots with captions equal to readme lines 102-105; routes verified (`sek-starter-install` AdminPages.php:18, `sek-config`/`sek-config-edit` slugs, demo slug and page-id option).
- Voice: `rg -c '—'` empty (exit=1). Banned-term sweep hits only "block theme(s)" (lines 29, 61, 74, 76 x2) and backticked `block-templates/index.html`: all exempt under decided scope. No "custom", "component", etc. Tags clean. Serial commas, sentence-case FAQ, `WordPress`/`SEK` casing and backticked identifiers all conform.

## Findings

- Low, readme.txt:9: `License URI` (gnu.org) could not be probed from this host (TLS reset). It is the canonical wp.org license URI; recheck from a normal network at pds-6-2. Not a defect.
- Low, readme.txt:114: the changelog's "New: `sek_render_sections()`" is correct (helpers.php:149 exists) but whether it is new in 1.2.0 versus the unreleased 1.1.0 is not independently sourceable. Harmless for a first wp.org release.
- No High or Medium findings. Carried by the generator and agreed: `Contributors: tomhopkins` is unconfirmed (for pds-6-2), the REST `maxLength: 64` on the clipboard route is inert (phase review item; readme makes no such claim).

## Phase 4: qualitative

The readme reads as a listing for a site owner, not marketing copy and not a docs copy. Tags (sections, page editor, live preview, yaml, classic themes) are user-searchable, banned-term-free and each is justified in the handoff; I sign them off. Changelog and upgrade notice are sourced. Handoff spot-checks (798/317 tests, B043 gone, check:package single placeholder-urls failure) all matched my own outputs.

verdict: pass
iteration: 1
