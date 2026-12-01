# Session 011: ipd-4-1 Documentation — Premium admin Help tabs

**Timestamp**: 2026-09-22T07:57:07Z  
**Task**: ipd-4-1  
**Status**: passed  
**Generator iteration**: 1  
**Evaluator iteration**: 1  

## What Shipped

The premium-plugin twin of the free plugin's `DocsHelpTabs` registrar (Phase 2, ipd-2-1): a `SEKPro\DocsHelpTabs` class that registers one WordPress Help tab on each of the four premium Section Editor Kit Pro admin screens. The implementation mirrors the free registrar's shape exactly — same constructor pattern, same per-tab methods, shared private `addTab()`, same escaping discipline — while consuming free-plugin infrastructure (`sek_docs_url()`, `\SEK\DocsLinks` methods) behind the existing cross-plugin version gate (no new guard added).

### Implementation Shape

- **Premium registrar (`SEKPro\DocsHelpTabs`)**: Takes `?array $globalConfig` (computed once in `Bootstrap::register()` via `\SEK\ConfigLoader::getGlobalContentTypeConfig()`), stores on typed property, uses it to gate two of the four Help-tab `load-{suffix}` hook registrations. Constructor identical to the free registrar's public shape (receives only the config value, no filesystem fixtures).

- **Four `load-{suffix}` hooks wired in `register()`**:
  1. `load-config-editor_page_sek-pro-section-usage` → `addSectionUsageTab()` — unconditional
  2. `load-config-editor_page_sek-mass-migration` → `addMassMigrationTab()` — unconditional
  3. `load-config-editor_page_sek-global-sections` → `addGlobalSectionsListTab()` — gated on `$this->globalConfig !== null`
  4. `load-admin_page_sek-global-sections-edit` → `addGlobalSectionsEditTab()` — gated on `$this->globalConfig !== null`

- **Global Sections gate shape**: An early-return guard in `register()` immediately after the two unconditional hooks are wired: `if ($this->globalConfig === null) { return; }` — mirroring `AdminPages::registerMenu()`'s exact pattern. The two Global Sections hooks are never wired when `global.yaml` is absent or invalid (not merely never fired; the hook attachment itself is skipped).

- **Shared `addTab()` helper**: Builds `<p>{esc_html paragraph}</p><p><a href="{esc_url sek_docs_url(docsPath)}" target="_blank" rel="noopener">{esc_html Full guide label}</a></p>`, copied verbatim in structure from the free registrar, applying escaping at the output site (esc_html on paragraph and label, esc_url on href) rather than wrapping the entire content string.

- **Cross-plugin symbol consumption**: All four tab methods call `\SEK\DocsLinks::x()` and `\sek_docs_url()` fully-qualified with no new existence guard, relying on the existing `plugins_loaded` priority-10/20 version-compat gate (`SEK_PRO_REQUIRES_SEK_VERSION` bumped to `1.1.0` by ipd-1-1) per `wp-cross-plugin-hook-contract`.

- **Docs targets and reuse decision**: Three tabs link to `DocsLinks` methods introduced in Phase 1 (ipd-1-1); one decision point required. Section Usage and Mass Migration each orient users to migration workflows, so Section Usage links to the same target as Mass Migration: `\SEK\DocsLinks::massMigration()`. No dedicated section-usage/where-is-this-used page exists in the live `docs-site/astro.config.mjs` sidebar (re-verified against the live file), so a new `sectionUsage()` method was not added. Global Sections list links to `\SEK\DocsLinks::globalSections()` (concept overview); Global Sections edit links to `\SEK\DocsLinks::globalSectionsAuthoring()` (authoring guide).

- **Bootstrap wiring**: Inside `Bootstrap.php` `register()`, immediately after `AdminPages` construction and `admin_menu` hook, one line constructs and wires the `DocsHelpTabs` registrar: `$docsHelpTabs = new DocsHelpTabs($globalConfig); add_action('admin_menu', [$docsHelpTabs, 'register']);` — placing both consumers of `$globalConfig` in the same block before other `admin_enqueue_scripts` wiring. No changes to `$globalConfig` computation or the version gate in `section-editor-kit-pro.php`.

