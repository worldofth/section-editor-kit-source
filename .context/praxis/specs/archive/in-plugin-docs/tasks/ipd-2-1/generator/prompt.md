# Generator: Free help-tab registrar + 4 admin Help tabs (ipd-2-1)

You are a generator implementing WordPress Help tabs on the four free Section Editor Kit (SEK) admin screens. This is the first content task of Phase 2 of the `in-plugin-docs` spec. Each Help tab orients the reader in one short paragraph and points onward to the completed docs-site with a `Full guide →` link, routed through the substrate ipd-1-1 built. Your deliverable is PHP-only: the React editor bundle is never touched, so `dist/` must stay byte-identical and no build runs.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What you build

1. A new free-plugin help-tab registrar class `includes/DocsHelpTabs.php` (namespace `SEK`). It registers one WordPress Help tab on each of four admin screens by hooking `load-{screen-suffix}` and calling `get_current_screen()->add_help_tab([...])` in the callback.
2. Hook wiring in `section-editor-kit.php` so the registrar runs on `admin_menu` (mirroring the existing `add_action('admin_menu', ...)` registrar wiring).
3. New help-copy methods in `includes/Strings.php` — one orienting paragraph plus a `Full guide →` label per tab, each `__('literal', self::DOMAIN)`.
4. PHPUnit coverage proving each tab registers on its target screen and is absent on a non-target screen.

## What you do NOT do

- Do NOT touch any file under `dist/`, any `.ts`/`.tsx` source, `build-profiles/`, or `vite.config.ts`. This feature is PHP-only; the acceptance gate diffs `dist/` and requires it unchanged.
- Do NOT add reference material to the tab copy. The editorial contract is orient-and-point: one short paragraph that says what the screen is and where to go for depth, then the `Full guide →` link. If a paragraph does more than orient-and-point, it belongs on the docs-site behind the link. (Spec Architecture Overview: "The unit test for any paragraph is whether it does more than orient-and-point; if it does, it belongs on the docs-site behind a link.")
- Do NOT hardcode a docs URL anywhere. Every link href is `sek_docs_url(\SEK\DocsLinks::someMethod())`. The domain literal must appear only at `SEK_DOCS_BASE_URL` (an acceptance criterion; the evaluator greps for stray URLs).
- Do NOT add a new `DocsLinks` method unless a screen genuinely needs a target the registry does not already expose — ipd-1-1 authored the full set (see Predecessor Output). If you do add one, verify its slug against `docs-site/astro.config.mjs` live and note it in your handoff.
- Do NOT run `git commit` (see `agent-git-discipline`). The orchestrator owns commits.

## Predecessor Output (ipd-1-1 — the substrate you consume)

ipd-1-1 shipped the doc-link substrate. Read the current state of these before using them, but the API surface is:

- Constant `SEK_DOCS_BASE_URL` — defined in `site/web/app/plugins/section-editor-kit/section-editor-kit.php` (value `http://localhost:4321/`, a deliberate placeholder; the trailing slash is load-bearing).
- Helper `sek_docs_url(string $path): string` — in `includes/helpers.php`, global namespace, `function_exists`-wrapped. Joins the base URL with `ltrim($path, '/')` and returns `apply_filters('sek_docs_url', $url, $path)`. `helpers.php` is already `require_once`d at bootstrap, so the function is available in every admin request.
- Registry class `\SEK\DocsLinks` — in `includes/DocsLinks.php`, autoloaded via the existing PSR-4 `SEK\` → `includes/` map. Every method is `public static function ...(): string` returning a docs-site path string (no domain). The methods ipd-1-1 shipped (verify against the live file before calling):
  - `sekYml()` → `defining-sections/sek-yml`
  - `configEditor()` → `defining-sections/config-editor`
  - `configAndYaml()` → `defining-sections/config-and-yaml`
  - `fieldTypes()` → `defining-sections/field-types`
  - `globalSectionsAuthoring()` → `defining-sections/global-sections-authoring`
  - `fieldTypesCatalogue()` → `reference/field-types-catalogue`
  - `configuration()` → `reference/configuration`
  - `editingValues()` → `editing/editing-values`
  - `historyAndClipboard()` → `editing/history-and-clipboard`
  - `livePreview()` → `editing/live-preview`
  - `lostValues()` → `editing/lost-values`
  - `composingPages()` → `editing/composing-pages`
  - `massMigration()` → `schema-evolution/mass-migration`
  - `globalSections()` → `core-concepts/global-sections`
  - `fieldTypeAnchor(string $type)` → `reference/field-types-catalogue/#{type}` (schema-stable per-field-type anchor; `fieldTypeAnchor('map')` → `reference/field-types-catalogue/#map`)

Read the current state of `includes/DocsLinks.php`, `includes/helpers.php`, and `section-editor-kit.php` before making changes — do not assume method names from this list; the live file wins. Pick the method whose slug best matches each screen's subject; the exact choice is your judgement (see the tab table below for suggested targets).

## Runtime-read list (read these live before editing — no static snapshots are staged)

