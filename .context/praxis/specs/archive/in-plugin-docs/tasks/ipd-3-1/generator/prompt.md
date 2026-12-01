# Generator: Editor MetaBox tips Help tab gated on hasConfig() (ipd-3-1)

You are a generator implementing an editor-facing "tips" WordPress Help tab on SEK-configured post-edit screens. This is the single task of Phase 3 of the `in-plugin-docs` spec. Unlike the four admin Help tabs (Phase 2), this tab is aimed at the person *editing a page*, not the developer configuring the plugin: it carries a short, curated set of editing tips, each pointing onward to the matching `editing/*` docs page with a `Full guide →` link routed through the ipd-1-1 substrate. It appears only on post types that have a SEK config (gated via `MetaBox::hasConfig()`), and must be absent everywhere else. Your deliverable is PHP-only: the React editor bundle is never touched, so `dist/` must stay byte-identical and no build runs.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What you build

1. An extension to the existing free-plugin help-tab registrar `includes/DocsHelpTabs.php` (namespace `SEK`, created in ipd-2-1). Add a `current_screen`-hooked callback that registers ONE editor-tips Help tab, gated on `$screen->base === 'post' && $metaBox->hasConfig($screen->post_type)`. Post-edit screens have no fixed `load-{suffix}` hook (their screen id is the post-type slug), which is why this tab hooks `current_screen` rather than a `load-{suffix}` like the four admin tabs.
2. A constructor on `DocsHelpTabs` accepting the `MetaBox` instance (the class is currently zero-argument), and a one-line wiring change in `section-editor-kit.php` to pass `$metaBox` when the registrar is constructed. The `current_screen` action is added inside the existing `register()` method (which runs on `admin_menu`, before `current_screen` fires).
3. New help-copy methods in `includes/Strings.php` for the tips tab — a distinct tab title plus the curated tips content — in the `onboarding`/`support`/`handover` voice register, each `__('literal', self::DOMAIN)`.
4. PHPUnit coverage proving the tips tab is present on a SEK-configured post-edit screen AND absent on a non-configured post type (and absent on a non-`post`-base screen), using a controllable `MetaBox` config.

## What you do NOT do

- Do NOT touch any file under `dist/`, any `.ts`/`.tsx` source, `build-profiles/`, or `vite.config.ts`. This feature is PHP-only; the acceptance gate diffs `dist/` and requires it unchanged.
- Do NOT write an exhaustive editing manual into the tab. The editorial contract is orient-and-point: a short curated set of tips (saving a section half-finished, recovering Inactive Fields, undo/redo, source view, the section clipboard), each one a sentence or two that says what the capability is and links to the full guide. If a tip becomes reference-grade, trim it and let the `Full guide →` link carry the depth. (Spec: "a short curated set of editor tips ... rather than an exhaustive manual.")
- Do NOT hardcode a docs URL anywhere. Every link href is `sek_docs_url(\SEK\DocsLinks::someMethod())`. The domain literal must appear only at `SEK_DOCS_BASE_URL` (an acceptance criterion; the evaluator greps for stray URLs).
- Do NOT reach for `manage_options` or any capability gate. The tab's visibility is governed solely by `hasConfig()` on the current post type; capability is the post type's own edit capability, which WordPress already enforces by the time a post-edit screen renders. Do not add a `current_user_can()` check.
- Do NOT add a new `DocsLinks` method unless a tip genuinely needs a target the registry does not already expose — ipd-1-1 authored the full `editing/*` set (see Predecessor Output). If you do add one, verify its slug against `docs-site/astro.config.mjs` live and note it in your handoff.
- Do NOT run `git commit` (see `agent-git-discipline`). The orchestrator owns commits.

## Predecessor Output (what you consume and extend)

This task's formal dependency is ipd-1-1 (the substrate). Its real integration surface is three things ipd-1-1 and ipd-2-1 already shipped, plus the existing `MetaBox` gate. Read the current state of each live file before editing — line numbers below are advisory and may have drifted; re-locate by the structural marker named.

**The substrate (ipd-1-1).** `sek_docs_url(string $path): string` — in `includes/helpers.php`, global namespace, `function_exists`-wrapped, already required at bootstrap. `\SEK\DocsLinks` — in `includes/DocsLinks.php`, autoloaded, every method `public static function ...(): string` returning a docs path (no domain). The `editing/*` methods the tips tab links to (verify against the live file before calling):

