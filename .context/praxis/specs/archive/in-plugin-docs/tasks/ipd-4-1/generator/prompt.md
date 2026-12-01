# Generator: Premium help-tab registrar + 4 premium Help tabs (ipd-4-1)

You are a generator implementing WordPress Help tabs on the four premium Section Editor Kit (SEK) admin screens. This is the single implementation task of Phase 4 of the `in-plugin-docs` spec. Each Help tab orients the reader in one short paragraph and points onward to the completed docs-site with a `Full guide →` link, routed through the substrate ipd-1-1 built in the FREE plugin. Your deliverable is PHP-only: the React editor bundle is never touched, so `dist/` must stay byte-identical and no build runs.

This is the premium twin of ipd-2-1 (the free registrar). Read the shipped free registrar `site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` first — it is the exact pattern you mirror, with two premium differences: the premium plugin owns its own help copy in its own text domain, and two of the four tabs are conditionally registered behind the `global.yaml` gate (see below).

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What you build

1. A new premium-plugin help-tab registrar class `site/web/app/plugins/section-editor-kit-pro/includes/DocsHelpTabs.php` (namespace `SEKPro`). It registers one WordPress Help tab on each of four premium admin screens by hooking `load-{screen-suffix}` and calling `get_current_screen()->add_help_tab([...])` in the callback — exactly like the free registrar.
2. Hook wiring in `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` so the registrar runs on `admin_menu` (mirroring the existing `add_action('admin_menu', [$adminPages, 'registerMenu'])` wiring), constructed with the `$globalConfig` value already computed in `Bootstrap::register()`.
3. New help-copy methods in `site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` — one orienting paragraph plus a `Full guide →` label per tab, each `__('literal', self::DOMAIN)` in the PREMIUM domain `section-editor-kit-pro`.
4. Possibly one new `DocsLinks` method in the FREE plugin for the Section Usage docs target (see "The Section Usage docs target" below — it is the one target the registry does not already expose).
5. PHPUnit coverage in the premium suite proving each tab registers on its target screen and is absent on a non-target screen, PLUS the gated pair for the two Global Sections tabs (present when `global.yaml` is valid, absent when it is not).

## What you do NOT do

- Do NOT touch any file under `dist/`, any `.ts`/`.tsx` source, `build-profiles/`, or `vite.config.ts`. This feature is PHP-only; the acceptance gate diffs `dist/` and requires it unchanged.
- Do NOT add reference material to the tab copy. The editorial contract is orient-and-point: one short paragraph that says what the screen is and where to go for depth, then the `Full guide →` link. If a paragraph does more than orient-and-point, it belongs on the docs-site behind the link. (Spec Architecture Overview: "The unit test for any paragraph is whether it does more than orient-and-point; if it does, it belongs on the docs-site behind a link.")
- Do NOT hardcode a docs URL anywhere. Every link href is `sek_docs_url(\SEK\DocsLinks::someMethod())`. The domain literal must appear only at `SEK_DOCS_BASE_URL` in the free plugin (an acceptance criterion; the evaluator greps for stray URLs across the premium source).
- Do NOT add a new premium existence guard for `sek_docs_url()`. The premium plugin already consumes free-plugin symbols behind the existing `plugins_loaded` priority-10/20 version gate (`section-editor-kit-pro.php`), and ipd-1-1 bumped `SEK_PRO_REQUIRES_SEK_VERSION` to `1.1.0` so that gate is the existence guard. The duplicate-by-design `version_compare` is deliberate — do NOT consolidate or touch it (`wp-cross-plugin-hook-contract`). You call `\SEK\DocsLinks::x()` and `sek_docs_url()` directly, fully-qualified into the free namespace, exactly as the premium plugin already imports free-plugin symbols.
- Do NOT register the two Global Sections help tabs unconditionally. They must sit inside the `$globalConfig !== null` gate (see below), matching how `AdminPages::registerMenu()` gates the Global Sections submenus themselves.
- Do NOT run `git commit` (see `agent-git-discipline`). The orchestrator owns commits.

## Predecessor Output (ipd-1-1 substrate + ipd-2-1 free registrar — what you consume and mirror)

ipd-1-1 shipped the doc-link substrate in the FREE plugin (ipd-1-1 passed clean, iteration 1, no retries). The API surface, verified against the live `includes/DocsLinks.php`:

