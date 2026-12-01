# Implementation Plan: WordPress.org Plugin Directory Submission (free plugin)

**Spec**: `.context/praxis/specs/plugin-directory-submission/spec.md`
**Created**: 2026-10-02
**Complexity**: ~82hr across 20 implementation tasks in 6 phases (plus phase reviews, full-spec review, closure)
**Status**: Maker decisions D1–D6 confirmed 2026-10-02 (see "Maker Decisions"). D2 was revised by the maker from the drafted `.sek.yml` key to flipping the plugin's default render mode to `classic`. Ready for `create-tasks`.

All plugin-relative paths below use `FREE/` for `site/web/app/plugins/section-editor-kit/` and `PRO/` for `site/web/app/plugins/section-editor-kit-pro/`. Line references were captured at plan time (2026-10-02, HEAD `5db60ae3`) and are hypotheses at dispatch time: every task prompt must carry the codebase-facts-are-runtime-verified clause, and a successor that edits a file a predecessor touched re-reads the predecessor's handoff first (lesson `handoff-runtime-read`).

## Approach

The free plugin is already standalone and nearly clean, so the plan is shaped around evidence rather than speculation. Phase 1 opens by installing Plugin Check into the Bedrock dev tree and capturing a baseline report against the current source, so the compliance sweep fixes what the real tool flags (missing `ABSPATH` guards on 24 of 26 `includes/` files, raw superglobal reads, two `error_log` calls, the Google Fonts CDN enqueue) instead of guessing. Phase 5 then re-runs the same tool as the load-bearing gate, but against the packaged artifact inside a disposable stock WordPress install, which is what a reviewer actually sees.

The first-run install is the substantive engineering, and the plan resolves it with the smallest change to the plugin's runtime. Today the plugin renders nothing on its own: a theme must own the section loop (`starterkit-classic/inc/render.php:49`) and must opt into classic rendering through the `sek/render_mode` filter (`starterkit-classic/functions.php:28-30`), whose default is `sage` (`FREE/includes/SectionRenderer.php:84-88`). The plan therefore bundles the two starter sections as a self-contained "mini-theme" source tree inside the plugin (its own `.sek.yml`, `sections/`, post-type config, demo fixture) and has the install copy that tree into the active theme. Because the bundled tree has the exact shape of a theme config, the installer and the demo importer can read it with an ordinary second `ConfigLoader` instance pointed at the plugin directory, with no fallback branch added to the bootstrap loader (D3). The written theme then renders through one new plugin template tag, `sek_render_sections()`, which delegates to the existing `SectionRenderService::render()` (`FREE/includes/SectionRenderService.php:112`) and so inherits its recursive descent (`descendFields`, line 299) by construction. To make that work on an arbitrary classic theme, the plugin's default render mode flips from `sage` to `classic` (D2): plain-PHP templates are what every stock WordPress theme can run, so classic is the correct default for a directory plugin, and Sage/Acorn themes opt in to Blade explicitly through the existing `sek/render_mode` filter. The demo install then needs no render-mode wiring at all, and the editor preview works on the demo page unchanged.

We're using this approach because:
- The existing `DemoImporter` (`FREE/includes/DemoImporter.php`) and `DemoContentHandler` (`FREE/includes/DemoContentHandler.php`) already provide marker-tagged import and removal over admin-post with nonce and capability checks; the install extends that pipeline rather than building a parallel one.
- `SectionRenderService::render()` already mirrors `reconcileFields`' recursive descent, so a template tag that delegates to it satisfies the spec's recursive descent contract without a new walker.
- The release pipeline mirrors two proven precedents: the `generate:*`/`check:*` freshness pairs (`scripts/check-tokens-freshness.js`, `scripts/generate-tokens.test.ts`) and the deterministic packaging script `marketing-site/scripts/build-kit-zip.mjs` (execFile-only, `mkdtempSync` staging, system `zip -X`, clean-tree self-check).
- Running Plugin Check early turns Phase 1's "sweep for forbidden patterns" from a judgement exercise into an enumerated, auditable list.

### Alternatives Considered

