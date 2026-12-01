## What was implemented

Added a premium-plugin Help-tab registrar, `SEKPro\DocsHelpTabs`, that registers one WordPress Help tab on each of the four premium Section Editor Kit Pro admin screens: Section Usage, Mass Migration, Global Sections list, and the hidden Global Sections edit screen. This is the premium twin of the free plugin's `SEK\DocsHelpTabs` (ipd-2-1): same `register()` / per-tab-method / shared `addTab()` shape, own constructor, own text domain.

The registrar is constructed with the same `$globalConfig` (`array|null`) that `Bootstrap::register()` already computes via `\SEK\ConfigLoader::getGlobalContentTypeConfig()` before constructing `AdminPages`. `register()` wires four `load-{suffix}` hooks:

- `load-config-editor_page_sek-pro-section-usage` → `addSectionUsageTab()` — unconditional
- `load-config-editor_page_sek-mass-migration` → `addMassMigrationTab()` — unconditional
- `load-config-editor_page_sek-global-sections` → `addGlobalSectionsListTab()` — gated on `$this->globalConfig !== null`
- `load-admin_page_sek-global-sections-edit` → `addGlobalSectionsEditTab()` — gated on `$this->globalConfig !== null`

The gate is implemented as an early return in `register()` immediately after the two unconditional `add_action()` calls, mirroring `AdminPages::registerMenu()`'s `if ($this->globalConfig === null) { return; }` shape exactly — the two Global Sections `load-` hooks are never wired (not merely never fired) when `global.yaml` is absent or invalid.

Each `load-{suffix}` callback calls a shared private `addTab(string $id, string $paragraph, string $docsPath)` that builds `<p>{esc_html paragraph}</p><p><a href="{esc_url sek_docs_url(docsPath)}" target="_blank" rel="noopener">{esc_html Full guide label}</a></p>` — copied verbatim in shape from the free registrar's `addTab()`, including the discipline of never wrapping the whole content string in a single `esc_html()` call.

All four tabs call `\SEK\DocsLinks::x()` and `\sek_docs_url()` fully-qualified into the free namespace, with no new existence guard — the premium plugin already consumes these free symbols behind the existing `plugins_loaded` priority-10/20 version-compat gate (`SEK_PRO_REQUIRES_SEK_VERSION` bumped to `1.1.0` by ipd-1-1), per `wp-cross-plugin-hook-contract`.

**Docs targets per tab:**

- Section Usage → `\SEK\DocsLinks::massMigration()` (reused; see Deviations — no dedicated Section Usage page exists in the docs-site sidebar)
- Mass Migration → `\SEK\DocsLinks::massMigration()`
- Global Sections list → `\SEK\DocsLinks::globalSections()` (concept overview)
- Global Sections edit → `\SEK\DocsLinks::globalSectionsAuthoring()` (authoring guide — the edit screen is where a global section is authored)

**Bootstrap wiring** (`Bootstrap.php`, inside `register()`, immediately after the `AdminPages`/`admin_menu` block): `$docsHelpTabs = new DocsHelpTabs($globalConfig); add_action('admin_menu', [$docsHelpTabs, 'register']);` — placed right after `$adminPages = new AdminPages($globalConfig); add_action('admin_menu', [$adminPages, 'registerMenu']);` so both consumers of `$globalConfig` sit in the same block, before the other `admin_enqueue_scripts` wiring that follows.

**Help copy** — four new premium `Strings` methods (`docsSectionUsageTabContent()`, `docsMassMigrationTabContent()`, `docsGlobalSectionsListTabContent()`, `docsGlobalSectionsEditTabContent()`) plus two shared methods (`docsHelpTabTitle()` returning `'Documentation'`, `docsFullGuideLabel()` returning `'Full guide →'`), all `__('literal', self::DOMAIN)` with `self::DOMAIN === 'section-editor-kit-pro'`, following the exact convention of the existing `Strings` methods in the file (static method per string, escaping deferred to the call site). Each paragraph is a single orienting sentence-or-two in the `docs` voice register (precise, jargon when it points precisely, depth deferred to the link), uses only preferred terminology (`section`, `section type`, `field`, `config`, `post type`, `global section`), contains no banned terms, and contains no em dash (verified below).

## Section Usage docs-target decision

Per the task's decision tree: grepped the live `docs-site/astro.config.mjs` sidebar for a dedicated section-usage / where-is-this-used page. No such page exists — the sidebar has no `schema-evolution/*`, `reference/*`, or `core-concepts/*` entry about usage indexing (the closest is `schema-evolution/mass-migration`). Per the task's explicit fallback instruction, I did **not** add a new `\SEK\DocsLinks::sectionUsage()` method and did **not** invent a slug. The Section Usage tab reuses `\SEK\DocsLinks::massMigration()` (same target as the Mass Migration tab) — the rationale documented in `DocsHelpTabs::addSectionUsageTab()`'s doc comment is that Section Usage feeds directly into mass-migration decisions. No edits were made to the free plugin's `includes/DocsLinks.php`.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/DocsHelpTabs.php` — new file. The premium Help-tab registrar (namespace `SEKPro`): constructor takes `?array $globalConfig`, `register()` wires the four `load-{suffix}` hooks (two unconditional, two gated), four per-tab methods, shared private `addTab()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — added the `DocsHelpTabs` construction + `admin_menu` wiring, placed in the same block as `AdminPages` construction, passing the same `$globalConfig`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` — added a new `// --- DocsHelpTabs.php ---` section with 6 new methods: `docsHelpTabTitle()`, `docsFullGuideLabel()`, `docsSectionUsageTabContent()`, `docsMassMigrationTabContent()`, `docsGlobalSectionsListTabContent()`, `docsGlobalSectionsEditTabContent()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/DocsHelpTabsTest.php` — new file. 19 tests: per-screen present/absent pairs for all four tabs (including two "registers even when `$globalConfig` is null" tests proving Section Usage/Mass Migration are truly unconditional), the load-bearing gate-pair tests (`test_global_sections_list_tab_absent_when_global_config_is_null`, `test_global_sections_edit_tab_absent_when_global_config_is_null`, plus a no-arg-constructor variant of the edit-tab negative), a cross-screen-leak sanity test firing all four hooks against `dashboard`, and a text-domain assertion (`test_docs_help_strings_use_section_editor_kit_pro_domain`) via a `gettext` filter spy. `setUp()`/`tearDown()` reset the shared `WP_Screen` help-tab state per `negative-enqueue-assertion-discipline` (no `setUp()` override needed beyond the inherited `parent::setUp()` since the constructor takes only `?array`, not a filesystem-backed `MetaBox`; `tearDown()` removes help tabs and resets to `dashboard`).

