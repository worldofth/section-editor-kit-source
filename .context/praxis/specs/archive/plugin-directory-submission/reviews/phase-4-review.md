# Code Review: plugin-directory-submission - Phase 4: readme + directory assets

## Summary

Phase 4 makes the free plugin's WordPress.org listing and directory assets ready for submission. It has four tasks, including one inserted mid-phase:

- **pds-4-1** (`961a615c`) pins Bedrock to WordPress **7.1.2**. It aligns the PHPUnit test library with that core through a new `Makefile` recipe, `WP_TESTS_LIB_ENSURE`, which derives the tag from the pinned core, normalises it to three parts, writes a marker and refuses a trunk fallback.
- **pds-4-2** (`587b342b`) rewrites `readme.txt` to the wp.org standard, bumps the version to `1.2.0` in three places, replaces the header Description and regenerates the `.pot`.
- **pds-4-3a** (`6346cd85`, docs-site `b2f1d58`) makes the demo importer store image fields as `{id,url,alt,thumbnail}`. The maker inserted it after the pds-4-3 gate found an empty Backdrop Image field in screenshot-1.
- **pds-4-3** (`4a1542f1`, docs-site `0ae2cd9`) creates `wporg-assets/`: SVG sources, bundled fonts, a byte-reproducible sharp rasteriser with a `--check` mode, the icon and banner PNGs, four screenshots, and the docs confirmation-screen addendum.

I re-ran every gate the prompt names. All are green:

- PHPUnit: free 799 tests, premium 317.
- Vitest: 2237 tests.
- Both builds, the four docs gates, `check-pot` and `check:wporg-assets`.
- Playwright: `spot-check-free` 25 passed with 2 skipped, then `spot-check-premium` 33 passed. These counts equal pds-4-1's.
- Plugin Check `plugin_readme`: no errors.
- Pass S: exactly B004, B005 and B044, so B043 is gone.
- `check:package`: exit 1 on `SEK_DOCS_BASE_URL` alone, and exit 0 with the bypass flag.

7.1.2 is still the latest stable release. The PNGs rebuild byte-identically to HEAD. Both asset gates fire on cases of my own. Every artwork colour maps to a token, with no amber. The free site's state is unchanged before and after my whole run.

My own claim-by-claim trace of the readme found two claims that are false on one execution path:

- **H1.** The FAQ "Does it send data anywhere? Only to Google" misses the embed field. The editor previews an embed URL through WordPress's oEmbed proxy, which fetches from the embed's provider, and then loads the provider's iframe.
- **M1.** "The install never overwrites an existing file" is false when the optional `page.php` edit is ticked.

There are also:

- one Medium routed from the open screenshot-4 note (M2);
- four Lows, two of them routed from open notes (L2, L3).

