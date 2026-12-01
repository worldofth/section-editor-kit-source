# Generator: Help & Resources hub submenu (ipd-5-1)

You are a generator implementing a new "Help & Resources" hub admin page in the FREE Section Editor Kit (SEK) plugin. This is the single implementation task of Phase 5 of the `in-plugin-docs` spec, and the last content phase. The hub is a front-door landing page under the existing "Config Editor" menu: a set of grouped `Full guide →` link-outs into the completed docs-site, plus the same curated editor-tips list that ipd-3-1 put in the MetaBox Help tab. Your deliverable is PHP-only: the React editor bundle is never touched, so `dist/` must stay byte-identical and no build runs.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What you build

1. A new visible submenu page in `site/web/app/plugins/section-editor-kit/includes/AdminPages.php`: an `add_submenu_page('sek-config', ..., 'manage_options', 'sek-help-resources', [$this, 'renderHelpResourcesPage'])` inside `registerMenu()`, registered alongside the existing visible submenus (Sections, Content Types), plus a new `renderHelpResourcesPage(): void` method that echoes the page.
2. New help-copy methods in `site/web/app/plugins/section-editor-kit/includes/Strings.php` for the hub — page title, group headings, and intro copy — each `__('literal', self::DOMAIN)` in the FREE domain `section-editor-kit`.
3. A shared editor-tips source: factor the five curated tips out of the private `$tips` array inside `DocsHelpTabs::buildEditorTipsContent()` into one shared static method that BOTH that method and the hub render call (see "The shared editor-tips list" below). This is the load-bearing structural decision of the task.
4. PHPUnit coverage in the FREE suite proving the `sek-help-resources` submenu registers under `sek-config`, and that `renderHelpResourcesPage()` emits the expected `sek_docs_url(...)`-built link-outs and the editor-tips list.

## What you do NOT do

- Do NOT touch any file under `dist/`, any `.ts`/`.tsx` source, `build-profiles/`, or `vite.config.ts`. This feature is PHP-only; the acceptance gate diffs `dist/` and requires it unchanged.
- Do NOT add a Help tab to the hub page itself. The hub's own screen suffix (`config-editor_page_sek-help-resources`) gets NO `load-{suffix}` capture and NO `add_help_tab()` call — the hub IS the help surface, so a Help tab on it would be redundant. You add only the `add_submenu_page` registration and the render callback. (Plan gotcha.)
- Do NOT hardcode a docs URL anywhere. Every link href is `sek_docs_url(DocsLinks::someMethod())`. The domain literal must appear only at `SEK_DOCS_BASE_URL` in `section-editor-kit.php` (an acceptance criterion; the evaluator greps for stray URLs and expects exactly that one production hit).
- Do NOT copy-paste the editor-tips list into the hub. The five tips already live in `DocsHelpTabs`; duplicating them creates two lists that silently drift the next time either is edited (`handoff-runtime-read`). Factor once, consume twice (see below).
- Do NOT add reference material to the hub copy. The editorial contract is orient-and-point: short group headings and intro lines that say what each area is and where to go for depth, then the links. If a paragraph does more than orient-and-point, it belongs on the docs-site behind the link. (Spec Architecture Overview.)
- Do NOT invent a new `DocsLinks` method. Every free-surface docs target the hub links to already exists in the registry (ipd-1-1). If you believe a target is genuinely missing, verify against the live sidebar and record it as a deviation rather than guessing a slug.
- Do NOT run `git commit` (`agent-git-discipline`). The orchestrator owns commits.

## Predecessor Output (what you consume and mirror)

Three completed predecessors feed this task; all passed clean on iteration 1. Line numbers below are advisory — re-locate every edit site by its structural marker, and re-read the live files before editing (`handoff-runtime-read`).