- **Fallback branch inside the bootstrap `ConfigLoader`** (the spec's literal wording): Rejected in favour of D3. A fallback inside the singleton built at `FREE/section-editor-kit.php:33` would make the bundled sections visible to the editor on every unconfigured site, which is a mild form of the plugin-owned-config model the spec rejects. A second instance on the bundled tree gives the importer what it needs and leaves "a real theme always wins" true by construction.
- **Default render mode by `function_exists('view')` sniffing**: Rejected. `SectionRenderer.php:62-71` documents that this was deliberately ruled out because Acorn can load `view()` under a classic theme. The flip to a `classic` default keeps that rule: selection stays explicit, and only the default changes.
- **Keep the `sage` default and add a `.sek.yml` `renderMode` key** (the drafted D2): Rejected by the maker. It solves the demo case with a second selection mechanism, while the default stays wrong for every stock WordPress user. Flipping the default fixes the root cause with no new key.
- **React island with a Radix dialog for the confirmation**: Rejected in favour of a server-rendered confirmation screen (D4). The free plugin has no island enqueue helper and no `AlertDialog` primitive; the itemisation is computed server-side anyway (lesson `pre-pinned-server-side-resolution-for-cross-boundary-fields`); a plain admin screen works with JavaScript off and adds no Vite entry to package.
- **Running Plugin Check only at the end (Phase 5)**: Rejected. A single end-of-spec run would surface a batch of findings at the most expensive point; the Phase 1 baseline scopes the sweep and Phase 5 confirms it on the artifact.
- **Running Plugin Check on the Bedrock dev site against the packaged copy**: Rejected as the primary gate. The packaged plugin must sit at `plugins/section-editor-kit/` for the text-domain-vs-slug checks to be meaningful, and that path is the bind-mounted dev plugin. A disposable stock WordPress install inside the php-cli container (separate database) avoids the collision and doubles as an activation smoke test on non-Bedrock WordPress.
- **`npm` zip library (archiver/yazl)**: Rejected. No zip library is a dependency; the `build-kit-zip.mjs` precedent shells to the system `zip` binary with `-X` and `TZ=UTC` for deterministic output.

## Maker Decisions (confirmed 2026-10-02)

These choices shape task content and are recorded in `spec.md` under "Planning Decisions" so closure sees them (lesson `spec-trajectory-decisions-in-spec-durable-records`).

- **D1 — Production domains are not bought yet; the spec proceeds regardless.** No real docs or marketing domain exists (`marketing-site/src/config/urls.ts:33` defaults to `https://docs.example.invalid`; `docs-site/astro.config.mjs` has no `site:`). The swap of `SEK_DOCS_BASE_URL` (`FREE/section-editor-kit.php:31`, currently `http://localhost:4321/`), the `Plugin URI` (`:4`, a GitHub repo that will not be public) and readme links therefore moves out of Phase 1 into pds-6-1. That task runs just before submission and is blocked until the domains exist, which A5 already requires. Everything before it is domain-independent. pds-3-2's `check:package` gains a rule that fails on `localhost`, `example.invalid` and `example.com` URLs anywhere in the artifact, so a placeholder can never ship by accident. Until the swap, `check:package` reports that rule as the one expected failure, and pds-5-2's Plugin Check runs do not depend on it.
- **D2 — The plugin's default render mode flips from `sage` to `classic`.** This was revised by the maker from the drafted `.sek.yml` key. `SectionRenderer::renderMode()` (`FREE/includes/SectionRenderer.php:84-88`) defaults to `classic`, and only the literal `'sage'` from the `sek/render_mode` filter selects Blade, so a garbage return collapses to the safe classic branch. The two Sage themes (`site/web/app/themes/sage`, `site/web/app/themes/starterkit`) opt in via their `app/filters.php`. `starterkit-classic`'s now-redundant classic filter (`functions.php:20-30`) is removed (lesson `refactors-replace`). There is still no `view()` sniffing. This is a deliberate breaking change for any Sage theme lacking the filter; the only such themes are the repo's own, nothing is released, and the starter-kit ZIP is regenerated in pds-6-4. No `.sek.yml` render-mode key is added.
- **D3 — Bundled source as a mini-theme tree, read by a second `ConfigLoader`.** Chosen over a fallback branch in the bootstrap loader (see Alternatives). This revises the spec's Architecture paragraph wording ("a plugin-owned config source so `ConfigLoader` can serve the bundled sections additively").
- **D4 — Server-rendered confirmation screen** (a hidden admin page listing every change, with Confirm/Cancel) instead of a modal dialog. The spec's word "dialog" is read as "confirmation step".
- **D5 — Content section: hero plus `feature-highlights`** with its `icon` sub-field dropped. The repeater shows the editor's most distinctive interaction (add, reorder, remove rows), which serves A4 ("convincing").
- **D6 — Defaults accepted.** (a) `DISALLOW_FILE_MODS` true is treated as read-only and degrades to instructions (Bedrock production sets it at `site/config/application.php:129`). (b) The first wp.org release is `1.2.0` (the install flow is a feature; pro's `SEK requires at least: 1.1.0` stays satisfied). (c) Pro's `sek-fonts` enqueue (`PRO/includes/AssetLoader.php:127-135`) switches to the free plugin's bundled stylesheet in the same task, so neither plugin calls Google Fonts. (d) The wp.org account is created by the maker before Phase 4 so `Contributors:` is real at packaging time. (e) The spec's "repeat against the starter kit" browser check means: the install CTA is not offered on a configured theme, and the existing starterkit demo import is unaffected.

## Implementation Phases

### Phase 1: Compliance cleanup

**Goal**: The free source passes a dev-tree Plugin Check with every remaining finding either fixed or carrying a justified annotation, ships no Pro mention, and loads no remote fonts. The docs-domain swap is deferred to pds-6-1 (D1).
**Complexity**: 10hr
**Dependencies**: None

**Tasks**:

1. **pds-1-1**: Install Plugin Check (dev-only) and capture a baseline report against the free dev tree.
   - Files: `site/composer.json` (add `wpackagist-plugin/plugin-check` to `require-dev`; the wpackagist repository is already configured at `site/composer.json:26-33`), `site/composer.lock`, new `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md`.
   - Pattern: Install through the php-cli container (`make composer CMD='...'`, `Makefile:30`); resolve the latest Plugin Check release with `composer show -a wpackagist-plugin/plugin-check` and pin it exactly (lesson `verify-framework-specifics-against-installed-source`; do not trust memory for the version or the CLI flags; read `wp plugin check --help` inside the container). Activate on the free site only (`make wp-cli SITE=free CMD='plugin activate plugin-check'`). Run the static checks (`wp plugin check section-editor-kit --exclude-directories=tests,vendor,bin,cli,docs --format=json`) plus the runtime checks via `--require=./web/app/plugins/plugin-check/cli.php`. The report groups every finding by category and check code, assigns each a disposition (fix in pds-1-2 / 1-3 / 1-4, deferred to the domain swap in pds-6-1, annotate with a justified `phpcs:ignore`, or out of scope with a reason), and records the exact command lines, so pds-1-4 can treat it as a frozen inventory.
   - Validation: `make test` (Bedrock composer change must not break either PHPUnit suite); the report's command lines must reproduce the reported counts when re-run by the evaluator.
   - Generator template: `generator/general.md` -- composer change + tool run + a findings report; not a pure audit because it changes `site/composer.json`.
   - Evaluator template: `evaluator/php-evaluator.md` -- PHP/Docker task; mandatory `make up && make isAccessible` preflight before `php-test`.
   - Context files:
     - `site/composer.json` -- wpackagist repo + `roots/wordpress` 6.9.1 pin at line 41
     - `Makefile` -- `composer` (line 30), `wp-cli` (line 42) targets and `SITE=` convention
     - `.context/praxis/config/commands.json` -- `docker-db-query` and `wp-eval-bootstrap-globals` gotchas

2. **pds-1-2**: Gate the Global Sections upsell tab out of the free build entirely.
   - Files: `src/components/ComponentSelectorModal.tsx` (trigger at lines 203-205, content at 284-299, inline `learnMoreUrl="https://example.com/section-editor-kit-pro"` at 295), `src/strings/editor.ts` (`globalSectionsUpsellDescription` 68-69, `installProCta` 70), `src/components/ComponentSelectorModal.test.tsx` (block at 941).
   - Pattern: Wrap both the `TabsTrigger` and the `TabsContent` in `__FEATURE_FIELD_GLOBAL_SECTION__ &&`, following the module-level gating idiom at `src/App.tsx:90-93` and `src/components/fields/FieldRenderer.tsx:125-129`. The flag already exists in both touchpoints (`vite-plugins/feature-flags.d.ts:36`, `vite.config.ts:63`), so no new constant is introduced. Two strings in the shared `editorStrings` object will survive tree-shaking because object properties are never shaken, so move the upsell copy (`globalSectionsUpsellDescription`, `installProCta`) and the learn-more URL out of `src/strings/editor.ts` into a module referenced only from the flag-gated branch (for example `src/strings/upsell.ts`), so Rollup drops the module when the flag folds to `false`. Premium behaviour (the `GreyedOutTab` fallback when `globalSectionsEnabled` is false) is unchanged.
   - Validation: `npm run type-check && npm run lint && npm run test -- src/components/ComponentSelectorModal.test.tsx src/components/GreyedOutTab.test.tsx && npm run build:free`, then the bundle grep `rg -F -l 'GreyedOutTab' FREE/dist/assets; rg -F -l 'Install Section Editor Kit Pro' FREE/dist/assets; rg -F -l 'example.com/section-editor-kit-pro' FREE/dist/assets; rg -F -l 'section-editor-kit-pro' FREE/dist/assets; echo "sweep-done"` must print only `sweep-done` (maps included, because pds-3 strips them later and the source text must not exist in them either). Then `npm run build:premium` and confirm `GreyedOutTab` IS still present in `PRO/dist/assets` (premium regression guard).
   - Generator template: `generator/react-component.md` -- edits a `.tsx` component and its test; carries the feature-flag and bundle-rebuild disciplines.
   - Evaluator template: `evaluator/prompt.md` -- runtime `.tsx` change; full suite plus the bundle-grep pair.
   - Context files:
     - `src/components/ComponentSelectorModal.tsx` -- the gate site
     - `src/App.tsx` -- lines 90-93, compile-time flag gating precedent
     - `vite-plugins/feature-flags.ts` -- lines 21, 150-163, how `global-sections: false` in `build-profiles/free.yaml:40` folds the field flag
     - `src/components/ComponentSelectorModal.test.tsx` -- existing Global Sections tab tests (941-1038)
   - Testing note: Vitest always runs with the define block's `'true'`, so the flag-false path cannot be unit-tested by stubbing a global. The free-build bundle grep is the acceptance evidence; do not invent a mocking scheme for the constant.

3. **pds-1-3**: Bundle the Manrope, Bitter and Roboto Mono fonts locally and drop the Google Fonts CDN from both plugins.
   - Files: new `FREE/assets/fonts/*.woff2`, new `FREE/assets/fonts/fonts.css` (`@font-face` rules), new `FREE/assets/fonts/OFL.txt`, `FREE/includes/AssetLoader.php` (`enqueueFonts()` at 79-87), `PRO/includes/AssetLoader.php` (127-135), `FREE/tests/AdminChromeEnqueueTest.php`, `PRO/tests/AssetLoaderTest.php`.
   - Pattern: Source the variable woff2 files (latin subset) from the `@fontsource-variable/manrope`, `@fontsource-variable/bitter` and `@fontsource-variable/roboto-mono` npm tarballs (`npm view <pkg> version` then `npm pack <pkg>@<exact>`; record exact versions in a comment at the top of `fonts.css`). Do not add them as runtime dependencies. Copy the woff2 files in and do not hand-edit them. Keep the `sek-fonts` handle; point `src` at `SEK_PLUGIN_URL . 'assets/fonts/fonts.css'` with `SEK_VERSION` as the version. Pro enqueues the same handle with the free plugin's URL (pro declares `Requires Plugins: section-editor-kit` at `PRO/section-editor-kit-pro.php:14`, so `SEK_PLUGIN_URL` is defined). The weight axes cover the requested weights (Manrope 400/600/700, Bitter 500/600, Roboto Mono 400). Keep the existing paired positive/negative screen-gate tests and add an assertion on the registered `src` (local, not `fonts.googleapis.com`).
   - Validation: `make test`; `rg -F 'fonts.googleapis' FREE PRO -g '!vendor' -g '!tests'; rg -F 'fonts.gstatic' FREE PRO -g '!vendor' -g '!tests'; echo "sweep-done"` prints only `sweep-done`; agent-browser on `https://free.sek.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=sek-config` (quote the URL) confirms the network log has no `fonts.googleapis.com` request, and `getComputedStyle` on a heading resolves `Bitter`; the negative check on `edit.php` shows the stylesheet absent.
   - Generator template: `generator/general.md` -- PHP enqueue + static asset files; no JSX.
   - Evaluator template: `evaluator/php-evaluator.md` -- PHP enqueue change with `php-test` + `browser`.
   - Context files:
     - `FREE/includes/AssetLoader.php` -- current CDN enqueue
     - `FREE/tests/AdminChromeEnqueueTest.php` -- paired positive/negative pattern with the `setUp()` dequeue at line 42
     - `marketing-site/astro.config.mjs` -- lines 80-93, the Fontsource provider precedent for the same faces
     - `.context/praxis/lessons/negative-enqueue-assertion-discipline.md`

4. **pds-1-4**: PHP compliance sweep driven by the pds-1-1 baseline.
   - Files: every `FREE/includes/*.php` lacking a guard (24 files: AdminPages, AssetLoader, ClipboardRepository, ClipboardTable, ConfigFileManager, ConfigFormHandler, ConfigLoader, ConfigTransformer, DemoContentHandler, DemoImporter, DemoShortcodes, DocsHelpTabs, DocsLinks, ExtensionRegistryImpl, MetaBox, Migrations/Path, PostMeta, PreviewController, RestController, SectionDataSanitizer, SectionRenderer, SectionRenderService, Settings, Strings), the five `packages/sek-core/src/**/*.php` files, plus the specific sites below.
   - Pattern and known items: Add the guard verbatim from `FREE/includes/helpers.php:9` (`if (! defined('ABSPATH')) { exit; }`) after the `namespace` line. Replace `error_log` at `FREE/includes/AdminPages.php:775` (inside the overridable `emitCollisionWarning()` seam, which tests override at `AdminPagesTest.php:74`) with `wp_trigger_error()` (WP 6.4+, below the 6.7 floor). Drop the production `error_log` at `packages/sek-core/src/Support/ArrayRegistry.php:52` and keep the `WP_DEBUG` throw at 48-49. Sanitise the raw reads at `AdminPages.php:1091`, `:1097` (`wp_unslash` + `sanitize_text_field` before `wp_verify_nonce`), `:1105` (`wp_unslash` before `urldecode`) and `PreviewController.php:681`. Escape `MetaBox.php:61` with `esc_html`. Switch the inline data-island `json_encode(..., JSON_HEX_TAG | JSON_HEX_AMP)` calls (`MetaBox.php:72,114`, `AdminPages.php:426,467,471,516`, `PreviewController.php:320`) to `wp_json_encode` with the same flags. Add justified `// phpcs:ignore <Sniff.Code> -- <reason>` annotations, following the precedent at `PRO/tests/GlobalSectionsRepositoryTest.php:46`, for the constant-table interpolations in `ClipboardRepository.php:65-69,132,141,149,212` and `ClipboardTable.php:33-41`, the transaction literals at `:127,156,177,185`, and the JSON body reads at `PostMeta.php:56` and `ConfigFormHandler.php:44` (sanitised downstream by `SectionDataSanitizer`). Then work through every remaining pds-1-1 baseline row assigned to this task. The handoff carries a candidate/disposition/reason sweep table, one row per baseline finding (lesson `sweep-table-in-handoff`). Re-run Plugin Check at the end and record the before/after counts.
   - Validation: `make test`; `make check-pot` (no string literal changes expected, so the `.pot` stays byte-identical); the pds-1-1 command lines re-run and show every row assigned to this task resolved; `rg -L "defined\('ABSPATH'\)" FREE/includes packages/sek-core/src -g '*.php'` lists nothing.
   - Generator template: `generator/general.md` -- PHP edits across many files with per-site semantic judgement (escaping, sanitisation); not a pure mechanical sweep, so not `mechanical-sweep.md`.
   - Evaluator template: `evaluator/php-evaluator.md` -- PHP-only; its sanitisation/escaping/nonce dimensions are exactly the review surface.
   - Context files:
     - `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` -- the frozen inventory from pds-1-1
     - `FREE/includes/helpers.php` -- line 9, guard form to copy
     - `PRO/tests/GlobalSectionsRepositoryTest.php` -- line 46, annotation style precedent
     - `FREE/includes/DemoContentHandler.php` -- lines 34-62, canonical nonce + capability + sanitise shape

**Gotchas**:
- `section-editor-kit-pro` also appears in the free PHP in legitimate `is_plugin_active` guards. "Zero Pro mention" applies to user-facing surfaces; pds-3-2's checker therefore needs an explicit allowlist for those guard lines rather than a bare zero-grep.
- Plugin Check may flag the short `sek`/`SEK` prefix and the unprefixed bootstrap globals (`$configLoader` and the others at `FREE/section-editor-kit.php:33-49`). pds-1-1 records the actual severity. If `plugin_repo` treats it as an error, renaming the bootstrap globals to a `$sek_` prefix is in scope for pds-1-4, with a sweep for `global $sectionRenderer` and any other `global` reader. A theme-facing function rename (`sek()`, `sek_text()`) is out of scope and becomes a human decision.
- `wp_trigger_error()` respects `WP_DEBUG`. The collision warning becomes debug-only, which is the intent.

### Phase 2: First-run install

**Goal**: On a classic theme with no `.sek.yml`, an administrator can review an itemised list of changes, confirm, and get a demo page rendering two self-contained sections. Removal reverses everything. A read-only theme degrades to the existing instructions.
**Complexity**: 28hr
**Dependencies**: None on Phase 1 for correctness; run sequentially after it.

> **Recursive descent contract.** Every new callsite that consumes section data (the `sek_render_sections()` template tag, the bundled demo's token remap) must go through `SectionRenderService::render()`/`descendFields()` and `DemoImporter::remapFields()`, which already recurse the config tree by the `sections`/`children`/`tabs` discriminators. No task may enumerate paths to section instances or add a flat loop over a known `content` key. Prescribe lesson `section-callsites-must-mirror-reconciliations-recursive-descent` for pds-2-2 and pds-2-4. No new shared walker is needed because both existing walkers are reused.

**Tasks**:

1. **pds-2-1**: Author the bundled starter source tree (two self-contained classic sections plus config plus demo fixture).
   - Files: new `FREE/starter/.sek.yml` (`sections: sections`, `postTypes: post-types`; no render-mode key, since classic is the plugin default per D2), `FREE/starter/sections/sek-hero.yaml` + `.php`, `FREE/starter/sections/sek-feature-highlights.yaml` + `.php` (D5), `FREE/starter/post-types/page.yaml`, new `FREE/demo-content/fixtures/starter-demo.json`; `package.json` `lint:config` script (line 22) extended to cover `site/web/app/plugins/section-editor-kit/starter/sections` and `.../starter/post-types`; `spec.md` Architecture paragraph amended for D3.
   - Pattern: Start from `site/web/app/themes/starterkit-classic/blocks/hero.{yaml,php}` and `blocks/feature-highlights.{yaml,php}`. Remove every theme dependency: `icon()` (hero line 32, feature-highlights line 27; drop the `eyebrowIcon` and per-row `icon` fields), `sek_image()` (hero line 56; use the plugin's `sek()->imageTag()` at `FREE/includes/SectionRenderer.php:208`), and every Tailwind or `--sek-*` class. Replace styling with a scoped `<style>` block per template, keyed to a `sek-starter-` class prefix, using system font stacks and neutral colours that read well on an unknown theme. `sek_text()` (`FREE/includes/helpers.php:34`) is plugin-owned and allowed. Handles are prefixed `sek-` and live under `sections/` so `templatePath` values (`sections.sek-hero`) pass `SectionRenderer::ALLOWED_PREFIXES` (`SectionRenderer.php:7`). The post-type config is a flat `content` field of `type: sections` restricted to the two handles, with `preview: true` (works once pds-2-2 makes classic the default). Every fixture instance carries the full `{id, handle, templatePath, values}` envelope (`commands.json` → `classic-theme-testing.sek-data-manual-seed`), uses `@@att:` tokens only for images already in `FREE/demo-content/images/` (`hero.jpg`, two to three gallery images), and fills the repeater with three rows.
   - Validation: `npm run lint:config`; `make test` including a new `FREE/tests/StarterSourceRenderTest.php` that filters `sek/theme_directory` to the bundled `starter/` dir, forces classic mode through the existing `ClassicModeSectionRenderService` test subclass (`FREE/tests/SectionRenderServiceTest.php:840-855`; pds-2-1 runs before the default flips in pds-2-2), renders each template through `SectionRenderService::renderSection()` with the fixture values (images as resolved arrays), and asserts the HTML has no `sek-preview-error` and no theme-helper call; `rg -n 'icon\(|sek_image\(|var\(--sek-' FREE/starter; echo "sweep-done"` prints only `sweep-done`.
   - Generator template: `generator/general.md` -- YAML config + PHP templates + a PHPUnit test.
   - Evaluator template: `evaluator/php-evaluator.md` -- PHP templates + `php-test` + `lint-config`.
   - Context files:
     - `site/web/app/themes/starterkit-classic/blocks/hero.yaml`, `hero.php`, `feature-highlights.yaml`, `feature-highlights.php` -- the sources to rework
     - `site/web/app/themes/starterkit-classic/config/post-types/main.yaml` -- post-type config shape
     - `FREE/demo-content/fixtures/starterkit-showcase.json` -- fixture envelope and token shape
     - `FREE/includes/SectionRenderService.php` -- `includeClassicTemplate()` (256-273): only `$data` and `$sekAttr` are in template scope

2. **pds-2-2**: Flip the default render mode to `classic`, opt the Sage themes in, and add the `sek_render_sections()` template tag.
   - Files: `FREE/includes/SectionRenderer.php` (`renderMode()` 84-88 and its docblock 62-83), `site/web/app/themes/sage/app/filters.php` and `site/web/app/themes/starterkit/app/filters.php` (add `add_filter('sek/render_mode', fn () => 'sage');` with a one-line comment), `site/web/app/themes/starterkit-classic/functions.php` (remove the now-redundant classic filter and its docblock at 20-30), `FREE/section-editor-kit.php` (add a `sek_render_service()` accessor mirroring `sek()` at lines 51-54), `FREE/includes/helpers.php` (new `sek_render_sections(?int $postId = null): string`), tests in `FREE/tests/SectionRendererTest.php` (renderMode block from line 301), `FREE/tests/SectionRenderServiceTest.php` (comments and real-service cases at 377, 635, 760-761, 840-855), `FREE/tests/PreviewControllerTest.php` (1240-1264, 1623-1670), plus new `FREE/tests/TemplateTagTest.php`.
   - Pattern: Change the default to `apply_filters('sek/render_mode', 'classic')` and the collapse to `return $mode === 'sage' ? 'sage' : 'classic';`, so only the literal `'sage'` selects Blade and any garbage return lands on the branch every theme can run. Rewrite the docblock: classic is the default because it is what a stock WordPress theme can execute; Sage/Acorn themes opt in through the filter; the "deliberately NOT `function_exists('view')` sniffing" rationale is retained verbatim. Test cases that relied on the implicit `sage` default (real-service Sage-path cases in `SectionRenderServiceTest` and `PreviewControllerTest`) register the `sage` filter explicitly in `setUp()` and remove it in `tearDown()`; the tests are not deleted. Invert the renderMode unit tests per the test-inversion contract in `generator/react-component.md` § Non-JSX Edge Cases (rename to post-flip phrasing and flip the assertion; this is a PHP suite, but the four-step discipline applies unchanged): absent filter → `classic`; `'sage'` → `sage`; garbage → `classic`. `sek_render_sections()` calls `SectionRenderService::render($postId ?? get_the_ID(), [])`. Passing `[]` makes it read stored `_sek_data` (`render()` docblock, lines 82-110) and walk the config via `descendFields()`. Do not loop over values directly. Wrap the tag in `function_exists` like the existing helpers. `TemplateTagTest` renders a nested `sections` → `children` instance from a throwaway config tree, not a committed fixture (lesson `fixture-isolation-for-round-trip-tests`). Sweep every remaining `'sage'`-default assumption with `rg -n "default 'sage'|defaults to 'sage'|'sage')" FREE PRO site/web/app/themes -g '!vendor'` and record a disposition table in the handoff (lesson `sweep-table-in-handoff`).
   - Validation: `make test` (both suites); `make check-pot` (no new translatable strings); browser regression on both sites, since the change touches every render path: on the premium site (Sage theme) an existing SEK page renders and the editor preview iframe renders; on the free site with `starterkit-classic` active the showcase page renders with its filter removed. Then `npm run build:free && npm run build:premium` followed by the free and premium Playwright projects run sequentially (lesson `playwright-concurrent-dispatch-shared-docker-race`), because the e2e suite exercises Sage rendering end to end.
   - Generator template: `generator/refactor.md` -- replaces a default and removes the now-redundant theme-side filter; the old implicit-`sage` behaviour must not survive anywhere.
   - Evaluator template: `evaluator/prompt.md` -- PHP plus the Playwright-Dispatch Variant; `php-evaluator.md` lacks the Playwright flow this task needs.
   - Context files:
     - `FREE/includes/SectionRenderer.php` -- `renderMode()` (84-88) and its rationale docblock
     - `FREE/includes/SectionRenderService.php` -- `renderMode()` seam (189-200), `callView()` (224-231), `render()` (112-143), `descendFields()` (299-411)
     - `FREE/includes/PreviewController.php` -- `renderMode()` (374) and `renderTemplate()` (379-391) consumers
     - `site/web/app/themes/starterkit-classic/functions.php` -- lines 20-30, the filter being removed
     - `.context/praxis/lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md`, `refactors-replace.md`
   - Coordination: `docs-site/src/content/docs/defining-sections/render-pipeline.mdx:60-61` documents the old `sage` default, and the template tag needs a docs page. Both are in the nested docs-site repo. The documentation step emits `COORDINATION-NOTE (open)` lines naming those files rather than editing the nested repo inside this task. The starter-kit ZIP must also be regenerated so the packaged Sage starterkit carries its new filter; that is folded into pds-6-4.

3. **pds-2-3**: Build the `StarterInstaller` service (plan, theme writes via `WP_Filesystem`, guarded `page.php` edit, manifest, reversal).
   - Files: new `FREE/includes/StarterInstaller.php`, new `FREE/tests/StarterInstallerTest.php`, bootstrap wiring in `FREE/section-editor-kit.php`.
   - Pattern: Constructor-inject the theme dir (`apply_filters('sek/theme_directory', get_template_directory())`, the same expression as `section-editor-kit.php:33`) and the bundled source dir. `plan(): array` returns an itemised, display-ready list: every file to be written with its theme-relative path; the page template file `sek-starter-template.php` (header `Template Name: SEK Starter`, body `get_header()` → loop → `echo sek_render_sections()` → `get_footer()`); the demo page and media; and, only when the theme's `page.php` contains exactly one bare `the_content();` statement, the optional `page.php` edit. Use `token_get_all` to count calls, not a regex. It also returns `blockers` (any target file already exists; no `get_template_directory()`; block theme detected via `wp_is_block_theme()`; filesystem method not `direct`; `DISALLOW_FILE_MODS` true per D6a). `install(bool $editPageTemplate): array` initialises `WP_Filesystem()`, writes through `$wp_filesystem->mkdir()/put_contents()` with `FS_CHMOD_FILE`, writes `page.php.sek-backup` before any `page.php` edit, and stores an option `sek_starter_install` recording each written path with its sha1, the backup path, the edited flag, and the created page id (filled by pds-2-4). `uninstall(): array` deletes only files whose sha1 still matches and reports modified ones as left in place. It restores `page.php` from backup only when the current `page.php` matches the post-edit hash, then deletes the backup and the option. The edited `page.php` replaces the bare call with `if (function_exists('sek_render_sections') && ($sek_out = sek_render_sections()) !== '') { echo $sek_out; } else { the_content(); }`, so pages without SEK data and a deactivated plugin both fall back cleanly.
   - Validation: `make test` with `StarterInstallerTest` covering writable install, conflict blocker, block-theme blocker, non-direct-method degradation (`add_filter('filesystem_method', fn() => 'ftpext')`), `DISALLOW_FILE_MODS` degradation (run in a separate process, since the constant cannot be undefined), single-`the_content()` detection (offered), zero/two calls or a non-bare call (not offered), backup-before-edit, uninstall with an untouched file (deleted), uninstall with an edited file (kept and reported), and `page.php` restore. Every test writes into a `wp_tempnam()`/`get_temp_dir()` throwaway theme copy and never into `site/web/app/themes/**` (lesson `fixture-isolation-for-round-trip-tests`).
   - Generator template: `generator/general.md` -- new PHP service + PHPUnit; first `WP_Filesystem` user in the codebase.
   - Evaluator template: `evaluator/php-evaluator.md` -- its file-I/O-safety, capability and escaping dimensions are the review surface.
   - Context files:
     - `FREE/includes/ConfigFileManager.php` -- `validatePath()` (314-374) and `resolvePathAgainstRealDir()` (380-403), the path-safety discipline to mirror for every write target
     - `FREE/includes/AdminPages.php` -- `handleCreateConfig()` (907-988): today's raw `file_put_contents` write into the theme, which this service must not copy (use `WP_Filesystem`)
     - `site/web/app/themes/starterkit-classic/page.php` -- lines 23-33, the theme-side render call shape
   - Gotcha: `ConfigLoader`/`ConfigFileManager` are constructed once at plugin load (`section-editor-kit.php:33,40`), so files written during the install request are invisible to them until the next request. The admin flow (pds-2-5) must redirect after install, and nothing in this request may assume the bootstrap loader sees the new config.

4. **pds-2-4**: Generalise `DemoImporter` so the starter demo seeds its page, media and menu from the bundled fixture, and make removal complete.
   - Files: `FREE/includes/DemoImporter.php` (constants 53-62, `import()` 89-140, `remove()` 151-176, `resolveShowcasePageId()` 186-209, `importAttachments()` 295-355), `FREE/tests/DemoImporterTest.php`, new `FREE/tests/StarterDemoImporterTest.php`.
   - Pattern: Introduce a small immutable descriptor (fixture path, page slug, page title, image subset, menu name, `pageTemplate`, and a `deletePageOnRemove` flag). The existing showcase becomes one descriptor; the starter demo becomes a second. The `ConfigLoader` passed for remapping is the one pointed at `FREE/starter/` (D3), so tokens resolve in the install request even though the theme files were only just written. Keep `remapFields()` (599-720) untouched as the single walker. The `_sek_data` write stays the single mirrored line at 130, with its existing anchor to `PostMeta::save()` (lesson `mirror-canonical-persistence-write-not-post-coupled-saver`). For the starter descriptor, set `_wp_page_template` to the written template file and delete the created page on removal; the showcase descriptor keeps today's keep-the-page behaviour. Every existing `DemoImporterTest` and `DemoImporterClassicThemeTest` assertion must stay green unchanged. The descriptor refactor must not delete or edit them, because the pre-existing tests are the regression net for this change.
   - Validation: `make test`; the existing showcase tests listed in `DemoImporterTest.php` (51, 56, 71, 87, 168, 184, 199) pass unmodified.
   - Generator template: `generator/general.md` -- extends a service with a parameterisation; the old path survives as one descriptor, so this is not a replacement refactor.
   - Evaluator template: `evaluator/php-evaluator.md` -- PHP-only.
   - Context files:
     - `FREE/includes/DemoImporter.php` -- the class being generalised
     - `FREE/tests/DemoImporterTest.php` -- regression net
     - `.context/praxis/lessons/mirror-canonical-persistence-write-not-post-coupled-saver.md`

5. **pds-2-5**: Wire the admin flow: install CTA on the empty state, server-rendered confirmation screen, install/remove handlers, read-only degradation, strings.
   - Files: `FREE/includes/AdminPages.php` (`renderEmptyState()` 863-901; hidden-page registration pattern at `registerMenu()` 40-95, like `sek-config-edit`; `renderDemoContentPanel()` at 1035-1071, which today renders only after the `isConfigured()` early return at 150-164), `FREE/includes/DemoContentHandler.php` (add `handleInstallStarter()` / `handleRemoveStarter()` beside 34-99), `FREE/section-editor-kit.php` (admin-post actions beside 93-94), `FREE/includes/Strings.php` (new group method merged in `entries()` 60-81), `FREE/languages/section-editor-kit.pot` (regenerated with `make make-pot`, never hand-edited), tests in `FREE/tests/AdminPagesTest.php` and `FREE/tests/DemoContentHandlerTest.php`.
   - Pattern: The empty state gains an "Install demo sections" card above the existing create-config form. The card links to the hidden `sek-starter-install` screen, which renders `StarterInstaller::plan()` as an itemised list, offers the optional `page.php` edit as an unchecked checkbox only when the plan offers it, and posts Confirm to `admin_post_sek_install_starter` with nonce and `manage_options`, following `DemoContentHandler::handleImport()` (34-62) exactly. The handler calls `StarterInstaller::install()`, then the starter descriptor import, then `redirectWithNotice()` (166-171), which carries the mandatory redirect for the `ConfigLoader` freshness gotcha. When `plan()` reports blockers, the screen lists the reasons and shows the existing create-config form and the docs link instead of a Confirm button (read-only degradation). After an install, the Sections page shows a "Remove demo install" action that posts to `admin_post_sek_remove_starter`, with an itemised confirmation on the same hidden screen in remove mode rather than a native `confirm()`. The existing starterkit demo panel must not offer "Import demo" while a starter install manifest exists, because the showcase fixture would import against the two-section config. New `Strings` keys must be globally unique across the merged map (memory `project_srf_pot_gate_is_msgid_set_not_byte`); the `.pot` gate is msgid-set identity plus the new msgids, followed by `make check-pot` green after regeneration.
   - Validation: `make test`; `make check-pot`; agent-browser end-to-end on the free site. As setup, run `make wp-cli SITE=free CMD='theme install twentytwentyone --activate'`; the theme is auto-ignored by `site/.gitignore:7`. Do not run this against `starterkit-classic`, because the install would write into a committed theme. (1) The Sections page shows the CTA; (2) the confirmation screen lists every file plus page, media and template; (3) confirm, then front-end `/<demo-page-slug>/` renders both sections (DOM-assert both `sek-starter-` roots, screenshot to an absolute path); (4) the editor loads on the demo page and the preview iframe renders; (5) remove, then the files are gone from `web/app/themes/twentytwentyone/` (check in the container with `docker exec sek_free_php_cli ls`, per lesson `host-vs-container-path-discipline`), the page and media are deleted, and the Sections page is back to the empty state; (6) run `chmod -R a-w` on the theme dir, and the screen shows blockers and no Confirm button (restore permissions after); (7) activate `starterkit-classic`: no install CTA, and the existing demo panel still imports and removes. Teardown: reactivate the prior theme, delete `twentytwentyone`, verify DB rows with `wp post list --meta_key=_sek_demo_content` empty (lesson `fixture-isolation-for-round-trip-tests`, DB-seeding clause).
   - Generator template: `generator/general.md` -- PHP admin screens + admin-post handlers; no React.
   - Evaluator template: `evaluator/php-evaluator.md` -- `php-test`, `check-pot`, `browser` with the free-site credentials from `commands.json`.
   - Context files:
     - `FREE/includes/AdminPages.php` -- empty state, hidden page registration, demo panel
     - `FREE/includes/DemoContentHandler.php` -- admin-post + transient notice pattern (107-171)
     - `FREE/includes/Strings.php` -- group-method shape, closures for parameterised strings (`demoContentMessages()` 347-392 is the nearest sibling)
     - `.context/praxis/config/commands.json` -- `wordpress.free.*`, `browser-testing.*`, `admin-url-quoting`
   - Gotcha: AVL A1/A2/A4 are validated here in substance. Flip A2 and A4 to terminal status in this task, and flip A1 to `Confirmed (code-side); closed-with-deferral (human review → Phase 6)` (lesson `flip-avl-row-at-validating-phase-not-closure`).

**Gotchas**:
- `twentytwentyfive`, the only stock theme in the tree, is a block theme and must hit the block-theme blocker. Including it in the pds-2-5 browser pass costs one step and documents the reviewer-default-environment behaviour the spec lists as an unknown.
- The FPM container runs as `1000:1000` (`docker/free-site/docker-compose.yml:58`), the same owner as the host theme files, so `get_filesystem_method()` should return `direct` on the dev site. If it does not, that is a finding about the environment, not a reason to bypass `WP_Filesystem`.
- Images reuse `FREE/demo-content/images/`. No new binary assets ship in Phase 2.

### Phase 3: Release pipeline

**Goal**: One command produces a deterministic, SVN-ready free plugin tree and ZIP from the monorepo, and a side-effect-free check proves it is premium-clean, dev-clean, and built from current source.
**Complexity**: 12hr
**Dependencies**: Phases 1, 2

**Tasks**:

1. **pds-3-1**: Author `scripts/package-free.mjs` and `npm run package:free`.
   - Files: new `scripts/package-free.mjs`, `package.json` scripts (add `package:free` after line 34), root `.gitignore` (add `/build/`), `.context/praxis/config/commands.json` (add `package-free` and `check-package` tokens).
   - Pattern: Mirror `marketing-site/scripts/build-kit-zip.mjs`: the file-header contract (1-41), `execFileAsync` only with args arrays and `maxBuffer` 32 MB (43-62), `git ls-files` enumeration (117-128), `mkdtempSync` staging (349) with `finally` cleanup (372-375), the `zip -X -q` call with `TZ=UTC` (306-315), the clean-tree self-check (382-391), and direct-run-only `main()` (421-426). The steps are:
     - Run `npm run build:free` (output to `FREE/dist`, `vite.config.ts:12-13`).
     - Stage the git-tracked plugin files minus the strip list (`tests/`, `bin/`, `cli/`, `docs/`, `phpunit.xml.dist`, `.phpunit.result.cache`, `.gitignore`, `composer.json`, `composer.lock`, plus any `.claude`/`.context`/`.frameworks`/`CLAUDE.md`/`.git*`).
     - Copy in `FREE/dist` minus every `*.map`, `vite.svg` and `sprites/test-icons.svg` (confirm first that nothing reads it at runtime). Keep `dist/.vite/manifest.json` (read at `AssetLoader.php:11`) and `dist/feature-flags.json` (read at `MetaBox.php:108-109` and `AdminPages.php:510-511`). Do not apply a blanket dot-directory exclusion.
     - Strip the trailing `//# sourceMappingURL=...` and `/*# sourceMappingURL=...*/` comments from every staged `.js`/`.css` (41 files carry them today).
     - Produce `vendor/` with `composer install --no-dev --optimize-autoloader --classmap-authoritative`, run in a container: `docker compose -f docker/free-site/docker-compose.yml run --rm --no-deps -v <staging>:/package -v <repo>/packages:/var/www/packages php-cli composer install ... --working-dir=/package`. Before running it, rewrite the staged `composer.json` path-repository URL to `/var/www/packages/sek-core` with `"symlink": false` so Composer copies `sek-core` as real files. Then delete the staged `composer.*`.
     - Write `build/section-editor-kit/` and `build/section-editor-kit.zip` (top-level folder `section-editor-kit/`).
   - Validation: `npm run package:free` twice, and the two ZIPs hash identically (determinism); `unzip -l build/section-editor-kit.zip | rg -F '.map'; echo "sweep-done"` prints only `sweep-done`; `find build/section-editor-kit -type l` is empty; `git status --porcelain` is empty after the run; `npm run type-check && npm run lint`.
   - Generator template: `generator/node-build-script.md` -- standalone packaging script emitting a generated artefact; the `build-kit-zip.mjs` archetype.
   - Evaluator template: `evaluator/prompt.md` -- runs type-check/lint plus the artifact inspections above.
   - Context files:
     - `marketing-site/scripts/build-kit-zip.mjs` -- the precedent (nested repo; read by explicit path)
     - `FREE/composer.json` -- path repository at lines 8-16
     - `docker/free-site/docker-compose.yml` -- php-cli mounts (74-82), user `1000:1000`
     - `.context/praxis/lessons/subprocess-injection-via-args-array.md`, `host-vs-container-path-discipline.md`
   - Gotcha: the staging dir must be bind-mounted into the container at a path the container sees (lesson `host-vs-container-path-discipline`). Verify with `docker compose run ... ls /package` before trusting the Composer step. If `docker compose run` is unavailable or the free stack is down, the pre-sanctioned fallback is `docker run --rm` with the built free php image and the same mounts (`pre_approved: true`).

2. **pds-3-2**: Author `scripts/check-package.mjs`, `npm run check:package`, and its Vitest test.
   - Files: new `scripts/check-package.mjs`, new `scripts/check-package.test.ts` (with `// @vitest-environment node`, as in `scripts/design-floor.test.ts:1`), `package.json` scripts.
   - Pattern: Follow `scripts/check-tokens-freshness.js` (exit-code contract header at 1-8: exit 1 = artifact fails a rule, exit 2 = the check itself could not run) and export a pure `inspectPackage(dir)` that the test imports, as `generate-tokens.mjs:419` exports `computeArtifacts`. Rules: main file `section-editor-kit.php` at the root with a parsable header; no `*.map` and no `sourceMappingURL`; no strip-list path; no symlink; `vendor/composer/installed.json` lists no `require-dev` package (phpunit, sebastian, yoast); `vendor/section-editor-kit/sek-core/src` is a real directory; and a premium-identifier denylist (`GreyedOutTab`, `Install Section Editor Kit Pro`, `GlobalSectionsTab`, `GlobalSectionField`, `globalSectionConfig`, plus the migration-engine identifiers pds-1-1 finds only in the pro dist) returns zero hits across every text file. The only exception is an explicit `(file, token, reason)` allowlist for the `is_plugin_active('section-editor-kit-pro/...')` guard lines. A separate placeholder-URL rule fails on `localhost`, `example.invalid` and `example.com` hosts in any PHP, readme or dist file (D1). Until pds-6-1 swaps the domains, this rule is the one expected failure. It reports under its own rule name and exit message so it cannot mask a real failure, and pds-6-1 is the task that turns it green. Freshness: the check runs `npm run build:free` and diffs the artifact's `dist/` against `FREE/dist` with maps and mapping comments normalised away; any difference exits 1. The test builds synthetic trees in `mkdtempSync` and plants each violation (a `.map`, a mapping comment, a denylisted token, a symlink, a dev package in `installed.json`) to prove each rule fires, then proves a clean synthetic tree passes. Encode denylist tokens in the test through `String.fromCharCode` or concatenation so the test file does not itself carry them (lesson `detector-must-not-contain-its-own-token`).
   - Validation: `npm run test -- scripts/check-package.test.ts`; `npm run package:free && npm run check:package` exits 1 with only the placeholder-URL rule failing (it exits 0 once pds-6-1 lands; the check takes an `--allow-placeholder-urls` flag that pds-5-2's loop uses until then, and the flag is printed loudly in the output); manual mutation: copy one `.map` into `build/section-editor-kit/dist/assets/`, confirm exit 1, then re-run `package:free`.
   - Generator template: `generator/node-build-script.md` -- the generator/check pair's check half; same build-tooling disciplines.
   - Evaluator template: `evaluator/prompt.md` -- `.mjs` + `.test.ts`; full mechanical suite.
   - Context files:
     - `scripts/check-tokens-freshness.js`, `scripts/generate-tokens.test.ts` -- exit-code contract and test mapping
     - `scripts/generate-design-contract.test.ts` -- lines 44-50, pure-function determinism test pattern
     - `.context/praxis/lessons/schema-generation-invariant.md`, `detector-must-not-contain-its-own-token.md`

**Gotchas**:
- `sek-core` ships `ArrayRegistry` and the other shared classes the free plugin needs at runtime. Copying (`symlink: false`) is required; a broken symlink in the ZIP is a fatal error on activation.
- The free compose hides the pro plugin with a tmpfs mount (`docker/free-site/docker-compose.yml:81-82`), which is irrelevant to packaging but means the premium site is the one that runs `make-pot`.
- `dist/` is not committed and is built from current source on every package run, so "matches a fresh `build:free`" is a rebuild-and-diff, not a committed-artefact freshness test.

### Phase 4: readme + directory assets

**Goal**: WordPress is bumped to the latest release and verified; `readme.txt` and the header are wp.org-conformant and agree with each other; the SVN `/assets/` set exists.
**Complexity**: 16hr
**Dependencies**: Phases 1, 2 (pds-4-3 screenshots need the Phase 2 flow; pds-4-2 needs the contributor username from D6d. Readme links to the docs and marketing sites are written against the placeholder constant and swapped in pds-6-1.)

**Tasks**:

1. **pds-4-1**: Bump Bedrock to the latest WordPress and verify both plugins against it.
   - Files: `site/composer.json` (`roots/wordpress` exact pin `6.9.1` at line 41), `site/composer.lock`.
   - Pattern: Resolve the latest `roots/wordpress` release with `make composer CMD='show -a roots/wordpress'` at task time (verify, do not assume 7.1/7.2), pin it exactly, and update with Composer. Then run the full root gate set and both Playwright projects sequentially (lesson `playwright-concurrent-dispatch-shared-docker-race`). Any failure is in scope (lesson `test-failures-never-out-of-scope`). Record the verified version in the handoff for pds-4-2. Re-check that `wp_trigger_error` and anything else Phase 1/2 introduced still exists in the new core.
   - Validation: `make test && npm run type-check && npm run lint && npm run test && npm run build:free && npm run build:premium`; Playwright free and premium projects with `--output test-results/<name>`; `make wp-cli CMD='core version'` reports the pinned version on both sites.
   - Generator template: `generator/general.md` -- dependency bump + regression run.
   - Evaluator template: `evaluator/prompt.md` -- full suite including the Playwright-Dispatch Variant.
   - Context files:
     - `site/composer.json` -- the pin
     - `.context/praxis/config/commands.json` -- the validation token set

2. **pds-4-2**: Rewrite `readme.txt`, finalise header metadata, and bump to 1.2.0.
   - Files: `FREE/readme.txt` (23 lines today), `FREE/section-editor-kit.php` (`Version` line 6, `SEK_VERSION` line 25), `FREE/languages/section-editor-kit.pot` (`Project-Id-Version` changes, so regenerate with `make make-pot`).
   - Pattern: Write the standard wp.org sections: header (`Contributors` from D6d, at most 5 tags, `Requires at least: 6.7`, `Tested up to` = the major.minor pds-4-1 verified, `Requires PHP: 8.2`, `Stable tag: 1.2.0`, license); a short description of 150 characters or fewer; Description (classic-theme targeting stated plainly, block themes unsupported); Installation (including the demo install and what it writes into the theme); FAQ (fold today's "Availability & DoS Scope" text, lines 17-23, into a "Does the plugin rate-limit requests?" entry, keeping the `sek_migrations_sweep_chunk_size` filter details exact); Screenshots (numbered captions matching pds-4-3's files); Changelog; Upgrade Notice; and an External services section disclosing the Google Maps JavaScript API that `GoogleMapsProvider` loads from `maps.googleapis.com` when a site owner adds a key in Settings (what is sent, when, with links to Google's terms and privacy policy). Every claim is traced to shipped code under a truthfulness pin. Copy follows the brand voice (`.context/brand/subjects/wp-component-editor/system/voice.yaml` banned terms, no em dashes). Validate with Plugin Check's readme checks (`--checks=plugin_readme` or the current equivalent per `wp plugin check --help`) and record the output.
   - Validation: `make check-pot`; `make test`; Plugin Check readme check clean; `rg -n 'Stable tag|Version|SEK_VERSION' FREE/readme.txt FREE/section-editor-kit.php` shows `1.2.0` in all three places.
   - Generator template: `generator/product-docs-content.md` -- net-new user-facing prose about a shipped product under a truthfulness pin.
   - Evaluator template: `evaluator/prompt.md` -- includes the PHP header change and `check-pot`, so not markdown-only.
   - Context files:
     - `FREE/readme.txt` -- current content, including the DoS text to preserve
     - `FREE/includes/Settings.php` -- Google Maps key setting (for the External services disclosure)
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` -- voice rules

3. **pds-4-3**: Produce the SVN `/assets/` set (icon, banner, screenshots).
   - Files: new `wporg-assets/source/icon.svg` and `banner.svg`, new `wporg-assets/icon.svg`, `icon-128x128.png`, `icon-256x256.png`, `banner-772x250.png`, `banner-1544x500.png`, `screenshot-1.png` … `screenshot-N.png`, new `scripts/build-wporg-assets.mjs`, `package.json` (`build:wporg-assets` script; add `sharp` to devDependencies pinned to the version marketing-site uses, `^0.35.5` in `marketing-site/package.json:23`, confirmed with `npm view sharp version`).
   - Pattern: Rasterise the hand-authored SVGs with the bundled-font fontconfig technique from `marketing-site/scripts/build-og-images.mjs` (header 1-30), reusing its committed `scripts/og-source/fonts/*.ttf` by copying them into `wporg-assets/source/fonts/` (lesson `schema-generation-invariant`, cross-repo copy facet). Colours come from the brand token set (`src/styles/tokens.generated.css`) under the brand colour rules in memory `reference_brand_colour_system`. Capture screenshots with agent-browser on the free site after a starter install (editor on the demo page, the confirmation screen, the rendered front end, the config editor) at a fixed viewport, absolute output paths, `--full` before the path. Number them to match the readme captions. `wporg-assets/` is outside the plugin directory, so the package never includes it.
   - Validation: `npm run build:wporg-assets` regenerates the PNGs byte-identically; `file wporg-assets/*.png` reports the exact dimensions; every readme Screenshots line has a matching file, two-way (lesson `capture-evidence-verified-not-re-run-for-asset-gates`).
   - Generator template: `generator/node-build-script.md` -- rasteriser script + generated artefacts; screenshot capture as recorded evidence.
   - Evaluator template: `evaluator/generative-artefact-pipeline-verification.md` -- verifies generated assets and the manifest/capture reconciliation rather than re-running the browser.
   - Pipeline note: add a `type: human` approval step after the generator so the maker approves the icon and banner visuals before documentation. Brand visuals are maker-owned.
   - Scope addendum (pds-2.5-review human decision, 2026-10-05): on the same agent-browser run, also capture one docs-sized shot of the first-run install confirmation screen (the "Review the changes" screen after a fresh starter-install card, before Confirm). Record it in `docs-site/src/assets/screenshots/manifest.yaml` (same record shape as its siblings) and embed it on `docs-site/src/content/docs/getting-started/demo-sections.mdx` under "What the install writes". These edits land in the nested `docs-site/` repo (its own commit, as pds-2.5-1 did), and the docs gates (`docs-build`, `docs-test`, `docs-type-check`, `docs-check-field-reference`) join the validation set. pds-4-3 owns the register note `COORDINATION-NOTE (open): [pds-2.5-1 → pds-4-3]` in `progress/session-014.md` and flips it to `(closed: pds-4-3)` in place.

**Gotchas**:
- The WordPress bump is the riskiest regression surface in the spec. Keep it a standalone task so a red suite does not entangle readme work.
- The `.pot` header carries the version, so the version bump must regenerate the `.pot` via `make make-pot` and keep `make check-pot` green.

### Phase 5: Plugin Check gate

**Goal**: The packaged artifact, installed in a stock (non-Bedrock) WordPress with a stock classic theme, activates cleanly, runs the starter install, and returns zero `plugin_repo` errors.
**Complexity**: 12hr
**Dependencies**: Phases 3, 4

**Tasks**:

1. **pds-5-1**: Build the disposable stock-WordPress check harness (`make plugin-check`).
   - Files: `Makefile` (new `plugin-check` target beside `check-pot` at 137-162), new `bin/plugin-check.sh` at the repo root (or `scripts/plugin-check.sh`; pick whichever the Makefile convention favours), `.context/praxis/config/commands.json` (`plugin-check` token).
   - Pattern: Inside `sek_free_php_cli`, the target does the following:
     - Creates a separate database `wordpress_pcp` on `sek_free_mysql`, reading credentials from `docker/free-site/.env` and never hardcoding them.
     - Runs `wp core download --path=/tmp/pcp-wp --version=<the pds-4-1 version>`, then `wp config create` and `wp core install`.
     - Copies `build/section-editor-kit/` into `/tmp/pcp-wp/wp-content/plugins/section-editor-kit/`. The copy goes through a bind-mounted path, verified with `docker exec ... ls`.
     - Installs `plugin-check` and `twentytwentyone` from wp.org, activates both plugins, and confirms activation produced no PHP notices (`WP_DEBUG_LOG` on, log empty).
     - Runs `wp plugin check section-editor-kit --format=json` plus the runtime checks, and writes the JSON to `build/pcp-report.json` on the host.
     - Tears down by dropping the database and removing `/tmp/pcp-wp`, inside a `trap` so teardown runs on failure.
     - Exits non-zero when `plugin_repo` has any error.

     It follows the `check-pot` shape (`mktemp -d`, `trap ... EXIT`, explicit exit status) and the `docker-db-query.fallback-2-mysql-direct` credential rule.
   - Validation: `npm run package:free && make plugin-check` runs end to end and tears down (the `wordpress_pcp` database is absent afterwards and `/tmp/pcp-wp` is gone); a second run is idempotent.
   - Generator template: `generator/general.md` -- Makefile + shell harness.
   - Evaluator template: `evaluator/php-evaluator.md` -- Docker preflight + shell/WordPress harness.
   - Context files:
     - `Makefile` -- `check-pot` target (137-162) as the shape to follow
     - `.context/praxis/config/commands.json` -- `docker-db-query`, `wp-eval-bootstrap-globals.prefer-eval-file`
     - `.context/praxis/lessons/docker-exec-container-name-hardcoding-coupling.md`

2. **pds-5-2**: Drive `plugin_repo` to zero errors on the packaged artifact and triage the warnings.
   - Files: whatever the report names (expected: `FREE/includes/**`, `FREE/section-editor-kit.php`, `FREE/readme.txt`); new `.context/praxis/specs/plugin-directory-submission/pcp-report.md`.
   - Pattern: The evaluator runs `npm run package:free && npm run check:package -- --allow-placeholder-urls && make plugin-check` first and classifies every finding. The flag is the only sanctioned relaxation, pending D1. The generator fixes errors in source, never in the packaged copy, and re-packages; it resolves or annotates warnings with justified `phpcs:ignore` that names the sniff and the reason. The loop repeats until `plugin_repo` errors = 0. The report records the final JSON summary, every annotation with its justification, and a pre-submission checklist (readme validator clean, the `check:package` pass with the placeholder flag, activation clean on the stock WordPress; the docs-domain items belong to pds-6-1). Flip A6 and A7 per lesson `flip-avl-row-at-validating-phase-not-closure` (A7 to `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`). A5 stays Pending with an explicit deferral note naming pds-6-1, because the domains are not bought.
   - Validation: `make plugin-check` exits 0; `make test`; `npm run check:package -- --allow-placeholder-urls` exits 0.
   - Pipeline: `base/evaluator-first-pipeline.yaml` (assessment-driven; generator skipped if the first evaluation is already green).
   - Generator template: `generator/general.md` -- remediation of whatever PCP flags.
   - Evaluator template: `evaluator/php-evaluator.md` -- runs the harness; PHP review dimensions.
   - Context files:
     - `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` -- the Phase 1 dispositions, to show what was already annotated and why

**Gotchas**:
- Plugin Check's CLI flags and category names change between releases. Both tasks read `wp plugin check --help` from the installed version rather than trusting this plan's flag spellings.
- Running the check against `site/web/app/plugins/section-editor-kit` (the dev tree) instead of the packaged copy would false-flag `tests/` and dev `vendor/`. The harness copies only `build/section-editor-kit/`.

### Phase 6: Submission and SVN runbook

> **Superseded 2026-10-13 by `go-live` (see `spec.md` § Supersession of Phase 6). The text below is kept as history; its 1.2.0 references are knowingly stale.**

**Goal**: Production URLs in place, a runbook the maker follows from account to listing, the submission itself, the first SVN release, and the inbound README URL swap.
**Complexity**: 4hr autonomous effort, plus a human-paced review loop (about 14 business days elapsed)
**Dependencies**: Phase 5 (green `plugin_repo` is mandatory before any human submission). pds-6-1 is additionally blocked until the docs and marketing domains are bought (D1); pds-6-2 can be authored while it waits.

**Tasks**:

1. **pds-6-1**: Swap in the production domains (blocked on D1: domains bought and both sites live).
   - Files: `FREE/section-editor-kit.php` (`Plugin URI` line 4, `Author URI` line 8 if it changes, `SEK_DOCS_BASE_URL` line 31 plus its comment at 27-30), `FREE/tests/DocsLinksTest.php` (lines 13, 18 hardcode `http://localhost:4321/`), `FREE/readme.txt` (docs and marketing links written in pds-4-2).
   - Pattern: Swap the single constant. The trailing slash is load-bearing per the comment at :27-30, because `sek_docs_url()` at `FREE/includes/helpers.php:106-110` concatenates. Rewrite the comment to state the production value and name the `sek_docs_url` filter as the local-dev override. Make `DocsLinksTest` derive the expected value from `SEK_DOCS_BASE_URL` rather than a second literal. Curl every `DocsLinks` path (`FREE/includes/DocsLinks.php:32-80`) against the live docs site and record each status code (all 200). Then re-run `npm run package:free && npm run check:package` without the placeholder flag (exit 0) and `make plugin-check` (exit 0). Flip A5 to its terminal state.
   - Validation: `make test`; `rg -F 'localhost:4321' FREE -g '!vendor'; echo "sweep-done"` prints only `sweep-done`; `npm run check:package` exits 0 with no flag; the curl table shows every docs path returning 200.
   - Generator template: `generator/general.md` -- one-constant swap + test refactor + live link check.
   - Evaluator template: `evaluator/php-evaluator.md` -- PHP-only, plus the packaging re-run.
   - Context files:
     - `FREE/includes/DocsLinks.php` -- the path registry to check
     - `docs-site/astro.config.mjs` -- docs routing (nested repo; search it with an explicit path, per lesson `nested-repo-extraction-inheritance-breaks`)

2. **pds-6-2**: Author the submission and release runbook.
   - Files: new `RELEASING-WPORG.md` at the repo root (or the maker's preferred location; the plugin's own `docs/` is stripped from the package and is the wrong home for a monorepo process doc).
   - Pattern: Lettered, self-contained blocks, following the ms-8-2 runbook shape described in the composition catalogue's irreversible-operation note:
     - Account and slug: confirm `section-editor-kit` is free on wp.org, knowing that slugs are permanent and cannot be reserved.
     - Pre-submission checklist from `pcp-report.md`.
     - Upload `build/section-editor-kit.zip`.
     - The review loop, where each review email becomes a fractional-phase review-fix in this spec.
     - First SVN checkout: `trunk/` from `build/section-editor-kit/`, `tags/1.2.0/` via `svn cp`, `assets/` from `wporg-assets/` (never inside `trunk`).
     - `Stable tag` ritual for future releases: bump the header, `SEK_VERSION`, readme and `.pot`, then `package:free`, `check:package`, `make plugin-check`, SVN `trunk` commit, `svn cp` to the tag, and set `Stable tag` last.
     - The A3 decision point: if review rejects the `page.php` edit path, remove the offer from `StarterInstaller::plan()` and ship template-only; no other rework.
     - Reviewer-facing rationale for the short `sek_` prefix (pds-1-review human decision; register token `COORDINATION-NOTE (open): [pds-1-review → pds-6-2]`, `progress/session-005.md`). Plugin Check reports no prefixing finding (`pcp-baseline.md` §5), so whether the three-letter `sek` prefix is acceptable is a manual-review question. Prepare the reply before submission so pds-6-3 can paste it into the review thread. Every class already sits under the `SEK\` namespace; the exposure is limited to the free plugin's six global functions, in three categories (inventory re-verified at the pds-1.5-review review-fix with `rg -n '^\s*function [a-zA-Z_]+\(' FREE -g '*.php' -g '!vendor/**' -g '!tests/**'`, consumers mapped with `rg -l "\b<fn>\("` over `themes/`, `plugins/` and `mu-plugins/`):
       - **Theme-facing — propose keeping the names** (a rename breaks every theme built against the plugin): `sek()` (`FREE/section-editor-kit.php`; sage, starterkit, starterkit-classic), `sek_text()` (`FREE/includes/helpers.php`; 34 theme files across sage, starterkit and starterkit-classic), `sek_compose_shortcode_value()` (`FREE/includes/helpers.php`; starterkit-classic).
       - **Cross-plugin, free ⇄ PRO — a coordinated rename is possible but costly** (no theme caller; both plugins must ship the rename together): `sek_docs_url()` (`FREE/includes/helpers.php`; 10 free files, 3 PRO files), `sek_extension_registry()` (`FREE/section-editor-kit.php`; free + PRO).
       - **Internal — cheap to rename if the reviewer asks**: `sek_bootstrap()` (`FREE/section-editor-kit.php`; called once from the same file, added in pds-1.5-1).
       - Rename nothing pre-emptively. If the reviewer insists, the reply offers the internal rename first, then the cross-plugin pair, and argues the theme-facing three as public API. Re-run the inventory command before submission in case a global function was added since.
   - Validation: none mechanical. The evaluator re-reads every command against the scripts and Make targets named.
   - Generator template: `generator/markdown-content-authoring.md` -- net-new process markdown with no code surface.
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- `validations: []`.
   - Context files:
     - `.context/praxis/specs/plugin-directory-submission/pcp-report.md`
     - `package.json`, `Makefile` -- the commands the runbook cites

3. **pds-6-3**: Human-executed submission and review loop. Conversational; not delegated to a coding agent (lesson `conversational-vs-autonomous`).
   - Pipeline: `type: human` step only, with decisions `listed | review-fix-needed | abandon`. A `review-fix-needed` result spawns a fractional phase (6.5) whose tasks are created from the reviewer's email. A3 is flipped to its terminal state here.

4. **pds-6-4**: Land the inbound `[ms-6-2]` coordination note once the listing URL exists, and regenerate the starter-kit ZIP.
   - Files: `marketing-site/kit/README.md` (nested repo), regenerated `marketing-site/public/downloads/starterkit-kit.zip`.
   - Pattern: Exactly the spec's Inbound Coordination Notes procedure: edit the README's placeholder `https://wordpress-org.example.invalid` block and remove the placeholder sentence, then run `npm run build:kit` inside `marketing-site/` from the monorepo working tree (never hand-edit the ZIP), and commit in the nested repo with `git -C marketing-site …`. Close the live register copy in `.context/praxis/specs/marketing-site/progress/session-028.md`. The same regeneration picks up pds-2-2's Sage opt-in filter in the packaged `starterkit` theme. Confirm it with `unzip -p marketing-site/public/downloads/starterkit-kit.zip '*starterkit/app/filters.php' | rg -F "sek/render_mode"`. That check matters because, after the default flip, a Sage starterkit without the filter would render nothing.
   - Validation: `cd marketing-site && npm run build && npm run test`; `unzip -p marketing-site/public/downloads/starterkit-kit.zip README.md | rg -F 'example.invalid'; echo "sweep-done"` prints only `sweep-done`; the filter check above returns one hit.
   - Generator template: `generator/general.md` -- small cross-repo edit + regeneration.
   - Evaluator template: `evaluator/prompt.md` -- runs the nested repo's build and test.
   - Context files:
     - `.context/praxis/specs/plugin-directory-submission/spec.md` -- Inbound Coordination Notes section
     - `marketing-site/scripts/build-kit-zip.mjs`

**Gotchas**:
- The spec's last acceptance criterion ("followed through to a listed plugin") means closure waits on wp.org's review clock. pds-6-1 also waits on the domain purchase. The full-spec review can run after pds-6-2 (the runbook), with pds-6-1, pds-6-3 and pds-6-4 closing afterwards, or the maker can hold the review until listing. This is a maker call at the Phase 5 review.

## Diagram Impact

No existing diagram documents the surfaces this spec changes. `architecture/wordpress-integration-bridge.md` covers third-party plugin bridges (Yoast), not the theme bootstrap, and `architecture/overall-architecture.md` covers the React editor's internal data flow. Two new diagrams are warranted:

- `architecture/first-run-install-flow.md` (new): authored by pds-2-5's documentation step. It shows the unconfigured-theme empty state, then `StarterInstaller::plan()`, then the confirmation screen, then install (`WP_Filesystem` writes and manifest) and the starter demo import with the bundled `ConfigLoader`, then the redirect, then classic-default rendering through `sek_render_sections()` → `SectionRenderService::render()`, then removal.
- `architecture/release-pipeline.md` (new): authored by pds-3-2's documentation step and extended by pds-5-1. It shows `build:free`, staging, the container Composer step, the ZIP, `check:package`, `make plugin-check`, and the SVN trunk/tags/assets ritual.

## Lesson Suggestions

- **Phase 1**:
  - `feature-flag-constants-live-in-two-places` (pds-1-2): the gate reuses an existing flag. The lesson ensures the generator checks both touchpoints rather than adding a new constant.
  - `bundle-rebuild-precondition-for-typescript-regressions` (pds-1-2): the acceptance evidence is a free-bundle grep, so the build must run after the edit, and an identical hash after an upstream rebuild is expected.
  - `negative-enqueue-assertion-discipline` (pds-1-3): the font handle is screen-gated in both plugins.
  - `verify-framework-specifics-against-installed-source` (pds-1-1, pds-1-3): Plugin Check flags and Fontsource versions must come from the installed tool or `npm view`, not memory.
  - `sweep-table-in-handoff` (pds-1-4): the sweep is driven by an enumerated baseline.
  - `test-failures-never-out-of-scope` (all): the Bedrock composer change touches both suites.
- **Phase 2**:
  - `section-callsites-must-mirror-reconciliations-recursive-descent` (pds-2-2, pds-2-4): new render and seed callsites must reuse the existing walkers.
  - `refactors-replace` (pds-2-2): the implicit `sage` default and `starterkit-classic`'s classic filter must not survive the flip.
  - `playwright-concurrent-dispatch-shared-docker-race` (pds-2-2): the flip touches every render path, so both Playwright projects run, one after the other.
  - `fixture-isolation-for-round-trip-tests` (pds-2-1, pds-2-3, pds-2-5): theme writes must target throwaway copies, and the browser pass seeds and tears down DB rows.
  - `mirror-canonical-persistence-write-not-post-coupled-saver` (pds-2-4): keep the single anchored `_sek_data` write.
  - `host-vs-container-path-discipline` (pds-2-5): verify the written theme files inside the container.
  - `config-enablement` (pds-2-5): the browser pass needs `twentytwentyone` installed and activated first.
  - `flip-avl-row-at-validating-phase-not-closure` (pds-2-5): A1, A2 and A4 are validated in this phase.
  - `spec-trajectory-decisions-in-spec-durable-records` (pds-2-1): D3 revises the spec's architecture wording.
- **Phase 3**:
  - `subprocess-injection-via-args-array` (pds-3-1): the script shells to git, npm, docker and zip.
  - `fixture-isolation-for-round-trip-tests`, build-tooling facet (pds-3-1): staging in `mkdtempSync` plus a clean-tree self-check.
  - `host-vs-container-path-discipline` (pds-3-1): the Composer step's mounts.
  - `schema-generation-invariant` (pds-3-2): the check pairs with the generator.
  - `detector-must-not-contain-its-own-token` (pds-3-2): the denylist test must not carry the banned tokens.
- **Phase 4**:
  - `playwright-concurrent-dispatch-shared-docker-race` (pds-4-1): dispatch Playwright sequentially.
  - `schema-generation-invariant` (pds-4-2 `.pot`, pds-4-3 rasterised PNGs): regenerate, never hand-edit.
  - `capture-evidence-verified-not-re-run-for-asset-gates` (pds-4-3).
  - `spec-assumption-verification` (pds-4-2): readme claims must trace to code.
- **Phase 5**:
  - `docker-exec-container-name-hardcoding-coupling` (pds-5-1).
  - `out-of-scope-validation` (pds-5-2): a finding the task cannot fix fails the gate and goes to the human; it is not passed with a caveat.
  - `flip-avl-row-at-validating-phase-not-closure` (pds-5-2).
- **Phase 6**:
  - `conversational-vs-autonomous` (pds-6-3): the submission is human-executed.
  - `nested-repo-extraction-inheritance-breaks` (pds-6-1, pds-6-4): the docs-site route check and the marketing-site edit must search and commit inside the nested repos explicitly.
  - `flip-avl-row-at-validating-phase-not-closure` (pds-6-1): A5 is validated by the live link check.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from the actual codebase. Every pattern cites a live file captured at HEAD `5db60ae3`, and task prompts carry the runtime-verification clause.
- [x] No placeholders or TODOs in implementation steps. Two values are maker inputs, not placeholders: the production domains (D1) and the wp.org username (D6d). Both are named as blockers on the tasks that need them.
- [x] Every task has an executable validation command.
- [x] Integration points are mapped to specific files (see "Dependencies & Integration Points").
- [x] Gotchas are documented with mitigations, per phase.
- [x] External dependencies have versions or a pinned resolution procedure. `sharp` follows `^0.35.5` from marketing-site. Plugin Check, Fontsource and `roots/wordpress` are resolved and pinned exactly at task time by a named command, because the latest release on dispatch day is the requirement.
- [x] Edge cases are listed with test approaches (pds-2-3's branch list, pds-2-5's seven browser steps, pds-3-2's mutation self-test).
- [x] Lesson suggestions target genuine risk patterns, phase by phase.
- [x] Template selections have rationale.
- [x] Context files reference actual codebase paths.

## Codebase Patterns Identified

- **Admin actions**: admin-post handlers verify a sanitised, unslashed nonce, then check `manage_options`, delegate to a service, and redirect with a transient-carried notice (`FREE/includes/DemoContentHandler.php:34-62,107-171`). REST routes live in `FREE/includes/RestController.php` under `sek/v1`, every route has an explicit `permission_callback`, and none use `__return_true`.
- **Theme file I/O**: `ConfigFileManager` scopes every write to a `realpath`-verified directory (`validatePath()` 314-374). The create-config handler writes `.sek.yml` with raw `file_put_contents` (`AdminPages.php:959`). Nothing uses `WP_Filesystem` yet; `StarterInstaller` is the first user.
- **Rendering**: `SectionRenderer::renderMode()` is filter-selected with a `sage` default. Classic templates resolve dotted paths under the active theme with five path checks (`SectionRenderer.php:107-162`). `SectionRenderService` funnels both render points through the `callView()` seam (224-231), which tests override.
- **Strings**: one strict `Strings::get('key', ...$args)` over grouped arrays merged in `entries()` (`FREE/includes/Strings.php:60-81`), with closures for parameterised and plural strings. Keys are globally unique, and the `.pot` is regenerated by `make make-pot` and guarded by `make check-pot` (`Makefile:125-162`).
- **Build and generators**: Node generator/check pairs export a pure compute function and use exit codes 1 (stale) and 2 (failed) (`scripts/check-tokens-freshness.js:1-8`). Packaging precedent: `marketing-site/scripts/build-kit-zip.mjs`. Vitest picks up `scripts/*.test.ts` via the inline config at `vite.config.ts:132-168`.
- **Testing**: PHPUnit runs in `sek_*_php_cli` via `make test` (both suites, `Makefile:101`). Screen-gated enqueues use paired positive/negative tests with a `setUp()` dequeue (`FREE/tests/AdminChromeEnqueueTest.php:42`). Browser checks use agent-browser from the main conversation with absolute screenshot paths.

## Deviation Budget

**Expected deviations**: 20 implementation tasks give a healthy band of 4 to 8. Reviews, the full-spec review and closure are excluded.
**Reasoning**: Phase 1 and Phase 4 are well-trodden and should deviate little. The concentration is in Phase 2 (first `WP_Filesystem` user, the `page.php` token detection, install-request config freshness) and Phase 5 (Plugin Check output cannot be fully predicted from a dev-tree baseline), so 2 to 3 deviations there is normal. Pre-sanctioned paths, such as pds-3-1's `docker run` fallback, are tallied as `sanctioned_count`, not against the budget.

## Dependencies & Integration Points

**External dependencies**:
- `wpackagist-plugin/plugin-check` (Bedrock `require-dev`): latest at pds-1-1, pinned exactly; the review team's own pre-submission tool.
- `@fontsource-variable/manrope`, `@fontsource-variable/bitter`, `@fontsource-variable/roboto-mono`: tarballs only (woff2 copied in, not runtime dependencies), exact versions recorded in `FREE/assets/fonts/fonts.css`.
- `sharp` (root devDependency, `^0.35.5` matching `marketing-site/package.json:23`): rasterises the wp.org icon and banner.
- `roots/wordpress`: latest at pds-4-1, exact pin.
- System `zip` (`/usr/bin/zip`) and Docker (`sek_free_php_cli` has Composer and wp-cli): already present.

**Integration points**:
- `src/components/ComponentSelectorModal.tsx:203-205,284-299`: upsell gate.
- `FREE/includes/AssetLoader.php:79-87`, `PRO/includes/AssetLoader.php:127-135`: font enqueue.
- `FREE/section-editor-kit.php:31`: docs base URL. Lines 33-49: service wiring (new `StarterInstaller`, `sek_render_service()` accessor).
- `FREE/includes/SectionRenderer.php:84-88`: default render mode flips to `classic`; `site/web/app/themes/{sage,starterkit}/app/filters.php` register the `sage` opt-in. Lines 93-94: admin-post actions.
- `FREE/includes/helpers.php:106`: neighbourhood for the `sek_render_sections()` template tag.
- `FREE/includes/AdminPages.php:150-164,863-901,1035-1071`: empty state, demo panel.
- `FREE/includes/DemoImporter.php:53-209`: descriptor generalisation.
- `package.json:6-34`: `package:free`, `check:package`, `build:wporg-assets`, and the `lint:config` extension.
- `Makefile:137-162`: neighbourhood for `plugin-check`.
- `site/composer.json:41`: WordPress pin.

## Risk Assessment

**High risk areas**:
- Theme writes on unknown themes: a collision with an existing file, or a theme updated after install. Mitigations: refuse on any existing target, sha1-tracked manifest, never overwrite, backup-before-edit, the restore guard on hash match, and an explicit block-theme blocker.
- Install-request config freshness: the bootstrap `ConfigLoader` cannot see files written mid-request. Mitigated by the bundled second loader (D3) and a mandatory redirect.
- Reviewer pushback on the `page.php` edit (A3, low confidence): the path is optional, unchecked by default, and removable in one place (`StarterInstaller::plan()`). Template-only remains fully functional.
- Short `sek` prefix and unprefixed globals under human review: surfaced early by pds-1-1. A theme-facing function rename is out of scope and becomes a human decision if review demands it.
- WordPress major-version bump regressions: isolated in pds-4-1, with the full suite and both Playwright projects run.
- The `classic` default flip (D2) breaks any Sage theme that lacks the opt-in filter: it renders "template not found" error divs instead of Blade output. Mitigations: both repo Sage themes gain the filter in the same task; both Playwright projects gate the change; the starter-kit ZIP is regenerated (pds-6-4); docs-site's render-pipeline page is flagged by coordination note. Nothing has been released, so no external theme is affected.

**Unknown complexity**:
- Plugin Check's exact findings on the packaged artifact; learned in pds-1-1 (dev tree) and pds-5-2 (artifact).
- Whether `get_filesystem_method()` returns `direct` on reviewer environments; the degradation path is designed and tested for the negative case.
- The production domains and the docs site's live status (A5): the domains are not bought. D1 isolates the swap in pds-6-1, which verifies every link live, and `check:package`'s placeholder-URL rule stops a placeholder from shipping in the meantime.

## Success Criteria

- [ ] The free build contains no upsell UI, no `GreyedOutTab`, no "Install Section Editor Kit Pro" and no `example.com`; `check:package` confirms zero premium identifiers outside the allowlisted guard lines.
- [ ] No remote font load in either plugin; `SEK_DOCS_BASE_URL` is the real docs domain with no broken docs link; no `error_log` in a production path.
- [ ] On a stock classic theme with no `.sek.yml`, the confirmation screen itemises every change; confirming writes the config, templates and render invocation, and creates the demo page and media; both sections render; removal reverses all of it; a read-only theme degrades to instructions without error.
- [ ] `package:free` produces a deterministic, runnable artifact with the main file at its root, no `.map`, no dev cruft, and a `--no-dev` `vendor/` with `sek-core` as real files; `check:package` passes and its mutation self-test proves each rule fires.
- [ ] `readme.txt` passes the readme checks; header and readme agree on `Requires PHP`, `Requires at least`, `Tested up to`, `Stable tag` and license, with at most 5 tags and real contributors; `wporg-assets/` carries a compliant icon, banner and screenshots.
- [ ] `plugin_repo` returns zero errors against the packaged artifact in a stock WordPress install; remaining warnings are resolved or carry justified `phpcs:ignore`.
- [ ] The runbook is complete and followed through to a listed plugin; the `[ms-6-2]` README URL swap has landed.
- [ ] All validations passing (`make test`, `npm run type-check`, `npm run lint`, `npm run test`, `npm run build:free`, `npm run build:premium`, `make check-pot`, `npm run check:package`, `make plugin-check`).
- [ ] No regression in existing functionality (the starterkit demo import, both Playwright projects, Sage rendering on the premium site under the new `classic` default).