All edit targets are canonical, stable project files. Read each with the Read tool at the start of your session; the live file is authoritative over any line number quoted here (line numbers are advisory and may have drifted). Re-locate each edit site by the structural marker named, not by the bare offset.

- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — locate the `add_action('admin_menu', [$adminPages, 'registerMenu']);` / `add_action('admin_menu', [$settings, 'registerMenu']);` block. This is the wiring precedent; your registrar is wired the same way. Note the bootstrap already constructs `$adminPages`, `$settings`, and the other services as top-level globals near the top of the file — construct and wire your `DocsHelpTabs` in the same place. Also read the `admin_enqueue_scripts` closure: it hardcodes the screen ids `toplevel_page_sek-config` and `config-editor_page_sek-config-content-types` for enqueue gating — these are the exact literals your `load-{suffix}` hooks use, and their presence here is your confirmation that the codebase already treats them as stable.
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — read `registerMenu()` (the `add_menu_page('sek-config', ...)`, the `add_submenu_page(..., 'sek-config-content-types', ...)`, and the hidden `add_submenu_page(null, ..., 'sek-config-edit', ...)`). The hidden edit page resolves to screen id `admin_page_sek-config-edit` (see `filterParentFile()` / `filterSubmenuFile()`, which already string-match exactly that id). This grounds three of your four attach points.
- `site/web/app/plugins/section-editor-kit/includes/Settings.php` — read `registerMenu()` and the `SETTINGS_PAGE = 'sek-config-settings'` const. The Google Maps settings submenu resolves to screen id `config-editor_page_sek-config-settings`. Also note `renderSectionDescription()` and the `SECTION_ID` — this is the Google Maps screen your fourth tab attaches to (ipd-2-2 will add an inline link to its description; you add the Help tab).
- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — read the class header (`private const DOMAIN = 'section-editor-kit';`) and several `public static function` methods (e.g. `menuEditorTitle()` returns `Config Editor` — this is why the submenu hook prefix is `config-editor_page_`). Add your help-copy methods in this class following the exact convention: `public static function xyz(): string { return __('literal', self::DOMAIN); }`. Escaping happens at the output call site, not here.
- `site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` — read the class header (`namespace SEK\Tests; class AdminPagesTest extends \WP_UnitTestCase`) and the tests that call `set_current_screen('admin_page_sek-config-edit')` and `set_current_screen('dashboard')`. This is the exact positive/negative screen-simulation pattern your help-tab tests mirror. You may add tests to a new `DocsHelpTabsTest.php` in the same directory (same namespace + base class) or extend an existing class; a new file keeps the concern isolated.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the canonical brand voice spec. Read `tone-by-context.docs`, `voice-signature`, and the full `terminology-bank.banned` list before writing any copy (see "Help copy: the `docs` voice register" below). This is authoritative; the abbreviated ban list some briefs carry is not.
- `docs-site/astro.config.mjs` — the Starlight `sidebar` slug source. Only needed if you add a new `DocsLinks` method; verify any new slug against it live.

## The attach strategy: hook `load-{known-suffix}`

Register your registrar on `admin_menu` (so the screens exist). In its callback, `add_action('load-{suffix}', ...)` for each of the four screen suffixes; each `load-` callback calls `get_current_screen()->add_help_tab([...])`. This mirrors the codebase's established convention — the `admin_enqueue_scripts` closure already gates on the literal ids `toplevel_page_sek-config` and `config-editor_page_sek-config-content-types`, and the premium plugin hooks the `config-editor_page_*` family the same way.

Do NOT string-match `get_current_screen()->id` inside a single broad `current_screen`/`admin_head` callback, and do NOT try to capture `add_submenu_page` return values by threading them through `AdminPages`/`Settings` — the known-literal `load-{suffix}` form is simpler, self-contained in `DocsHelpTabs`, and consistent with how the rest of the codebase gates on these screens.

The four attach points, each grounded against source:

| Screen | Screen-id suffix (`load-` target) | Suggested docs target |
|---|---|---|
| Sections list | `toplevel_page_sek-config` | `DocsLinks::sekYml()` or `configAndYaml()` |
| Post Types list | `config-editor_page_sek-config-content-types` | `DocsLinks::fieldTypes()` or `configEditor()` |
| Config Edit (hidden) | `admin_page_sek-config-edit` | `DocsLinks::configEditor()` or `configuration()` |
| Google Maps settings | `config-editor_page_sek-config-settings` | `DocsLinks::fieldTypeAnchor('map')` |

**The `config-editor_page_*` suffixes are derived from the parent menu title (`Config Editor` → `config-editor`).** They are grounded against source (the enqueue closure and premium both rely on the same family), but confirm each resolves in-browser before trusting a test assertion on it — the evaluator's browser phase opens each Help dropdown, which is the live confirmation. If any suffix differs from the table at runtime, use the actual one and record the correction as a deviation in your handoff.