**ipd-1-1** shipped the doc-link substrate in the FREE plugin. The API surface, verified against the live `includes/DocsLinks.php`:
- Helper `sek_docs_url(string $path): string` — global namespace, in `includes/helpers.php`, `function_exists`-wrapped; joins `SEK_DOCS_BASE_URL` with `ltrim($path, '/')` and returns `apply_filters('sek_docs_url', $url, $path)`. Called bare (`sek_docs_url(...)`) from `AdminPages.php` (it is `namespace SEK;`).
- Registry class `\SEK\DocsLinks` — every method is `public static function ...(): string` returning a docs-site path string (no domain). Called bare (`DocsLinks::x()`) from `namespace SEK;` files. The full free-surface method set (verify against the live file before calling):
  - `sekYml()` → `defining-sections/sek-yml`
  - `configEditor()` → `defining-sections/config-editor`
  - `configAndYaml()` → `defining-sections/config-and-yaml`
  - `fieldTypes()` → `defining-sections/field-types`
  - `fieldTypesCatalogue()` → `reference/field-types-catalogue`
  - `configuration()` → `reference/configuration`
  - `editingValues()` → `editing/editing-values`
  - `historyAndClipboard()` → `editing/history-and-clipboard`
  - `livePreview()` → `editing/live-preview`
  - `lostValues()` → `editing/lost-values`
  - `composingPages()` → `editing/composing-pages`
  - `fieldTypeAnchor(string $type)` → `reference/field-types-catalogue/#{type}`
  - (The registry also has `massMigration()`, `globalSections()`, `globalSectionsAuthoring()` — these are PREMIUM-surface targets. Do NOT link the free hub to them; the hub orients on the free plugin's surfaces.)

**ipd-2-1** shipped the free registrar `includes/DocsHelpTabs.php` (namespace `SEK`) with the shared `addTab()` content-building shape and `Strings::docsFullGuideLabel()` (the shared `Full guide →` label, `__('Full guide →', self::DOMAIN)`). Reuse `Strings::docsFullGuideLabel()` for every hub link label — do not add a second one. (The arrow glyph `→` is not an em dash and is fine.)

**ipd-2-2** added the two inline "Learn more" links and edited `AdminPages.php` echo sites; **ipd-3-1** added the MetaBox editor-tips Help tab. Both touched files you edit, so line numbers have drifted — the live file wins.

## Runtime-read list (read these live before editing — no static snapshots are staged)

All edit targets are canonical, stable project files. Read each with the Read tool at the start of your session; the live file is authoritative over any line number quoted here. Re-locate each edit site by the structural marker named, not by the bare offset.

- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — read `registerMenu()` (currently near line 40) to see the existing `add_menu_page('sek-config', ...)` + the two visible `add_submenu_page('sek-config', ...)` calls (Sections, Content Types) and the hidden null-parent edit page, and to place your `sek-help-resources` submenu among the visible ones (after Content Types, before the hidden edit page, so it reads as the third visible item). Read `renderContentTypesPage()` (currently near line 208) as the render-method shape to mirror: the `if (!current_user_can('manage_options')) { wp_die(...); }` guard, the `<div class="wrap">` wrapper, the `<h1 class="wp-heading-inline">` heading, and `echo` with `esc_html()`/`esc_url()` at the output site. Your `renderHelpResourcesPage()` follows that shell but its body is pure link-outs plus the tips list — no `handleAction()`, no `isConfigured()` gate, no list-table.
- `site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` — read `buildEditorTipsContent()` (currently near line 132) and its private `$tips` array (currently lines 134-140). This is the list you factor into a shared method (see below). Read the class docblock and `addTab()` too so your factoring matches the existing escaping and doc-comment conventions.
- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — read the class header (`private const DOMAIN = 'section-editor-kit';`), the shipped `docsFullGuideLabel()`, the ipd-3-1 `docsEditorTip*()` methods (near line 609-660) whose exact copy you must NOT change, and several existing `public static function` methods so your new hub methods match the convention: `public static function xyz(): string { return __('literal', self::DOMAIN); }`. Escaping happens at the output call site, not here.
- `site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` — the registry you consume. Read the full method list and confirm the slugs you use.
- `site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` — read the class header (`namespace SEK\Tests; ... extends \WP_UnitTestCase`), its `setUp()`/`tearDown()`, and the menu-registration test idioms (create an administrator via `self::factory()->user->create(['role' => 'administrator'])` + `wp_set_current_user(...)`, call `$adminPages->registerMenu()`, assert on the `$submenu`/`$menu` globals or the registered slugs). These are the idioms your submenu-registration test reuses. Also read `tests/DocsHelpTabsTest.php` to confirm the shared-tips factoring keeps its existing assertions green.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — the canonical brand voice spec. Read `tone-by-context.docs`, `tone-by-context.onboarding`/`support`, `voice-signature`, and the full `terminology-bank.banned` list before writing any copy. This is authoritative; the abbreviated ban list below is not.
- `docs-site/astro.config.mjs` — the Starlight `sidebar` slug source. Re-verify every slug you consume against the live sidebar (the spec's hard review trigger).

Also read, before touching the tips list, ipd-3-1's generator-result handoff at `.context/praxis/specs/in-plugin-docs/tasks/ipd-3-1/handoffs/generator-result-1.md` — it names the five tips and their `DocsLinks` targets. Name it in your process-reflection's `predecessor_reads:` field (`handoff-runtime-read` audit-trail expectation).

## The shared editor-tips list (the load-bearing structural decision)

ipd-3-1 curated exactly five editor tips, each paired with a `DocsLinks` target, currently held in a private `$tips` array inside `DocsHelpTabs::buildEditorTipsContent()`. The five pairs, verbatim from ipd-3-1's generator-result (confirm against the live file before relying on them):

```php
[Strings::docsEditorTipSavingHalfFinished(), DocsLinks::editingValues()],
[Strings::docsEditorTipInactiveFields(),     DocsLinks::lostValues()],
[Strings::docsEditorTipUndoRedo(),           DocsLinks::historyAndClipboard()],
[Strings::docsEditorTipSourceView(),         DocsLinks::historyAndClipboard()],
[Strings::docsEditorTipSectionClipboard(),   DocsLinks::historyAndClipboard()],
```

The hub must surface this same list. Per `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` this is an N=2 cross-callsite reuse. It is borderline by the lesson's framework, but the content is a curated list two surfaces must stay identical on — the exact failure mode `handoff-runtime-read` (weight 5) describes — so factor it once rather than inline it twice:

- Extract the pairs into a single shared **static** method on `DocsHelpTabs`, e.g. `public static function editorTips(): array` returning the array of `[string $tip, string $docsPath]` pairs (each `$tip` a `Strings::docsEditorTip*()` string, each `$docsPath` a `DocsLinks::*()` path string).
- Rewrite `buildEditorTipsContent()` to iterate `self::editorTips()` instead of its own inline array — its rendered output must be byte-identical to today's (the existing `DocsHelpTabsTest` assertions and the live MetaBox tab must not regress).
- The hub's `renderHelpResourcesPage()` iterates the same `DocsHelpTabs::editorTips()` and renders each tip as a `<p>` with an `esc_html($tip)` line and an `esc_url(sek_docs_url($docsPath))` `Full guide →` anchor, exactly mirroring `buildEditorTipsContent()`'s per-tip markup.
- Add a one- or two-sentence rationale comment on `editorTips()` naming the two callsites it serves (the MetaBox editor-tips Help tab and the Help & Resources hub) so the next maintainer who adds a third callsite audits cleanly (`shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`).

If you judge the tips source belongs with the copy in `Strings` instead of on `DocsHelpTabs`, that is a defensible alternative — but keep it a SINGLE source both callsites read, keep the tip→link pairing intact, and record the placement choice in your Deviations section.

## The hub page: link-outs + tips

`renderHelpResourcesPage()` renders, inside the `<div class="wrap">` shell with the `manage_options` capability guard:

1. An `<h1>` page title and a short intro paragraph (one or two orienting lines: what this page is, that the plugin orients and the docs-site holds the depth). `docs`/onboarding register.
2. Grouped `Full guide →` link-outs, one group per docs area, each group a short heading plus its links. Scope the targets to the FREE plugin's surfaces, grouped sensibly, for example:
   - Defining sections: `sekYml()`, `configEditor()`, `configAndYaml()`, `fieldTypes()`
   - Reference: `fieldTypesCatalogue()`, `configuration()`
   - Editing: `editingValues()`, `historyAndClipboard()`, `livePreview()`, `lostValues()`, `composingPages()`
   Each link is `'<a href="' . esc_url(sek_docs_url(DocsLinks::x())) . '" target="_blank" rel="noopener">' . esc_html(Strings::someLabel()) . '</a>'`. Use a short `Strings` label per link (what the page is about), NOT the raw slug. You may reuse `Strings::docsFullGuideLabel()` where a generic "Full guide →" affordance fits, but a descriptive per-link label reads better on a landing page — your judgement; keep every new label in the free domain and voice-compliant, and if unsure default to `Strings::docsFullGuideLabel()`.
3. An "Editor tips" section: a heading plus the five tips from `DocsHelpTabs::editorTips()`, each a `<p>` with its `Full guide →` link, rendered exactly as the MetaBox tab renders them.

Build every anchor with `esc_url()` on the href and `esc_html()` on the label/text at the output site — never wrap a whole markup string in one `esc_html()`. Escape every heading and paragraph with `esc_html()`.

## Help copy: voice register, free domain

The hub is mixed-orientation: the config/reference link-outs read in the `docs` register (precise, grounded, no hype), and the editor-tips section carries ipd-3-1's existing onboarding/support-register tips unchanged. Write every new hub string (title, group headings, intro, link labels) as a `Strings` method in the FREE `section-editor-kit` domain (`__('literal', self::DOMAIN)`). Do not alter the five shipped `docsEditorTip*()` strings.

Obey every ban in `voice.yaml`'s `terminology-bank.banned` (read the live list; it is longer than any summary). The load-bearing ones: no `component`, `block`, `solution`, `page builder`, `custom`, `content type` (say `post type`), `seamless`, `frictionless`, `effortless`, `easy`/`simple`/`powerful`/`robust` as claims, and **no em dashes ever** (U+2014; use colons, full stops, and parentheses). Use the preferred terminology: `section`, `section type`, `field`, `field type`, `config`, `post type`, `handle`. The evaluator runs a confirmatory ban grep over your new free strings, so a slip fails the task.

## Tests (PHPUnit — both suites via `make test`, this task's tests live in the FREE suite)

Add tests to the FREE `site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` (matching its conventions), covering:

1. **Submenu registration.** After `registerMenu()` runs (as an administrator), assert the `sek-help-resources` submenu is registered under the `sek-config` parent with the `manage_options` capability. Use the same assertion idiom the existing menu tests use (inspect the global `$submenu['sek-config']` for the slug/capability, or whatever pattern the sibling tests already rely on). A negative is not strictly required for a plain submenu registration, but if the sibling tests pair positives with a not-registered-elsewhere check, follow suit.
2. **Render output.** Call `renderHelpResourcesPage()` as an administrator and capture its echo (`ob_start()`/`ob_get_clean()`). Assert the output contains at least one `sek_docs_url(...)`-built link-out href (e.g. the `defining-sections/sek-yml` URL) proving links route through the substrate, AND at least one of the five editor-tips strings proving the shared tips list surfaced. Do NOT assert on the raw domain literal (assert on the DocsLinks-path portion of the built URL so the test survives a `SEK_DOCS_BASE_URL` change).
3. **Shared-tips regression.** Confirm `tests/DocsHelpTabsTest.php` still passes after the factoring (the MetaBox editor-tips tab's rendered content is unchanged). If its assertions inspect the inline array shape rather than the rendered output, adjust them to the shared method without weakening them.

`WP_UnitTestCase` does not reset admin-menu globals (`$menu`/`$submenu`) or `get_current_screen()` state between tests — reset in `setUp()`/`tearDown()` following the sibling tests so a registration assertion measures this test, not a menu leaked by a sibling.

## Lessons to apply

Read these lesson detail files (under `.context/praxis/lessons/`) and internalise them; they are prescribed for this task.

- **`handoff-runtime-read`** (weight 5) — the five editor tips live in `DocsHelpTabs`, edited by ipd-3-1; `AdminPages.php` was edited by ipd-2-1 and ipd-2-2; line numbers in this prompt are advisory. Re-read the live files and ipd-3-1's generator-result before touching the tips list, and reuse the tips through the shared method rather than a copy so the two surfaces cannot drift. Name every predecessor you read (`ipd-3-1` especially) in your process-reflection's `predecessor_reads:` field.
- **`shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`** (weight 3) — the tips list is now needed at N=2 callsites (MetaBox tab + hub). Factor it once into a shared static method with a rationale comment naming both callsites, rather than inlining twice. Record the placement choice (on `DocsHelpTabs` vs `Strings`) in your handoff.

Baseline disciplines that also apply: `detector-must-not-contain-its-own-token` (any in-suite banned-token check encodes the em dash by codepoint `\u{2014}` / ripgrep `\x{2014}`, never the literal glyph), `test-failures-never-out-of-scope` (a red `make test` — even "baseline" — fails the task; fix it or escalate, never pass with caveats), `agent-git-discipline` (no `git commit`).

## Verifying `dist/` is untouched

Before you finish, confirm you changed no compiled asset: `git diff --stat -- '**/dist'` must be empty. If it shows anything, revert it.

## Output

Return a summary of what you implemented: the `sek-help-resources` submenu registration (parent, capability, position) and the `renderHelpResourcesPage()` render method; the shared-tips factoring (the new shared method's name and where it lives, and confirmation `buildEditorTipsContent()` now consumes it with byte-identical rendered output); the grouped link-outs and which `DocsLinks` targets each group links to; the new hub `Strings` methods and their register/voice compliance; the tests added (submenu registration + render output + the DocsHelpTabs regression); and confirmation `dist/` is unchanged and every consumed slug re-verified against the live sidebar. Record any divergence — the shared-tips placement choice, a link-out grouping different from the suggested set, or any slug that needed correcting — in the Deviations section of your handoff, using the format in `.context/praxis/templates/handoff/generator-result.md`.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`, including the `predecessor_reads:` field naming ipd-3-1 (and any other predecessor handoffs you read).