- Constant `SEK_DOCS_BASE_URL` — in the free plugin entry (`http://localhost:4321/`, a deliberate placeholder; trailing slash load-bearing).
- Helper `\sek_docs_url(string $path): string` — global namespace, in the free plugin's `includes/helpers.php`, `function_exists`-wrapped. Joins the base URL with `ltrim($path, '/')` and returns `apply_filters('sek_docs_url', $url, $path)`. Available in every admin request (the free plugin `require_once`s it at bootstrap, and premium loads after free).
- Registry class `\SEK\DocsLinks` — every method is `public static function ...(): string` returning a docs-site path string (no domain). The methods relevant to the four premium screens (verify against the live file before calling):
  - `massMigration()` → `schema-evolution/mass-migration`
  - `globalSections()` → `core-concepts/global-sections`
  - `globalSectionsAuthoring()` → `defining-sections/global-sections-authoring`
  - `fieldTypeAnchor(string $type)` → `reference/field-types-catalogue/#{type}`
  - (The full set also includes `sekYml()`, `configEditor()`, `configAndYaml()`, `fieldTypes()`, `fieldTypesCatalogue()`, `configuration()`, `editingValues()`, `historyAndClipboard()`, `livePreview()`, `lostValues()`, `composingPages()`.)

  Note ipd-1-1's stated registry design: it holds only the targets the plugin actually links to, not every docs page that exists. Adding a method for a genuinely new premium target (Section Usage — see below) is the expected extension path, not a departure.

ipd-2-1 shipped the FREE registrar `includes/DocsHelpTabs.php` (namespace `SEK`) and its `tests/DocsHelpTabsTest.php`. Read both before you start — your premium registrar is a near-copy of its `register()` / `addTab()` / `add_help_tab()` shape. The free registrar wires four `load-{suffix}` hooks in `register()` and each callback calls a shared `addTab($id, $paragraph, $docsPath)` that builds `<p>…</p><p><a href="…">Full guide →</a></p>` with `esc_html()` on text and `esc_url()` on the href. Mirror that content-building and escaping exactly.

Read the live state of `includes/DocsLinks.php` (free), the free `includes/DocsHelpTabs.php` and `tests/DocsHelpTabsTest.php`, and every premium edit target listed below before making changes — do not assume method names or line numbers from this prompt; the live files win.

## Runtime-read list (read these live before editing — no static snapshots are staged)

All edit targets are canonical, stable project files. Read each with the Read tool at the start of your session; the live file is authoritative over any line number quoted here (line numbers are advisory and may have drifted). Re-locate each edit site by the structural marker named, not by the bare offset.