- `editingValues()` → `editing/editing-values`
- `historyAndClipboard()` → `editing/history-and-clipboard`
- `livePreview()` → `editing/live-preview`
- `lostValues()` → `editing/lost-values`
- `composingPages()` → `editing/composing-pages`

Map each curated tip to the method whose slug best matches its subject (recovering Inactive Fields → `lostValues()`; undo/redo, source view, and the section clipboard → `historyAndClipboard()` — the `editing/history-and-clipboard` page covers all three, so source view links there; saving half-finished and live preview → `livePreview()` or `editingValues()`; composing a page → `composingPages()`). The exact mapping is your judgement; pick the slug that fits, and do not invent new ones if an existing method fits.

**The registrar (ipd-2-1).** `includes/DocsHelpTabs.php` is a zero-dependency class with a `register(): void` method hooked on `admin_menu`. Inside `register()` it wires four `load-{suffix}` actions, each callback delegating to a private `addTab(string $id, string $paragraph, string $docsPath): void` helper that fetches `get_current_screen()`, null-guards, builds `<p>` + a `Full guide →` anchor (with `esc_html()` on text and `esc_url()` on the href), and calls `$screen->add_help_tab([...])`. Your editor-tips tab is the FIRST to need `current_screen` and the FIRST whose content carries more than one link, so:
  - Add the `current_screen` listener inside `register()` alongside the four `load-{suffix}` actions: `add_action('current_screen', [$this, 'addEditorTipsTab']);` (name your callback as you see fit).
  - Do NOT force the multi-tip content through the single-paragraph `addTab()`. Write a dedicated content builder (a new private method) that assembles the curated tips — each tip's text `esc_html()`'d and each `Full guide →` href `esc_url(sek_docs_url(DocsLinks::x()))`'d at the output site — then calls `$screen->add_help_tab([...])`. Do not wrap the whole content markup in a single `esc_html()` (that renders the anchor tags as visible text).
  - The `addEditorTipsTab` callback receives the `$screen` as its argument; gate FIRST (`if ($screen->base !== 'post' || !$this->metaBox->hasConfig($screen->post_type)) { return; }`) and only then add the tab.

**The gate (`MetaBox::hasConfig()`).** `includes/MetaBox.php` exposes `public function hasConfig(string $post_type): bool` — it returns whether the given post type resolves to a SEK config. This is the SAME single gate reused by the block-editor takeover and the asset-enqueue closure. Read it live to confirm the signature. `getConfig()` is private; `hasConfig()` is the only external accessor you need.

**The `$metaBox` wiring precedent.** In `section-editor-kit.php`, `$metaBox` is constructed as a top-level global (around `new \SEK\MetaBox($configLoader, $postMeta);`) BEFORE `DocsHelpTabs` is constructed, so it is in scope where you wire the registrar. The `admin_enqueue_scripts` closure already gates with the exact shape your tab needs — `if ($screen->base !== 'post') return;` then `if (!$metaBox->hasConfig($postType)) return;` — mirror it. Change the `DocsHelpTabs` construction site from `new \SEK\DocsHelpTabs()` to `new \SEK\DocsHelpTabs($metaBox)`; the existing `add_action('admin_menu', [$docsHelpTabs, 'register']);` wiring is unchanged (registering the `current_screen` listener during `admin_menu` is correct — `admin_menu` fires before `current_screen` on every admin request, including post-edit screens).

## Runtime-read list (read these live before editing — no static snapshots are staged)

All edit targets are canonical, stable project files. Read each with the Read tool at the start of your session; the live file is authoritative over any line number quoted here. Re-locate each edit site by the structural marker named, not by the bare offset.