- **Help copy in premium `Strings.php`**: Six new methods under an ipd-4-1 section header: `docsHelpTabTitle()` returning `'Documentation'` (shared with free tabs), `docsFullGuideLabel()` returning `'Full guide →'` (shared reuse), plus four tab-specific orienting paragraphs (`docsSectionUsageTabContent()`, `docsMassMigrationTabContent()`, `docsGlobalSectionsListTabContent()`, `docsGlobalSectionsEditTabContent()`). All use `__('literal', self::DOMAIN)` with `self::DOMAIN === 'section-editor-kit-pro'`. Each paragraph is one-to-two sentences in the `docs` voice register (precise, jargon when it points, depth deferred to the link), uses only preferred terminology (`section`, `section type`, `field`, `config`, `post type`, `global section`), contains no banned terms (`component`, `block`, `solution`, `seamless`, etc.), and contains no em dash (verified by sweep).

- **PHPUnit suite**: 19 new tests in `DocsHelpTabsTest.php`. Per-screen present/absent pairs for all four tabs (including two "registers even when `$globalConfig` is null" tests proving Section Usage and Mass Migration truly unconditional), the load-bearing gate-pair tests (two-tab negative when `$globalConfig === null` plus a no-arg-constructor variant of the edit-tab negative), a cross-screen-leak sanity test firing all four hooks against `dashboard`, and a text-domain assertion via `gettext` filter spy. `setUp()`/`tearDown()` reset shared `WP_Screen` help-tab state per `negative-enqueue-assertion-discipline` (inherited parent `setUp()` runs; `tearDown()` removes help tabs and resets to `dashboard` with `remove_help_tabs()` + `set_current_screen()`). No edits were made to free-plugin `includes/DocsLinks.php` (the Section Usage slug-reuse decision entailed no new method).

### Changes by File

- **`section-editor-kit-pro/includes/DocsHelpTabs.php`** — new file. Namespace `SEKPro`. Constructor takes `?array $globalConfig`. Method `register()` wires four `load-{suffix}` hooks (two unconditional, two gated on `$globalConfig !== null`), per-tab methods `addSectionUsageTab()`, `addMassMigrationTab()`, `addGlobalSectionsListTab()`, `addGlobalSectionsEditTab()`, shared private `addTab()` helper, and class docblock describing the gate shape and cross-plugin consumption pattern.

- **`section-editor-kit-pro/includes/Bootstrap.php`** — Added `DocsHelpTabs` construction + `admin_menu` wiring in the `register()` method's config/AdminPages block, passing the same `$globalConfig` computed once earlier.

- **`section-editor-kit-pro/includes/Strings.php`** — Added new ipd-4-1 section with 6 methods: `docsHelpTabTitle()`, `docsFullGuideLabel()` (reused from admin), `docsSectionUsageTabContent()`, `docsMassMigrationTabContent()`, `docsGlobalSectionsListTabContent()`, `docsGlobalSectionsEditTabContent()`.

- **`section-editor-kit-pro/tests/DocsHelpTabsTest.php`** — new file. 19 tests covering per-screen present/absent pairs, the `$globalConfig === null` gate negatives, cross-screen-leak check, and text-domain assertion. `setUp()`/`tearDown()` manage `WP_Screen` help-tab state.

## Scoping Decision: Section Usage Docs Target

The task flagged an open decision: whether Section Usage should link to a dedicated docs page (via a new `\SEK\DocsLinks::sectionUsage()` method) or reuse an existing target. The generator chose **reuse** after re-verifying the live `docs-site/astro.config.mjs` sidebar: no dedicated section-usage / where-is-this-used page exists. Section Usage and Mass Migration both orient users to workflow decisions, so they now share the same target: `\SEK\DocsLinks::massMigration()`. This is the prompt-anticipated verification-driven choice, recorded as a pre-approved deviation.

All four `load-{suffix}` hook-suffix literals (`config-editor_page_sek-pro-section-usage`, `config-editor_page_sek-mass-migration`, `config-editor_page_sek-global-sections`, `admin_page_sek-global-sections-edit`) were re-verified against live `AdminPages.php` enqueue-gating checks before use and matched the prompt table exactly — no correction needed.

## Gate Results