- `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` — read `registerMenu()`. It registers Section Usage (`add_submenu_page(..., 'sek-pro-section-usage', ...)`) and Mass Migration (`add_submenu_page(..., 'sek-mass-migration', ...)`) UNCONDITIONALLY, then has an early `if ($this->globalConfig === null) { return; }` gate, and only PAST that gate registers Global Sections list (`'sek-global-sections'`) and the hidden Global Sections edit (`add_submenu_page(null, ..., 'sek-global-sections-edit', ...)`). This gate structure is exactly what your registrar mirrors. Also note the enqueue-gating literals this file already hardcodes for each screen — they are your `load-{suffix}` targets (see the attach table below); their presence here is your confirmation the codebase treats them as stable screen ids.
- `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — read `register()`. Note where `$globalConfig` is computed (via `\SEK\ConfigLoader::getGlobalContentTypeConfig()`, wrapped in try/catch; `null` when `global.yaml` is absent or invalid) — it is computed BEFORE the `$adminPages = new AdminPages($globalConfig)` construction and the `add_action('admin_menu', [$adminPages, 'registerMenu'])` wiring. Construct and wire your `DocsHelpTabs` in the same block, passing `$globalConfig` so the registrar can decide whether to attach the two Global Sections tabs. Mirror the free plugin's wiring: `$docsHelpTabs = new DocsHelpTabs($globalConfig); add_action('admin_menu', [$docsHelpTabs, 'register']);`.
- `site/web/app/plugins/section-editor-kit-pro/includes/Strings.php` — read the class header (`private const DOMAIN = 'section-editor-kit-pro';`) and several `public static function` methods (e.g. `sectionUsageLabel()`, `massMigrationLabel()`, `globalSectionsLabel()` all return `__('literal', self::DOMAIN)`). Add your help-copy methods in this class following the exact convention: `public static function xyz(): string { return __('literal', self::DOMAIN); }`. Escaping happens at the output call site, not here.
- `site/web/app/plugins/section-editor-kit-pro/tests/AdminPagesTest.php` — read the class header (`namespace SEKPro\Tests; final class AdminPagesTest extends \WP_UnitTestCase`), its `setUp()`/`tearDown()` (`tearDown()` resets via `set_current_screen('dashboard')`), the menu-registration tests (they create an administrator via `self::factory()->user->create(['role' => 'administrator'])` + `wp_set_current_user(...)`, then call `$adminPages->registerMenu()` and assert slugs), the `set_current_screen('{hook-suffix}')` pattern, and how the `$globalConfig` valid vs null cases are simulated (`new AdminPages(['fields' => [...]])` for valid, `new AdminPages()` / no-arg for null). These are the exact idioms your help-tab tests reuse. There is currently NO `add_help_tab` assertion in this suite — you author the first one.
- `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` — the free registry you consume. Read the full method list and confirm the slugs you use. This is also where a new `sectionUsage()` method would go IF you add one (see below).
- `site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` and `site/web/app/plugins/section-editor-kit/tests/DocsHelpTabsTest.php` — the free twin: the registrar shape and the test shape you mirror.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the canonical brand voice spec. Read `tone-by-context.docs`, `voice-signature`, and the full `terminology-bank.banned` list before writing any copy. This is authoritative; the abbreviated ban list in any brief is not.
- `docs-site/astro.config.mjs` — the Starlight `sidebar` slug source. Needed to (a) re-verify every slug you consume against the live sidebar (the spec's hard review trigger), and (b) decide the Section Usage target (below).

## The attach strategy: hook `load-{known-suffix}`

Register your registrar on `admin_menu` (so the screens exist). In its `register()` callback, `add_action('load-{suffix}', [$this, 'addXTab'])` for each screen suffix; each `load-` callback calls `get_current_screen()->add_help_tab([...])` via a shared private `addTab()` helper copied from the free registrar. This mirrors the codebase's established convention — `AdminPages.php` already gates enqueues on these exact literal screen ids.

Do NOT string-match `get_current_screen()->id` inside a single broad `current_screen` handler, and do NOT thread `add_submenu_page` return values through `AdminPages`. The known-literal `load-{suffix}` form is what the free registrar uses and what the rest of the premium plugin already relies on. (Unlike the free registrar, you have NO `current_screen`-hooked editor-tips tab — that is a free-only surface. All four premium tabs use `load-{suffix}`.)

The four attach points, each grounded against `AdminPages.php`:

| Screen | Screen-id suffix (`load-` target) | Registered | Docs target |
|---|---|---|---|
| Section Usage | `config-editor_page_sek-pro-section-usage` | always | see "Section Usage docs target" below |
| Mass Migration | `config-editor_page_sek-mass-migration` | always | `\SEK\DocsLinks::massMigration()` |
| Global Sections list | `config-editor_page_sek-global-sections` | only when `$globalConfig !== null` | `\SEK\DocsLinks::globalSections()` |
| Global Sections edit (hidden) | `admin_page_sek-global-sections-edit` | only when `$globalConfig !== null` | `\SEK\DocsLinks::globalSectionsAuthoring()` (the edit screen is where a global section is authored, so the authoring guide fits it; the list screen above uses the `globalSections()` concept overview) |

**The gated registration is load-bearing.** In `register()`, wire the Section Usage and Mass Migration `load-` hooks unconditionally, then — mirroring `AdminPages::registerMenu()`'s `if ($this->globalConfig === null) { return; }` — wire the two Global Sections `load-` hooks only when `$this->globalConfig !== null`. The two Global Sections screens only exist when `global.yaml` is valid, so registering their `load-` hooks unconditionally would attach listeners for screens that never appear. Gate the registration, do not rely on the screen never rendering. (The `config-editor_page_*` suffixes derive from the parent menu title `Config Editor`; they are grounded against source, but the evaluator's browser phase opens each Help dropdown as the live confirmation. If any suffix differs in-browser, use the actual one and record the correction as a deviation.)

Each `add_help_tab()` call passes an array with `id` (a unique slug, e.g. `sek-pro-docs-section-usage`), `title` (a short tab title via `Strings`), and `content` (the escaped HTML: the orienting `<p>` plus the `Full guide →` anchor). Build content exactly as the free registrar's `addTab()` does — `esc_html()` on the paragraph and label, `esc_url()` on the href (`'<a href="' . esc_url(\sek_docs_url(\SEK\DocsLinks::x())) . '" target="_blank" rel="noopener">' . esc_html(Strings::docsFullGuideLabel()) . '</a>'`, where `docsFullGuideLabel()` is the shared premium `Strings` method you add for the `Full guide →` label, mirroring the free registrar's method of the same name). Do not wrap the whole content markup in a single `esc_html()`.

## The Section Usage docs target (the one open decision)

`\SEK\DocsLinks` has methods for Mass Migration and Global Sections but NO `sectionUsage()` method — Section Usage is the one premium screen the registry does not already cover. Resolve it in this order:

1. Grep the live `docs-site/astro.config.mjs` sidebar for a page whose subject is section usage / where-is-this-section-used (e.g. a `schema-evolution/*`, `reference/*`, or `core-concepts/*` slug about usage indexing). If a dedicated, on-topic page exists, add a `public static function sectionUsage(): string` to the FREE `includes/DocsLinks.php` returning that verified slug (place it near `massMigration()`/`globalSections()`, matching the existing method + doc-comment style), and point the Section Usage tab at `\SEK\DocsLinks::sectionUsage()`. Record the new method and its verified slug in your handoff.
2. If NO dedicated usage page exists in the sidebar, do NOT invent a slug that will 404. Reuse the closest existing target: `\SEK\DocsLinks::massMigration()` — Section Usage feeds directly into mass-migration decisions and the plan names `schema-evolution/mass-migration` as the fallback ("Section Usage → `schema-evolution/mass-migration` or a usage doc"). Note in your handoff that no dedicated usage page existed and you reused `massMigration()`.

Either way, verify the final chosen slug resolves against the live sidebar and record the disposition in your Deviations section (adding a `DocsLinks` method, or reusing `massMigration()`, is the expected content of this decision — state which path you took and why).

## Help copy: the `docs` voice register, premium domain

All four premium screens are developer-facing config/admin screens, so they use the `docs` register from `voice.yaml`: most precise register, jargon when it points precisely, one short orienting paragraph, depth deferred to the link. Precise, grounded, no hype. This is the same register the four free admin tabs use (NOT the editor-facing onboarding/support register the free MetaBox tips tab uses).

Write every tab title and paragraph as a `Strings` method in the PREMIUM plugin's `section-editor-kit-pro` domain (`__('literal', self::DOMAIN)`). Each plugin owns its own help copy in its own domain — do not reach into the free `Strings` class. The `Full guide →` label can be one shared premium `Strings` method reused across the four tabs (the arrow glyph `→` is not an em dash and is fine).

Obey every ban in `voice.yaml`'s `terminology-bank.banned` (read the live list; it is longer than any summary). The load-bearing ones for this copy: no `component`, `block`, `solution`, `page builder`, `custom`, `content type` (say `post type`), `seamless`, `frictionless`, `effortless`, `easy`/`simple`/`powerful`/`robust` as claims, and **no em dashes ever** (U+2014; use colons, full stops, and parentheses instead). Use the preferred terminology: `section`, `section type`, `field`, `field type`, `config`, `post type`, `handle`, `global section`. The evaluator runs a confirmatory ban grep over your new premium strings, so a slip fails the task.

## Tests (PHPUnit — both suites via `make test`, premium suite is where these live)

Add a new `site/web/app/plugins/section-editor-kit-pro/tests/DocsHelpTabsTest.php` (`namespace SEKPro\Tests`, `extends \WP_UnitTestCase`, matching the sibling `AdminPagesTest` conventions). Two families of paired assertions per `negative-enqueue-assertion-discipline`:

1. **Per-screen present/absent (all four tabs).** For each screen: POSITIVE — construct the registrar (with a non-null `$globalConfig` so all four tabs are eligible), run its registration path, simulate the target screen (`set_current_screen('{suffix}')`), fire the `load-{suffix}` callback (invoke the registrar's callback directly against the simulated screen, or `do_action('load-{suffix}')` after wiring), and assert `get_current_screen()->get_help_tabs()` contains your tab id. NEGATIVE — simulate a non-target screen (e.g. `set_current_screen('dashboard')`), run the same path, assert your tab id is NOT present.

2. **The `global.yaml` gate pair (the load-bearing premium negative).** Construct the registrar with a VALID `$globalConfig` (`['fields' => [...]]`, matching `AdminPagesTest`'s valid-case shape) and assert the two Global Sections `load-` hooks ARE wired / their tabs register on their target screens. Then construct with `$globalConfig = null` (no-arg or explicit null) and assert the two Global Sections tabs do NOT register even when their target screen is simulated — the gate is what makes them conditional. Section Usage and Mass Migration must register in BOTH cases (they are unconditional). This pair is the premium analogue of the free config-gate test and is the highest-signal assertion in the task; a positive-only or gate-less set is a defect.

**`WP_UnitTestCase` does not reset `get_current_screen()` help-tab state between tests.** Help tabs accumulate on the shared screen object across tests. Reset to a clean screen in `setUp()` (or before each assertion) and/or remove your tab ids so a negative assertion measures this test's gate, not a tab leaked by a sibling test. Mirror the free `DocsHelpTabsTest`'s fresh-screen helper if it has one. Do not rely on framework isolation for screen state — it is not there.

Also assert the help strings use the `section-editor-kit-pro` (premium) text domain.

## Lessons to apply

Read these lesson detail files (under `.context/praxis/lessons/`) and internalise them; they are prescribed for this task.

- **`wp-cross-plugin-hook-contract`** — the premium plugin consumes the free `sek_docs_url()` helper and `\SEK\DocsLinks` registry directly, behind the existing `plugins_loaded` priority-10 (autoload-safety) / priority-20 (deactivation notice) version gate that ipd-1-1 armed by bumping `SEK_PRO_REQUIRES_SEK_VERSION` to `1.1.0`. Do NOT add a new guard, and do NOT consolidate or touch the deliberately-duplicated `version_compare` (consolidating re-introduces the autoload fatal). You call the free symbols fully-qualified; the gate is the existence guard.
- **`premium-suite-default-test`** — `make test` runs BOTH PHPUnit suites unconditionally. Your new tests live in the premium suite; confirm they actually run (the evaluator will `--testdox` them). Do not report a green free-suite count as the whole result.
- **`negative-enqueue-assertion-discipline`** — every screen-gated registration needs a paired positive AND negative (present on target, absent on a representative non-target). For the two Global Sections tabs the load-bearing negative is the `$globalConfig === null` case. `WP_UnitTestCase` does not reset the screen/help-tab globals between tests, so reset in `setUp()` or the negative false-passes on a leaked registration.

Baseline disciplines that also apply: `detector-must-not-contain-its-own-token` (any in-suite banned-token check encodes the em dash by codepoint `\u{2014}` / ripgrep `\x{2014}`, never the literal glyph), `test-failures-never-out-of-scope` (a red `make test` — even "baseline" — fails the task; fix it or escalate, never pass with caveats), `agent-git-discipline` (no `git commit`).

## Verifying `dist/` is untouched

Before you finish, confirm you changed no compiled asset: `git diff --stat -- '**/dist'` must be empty. If it shows anything, revert it.

## Output

Return a summary of what you implemented: the premium `DocsHelpTabs` class and how it wires (the four `load-{suffix}` hooks, which two are gated behind `$globalConfig !== null`, and the `DocsLinks` target each tab links to), the Section Usage docs-target decision (new `DocsLinks::sectionUsage()` with its verified slug, or reuse of `massMigration()` — state which and why), the premium help-copy `Strings` methods added and their register/voice compliance, the wiring change in `Bootstrap.php`, the paired per-screen and gate tests added, and confirmation `dist/` is unchanged. Record any divergence — a hook suffix that differed in-browser from the table, the Section Usage target decision, or any new `DocsLinks` method added — in the Deviations section of your handoff, using the format in `.context/praxis/templates/handoff/generator-result.md`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