Each `add_help_tab()` call passes an array with at least `id` (a unique slug, e.g. `sek-docs-sections`), `title` (a short tab title string via `Strings`, e.g. `Documentation`), and `content` (the escaped HTML: the orienting `<p>` plus the `Full guide →` anchor). Build the content with `esc_html()` on the paragraph and label and `esc_url()` on the href — the anchor is `'<a href="' . esc_url(sek_docs_url(\SEK\DocsLinks::x())) . '" target="_blank" rel="noopener">' . esc_html(Strings::fullGuideLabel()) . '</a>'`. Do not wrap the whole content markup in a single `esc_html()` (that would escape the anchor tags into visible text).

## Help copy: the `docs` voice register

All four tabs are developer-facing config screens, so they use the `docs` register from `voice.yaml`: "most precise register; jargon when it points precisely; the three-beat in full; depth deferred to links." For a Help tab that means one short orienting paragraph — what this screen is, what you do here, where the full guide lives — then the `Full guide →` link. Precise, grounded, no hype.

Obey every ban in `voice.yaml`'s `terminology-bank.banned` (read the live list; it is longer than the spec's summary). The load-bearing ones for this copy: no `component`, `block`, `solution`, `page builder`, `custom`, `content type` (say `post type`), `seamless`, `frictionless`, `effortless`, `easy`/`simple`/`powerful`/`robust` as claims, and **no em dashes ever** (U+2014 — the render uses colons, full stops, and parentheses instead). Use the preferred terminology: `section`, `section type`, `field`, `field type`, `config`, `post type`, `handle`, `global section`. The evaluator runs a confirmatory ban grep over your new strings, so a slip fails the task.

Write the tab titles and paragraphs as `Strings` methods in the free plugin's `section-editor-kit` domain. The `Full guide →` label can be one shared `Strings` method reused across tabs (the arrow glyph `→` is not an em dash and is fine).

## Tests (PHPUnit — both suites via `make test`)

Add tests (new `tests/DocsHelpTabsTest.php`, `namespace SEK\Tests`, `extends \WP_UnitTestCase`, matching the sibling conventions). For each of the four screens, assert a PAIRED positive and negative case per the `negative-enqueue-assertion-discipline` lesson:

- POSITIVE: simulate the target screen (`set_current_screen('{suffix}')`), fire the registrar's `load-{suffix}` path (trigger `do_action('load-{suffix}')` after the registrar is wired, or invoke the registrar callback directly against the simulated screen), then assert `get_current_screen()->get_help_tabs()` contains your tab id.
- NEGATIVE: simulate a non-target screen (e.g. `set_current_screen('dashboard')`), run the same registration path, and assert your tab id is NOT present. The negative case is the load-bearing one: it is the only assertion that proves the screen-gate actually gates. A registrar that degrades to "add the tab on every screen" passes every positive assertion while leaking the tab everywhere.

**`WP_UnitTestCase` does not reset `get_current_screen()` help-tab state between tests.** Help tabs accumulate on the shared screen object across tests in a run. In `setUp()` (or before each assertion), reset to a clean screen and/or remove your tab ids so a negative assertion measures this test's gate, not a tab leaked by an earlier test. Do not rely on framework isolation for screen state — it is not there.

Also assert the help strings use the `section-editor-kit` text domain (the free domain), matching how sibling string tests check domains if any exist.

## Lessons to apply

Read these lesson detail files (under `.context/praxis/lessons/`) and internalise them; they are prescribed for this task.

- **`negative-enqueue-assertion-discipline`** — every screen-gated registration needs a paired positive AND negative assertion (present on target, absent on a representative non-target). The negative case is the only one that exercises the gate. `WP_UnitTestCase` does not reset the screen/help-tab globals between tests, so reset in `setUp()` or the negative assertion false-passes on a leaked registration from a sibling test.
- **`detector-must-not-contain-its-own-token`** — this applies to any voice-ban test/grep you write: encode the em dash (and any banned literal) by its codepoint U+2014 (`\u{2014}` in a PHP double-quoted string, `\x{2014}` in a ripgrep pattern), never the literal glyph, or the detector reintroduces the banned character into the tree and self-passes. (The primary voice grep is the evaluator's, but if you add any in-suite banned-token assertion, apply the escape.)

Baseline disciplines that also apply: `premium-suite-default-test` (`make test` runs BOTH suites unconditionally), `test-failures-never-out-of-scope` (a red `make test` — even "baseline" — fails the task; fix it or escalate, never pass with caveats), `agent-git-discipline` (no `git commit`).

## Verifying `dist/` is untouched

Before you finish, confirm you changed no compiled asset: `git diff --stat -- '**/dist'` must be empty. If it shows anything, revert it.

## Output

Return a summary of what you implemented: the `DocsHelpTabs` class and how it wires (the four `load-{suffix}` hooks and the `DocsLinks` target each tab links to), the help-copy `Strings` methods added and their register/voice compliance, the wiring change in `section-editor-kit.php`, the paired positive/negative tests added, and confirmation `dist/` is unchanged. Record any divergence — especially a hook suffix that differed in-browser from the table, or any new `DocsLinks` method added — in the Deviations section of your handoff, using the format in `.context/praxis/templates/handoff/generator-result.md`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