The recommendation is **REQUEST_CHANGES**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/composer.json`, `site/composer.lock` (pds-4-1) | +1/-1, +24/-24 | PASS. The lock moves only `roots/wordpress` and `roots/wordpress-no-content` (6.9.1 → 7.1.2) and `roots/wordpress-core-installer` (3.0.0 → v4.0.0, required `^4.0` by core 7.1.2), plus `content-hash` and their `require` lines (`git diff cda43dd3..HEAD -- site/composer.lock`, every hunk read). |
| `Makefile` (pds-4-1, D1) | +37/-9 | PASS with L1. `WP_TESTS_LIB_ENSURE` reads `$wp_version` from `web/wp`, maps `x.y` to `x.y.0`, reinstalls on a missing library or marker mismatch, fails on `trying trunk`, and writes and chowns the marker. It trusts the installer's extracted-directory pick (L1). |
| `site/web/app/plugins/section-editor-kit/readme.txt` (pds-4-2) | +127/-9 | WARN: H1 and M1. Format, version agreement, voice and zero-Pro are clean. |
| `section-editor-kit.php` (pds-4-2) | +3/-3 | PASS. `Version: 1.2.0` (:6), the Description equals the readme short description, `SEK_VERSION` `1.2.0` (:25). |
| `languages/section-editor-kit.pot` (pds-4-2) | +2/-2 | PASS. Only `Project-Id-Version` and the Description msgid change. `make check-pot` exits 0. |
| `tests/DocsLinksTest.php`, pro `tests/VersionGateTest.php` (pds-4-2) | +2/-2 each | PASS. Decided scope. Both pass under `--testdox`, and `SEK_PRO_REQUIRES_SEK_VERSION` stays `1.1.0`. |
| `includes/DemoImporter.php` (pds-4-3a) | +23/-11 | PASS. `case 'image'` and gallery items share `resolveImageValue()`, and unresolved values pass through. |
| `tests/*Importer*`, `StarterSourceRenderTest.php`, new `tests/Support/AssertsImageObject.php` (pds-4-3a) | +103/-9 | PASS. The object shape is asserted with exact key order at nested depth. |
| `starter/sections/sek-hero.php`, 4 classic + 4 Blade theme block headers, 2 `starterkit-themes` spec docs (pds-4-3a) | comment-only | PASS. The render logic still accepts a legacy bare ID. |
| docs-site `b2f1d58` (pds-4-3a): `handles-and-blade.mdx`, `your-first-section.mdx` | +4/-3 | PASS. The content is accurate. **It is found by the out-of-pipeline sweep** because the commit message lacks the `[pds-4-3a]` prefix (see Observations). |
| `scripts/build-wporg-assets.mjs` (pds-4-3) | +257 | PASS. fontconfig is set before the dynamic `import('sharp')` (:116-120); the source table is explicit (:74-79); there are two gates before any write; exit codes are documented (:45-55); no subprocess. |
| `wporg-assets/` (pds-4-3): `source/{icon,banner}.svg`, fonts, README, 4 generated PNGs, 4 screenshots, alternative icon | new | PASS with M2 (screenshot-4 content). |
| `package.json`, `package-lock.json` (pds-4-3) | +3; +798/-232 | PASS. Two scripts and `sharp ^0.35.5`, which equals marketing-site. `lockdiff.cjs cda43dd3` gives 53 lines: 50 `@img/*`, `sharp` 0.34.5 → 0.35.5, the nested `astro/node_modules/sharp` 0.34.5, and `@emnapi/runtime` 1.11.1 → 1.11.3. The last is a sharp dependency (`@img/sharp-wasm32@0.35.5` needs `^1.11.3`); it is optional and dev-only, and its other two dependents are still satisfied. No other package moved. |
| `.context/praxis/config/commands.json` (pds-4-3) | +5/-2 | PASS. Adds two tokens and an accurate `build-wporg-assets` note. |
| `.context/praxis/diagrams/architecture/release-pipeline.md` (pds-4-3 doc step) | +6/-3 | PASS. The SVN node names `wporg-assets/` as the assets source. |
| docs-site `0ae2cd9` (pds-4-3): `first-run-install-confirmation.png`, `manifest.yaml` record, `demo-sections.mdx` embed | +39/-2 | PASS. The record has its siblings' key set. `selector: viewport` is documented in `RECIPE.md:25` and used by 6 records. |
| Out-of-pipeline sweep | n/a | Monorepo: `git log cda43dd3~1..HEAD \| rg -v '\[pds-'` lists only `cda43dd3 [ce]`, which creates task folders and has no source. docs-site: `git -C docs-site log eb80aae..HEAD \| rg -v '\[pds-'` lists **`b2f1d58`**. I reviewed it as phase material (row above). |

## Validation Results

Scratch dir: `/tmp/tmp.ej7mTvx3sN`. Every command was run on its own with its exit code captured. The order was: Docker preflight, then `make test`, then the TS gates, then Playwright free and premium one after the other, then packaging.

| Check | Status | Notes |
|-------|--------|-------|
| Docker preflight | PASS | `make isAccessible SITE=free` and `SITE=premium` both exit 0. |
| Core version | PASS | `make wp-cli SITE=free CMD='core version'` and the premium equivalent both print `7.1.2`. |
| WordPress currency | PASS | `composer show -a roots/wordpress` lists `* 7.1.2` as the highest stable. The version-check API offers `[('upgrade','7.1.2'),('autoupdate','7.1.2'),…]`. The pin is still the latest. |
| Test library | PASS | `.sek-wp-tests-version` reads `7.1.2` in `sek_free_php_cli` and `sek_premium_php_cli`. Each container's `/tmp/wp-tests-install.txt` names `refs/tags/7.1.2.tar.gz` with `trying trunk` count 0. The four `handoffs/wp-tests-install-*.txt` logs have 0 `trying trunk` (`rg` exit 1). No stale `/tmp/wordpress-develop-*` directory remains. |
| Type-check | PASS | `npm run type-check` exit 0. |
| Lint | PASS | `npm run lint` exit 0. |
| Tests | PASS | `npm run test -- --run`: 136 files, 2237/2237. `make test` exit 0: free `Tests: 799, Assertions: 4641, Skipped: 1` (798 + pds-4-3a's new test); premium `OK (317 tests, 1659 assertions)`. The only notices are the 10 known core `wp_is_block_theme` notices (pds-4-1 attribution). |
| Version tests (`--testdox`, one file each) | PASS | `DocsLinksTest.php`: `✔ Sek version is 1 2 0`, OK (19). `VersionGateTest.php`: `✔ Sek version is 1 2 0`, `✔ Sek pro requires sek version is 1 1 0`, OK (2). |
| Build | PASS | `build:free` exit 0 (`main-D5rPvyjM.js`); `build:premium` exit 0 (`main-DhljsxRG.js`). |
| Docs gates | PASS | `npm run build` exit 0 (34 pages); `npm test` 101/101; `npm run type-check` 0 errors; `check:field-reference` 43 fragments. |
| `make check-pot` | PASS | Both `.pot` files up to date. |
| `check:wporg-assets` | PASS | `fresh: 4 PNG(s) match a fresh render byte for byte`. |
| `build:wporg-assets` ×2 | PASS | Both runs exit 0 with identical hashes, equal to HEAD's blobs (icon-128 `f12111d0…`, icon-256 `fea9b4f7…`, banner-772 `f3930126…`, banner-1544 `c0640ca5…`). `git status --porcelain -- wporg-assets` is empty. |
| Playwright `spot-check-free` | PASS | `--output=test-results/pds-4-review/free`: 25 passed, 2 skipped. This equals pds-4-1. |
| Playwright `spot-check-premium` | PASS | Run after the free project exited. 33 passed, equal to pds-4-1. |
| Plugin Check `plugin_readme` | PASS | The slug comes from `plugin list-checks`. `--checks=plugin_readme`: `Success: Checks complete. No errors found.` |
| Pass S (`pcp-baseline.md` § 2, sliced from `[{`) | PASS | Exactly 3 rows: `.phpunit.result.cache ERROR hidden_files` (B004), `phpunit.xml.dist ERROR application_detected` (B005), `.gitignore WARNING hidden_files` (B044). **B043 is gone.** |
| `package:free` → `check:package` | PASS (expected red) | Package exit 0. Check exit 1, with `FAIL placeholder-urls` on `section-editor-kit.php:31` only; the other eight rules pass. `-- --allow-placeholder-urls` exits 0, BYPASSED, and the hit list is `:31` only. |
| Artifact readme / assets | PASS | `cmp build/section-editor-kit/readme.txt …/readme.txt` exit 0. `unzip -Z1 … \| rg -F wporg` exit 1. |
| Free-site state | PASS | My `$wpdb` dump before and after the whole run (both Playwright projects included) diffs empty: `starterkit-classic` active, `twentytwentyone` absent, `sek_starter_*` options ABSENT, `_sek_demo_content=1` ×16, pages 10, attachments 12, max ID 42. This matches pds-4-3's recorded "before". `git status --porcelain -- site/web/app/themes/` is empty. |
| `git status` (both repos) | PASS | Empty after every run. |

## What's Good

- **The test-library guard targets the real hazard.** pds-4-1's task creation noticed that `install-wp-tests.sh … latest` resolved a two-part `7.1`, which matches no `wordpress-develop` tag, so the installer silently installed trunk and still exited 0. The recipe now derives the tag from the core PHPUnit actually loads. It fails on a trunk fallback, and a marker makes the library's version checkable. The generator also proved that the installer exits 0 on a trunk fallback (`7.1.99`), so the grep guard is necessary, not belt-and-braces.
- **The readme is mostly honest.** It distinguishes "the plugin's PHP code makes no remote requests" from what the browser loads, and scopes the sanitization claim by capability (`PostMeta.php:85-87`). The install list matches `StarterInstaller::fileMap()` and `plan()` both ways: 7 files, the optional `page-php-edit` and `demo-content`. The DoS FAQ correction removed a pro-only filter that the free readme had described since rsh-5-1.
- **The asset pipeline is reproducible and reviewable as source.** The wordmark is SVG `<text>` rendered through bundled, `cmp`-identical Bitter, so it is exact at every size. The tracking was computed per size as `-0.025em` (92 px → -2.3, 60 → -1.5, 64 → -1.6). The renderer's exported functions made my own gate proofs one-liners that leave the repo untouched.
- **The screenshots are corroborated twice.** `screenshot-3.png` is byte-identical to pds-4-3a's independent front-end capture (`live-frontend-hero.png`, sha256 `d2569674…`). That shows the front-end render was unaffected by the importer fix, as both tasks claimed.
- **The maker gate worked as designed.** It caught a real product defect, the empty Backdrop Image field, which every unit test and evaluator 1 had passed. The inserted fix task, pds-4-3a, fixed the producer in the one leaf resolver every descent path reaches, so the consumer's rules stayed unchanged.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None.

### High (H)

**H1. The readme says the plugin sends data "Only to Google", but the embed field sends the URL to its provider through WordPress's oEmbed proxy.** `site/web/app/plugins/section-editor-kit/readme.txt:96-98`.

The FAQ reads: "Does it send data anywhere? Only to Google, and only after you add a Google Maps API key." On the embed (`oembed`) field path this is false:

- `src/hooks/useOEmbedPreview.ts:34-36` calls `apiFetch('/oembed/1.0/proxy?url=…&maxwidth=600')` 800 ms after an editor types a URL.
- That is WordPress core's oEmbed proxy. It makes a server-side request to the provider's oEmbed endpoint, sending the URL from the site's server.
- `src/components/fields/OEmbedField.tsx:112` then injects the returned `html` with `dangerouslySetInnerHTML`. That is usually the provider's `<iframe>` (YouTube, Vimeo and so on), so the editor's browser loads from the provider, with the editor's IP and browser details.

`oembed` is enabled in the free build (`dist/feature-flags.json` `"oembed": true`), and the readme lists "embeds" among the field types (:25).

The pds-4-2 generator and evaluator both ran the outbound sweep as host literals in PHP (`wp_remote_|https?://`) and in the bundle, so neither could see a same-origin REST call that proxies outward. My sweep of every `apiFetch`/`path:` endpoint the editor calls found this as the only proxying endpoint.

This is a false readme claim about what the plugin sends, which the prompt makes REQUEST_CHANGES material. A wp.org reviewer reads both the FAQ and External services.

*Fix (readme only; plugin behaviour is not in question):*
- Reword the FAQ answer so it names both destinations: Google after a Maps key is saved, and an embed's own provider when an editor previews an embed field. The provider is reached through WordPress's built-in oEmbed service, as in WordPress's own editor.
- Add a matching paragraph to `== External services ==`: what is sent (the embed URL from the site's server; the provider's iframe is loaded in the admin) and when (when an editor enters an embed URL).
- Keep the voice rules (no U+2014, no banned term) and zero-Pro.
- Re-run `plugin_readme`, Pass S, `package:free`, `check:package` and the `cmp`.

### Medium (M)

**M1. "The install never overwrites an existing file" is false when the optional `page.php` edit is ticked.** `readme.txt:59`.

On the ticked path, `StarterInstaller::install()` writes the edited source over the theme's existing `page.php`: `includes/StarterInstaller.php:232` `$this->writeFile($pageAbs, $edited)`, after backing it up at `:221`. The readme's own line 57, two sentences earlier, describes that edit, and FAQ line 80 qualifies it correctly ("It changes no existing file unless you tick the optional `page.php` edit"). Line 59's absolute statement is traced only on the `target-exists` blocker path (pds-4-2 truthfulness row 16 cites `StarterInstaller.php:572`). That is the per-path miss lesson `trace-docs-claims-per-execution-path` describes.

*Fix:* qualify line 59, for example "The install never overwrites an existing file, apart from the optional `page.php` edit above." Then re-run the readme gates as for H1. The docs-site counterpart (`getting-started/demo-sections.mdx:59`) sits under a page whose next section introduces the `page.php` edit as "one optional change", so it reads correctly and needs no edit.

**M2. Screenshot-4 shows product UI copy that breaks the brand's voice rules, and one mislabel.** This finding is routed from the open note `[pds-4-3 → pds-4-review]` (`progress/session-022.md:87`).

`wporg-assets/screenshot-4.png`, the config editor open on `sek-hero.yaml`, goes on the public listing. It shows:

- (a) **"Add a section"** on the button that adds a *field*. The config editor's field list reuses the page editor's `addSectionText`/`addASectionLabel` (`src/strings/editor.ts:32`, `:124`).
- (b) **"Block Padding"**, the field-type label in `configs/field-types/block-padding.yaml:1`. "block" is a banned term in user-facing copy (voice rulebook H8).
- (c) An **em dash** in the Migrations description, "Declarative migration rules — rename or delete…" (`includes/AdminPages.php:485`, `:525`).
- (d) An **"Inactive Fields 1"** badge. I traced its cause: the starter's top-level `description:` key (`starter/sections/sek-hero.yaml:6`, and `sek-feature-highlights.yaml:6`) is valid in `schemas/section.schema.json` (`SectionConfig.properties` includes `description`). However, the section config editor's own field list (`AdminPages.php:503-532`) has no Description field, so the editor treats the key as an orphaned value. A user who deletes it there and saves loses the description.

The maker accepted the screenshot at gate 1, and the note leaves the copy fix and retake to this review. The strings are product copy shown in the listing, so the fix belongs in the source, never in the image.

*Fix:*
1. Give the config editor's field-list add button its own label (for example "Add a field").
2. Rename the `block-padding` type's label; the maker chooses the word (for example "Padding"). Keep the `block-padding` handle.
3. Reword the Migrations description without an em dash.
4. Resolve (d) one of two ways, at the maker's choice: add a Description field to the section config editor, or drop `description:` from the two starter YAMLs.
5. Then `make make-pot`, `make check-pot`, the TS gates, both builds and both Playwright projects in sequence. Lesson `string-rename-breaks-value-asserting-e2e-specs` applies: sweep the e2e specs for the old strings first.
6. Retake `screenshot-4.png` under pds-4-3's state bracket, using the `review-fix-capture-runbook.md` fallback if `agent-browser` is denied. List it under `## For the maker`.

The collapsed field cards are labelled by type rather than by field label. That is a UX observation, not part of this fix.

### Low (L)

**L1. The test-library marker trusts the installer's directory pick.** `Makefile` `WP_TESTS_LIB_ENSURE`.

The recipe writes `.sek-wp-tests-version` = `$TAG` once the installer exits 0 without `trying trunk`. The installer, however, picks the extracted tree with `EXTRACTED_DIR=$(ls -d wordpress-develop-* | head -1)` (`bin/install-wp-tests.sh:71`). If a stale `/tmp/wordpress-develop-<older>` exists from an aborted earlier run (the container's `/tmp` persists for the container's life), `head -1` takes the lexically first directory. The library would then come from the old tag while the marker claims the new one, which is the same silent drift the recipe exists to prevent.

The install logs already carry the evidence line: `+ EXTRACTED_DIR=wordpress-develop-7.1.2` (`handoffs/wp-tests-install-free-make.txt:16`). There is no leftover directory today (`ls -d /tmp/wordpress-develop-*` exit 2).

*Fix:* in the recipe, after the trunk check, add `grep -q "EXTRACTED_DIR=wordpress-develop-$$TAG$$" /tmp/wp-tests-install.txt || { echo "[make test] installer extracted a different tree than $$TAG …"; exit 1; }`. `grep` is fine here because it runs inside the container, where `rg` is absent. Prove it with a planted `/tmp/wordpress-develop-0.0.0` directory in a scratch `WP_TESTS_DIR`.

**L2. The clipboard route's `maxLength: 64` is inert.** This finding is routed from the open note `[pds-4-2 → pds-4-review]` (`progress/session-020.md:67`).

`includes/RestController.php:76-82` declares `type`, `minLength: 1` and `maxLength: 64` on `section_handle`, but gives a custom `sanitize_callback` and no `validate_callback`. In that case WordPress applies neither `rest_parse_request_arg` nor `rest_validate_request_arg`, so the schema keywords never run. The pds-4-2 generator confirmed this with a side-effect-free `has_valid_params()` probe.

`ClipboardTable.php:40` is `VARCHAR(64)`. An over-long handle therefore reaches `$wpdb->insert`, which refuses it after `strip_invalid_text`, and the request fails as a 500-class error instead of a 400. The readme makes no REST input-cap claim, so this is a robustness fix, not a readme fix.

*Fix:* add `'validate_callback' => 'rest_validate_request_arg'` to `section_handle`. Add a PHPUnit case: a 65-character handle gives `rest_invalid_param` 400, and a 64-character handle is accepted.

**L3. A docs-site page tells wp.org users the `sek` CLI can scaffold a section, but the CLI does not ship.** This finding is routed from the open note `[pds-4-2 → docs-site]` (`progress/session-020.md:65`).

`docs-site/src/content/docs/getting-started/install.mdx:92` says "the [`sek` CLI](/reference/cli/) can scaffold the pair for you". `cli/` is stripped from the free package (`STRIP_TOP_LEVEL` in `scripts/package-free.mjs`), and `cli/package.json` is `"private": true` and unpublished. A user who installs from WordPress.org therefore has no CLI.

The note's owner, `docs-site`, is not a task, so nothing would ever close it (see Process Observations).

*Fix (nested docs-site repo):* qualify the sentence so it says the CLI ships with the SEK source repository, not the plugin, or drop the clause. Keep the four docs gates green. Whether to publish the CLI is a product question outside this spec.

**L4. The inserted task pds-4-3a has no `manifest.yaml` and no `handoffs/task-creation-result.md`.** `tasks/pds-4-3a/` holds only `index.yaml`, which has a comment header, and the three step prompts. Every other Phase 4 task has both records. They are what this review's Template Evolution Analysis and the closure review read. Without them, the Manifest Summary row below is reconstructed by hand, and the task's decision record lives only in a YAML comment and the session file.

*Fix:* write `tasks/pds-4-3a/manifest.yaml` (`created_from`: `base/standard-pipeline.yaml`, generator `generator/general.md`, evaluator `evaluator/prompt.md`, documentation `documentation/deviation.md`; customisations: inserted mid-phase from the pds-4-3 gate 1 revise, maker decision "importer changes, field does not", generator raised to opus). Also write a short `handoffs/task-creation-result.md` that records the insertion reasoning from `index.yaml`'s header comment.

### Observations (no action)

- **Two stale pro `1.1.0` strings that no Phase 4 task owned.**
  - The `VersionGateTest.php:6` docblock says "moved to 1.1.0 in lockstep". The constants are no longer in lockstep (`SEK_VERSION` 1.2.0, `SEK_PRO_REQUIRES_SEK_VERSION` 1.1.0, per D6(b)), so it is now misleading. A one-line test-comment edit; route it with the next pro release task. It does not affect the free listing.
  - The pro header's `SEK tested up to: 1.1.0` (`section-editor-kit-pro.php:18`) is informational, and no code reads it. Leave it for the next pro release, which should move it to the free version it was tested against.
- **The docs-site commit `b2f1d58` has no `[pds-4-3a]` prefix** ("docs: describe image field values as the stored object"). It was committed in the same orchestrator pass as `6346cd85` (same timestamp). Its content is correct and reviewed above. Rewriting nested-repo history is not warranted. Section 3 Rec 7 addresses the cause.
- **The free site's own name and dev artefacts show in the screenshots.** The maker accepted these at gate 1: the Bedrock dev notice, the "3 updates" badge, the site title with an em dash in screenshot-3, and the dev permalink `free.sek.dev.tom-hopkins.com` in screenshot-1. None is a secret.
- **The block-theme probe runs on the write target (the parent theme), not the active child.** A block child theme of a classic parent would be offered the install (`StarterInstaller.php:551-557`). WordPress itself rarely produces that combination, and the readme sentence "when the active theme is a block theme" is accurate on every common path. No change.
- **The manual setup form writes `.sek.yml` with `file_put_contents` and does not consult `DISALLOW_FILE_MODS`** (`AdminPages.php:1048-1058`). The whole config editor writes theme YAML the same way. The readme makes no claim about the manual path under that constant, so this is not a Phase 4 defect. It is a candidate for pds-5-2's Plugin Check triage if a reviewer raises it.
- **The pds-4-1 svgPath note `[pds-4-1 → pds-4-review]`.** I verified that the shipped artifact has no relative `svgPath` outside the field-type definition (`rg -uu -l 'svgPath: ' build/section-editor-kit -g '*.yaml' -g '*.json' -g '!configs/field-types/**'` exit 1, with a positive control on `icon.yaml`). The relative paths live in the starter-kit themes (`starterkit-classic/blocks/hero.yaml:14`, `feature-highlights.yaml:34`, starterkit and Sage YAML) and the e2e fixture. So the starter-kit ZIP's icon pickers 404 in the editor, while the wp.org plugin is unaffected. How a relative `svgPath` should resolve is a product decision outside this spec. It is re-carried (see the register below).
- **The section config editor's field labels are hard-coded English strings** (`AdminPages.php:503-532`). They are not wrapped in `__()`. This predates the phase and Plugin Check does not flag it; it is noted for pds-5-2's triage.
- **The docs manifest header's schema summary is stale.** It still lists `full` as the only literal (`manifest.yaml:12`), while `RECIPE.md:25` documents `viewport` too, which 6 records use. This predates the phase.

### Process Observations

#### Common Friction Points

- **zsh loops over quoted command strings.** Three evaluators reported a loop like `for c in "npm run x" …; do $c; done` failing with exit 127 or treating the string as one word: pds-4-1 (`process-reflection-evaluator.md`), pds-4-3 ("three false exit-1 results") and pds-4-3a. general.md covers `=====` but not this pattern, and the evaluator template covers neither. The pds-4-3 generator also hit `echo =====` twice despite general.md's bullet.
- **Large templates truncated by `cat`.** All four documentation steps (pds-4-1, pds-4-2, pds-4-3, pds-4-3a) lost calls to `deviation.md` (~440 lines, ~50 KB) being persisted and previewed.
- **Content-keyed gates re-run after late edits.** pds-4-2's generator re-ran `package:free`, `check:package`, `plugin_readme` and Pass S after a final wording pass, because `source-parity` is content-keyed. pds-4-3a's generator hit `source-parity` red after a PHP edit until it repackaged.
- **Shared uncommitted working tree.** With pds-4-3's work still uncommitted while pds-4-3a ran, the pds-4-3a evaluator and documentation step both had to reconstruct which dirty files belonged to which task. Both suggested a machine-readable `files_changed` block.
- **State-dump scripts re-authored per task.** pds-4-3's dump script was lost with the container `/tmp`. pds-4-3a rewrote it, and pds-4-3's evaluator 2 first used the wrong `wp post list` defaults. pds-4-3a's generator suggested a canonical script in the repo.
- **`rg` absent in containers.** pds-4-1's and pds-4-3's generators both hit this. general.md already names it.

#### Effective Patterns

- **Capture evidence verified by hash and dump, not re-run** (lesson `capture-evidence-verified-not-re-run-for-asset-gates`). Evaluator 2 isolated the single changed file with a sorted tree-hash diff, so the revise round re-proved only screenshot-1.
- **The state bracket on a throwaway gitignored theme.** It ran three times (pds-4-3 ×2, pds-4-3a ×2 runs) and was `STATE-IDENTICAL` every time. My independent dump agrees.
- **`## For pds-4-x` handoff blocks.** pds-4-1 → pds-4-2 handed over the pin and the `Tested up to` value; pds-4-2 → pds-4-3 handed over the shot list. The next task read them at runtime, with no prompt drift.
- **Sequential Playwright with separate output dirs**, with no race signatures (lesson `playwright-concurrent-dispatch-shared-docker-race`).
- **Exported render and check functions in the build script.** Gate proofs ran in-memory or against a scratch directory, with no perturbation of committed files.

#### Prompt Improvement Recommendations

- Add the quoted-command loop hazard to the evaluator template's shell guidance and to general.md (Section 3 Rec 5, citing the three evaluator reflections).
- Give `documentation/deviation.md` a section map and a "read in ranges" instruction (Section 3 Rec 6, citing the four documentation reflections).
- Product-docs prompts should tell the generator to run content-keyed gates once, after the final prose pass (part of Section 3 Rec 2, citing pds-4-2's generator reflection).
- For tasks that run live state brackets, keep one canonical dump script in the repo. Candidate location: `commands.json` → `docker-db-query`, or a checked-in `scripts/dev/state-dump.php`; the orchestrator decides. This rests on the pds-4-3a generator and pds-4-3 evaluator reflections. It is not a template change, so it is listed here only.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

- **pds-4-1.** Prescribed: `[playwright-concurrent-dispatch-shared-docker-race, test-failures-never-out-of-scope]`. Self-reported: both, plus `handoff-runtime-read` and `docker-exec-container-name-hardcoding-coupling`. The code confirms the self-report:
  - three Playwright runs one after another, with no race signature;
  - a HEAD baseline, then every notice and console error attributed (the core `wp_is_block_theme` notices by backtrace; the 404 traced to the fixture `svgPath`);
  - the recipe uses the `php-cli` service name, not a container name.
  
  Both prescribed lessons were effective.
- **pds-4-2.** Prescribed: `[schema-generation-invariant, spec-assumption-verification]`. Self-reported: both, plus `trace-docs-claims-per-execution-path`, `handoff-runtime-read` and `test-failures-never-out-of-scope`.
  - `schema-generation-invariant` is confirmed: the `.pot` changed only through `make make-pot`, and `check-pot` is green.
  - `spec-assumption-verification` was highly effective. It caught the plan's wrong instruction to keep the pro-only `sek_migrations_sweep_chunk_size` paragraph (free sweep exit 1) and the inert REST `maxLength`.
  - `trace-docs-claims-per-execution-path` was applied (the `unfiltered_html` split, the preview candidates) but was **incomplete in two places**: H1, where the "only to Google" domain was enumerated by host literal only, and M1, where the "never overwrites" claim was traced on the blocker path only. The lesson was not prescribed. It was self-applied, and the misses show where its text needs sharpening.
- **pds-4-3.** Prescribed: `[schema-generation-invariant, capture-evidence-verified-not-re-run-for-asset-gates]`. Self-reported: both, plus `fixture-isolation-for-round-trip-tests`, `config-enablement`, `nested-repo-extraction-inheritance-breaks` and `handoff-runtime-read`.
  - `schema-generation-invariant` is confirmed for the PNGs (generate/check pair, byte-identical rebuild) and for the font copy (`cmp` = 0 for all three files).
  - `capture-evidence-verified-not-re-run-for-asset-gates` was applied faithfully, but it let screenshot-1 pass evaluator 1 with the empty Backdrop Image field recorded as an observation. Only the maker's eye caught it. The lesson checks that a capture matches its caption; it does not ask whether the screen shows the feature working.
- **pds-4-3a.** Prescribed: `[]`. The task was inserted mid-phase, so no lessons were assigned. Self-reported: nine lessons. The ones visible in the diff:
  - `section-callsites-must-mirror-reconciliations-recursive-descent`: the fix sits in the leaf resolver and is tested at the `team-member.headshot` child depth.
  - `refactors-replace`: `resolveGalleryItem` was renamed and generalised, not duplicated.
  - `fixture-isolation-for-round-trip-tests`: a throwaway theme and dump diffs.
  - `agent-git-discipline`: HEADs unchanged.
  
  No prescribed lesson was missed, because none was prescribed. The generator's self-selection was sound.

### Suggested Actions

- **New lesson: `wp-test-library-follows-core-pin`** (category platform, weight 2).
  - **Summary:** "WordPress's PHPUnit test library carries no version of its own, and `install-wp-tests.sh` exits 0 after silently falling back to trunk when a tag does not download (a two-part `x.y` matches no `wordpress-develop` tag; the tag is `x.y.0`). Derive the tag from the core PHPUnit actually loads, normalise it to three parts, write a marker, reinstall on a mismatch, and fail on `trying trunk` and on an extracted tree that is not the tag's."
  - **Rationale:** pds-4-1's task creation found that the suite had most likely been running trunk's library against 6.9.1 core. No existing lesson covers it. `verify-framework-specifics-against-installed-source` is about looking facts up, not about a cached, version-less dependency. L1 is the lesson's last clause.
- **Sharpen `trace-docs-claims-per-execution-path`, and increase its weight from 3 to 4.** Add three facets to the "When it applies" list:
  - (a) **this product's code:** in a free/pro split, verify that each documented hook, filter or bound exists in the plugin the document ships with. The free readme described the pro-only `sek_migrations_sweep_chunk_size` from rsh-5-1 until pds-4-2. Tier B could not catch it because the filter name was not a token.
  - (b) **data-flow claims:** for "sends data only to X" or "makes no remote requests", enumerate every endpoint the client calls, including same-origin endpoints that proxy outward (WordPress's `/oembed/1.0/proxy`, `url-details`). A host-literal sweep cannot see them (H1).
  - (c) **"never"/"only" sentences:** re-check them against every opt-in path described in the same section (M1).
  
  Weight rationale: this is the second phase in a row where a passing truthfulness table missed a per-path claim (pds-2.5-review M1 and M2; pds-4-review H1 and M1).
- **Sharpen `capture-evidence-verified-not-re-run-for-asset-gates`, and increase its weight from 2 to 3.** Add: "Verify that each capture shows the feature *working*, not only that it matches its caption. An empty control, an error, an 'Inactive Fields' badge or a mislabel visible in a capture is a product finding to route before the maker gate, not an observation."
  - **Origin:** pds-4-3 screenshot-1 passed evaluator 1 with the empty Backdrop Image field noted as an observation, and the maker withdrew the approve. Screenshot-4's strings (M2) were also carried as observations.
  - **Weight:** applied effectively in pds-4-3 (hash-isolated revise round), plus the sharpened failure mode.
- **No lesson for "a brand mark rendered from font text".** The pattern (SVG `<text>` through bundled fonts, fontconfig pointed only at them) is a template shape, not a mistake to avoid. It is routed to Section 3 Rec 3 as a worked example in `node-build-script.md`.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

- **pds-4-1.**
  - *Prompt effectiveness:* high. The task-creation finding about the test library was the phase's most valuable insight, and the generator delivered the recommended recipe.
  - *Prompt issues:* the prescribed `rm -rf /tmp/wordpress-tests-lib` could not work on a named volume. Under "the tree wins", D2 replaced it with `find -mindepth 1 -delete`. The first attempt chained steps with `;`, which wiped the library before writing a marker (recovered at once). Both points are recorded in the generator reflection.
  - *Template usage:* `generator/general.md` adapted as a dependency-bump brief fitted.
  - *Validations:* correct and complete, including the Playwright-Dispatch Variant.
  - Three create-next-tasks review rounds were needed (H2 marker, N1 `curl -L`, P6 count unit).
- **pds-4-2.**
  - *Prompt effectiveness:* good. Five decisions were applied as decided. The `## For pds-4-3` block worked.
  - *Prompt issues:* the outbound-sweep instruction (`wp_remote_|https://` over PHP, plus a host sweep) set the method that missed H1. The truthfulness table followed the prompt.
  - *Template usage:* `product-docs-content.md` with general.md fitted. Its Discipline 4 had to be inverted (zero Pro), which is a recurring wp.org-readme shape (Rec 2).
  - *Validations:* `[php-test, check-pot]` plus bespoke Plugin Check and package checks was the right set.
- **pds-4-3.**
  - *Prompt effectiveness:* the outputs match intent (reproducible, brand-conformant, maker-approved).
  - *Prompt issues:* the task needed **seven** create-next-tasks re-review rounds (manifest customisations "Post-review" to "Seventh post-review"), almost all about the custom visual-approval gate: pass detection, revise counting, capture fallback, abort routing and the undetermined state. A catalogue shape for this gate would have let the author mirror one (Rec 4).
  - Smaller issues: the evaluator found a wrong readme path in its prompt (`FREE/readme.txt`). The sharp install line omitted `--legacy-peer-deps`.
  - *Template usage:* `node-build-script.md` was the right backbone, with Disciplines 3 and 5 dropped and 4 inverted (Rec 3).
  - *Validations:* adequate. Evaluator 1's capture check confirmed captions but did not judge product state (Section 2).
- **pds-4-3a.** It had no `task-creation-result.md` (L4), so the assessment reads the orchestrator's `index.yaml` header and `generator/prompt.md`.
  - *Prompt effectiveness:* high. The prompt was tight: binding maker decision, named tests, consumer sweep, live check. The generator matched it, with three pre-approved additions.
  - *Validations:* full gates plus the browser. This was proportionate for a shared-importer change.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-4-1 | templates/base/standard-pipeline.yaml | 10 customisations | general.md adapted as a bump-and-regression brief; Playwright-Dispatch Variant in place of agent-browser; 3 post-review rounds. Runtime D1 (Makefile recipe) and D2 (named-volume clear). |
| pds-4-2 | templates/base/standard-pipeline.yaml | 13 customisations | product-docs-content.md + general.md; Discipline 2 dropped (no images), Discipline 4 inverted (zero Pro); bespoke Plugin Check readme and package checks; 2 post-review rounds. No runtime deviations. |
| pds-4-3 | templates/base/standard-pipeline.yaml + custom `type: human` visual-approval step | 17 customisations | node-build-script.md with Disciplines 3 and 5 dropped and 4 inverted (committed PNGs + `--check`); the gate placed after the evaluator (plan said after the generator); 7 post-review rounds. Runtime D1 (selector-box crops of `--full` captures). |
| pds-4-3a | templates/base/standard-pipeline.yaml (reconstructed: **no manifest.yaml**, L4) | 0 recorded (inserted mid-phase; header comment only) | general.md advisory; 3 pre-approved runtime deviations (convention doc, shared test trait, test relabel). |

### Pattern Observations

- **Customisation candidates.**
  - `generator/node-build-script.md` Discipline 4 was inverted for a committed artefact with a `--check` drift guard in pds-4-3. It is the second instance of the rasteriser shape after marketing-site `build-og-images.mjs` (Rec 3).
  - `generator/product-docs-content.md` Discipline 4 was inverted for a free listing in pds-4-2 (Rec 2).
- **Context removal candidates.** None. All four tasks used Mode B (empty `context[]` plus runtime reads), and every runtime read was used.
- **Optional step candidates.** None skipped. The visual-approval step ran twice in pds-4-3 (revise, then approve).
- **Handoff format candidates.**
  - The `## For <next task>` block worked in two hand-offs and is worth naming in `handoff/generator-result.md`. Recorded as an observation only, because Rec 2 carries the readme instance.
  - A `files_changed` machine-readable list is needed when two tasks' work is uncommitted at once (pds-4-3a evaluator and documentation reflections).
  - A coordination note addressed to a non-task owner (`[pds-4-2 → docs-site]`) has no closer. The documentation step's owner self-check (`documentation/deviation.md` § Step 3b) should reject non-task owners (Rec 8).

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` § `### Docs Truthfulness Audit (product-docs tasks)`, and `.context/praxis/templates/generator/product-docs-content.md` § `### The Five Docs-Specific Disciplines (load-bearing)` (Discipline 3).
- **Change**: Add a data-flow clause. For any "sends data only to …", "no remote requests" or External-services claim, the outbound sweep must list:
  - every endpoint string the client calls (`apiFetch(`, `path:`, `fetch(`, `new URL(`), classifying each as same-origin-terminal or same-origin-proxying (WordPress's `/oembed/1.0/proxy`, `/wp-block-editor/v1/url-details`);
  - every host literal in the shipped bundle and PHP.
  
  A host-literal sweep alone is not sufficient evidence.
- **Evidence**: pds-4-2's generator and evaluator both swept `wp_remote_|https?://` and bundle hosts. Neither saw `useOEmbedPreview.ts:34-36`, and the FAQ's "Only to Google" shipped (H1).
- **Rationale**: External-services disclosure is a wp.org review gate. A same-origin proxy is the one outbound path a host sweep structurally cannot see.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/generator/product-docs-content.md` § `## Selection Guidance`.
- **Change**: Add a "wp.org `readme.txt` adaptation" sub-section:
  - Discipline 4 is inverted: zero Pro mention, proved with `check-package.mjs` `TIER_B_TOKENS` plus a read-and-classify sweep, and every documented hook, filter or bound verified to exist in the *free* plugin's code.
  - Add an `== External services ==` section built per Rec 1.
  - Captions become a contract with the asset task through a `## For <asset task>` handoff block.
  - No links until the real domains exist, because `placeholder-urls` scans the readme.
  - Run the content-keyed gates (`package:free`, `check:package`, `plugin_readme`, Pass S) once, after the final prose pass.
  - The header Description equals the short description, and the `.pot` is regenerated.
- **Evidence**: pds-4-2's manifest customisations 1-4 and 7, and its generator reflection (friction 2: four gates re-run after a late edit). The DoS FAQ plan correction (pro-only filter).
- **Rationale**: Phase 6 and any future pro listing will write a readme again. The adaptation is currently encoded only in one task's prompt.

**Recommendation 3** (priority: medium)
- **Template**: `.context/praxis/templates/generator/node-build-script.md` § `### 4. Generated-artefact gitignore + idempotence`.
- **Change**: Add the committed-artefact inversion as a named variant: commit the output, add a `--check` mode that renders into `mkdtemp` and byte-compares (exit 0 fresh, 1 stale, 2 could not run), and use the check as the drift guard. Add the image rasteriser as a second worked example beside the packager:
  - bundled fonts, with fontconfig pointed only at them and set before the dynamic `import('sharp')`;
  - an explicit source table, never a glob;
  - a two-stage dimension gate before any write: viewBox aspect, then rendered size;
  - fixed PNG encoder options;
  - exported `renderAssets` and `checkAssets(table, committedDir)` so gate proofs run without touching committed files;
  - "SVG comments must not contain `--`".
- **Evidence**: pds-4-3's `scripts/build-wporg-assets.mjs` and marketing-site `build-og-images.mjs`, which share the font pattern (two instances). pds-4-3's manifest customisation 5 inverted Discipline 4 by hand. The pds-4-3 generator reflection: XML-comment `--` failure, and the exported functions making the gate proofs "one-liners".
- **Rationale**: the next asset task can mirror a named shape instead of re-deriving it. It also records why the inverted Discipline 4 is correct for SVN assets.

**Recommendation 4** (priority: medium)
- **Template**: `.context/praxis/templates/composition-diagram.md` § `## Pipeline Types`. Add a block-quoted single-instance catalogue note beside the existing `audit-with-human-gated-write-back` and `irreversible-operation` notes.
- **Change**: A "maker visual-approval gate" note: generator → evaluator → `type: human` gate (`approve` → documentation; `revise` → generator Revise round limited to the maker's notes; `abort` → documentation, failed) → documentation. Its rules:
  - the gate sits after the evaluator, so the maker sees only verified assets;
  - revise rounds are not failures and are not guardrail-counted;
  - the result carries `routing:`, not `task_status_intent`, except on abort;
  - alternative candidates live outside the build table;
  - a product defect the maker finds at the gate is fixed by an inserted fractional task (pds-4-3a), and the revise round waits for it;
  - first-line pass-status conventions apply when a capture needs a main-thread runbook.
  
  Promote it to a base pipeline on a second instance.
- **Evidence**: pds-4-3's manifest customisations 1 and post-review rounds 1-7 (seven rounds, nearly all specifying this gate). Visual-approval results 1 and 2 show a revise then an approve, plus a withdrawn approve that routed correctly.
- **Rationale**: the gate worked and caught a real defect, but specifying it cost seven review rounds. A recorded shape lets the next brand-visual task mirror it.

**Recommendation 5** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` § `### Search-Tool Discipline`, and `.context/praxis/templates/generator/general.md` § `### Shell (zsh) hazards`.
- **Change**: Add a bullet: "Run each gate command directly, or through a function (`run() { "$@"; echo "exit=$?"; }`). A loop over quoted command strings (`for c in "npm run lint" …; do $c; done`) passes each string as one word under zsh (exit 127, or a false exit 1). If you must split, use `${=c}`."
- **Evidence**: the pds-4-1 evaluator ("a zsh loop that stored commands in a variable gave exit 127"), the pds-4-3 evaluator ("three false exit-1 results") and the pds-4-3a evaluator ("exit 127… a function taking `"$@"` fixed it"). That is three tasks in one phase.
- **Rationale**: a false red costs a re-run, and a false green is possible if a later command's exit code is read.

**Recommendation 6** (priority: low)
- **Template**: `.context/praxis/templates/documentation/deviation.md` § `## Your Task`.
- **Change**: Add a two-line note: the file is ~440 lines, so read it with the Read tool in ranges and not with `cat`. Give a section map with line anchors (Step 3b, coordination register; Step 4, deviation record; Step 6, commit message).
- **Evidence**: the documentation reflections of pds-4-1 ("persisted to a file and previewed at 2KB"), pds-4-2, pds-4-3 and pds-4-3a. That is four of four.
- **Rationale**: two to three wasted calls per documentation step, every task.

**Recommendation 7** (priority: low)
- **Template**: `.frameworks/praxis/routes/work-next/SKILL.md` § `##### E.2 Main-thread execution (`type: human` or `type: co-authoring`)`.
- **Change**: Add a paragraph. When a gate answer requires a fix outside the running task, the orchestrator inserts a sibling task (`<id>a`). Before dispatch, it writes the sibling's `manifest.yaml` and a short `handoffs/task-creation-result.md` and registers it in `tasks/index.yaml`. Every commit the inserted task makes, in the monorepo **and in nested repos**, carries the `[<id>]` prefix.
- **Evidence**: pds-4-3a had neither record (L4), and its docs-site commit `b2f1d58` has no prefix, so this review's out-of-pipeline sweep caught it.
- **Rationale**: keeps inserted tasks visible to manifest analysis and to prefix-keyed commit sweeps.

**Recommendation 8** (priority: low)
- **Template**: `.context/praxis/templates/documentation/deviation.md` § `### Step 3b: Coordination-Note Carry-Forward Register (Conditional)`.
- **Change**: In the owner self-check, require the target of `[<origin> → <owner>]` to be a task ID in `tasks/index.yaml` that has not passed, or this spec's closure task. A note whose natural owner is a nested repo or an area (for example `docs-site`) names the task that will act on it, or the phase review, which then routes it.
- **Evidence**: `[pds-4-2 → docs-site]` (`session-020.md:65`) had no task to close it. This review routes it as L3.
- **Rationale**: a note without a task owner can only be closed by a reviewer noticing it.

---

## Phase 4-Specific Analyses

### Appendix A — Readme and Assets Acceptance Closure

Spec Acceptance Criterion 5 reads: "`readme.txt` passes the wp.org readme validator; header metadata (`Requires PHP`, `Requires at least`, `Tested up to`, `Stable tag`, license, ≤5 tags, contributors) is correct and authoritative in the main plugin file; `/assets/` carries a compliant icon, banner, and screenshots."

| Clause | Domain enumerated (command → count) | Verdict |
|---|---|---|
| **(a)** readme passes the wp.org readme checks | Plugin Check's readme check is the **local proxy** for the online validator. `plugin list-checks --format=csv` gives the slug `plugin_readme`. `plugin check section-editor-kit --checks=plugin_readme` gives `No errors found` (0 rows). Pass S gives 3 rows, none on `readme.txt` (B043 gone). Extra format checks: short description `sed -n 11p … \| wc -m` = 147 ≤ 150, with no markup; Upgrade Notice line 125 = 164 bytes ≤ 300; tags = 5. | **MET**, on the local proxy. The online validator run belongs to pds-6-2/pds-6-3. |
| **(b)** header fields correct and authoritative | Field domain = 8 fields. `Requires PHP` 8.2 = header 8.2. `Requires at least` 6.7 = header 6.7. `Tested up to` 7.1 = the pin's major.minor (`$wp_version = '7.1.2'`). `Stable tag` 1.2.0 = `Version: 1.2.0` (:6) = `SEK_VERSION` `1.2.0` (:25). `License` `GPL-2.0-or-later` in both. `License URI` identical in both. Tags 5 (`sections, page editor, live preview, yaml, classic themes`), with no banned term. `Contributors: tomhopkins`. `Tested up to` and `Stable tag` are readme-only by wp.org convention, and pds-4-2 kept them out of the header on purpose, so their absence there is not a gap. | **MET**, with two provisional items: **`Contributors` is unconfirmed** until the wp.org account exists (`[pds-4-2 → pds-6-2]`, open at `session-020.md:63`; executed at pds-6-3). **The readme's docs links are deferred** to pds-6-1 (`[pds-4-2 → pds-6-1]`, open at `session-020.md:61`). The truthfulness of the readme body is a separate matter (H1, M1). |
| **(c)** `wporg-assets/` carries a compliant icon, banner and screenshots | `file wporg-assets/*.png` lists 8 files. Required: `icon-128x128` 128×128 ✓, `icon-256x256` 256×256 ✓, `banner-772x250` 772×250 ✓, `banner-1544x500` 1544×500 ✓, all PNG RGBA. Screenshots: readme lines 102-105 (4) ↔ `screenshot-1..4.png` (4), two-way, no gap or orphan, and each viewed against its caption. Every colour extracted by attribute maps to a token (8 distinct, all in `tokens.generated.css`): 0 amber, green only on the identity tile, banner lower-left third empty. Freshness and reproducibility: `check:wporg-assets` exit 0, and two builds equal HEAD. Not in the ZIP (`rg -F wporg` exit 1). | **MET**. M2 asks for a retake of screenshot-4 after product copy fixes. That is a content-quality fix, not a compliance gap: the image shows its caption. |

**Success Criteria line** (`project-plan.md:481`): "`readme.txt` passes the readme checks; header and readme agree on `Requires PHP`, `Requires at least`, `Tested up to`, `Stable tag` and license, with at most 5 tags and real contributors; `wporg-assets/` carries a compliant icon, banner and screenshots."

**MET, with the same provisional split.** Read "agree" per wp.org convention:

- `Requires PHP`, `Requires at least` and the license appear in both files and match.
- `Tested up to` and `Stable tag` are readme-only fields that wp.org never reads from the header, and `Stable tag` agrees with `Version` and `SEK_VERSION`.
- "Real contributors" is provisional until pds-6-2/pds-6-3 confirm `tomhopkins`.

**Coordination-note register disposition.** Sweep: `rg -n 'COORDINATION-NOTE \(open\)' …/progress …/spec.md`. Each note's state was recorded as found.

| Note | Found | Disposition |
|---|---|---|
| `[pds-1-1 → pds-4-2]` (B043) | `(closed: pds-4-2)` in all 5 copies (session-001:104, 005:90, 007:79, 015:120, 018:95) | Verified closed: my Pass S has no B043 row, and `Tested up to: 7.1` is at `readme.txt:5`. |
| `[pds-2.5-1 → pds-4-3]` (docs confirmation shot) | `(closed: pds-4-3)` in all 3 copies (014:71, 015:115, 018:94) | Verified closed: the built `dist/getting-started/demo-sections/index.html` renders `first-run-install-confirmation…webp` inside "What the install writes". The manifest reconcile gives 30 records, 17 pages, 39 embeds, 0 problems. |
| `[pds-4-3a → pds-4-3]` (screenshot-1 retake) | `(closed: pds-4-3)` (021:79) | Verified closed: screenshot-1 shows the thumbnail with Change and Remove (viewed). |
| `[pds-4-3 → pds-4-review]` (screenshot-4 strings) | open (022:87) | **(b) routed as M2.** The review-fix that lands it flips the token. |
| `[pds-4-2 → pds-4-review]` (REST `maxLength`) | open (020:67) | **(b) routed as L2.** |
| `[pds-4-2 → docs-site]` (CLI claim) | open (020:65) | **(b) routed as L3.** |
| `[pds-4-1 → pds-4-review]` (relative `svgPath`) | open (019:50) | **(c) re-carried.** How a relative `svgPath` resolves is a product decision outside this spec, and the wp.org artifact is unaffected (verified, see Observations). The documentation step re-emits it as `[pds-4-review → pds-review-full]`, so the closure task files it as a post-spec follow-up. The starter-kit ZIP (pds-6-4) carries the affected theme YAML. |
| `[pds-4-2 → pds-6-1]` (readme links) | open (020:61) | (c) re-carried. pds-6-1 has not run. Verified: the readme has no docs or marketing URL. |
| `[pds-4-2 → pds-6-2]` (Contributors) | open (020:63) | (c) re-carried. It carries the Contributors sign-off. |
| `[pds-3-2 → pds-6-1]` | open (017:108, 018:93) | (c) re-carried. Still true: `check:package` fails only on `section-editor-kit.php:31`. |
| `[pds-3-review → pds-5-2]` | open (018:102) | (c) re-carried. Verified today: the bypassed hit list is exactly `section-editor-kit.php:31`. |
| `[pds-3-1 → pds-5-2]`, `[pds-1-4 → pds-5-2 / A6]` | open (016:69, 018:92; 004:108, 005:94, 007:83, 015:124, 018:96) | (c) re-carried to Phase 5. |
| `[pds-2-2 → pds-6-4]`, `[pds-2-2 → pds-6-2]`, `[pds-2-5 → pds-6-3]`, `[pds-1-review → pds-6-2]`, `[pds-3-review → pds-6-1]`, `[pds-3-review → pds-6-2]` | open (009, 015, 018, 005, 007, 012) | (c) re-carried to Phase 6. None of their surfaces changed in Phase 4. |
| `[ms-6-2]` inbound | open (spec.md:171, 007:84, 015:125, 018:100) | (c) re-carried to pds-6-4. |

**AVL checkpoint.** `rg -n 'Assumption Validation Log' spec.md` returns line 52. No row names Phase 4 as its `Validated When`: A1, A2 and A4 are terminal at Phase 2; A3 is Phase 6; A5, A6 and A7 have no Phase-4 target. `git diff cda43dd3..HEAD -- spec.md` is empty. No flip is due.

---

## Recommendation: REQUEST_CHANGES (review-fix: 7 items, ~medium; H1 gates closure)

The phase is coherent. The WordPress bump is current and correctly aligned with its test library. Every gate is green with no Playwright regression. The version three-way agrees, B043 is gone, there is no Pro mention in the listing, the PNGs are byte-reproducible and both gates fire, the artwork has no amber, every screenshot shows its caption, and the free site has no residue.

What blocks APPROVE is **H1**: a false readme claim about what the plugin sends, in the FAQ a wp.org reviewer reads beside the External services disclosure. The prompt lists this as REQUEST_CHANGES material. M1 is the same class: a false claim about what the install writes, on the ticked `page.php` path. Both are readme-only edits.

The review-fix load:

- H1 and M1: readme edits, then re-run the readme gates and packaging.
- M2: product copy in four places, `.pot`, both Playwright projects and a screenshot-4 retake for the maker. This is the largest item, and it depends on the maker choosing the `block-padding` label and the Inactive Fields remedy.
- L1: a Makefile guard line.
- L2: a `validate_callback` and one PHPUnit case.
- L3: one docs-site sentence.
- L4: two record files.

- **APPROVE**: Changes are sound, minor issues can be addressed later
- **REQUEST_CHANGES**: Issues need to be fixed before merging
- **BLOCK**: Critical issues must be resolved immediately

### Sign-off points for the human-decision gate

- **Tags.** `sections` (the core primitive and the brand's term), `page editor` (names the function without the banned "page builder"), `live preview` (a shipped feature, `features.live-preview: true`), `yaml` (the config format developers search for) and `classic themes` (filters in the right users). *My read: approve as they are.* None is banned, and Plugin Check reports no `too_many_tags` or `ignored_tags`. `page editor` sits closest to the builder category the brand avoids, but it names what an editor does with SEK.
- **Contributors.** `tomhopkins` is unconfirmed. I verified that `[pds-4-2 → pds-6-2]` (`session-020.md:63`) is open and says the runbook must confirm or correct it before the ZIP upload, then re-run `package:free`. *My read: keep it, with that note as the route.*
- **DoS FAQ correction.** The pro-only `sek_migrations_sweep_chunk_size` paragraph was dropped from the free readme. The filter has no user-facing documentation anywhere: no docs-site page, and the pro `readme.txt` has no DoS FAQ. It is a developer seam with a PHPUnit seam test (`RestEndpointsBoundTest.php:155`). *My read: enough as is for this spec.* If the pro plugin ever gets a public readme or docs page on request bounds, the paragraph belongs there, so an optional coordination note to a future pro-docs owner is harmless but not needed.
- **WordPress version currency.** No newer stable release exists: `composer show -a` and the version-check API both give 7.1.2 on 2026-10-06. *My read: proceed to Phase 5 on the current pin.* pds-5-1/pds-5-2 should re-run the version check before the Plugin Check run, because a 7.2 release would bring B043 back.
- **The visual-approval gate shape.** *My read: yes, record it as a catalogue note* (Section 3 Rec 4). It caught a real defect, and specifying it from scratch cost seven create-next-tasks review rounds.
- **Alternative icon files** (`wporg-assets/source/icon-alternative.svg`, `icon-alternative-256.png`). They are outside the build table and SVN (`check:wporg-assets` does not read them, and `README.md:29-31` says so). *My read: delete them* (a review-fix item, with the README edit). The gate has decided, and the rejected option stays on record in git history and `visual-approval-result-1.md`. Keeping them is also harmless, so this is the maker's call.

### Observations (no action)

- **The stale pro `1.1.0` strings.** The `VersionGateTest.php:6` docblock ("moved to 1.1.0 in lockstep") is now misleading, because the constants have diverged per D6(b). Route the one-line comment fix with the next pro release task, or fold it into review-fix if the human prefers. The pro header's `SEK tested up to: 1.1.0` (`section-editor-kit-pro.php:18`) is read by no code. Leave it for the pro release, which should set it to the free version it was tested against.
- **`b2f1d58` is prefix-less** (see Section 1 Observations). It is reviewed, correct and left as is. Rec 7 prevents a recurrence.
- **pds-4-1's `wp-tests-config.php`** is still built from `wordpress-develop/trunk/wp-tests-config-sample.php` (`install-wp-tests.sh:88`). It is a config template, not test-library code, and it predates the phase. Leave it.