No edits were made to `includes/DocsLinks.php` (free plugin) — see the Section Usage decision above.

## Deviations

None from the prescribed approach. One decision the task flagged as open is resolved as documented above: Section Usage reuses `\SEK\DocsLinks::massMigration()` rather than a new `sectionUsage()` method, because no dedicated docs page exists in the live sidebar.

All four `load-{suffix}` hook-suffix literals in the attach table (`config-editor_page_sek-pro-section-usage`, `config-editor_page_sek-mass-migration`, `config-editor_page_sek-global-sections`, `admin_page_sek-global-sections-edit`) were re-verified against the live `AdminPages.php`'s own hook-gating checks (`enqueueSectionUsageListScript`, `enqueueMassMigrationAssets`, `enqueueGlobalSectionsListScript`, `enqueueGlobalSectionsEditScript`) before use and matched the prompt's table exactly — no correction needed. (The task noted the evaluator's browser phase is the live confirmation if any suffix differs in-browser; nothing in this generator pass suggested a discrepancy.)

## Lessons applied

- **`wp-cross-plugin-hook-contract`** — `DocsHelpTabs` calls `\sek_docs_url()` and `\SEK\DocsLinks::x()` fully-qualified, with no new existence guard; relies on the existing `plugins_loaded` priority-10/20 version-compat gate. The duplicated `version_compare` in `section-editor-kit-pro.php` was not touched.
- **`premium-suite-default-test`** — ran `make test` (both suites unconditionally) and confirmed via a `--testdox` run scoped to `DocsHelpTabsTest.php` that all 19 new tests actually execute and pass in the premium suite (not just a green aggregate count).
- **`negative-enqueue-assertion-discipline`** — every gated registration got a paired positive/negative: each of the four tabs has a present-on-target + absent-on-non-target pair, and the two Global Sections tabs additionally get the `$globalConfig === null` negative (the load-bearing premium gate). `tearDown()` resets `get_current_screen()`'s help-tab state (`remove_help_tabs()` + `set_current_screen('dashboard')`) and `freshScreen()` clears the target screen's tabs before each assertion, so no test's negative could false-pass on a tab leaked by a sibling test.
- **`detector-must-not-contain-its-own-token`** — not directly applicable; this task has no in-suite banned-token/em-dash detector (the evaluator runs the confirmatory grep externally). Verified manually via `rg -P '\x{2014}'` that no em dash appears inside any new `__()` literal (only in pre-existing code-comment style, matching the free plugin's own comment convention).
- **`test-failures-never-out-of-scope`** — `make test` is fully green on both suites (free: 590/590 passed, premium: 281/281 passed, including the 19 new tests); no failures were deferred or caveated.
- **`agent-git-discipline`** — no `git commit` was run; all changes are left staged/unstaged for the orchestrator.

## Verification

- `make test` (both suites, via `docker compose exec php-cli ... vendor/bin/phpunit` for free, then `WP_TESTS_LOAD_SEK_PRO=1 vendor/bin/phpunit ... section-editor-kit-pro/tests`): free suite `OK, but incomplete, skipped, or risky tests! Tests: 590, Assertions: 1859, Skipped: 1` (the 1 skip is pre-existing, unrelated to this task); premium suite `OK (281 tests, 1382 assertions)`.
- `--testdox` scoped run of `DocsHelpTabsTest.php` alone: `OK (19 tests, 33 assertions)`, all 19 shown by name.
- `rg -ni` sweep of the new `Strings.php` methods and `DocsHelpTabs.php` against the `voice.yaml` banned-terms list: no matches.
- `rg -P '\x{2014}'` sweep: matches only inside PHP block/line comments (pre-existing codebase convention — the free plugin's own `DocsHelpTabs.php`/`Strings.php` files also use em dashes in comments), never inside a `__()` help-copy literal.
- `rg -n 'localhost:4321|SEK_DOCS_BASE_URL'` over `section-editor-kit-pro/`: one match, inside a doc-comment prose reference to the constant name (not the literal URL/domain) in `DocsHelpTabs.php`'s class docblock — no hardcoded domain literal anywhere in the premium plugin.
- `git diff --stat -- '**/dist'` and `git status --porcelain | grep -i dist`: both empty — `dist/` is byte-identical, confirming the PHP-only scope was respected (no build ran).