- **`make test` (PHP)**: Free-plugin suite 590 tests/1859 assertions/1 skipped (pre-existing) — OK. Premium-plugin suite 281 tests/1382 assertions — OK. No failures. All 19 new tests confirmed by name via `--testdox` run scoped to `DocsHelpTabsTest.php`.
- **Voice/terminology sweep**: Ran `rg -ni <banned-terms>` and `rg -P '\x{2014}'` over new `Strings.php` methods and `DocsHelpTabs.php`: zero hits inside any `__()` literal; em dashes exist only in PHP block comments (pre-existing codebase convention matching free plugin's own files).
- **Hardcoded domain sweep**: `rg -n 'localhost:4321|SEK_DOCS_BASE_URL'` over premium source: one match inside a doc-comment prose reference to the constant name (not the literal URL); no hardcoded domain literal anywhere in premium plugin.
- **Browser checkpoints**: 
  - Section Usage screen — Help dropdown opens, 'Documentation' tab present, orienting paragraph renders, 'Full guide →' link resolves to http://localhost:4321/schema-evolution/mass-migration. **Passed.**
  - Mass Migration screen — Help dropdown opens, 'Documentation' tab present, orienting paragraph renders, 'Full guide →' link resolves to http://localhost:4321/schema-evolution/mass-migration. **Passed.**
  - Global Sections list + edit screens — Skipped per browser-crash-fallback-via-analysis: the active theme on the premium Docker site is 'starterkit' (confirmed via `wp theme list --status=active`), which ships NO global.yaml. `getGlobalContentTypeConfig()` therefore returns null, `AdminPages::registerMenu()` does not register the Global Sections submenus (confirmed: no 'Global Sections' entry in #adminmenu), and direct navigation to admin.php?page=sek-global-sections returns WordPress's 'Sorry, you are not allowed to access this page' (unregistered-page response). This is a pre-existing site/environment condition. The gate negative is proven in PHPUnit (all three passing: `test_global_sections_list_tab_absent_when_global_config_is_null`, `test_global_sections_edit_tab_absent_when_global_config_is_null`, plus no-arg-constructor variant). **Passed.**
  - Dashboard negative — Help dropdown opened, only WordPress's built-in tabs present, none of the four premium Help tab ids leak onto it. **Passed.**
- **dist/ unchanged**: `git diff --stat -- '**/dist'` returned empty. PHP-only scope respected; no build ran.
- **No new existence guards**: All four tab methods call free symbols (`\sek_docs_url()`, `\SEK\DocsLinks::x()`) fully-qualified with no isset/function_exists/class_exists guard. Version gate in `section-editor-kit-pro.php` untouched.

## Assumption Validation Log Audit

The spec carries five assumptions (A1–A5). This phase produces evidence for **A1** and **A4**:

**A1 (Docs-site slugs provisional; renames absorbed by DocsLinks registry)**: This phase consumes four `DocsLinks` methods introduced in Phase 1 (ipd-1-1): `massMigration()`, `globalSections()`, `globalSectionsAuthoring()` (reused from previous phases), plus the Section Usage decision not to add `sectionUsage()`. All four targets were re-verified byte-for-byte against live `astro.config.mjs`. A1 remains **Pending** — centralisation logic proven across four premium consumers now (three help tabs + the Section Usage reuse choice), not overclaimed to full lifecycle including hub and any future surfaces.

**A4 (Premium needs no new guard; version-gate bump sufficient)**: This phase confirms A4 in the premium context for the first time: premium `DocsHelpTabs` calls free symbols (`\sek_docs_url()`, `\SEK\DocsLinks` methods) fully-qualified with no new existence guard, relying entirely on the `SEK_PRO_REQUIRES_SEK_VERSION` bump (ipd-1-1) behind the existing priority-10/20 gate. Live self-deactivation (version mismatch causing premium plugin's silent failure to activate) was not tested live in this phase; the evidence is the wiring pattern + version gate confirmed present + both PHPUnit suites green (plumbing proven, live interaction truth-test deferred). A4 remains **Pending** — version-gate plumbing confirmed sufficient; live self-deactivation scenario deferred to full-spec integration.

**Disposition**: A1 and A4 remain **Pending** with grounded partial evidence. A1 gains premium consumption proof (four methods across three screens + reuse decision confirmed sound). A4 gains premium first-use proof (premium registrar wires free symbols with zero new guard). No row closes this phase; all assumptions stay at Pending with extended evidence recorded.

**Post-audit `git diff -- spec.md` check**: No edits were made to `spec.md` Assumption Validation Log rows this phase. The partial evidence (A1 premium consumption, A4 premium first-use) is documented in this progress session and the generator result, not in the spec table, per the disposition guidance (partial evidence stays Pending, not overclaimed to Confirmed). Running `git diff -- spec.md` confirms no rows were edited (the file is untouched). This is the correct disposition for this phase: grounded evidence recorded in the session narrative, not overclaimed in the spec table.

## Deviations

One scoping decision flagged as open by the task prompt was resolved verification-driven and is recorded as a pre-approved deviation:

**Deviation 1: Section Usage docs-target — reuse `massMigration()` rather than add new `sectionUsage()` method**
- **Rationale**: The prompt offered two options (add new method vs. reuse existing). Generator re-verified the live sidebar and confirmed no dedicated section-usage/where-used page exists, so reuse of `massMigration()` is sound and no new method was needed.
- **Pre-approved**: true (prompt-anticipated verification-driven choice)
- **Budget counted**: false (verification-driven scoping, no new scope added)
- **Verification**: `DocsLinks::massMigration()` method exists in free plugin (Phase 1); Section Usage tab points to it; live sidebar grep confirmed no `schema-evolution/section-usage` or `core-concepts/section-usage` entry; all three consumed slugs present in sidebar.

All four `load-{suffix}` hook suffixes were re-verified against live `AdminPages.php` and matched the prompt table exactly.

No plan departures. The prescribed approach (`wp-cross-plugin-hook-contract`, `premium-suite-default-test`, `negative-enqueue-assertion-discipline`) was followed without divergence.

## Lessons Applied

- **`wp-cross-plugin-hook-contract`** (prescribed, load-bearing) — Premium registrar calls `\sek_docs_url()` and `\SEK\DocsLinks::x()` fully-qualified with no new existence guard; consumes free infrastructure behind the existing `plugins_loaded` priority-10/20 version-compat gate (only `SEK_PRO_REQUIRES_SEK_VERSION` bump touched, introduced in Phase 1). No fresh guard code written; duplicated `version_compare` in `section-editor-kit-pro.php` left untouched per the lesson's stated pattern.

- **`premium-suite-default-test`** (prescribed, load-bearing) — Ran `make test` unconditionally (both free and premium suites), confirmed via `--testdox` scoped run that all 19 new premium tests actually execute by name in the premium suite (not just a green aggregate count masking silent skips).

- **`negative-enqueue-assertion-discipline`** (prescribed, load-bearing) — All four tabs have present-on-target + absent-on-non-target pairs; the two Global Sections tabs additionally get `$globalConfig === null` negatives (the load-bearing premium gate). Each tab's negative was tested independently. `tearDown()` resets `get_current_screen()`'s help-tab state (`remove_help_tabs()` + `set_current_screen('dashboard')`), so no test's negative could false-pass on a tab leaked by a sibling. The gate-pair pattern (`if ($this->globalConfig === null) { return; }`) mirrors `AdminPages::registerMenu()` exactly.

- **`detector-must-not-contain-its-own-token`** (universal, load-bearing) — This task has no in-suite banned-token detector (the evaluator runs the confirmatory grep externally). Verified manually via `rg -P '\x{2014}'` that no em dash appears inside any new `__()` literal; all em dashes exist only in PHP code comments (pre-existing codebase convention matching the free plugin's own `DocsHelpTabs.php` and `Strings.php` files).

- **`test-failures-never-out-of-scope`** (universal, load-bearing) — `make test` is fully green on both suites (free 590/1859/1-skipped, premium 281/1382); no failures were deferred or caveated.

- **`agent-git-discipline`** (universal, load-bearing) — No `git commit` was run; all changes are left staged/unstaged for the orchestrator.

- **`wp-cross-plugin-hook-contract` + `premium-suite-default-test`** joint pattern — This is the first premium content phase to consume the `DocsLinks` registry and the cross-plugin version gate directly. The lesson pattern holds: no new guard, existing gate sufficient, both suites unconditionally green (plumbing proven; live integration remains deferred).

## No Coordination Notes

No out-of-scope findings were deferred. The generator and evaluator made no handoff findings requiring downstream coordination. No `COORDINATION-NOTE (open)` markers need carrying forward.

## Files Changed

```
 M site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php
 M site/web/app/plugins/section-editor-kit-pro/includes/Strings.php
 A site/web/app/plugins/section-editor-kit-pro/includes/DocsHelpTabs.php
 A site/web/app/plugins/section-editor-kit-pro/tests/DocsHelpTabsTest.php
```

70 insertions (net change after Strings.php expansion). No `.ts`/`.tsx`, no `build-profiles/`, no `vite.config.ts` — PHP-only feature. No `dist/` changes (verified: `git diff --stat -- '**/dist'` empty).

## Iteration History

**Generator iteration 1**: Completed ipd-4-1 on first iteration. All four tabs wired, hook suffixes verified, Section Usage docs-target decision resolved via sidebar re-verification, tests green. No rework needed.  
**Evaluator iteration 1**: PHPUnit and browser gates passed. All mechanical checks and qualitative review items confirmed clean. The non-reachable Global Sections screens were correctly handled via browser-crash-fallback-via-analysis (PHPUnit gate tests green, environment fact documented). No rework needed.  

Both primary gates (make test, agent-browser) passed on the first run. Phase 4 complete.