- `site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` — the class you extend. Read the whole file: the `register()` method (where you add the `current_screen` action), the four existing `load-{suffix}` callbacks, and the private `addTab()` helper (the escaping shape your new content builder mirrors). Add a constructor `__construct(MetaBox $metaBox)` storing `$this->metaBox`, and a typed property. Follow the class's existing PHP style (declared property visibility, type hints).
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — locate the `$metaBox = new \SEK\MetaBox(...)` construction and the `$docsHelpTabs = new \SEK\DocsHelpTabs()` construction + its `add_action('admin_menu', [$docsHelpTabs, 'register']);` wiring. Confirm `$metaBox` precedes `$docsHelpTabs`; change the construction to pass `$metaBox`. Also read the `admin_enqueue_scripts` closure — its `$screen->base !== 'post'` + `$metaBox->hasConfig($postType)` gate is the precedent your tab mirrors.
- `site/web/app/plugins/section-editor-kit/includes/MetaBox.php` — confirm `hasConfig(string $post_type): bool`. This is the gate; read it so your gate call matches the real signature.
- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — read the class header (`private const DOMAIN = 'section-editor-kit';`) and the ipd-2-1 help-copy block (the `docsHelpTabTitle()`, `docsFullGuideLabel()`, and `docs{Screen}TabContent()` methods). Add your tips methods following the same `public static function xyz(): string { return __('literal', self::DOMAIN); }` convention. You may reuse `docsFullGuideLabel()` for the per-tip links. Add a DISTINCT tab title method (the editor tab is not the developer `Documentation` tab — give it an editor-facing title in the onboarding/support register, e.g. an "Editing tips"-style label; final wording is your judgement against the register).
- `site/web/app/plugins/section-editor-kit/tests/DocsHelpTabsTest.php` — the ipd-2-1 test file (`namespace SEK\Tests; class DocsHelpTabsTest extends \WP_UnitTestCase`). Read its `setUp()`/`tearDown()`, the `freshScreen(string $id)` helper (it does `set_current_screen($id); $screen->remove_help_tabs();` to defeat WP's process-wide screen cache), the `helpTabIds()`/`findTab()` helpers, and the paired positive/negative admin-tab tests. Your new tips tests live in this same file and mirror these helpers — but they additionally need a `MetaBox` with a controllable config (see the tests section below).
- `site/web/app/plugins/section-editor-kit/tests/MetaBoxTest.php` — read its `setUp()`: it builds an isolated temp theme dir (`sys_get_temp_dir() . '/sek_..._' . uniqid()`), writes a `.sek.yml` plus per-type YAML (`post-types/page.yaml`) to make `page` configured, and constructs a `ConfigLoader`/`MetaBox` against that dir. This is the pattern your negative case REQUIRES — see the tests section. Copy its temp-theme construction faithfully (including teardown cleanup).
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the canonical brand voice spec. Read `tone-by-context.onboarding`, `tone-by-context.support`, `tone-by-context.handover`, `voice-signature`, and the full `terminology-bank.banned` list before writing any copy (see "Help copy" below). This is authoritative; any abbreviated ban list is not.
- `docs-site/astro.config.mjs` — the Starlight `sidebar` slug source. Only needed if you add a new `DocsLinks` method; verify any new slug against it live. (You should not need to — the `editing/*` set already exists.)

## Help copy: the onboarding / support / handover voice register

This tab addresses the content editor mid-task, not the developer configuring the plugin. Read `voice.yaml`'s `tone-by-context.onboarding`, `.support`, and `.handover` registers and write in that voice: warmer and more direct than the `docs` register, second-person, reassuring where a tip is about recovery ("if you save a section half-finished, your values are kept"), still grounded and specific, still orient-and-point. Each tip is a short sentence or two plus its `Full guide →` link.

Obey every ban in `voice.yaml`'s `terminology-bank.banned` (read the live list; it is longer than the spec's summary). The load-bearing ones: no `component`, `block`, `solution`, `page builder`, `custom`, `content type` (say `post type`), `seamless`, `frictionless`, `effortless`, `easy`/`simple`/`powerful`/`robust` as claims, and **no em dashes ever** (U+2014 — use colons, full stops, and parentheses instead). Use the preferred terminology: `section`, `section type`, `field`, `field type`, `config`, `post type`, `handle`, `global section`, `Inactive Fields`. The evaluator runs a confirmatory ban grep over your new strings, so a slip fails the task. The `→` glyph in `Full guide →` is not an em dash and is fine.

Write the tab title and tips content as `Strings` methods in the free plugin's `section-editor-kit` domain. Whether the curated tips are one method returning assembled copy, or several small methods composed in the content builder, is your judgement; keep each `__()` literal a self-contained translatable unit.

## Tests (PHPUnit — both suites via `make test`)

Add the tips-tab tests to `tests/DocsHelpTabsTest.php`. The existing admin-tab tests construct `DocsHelpTabs` with no arguments; your constructor change means those construction sites now need a `MetaBox`. Update the shared `setUp()` (or the construction in each test) to pass a `MetaBox`, keeping the four existing admin-tab tests green.

Assert a PAIRED positive and negative case per the `negative-enqueue-assertion-discipline` lesson:

- **POSITIVE**: a SEK-configured post-edit screen. Build a `MetaBox` whose config makes a real post type (use `page`) configured — mirror `MetaBoxTest::setUp()`'s temp-theme-dir approach (isolated dir, `.sek.yml` + `post-types/page.yaml`, construct `ConfigLoader`/`MetaBox` against it). Simulate the post-edit screen (`set_current_screen('page')` yields `$screen->base === 'post'` and `$screen->post_type === 'page'`), fire the `current_screen` path (`$this->docsHelpTabs->register()` then `do_action('current_screen', $screen)`, or invoke the callback directly against the simulated screen), then assert `get_current_screen()->get_help_tabs()` contains your tips-tab id.
- **NEGATIVE (non-configured post type)**: the load-bearing case. Build a `MetaBox` whose config does NOT configure the target type — an isolated temp theme dir with **NO `main.yaml`** (a bare `.sek.yml` and no per-type YAML for that type), so `hasConfig('post')` is genuinely false. **This is why the temp-theme-dir pattern is mandatory: the real Docker themes ship `main.yaml`, which is a catch-all that makes `hasConfig()` return true for every post type — there is no genuinely non-configured post type against the shipped fixtures.** Simulate the `post` post-edit screen, run the same registration path, and assert your tips-tab id is NOT present.
- **NEGATIVE (non-post-base screen)**: also prove the `$screen->base === 'post'` half of the gate. Simulate a non-post screen (e.g. `dashboard`) with a configured `MetaBox`, run the path, and assert the tips tab is absent. (This catches a gate that checks only `hasConfig()` and forgets the base check, which would leak the editor tab onto list tables.)

**`WP_UnitTestCase` does not reset `get_current_screen()` help-tab state between tests.** Help tabs accumulate on the shared, process-wide-cached screen object across tests in a run. Use the existing `freshScreen()` helper (or its `set_current_screen(...) + remove_help_tabs()` shape) so a negative assertion measures this test's gate, not a tab leaked by an earlier test. Clean up the temp theme dirs in `tearDown()` as `MetaBoxTest` does.

Confirm the tips-tab links resolve through the substrate: at least one test should assert the tab content contains `sek_docs_url(\SEK\DocsLinks::x())` for a representative `editing/*` target (mirror the ipd-2-1 `findTab()` + `assertStringContainsString` content test).

## Lessons to apply

Read these lesson detail files (under `.context/praxis/lessons/`) and internalise them; they are prescribed for this task.

- **`negative-enqueue-assertion-discipline`** — every screen-gated registration needs a paired positive AND negative assertion. Here the negative is doubly load-bearing: it must prove BOTH halves of the gate (non-configured post type absent, AND non-`post`-base screen absent). The non-configured negative is only real against a temp theme with no `main.yaml` catch-all. `WP_UnitTestCase` does not reset the screen/help-tab globals between tests, so reset per test or the negative false-passes on a leaked registration.
- **`config-enablement`** — the enablement coordinate must resolve to a real runtime handle. For the browser gate (the evaluator's job) the configured coordinate is `page` (reachable at `post-new.php?post_type=page`), which the shipped theme's config makes SEK-configured; for the unit tests the coordinate is the temp-theme-dir config you build. Do not assume a flag "will be there" — construct the config the assertion depends on.

Baseline disciplines that also apply: `premium-suite-default-test` (`make test` runs BOTH suites unconditionally), `test-failures-never-out-of-scope` (a red `make test` — even "baseline" — fails the task; fix it or escalate, never pass with caveats), `agent-git-discipline` (no `git commit`), and `detector-must-not-contain-its-own-token` (if you add any in-suite banned-token assertion, encode the em dash by codepoint `\u{2014}` / `\x{2014}`, never the literal glyph).

## Verifying `dist/` is untouched

Before you finish, confirm you changed no compiled asset: `git diff --stat -- '**/dist'` must be empty. If it shows anything, revert it.

## Output

Return a summary of what you implemented: the `DocsHelpTabs` constructor change and the `current_screen` gate (`base === 'post' && hasConfig()`), the tips-tab content builder and which `editing/*` `DocsLinks` target each curated tip links to, the help-copy `Strings` methods added and their register/voice compliance, the one-line wiring change in `section-editor-kit.php`, the paired positive/negative tests (configured post type present; non-configured post type absent via the temp-theme-dir; non-post-base screen absent) and how the four existing admin-tab tests were kept green after the constructor change, and confirmation `dist/` is unchanged. Record any divergence — especially a different gate shape, a `DocsLinks` method added, or a tips-tab content structure that departed from the plan — in the Deviations section of your handoff, using the format in `.context/praxis/templates/handoff/generator-result.md`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
