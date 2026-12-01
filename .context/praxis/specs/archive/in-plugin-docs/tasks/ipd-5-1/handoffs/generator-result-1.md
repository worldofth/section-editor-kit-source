# Generator Result — ipd-5-1

## What was implemented

Added the "Help & Resources" hub: a new visible submenu page under the existing "Config Editor" (`sek-config`) top-level menu in the FREE plugin, registered third among the visible submenus (Sections, Content Types, then Help & Resources), immediately before the existing hidden null-parent edit page. The hub is a front-door landing page: grouped "Full guide →" link-outs into the docs-site plus the same curated five-tip editor-tips list that ipd-3-1 put in the MetaBox Help tab. This is the last content task of the `in-plugin-docs` spec.

The load-bearing structural decision — factoring the five editor tips into a single shared source both the MetaBox Help tab and the new hub consume — landed on `DocsHelpTabs` (kept alongside the existing `buildEditorTipsContent()`, the class that already owned the tips) rather than moving them to `Strings`. A new `public static function editorTips(): array` returns the five `[Strings::docsEditorTip*(), DocsLinks::*()]` pairs; `buildEditorTipsContent()` now iterates `self::editorTips()` instead of its own inline array, and `AdminPages::renderHelpResourcesPage()` iterates the identical `DocsHelpTabs::editorTips()` call, rendering each tip with the exact same per-tip `<p>` + `esc_html()`/`esc_url()` markup shape as `buildEditorTipsContent()`. The rendered MetaBox tab output is byte-identical to before the factoring (no assertion in the existing `DocsHelpTabsTest.php` needed adjustment — see Tests below).

`renderHelpResourcesPage()` follows the `renderContentTypesPage()` shell (the `manage_options` capability guard + `wp_die()`, the `<div class="wrap">` wrapper) but has no `handleAction()`, no `isConfigured()` gate, and no list-table — its body is pure link-outs plus the tips list, per the prompt's explicit exclusion. The page gets no Help tab of its own (no `load-{suffix}` registration in `DocsHelpTabs`): the hub IS the help surface for its own screen.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — Added `add_submenu_page('sek-config', Strings::helpResourcesLabel(), Strings::helpResourcesLabel(), 'manage_options', 'sek-help-resources', [$this, 'renderHelpResourcesPage'])` inside `registerMenu()`, placed after the Content Types submenu and before the hidden edit-page registration. Added `public function renderHelpResourcesPage(): void` (capability guard, h1 + intro, three link groups, editor-tips section) and a private `renderDocsLinkParagraph(string $docsPath, string $label): void` helper shared by the 11 group-link call sites (dedup only — not the task's load-bearing shared-source decision, which is the tips list).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` — Extracted the five-tip array out of `buildEditorTipsContent()` into a new `public static function editorTips(): array`, with a rationale doc-comment naming both consuming callsites (the MetaBox tab and the hub). `buildEditorTipsContent()` now iterates `self::editorTips()`. Extended the class docblock to note the cross-class consumer.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Strings.php` — Added a new "AdminPages.php — Help & Resources hub (ipd-5-1)" section: `helpResourcesLabel()` (shared submenu title + h1), `helpResourcesIntro()`, three group headings (`helpResourcesDefiningSectionsHeading()`, `helpResourcesReferenceHeading()`, `helpResourcesEditingHeading()`), `helpResourcesEditorTipsHeading()`, and 11 per-link labels (`docsHub*LinkLabel()`, one per `DocsLinks` target the hub links to). All 17 new methods are `__('literal', self::DOMAIN)` in the free `section-editor-kit` domain, docs/onboarding register, zero banned terms, zero em dashes in the literals (one em dash appears in a PHP comment only, matching ipd-3-1's established precedent that the ban scopes to translatable copy, not code comments).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` — Added `use SEK\DocsHelpTabs;` and four new tests (see Tests below).

## Grouped link-outs (verified live against `docs-site/astro.config.mjs`)

| Group | `Strings` label method | `DocsLinks` target | Live slug |
|---|---|---|---|
| Defining sections | `docsHubSekYmlLinkLabel()` | `sekYml()` | `defining-sections/sek-yml` |
| Defining sections | `docsHubConfigEditorLinkLabel()` | `configEditor()` | `defining-sections/config-editor` |
| Defining sections | `docsHubConfigAndYamlLinkLabel()` | `configAndYaml()` | `defining-sections/config-and-yaml` |
| Defining sections | `docsHubFieldTypesLinkLabel()` | `fieldTypes()` | `defining-sections/field-types` |
| Reference | `docsHubFieldTypesCatalogueLinkLabel()` | `fieldTypesCatalogue()` | `reference/field-types-catalogue` |
| Reference | `docsHubConfigurationLinkLabel()` | `configuration()` | `reference/configuration` |
| Editing | `docsHubEditingValuesLinkLabel()` | `editingValues()` | `editing/editing-values` |
| Editing | `docsHubHistoryAndClipboardLinkLabel()` | `historyAndClipboard()` | `editing/history-and-clipboard` |
| Editing | `docsHubLivePreviewLinkLabel()` | `livePreview()` | `editing/live-preview` |
| Editing | `docsHubLostValuesLinkLabel()` | `lostValues()` | `editing/lost-values` |
| Editing | `docsHubComposingPagesLinkLabel()` | `composingPages()` | `editing/composing-pages` |

Grouping matches the prompt's suggested set exactly (Defining sections / Reference / Editing, same four targets per Defining-sections group). No new `DocsLinks` method was needed — every target already existed from ipd-1-1. Premium-surface targets (`massMigration()`, `globalSectionsAuthoring()`, `globalSections()`) were deliberately excluded, per the prompt.

The "Editor tips" section below the three groups iterates `DocsHelpTabs::editorTips()` and reuses `Strings::docsFullGuideLabel()` for each tip's link (matching `buildEditorTipsContent()`'s exact per-tip markup); the 11 group links each use a descriptive per-link `Strings` label rather than the generic "Full guide →" affordance, per the prompt's judgement-call guidance for a landing page.

## Tests added

All four live in `site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php`:

1. `test_register_menu_adds_help_resources_submenu_under_sek_config_with_manage_options` — asserts `sek-help-resources` appears in `$submenu['sek-config']`'s slug column, that its capability (`$row[1]`) is `manage_options`, and (negative) that `sek-help-resources` is not itself registered as a parent key in `$submenu` (i.e., it wasn't accidentally wired as a top-level page).
2. `test_render_help_resources_page_dies_without_manage_options_capability` — mirrors the existing `test_render_sections_page_dies_without_manage_options_capability` idiom (subscriber role + `wp_die_handler` filter spy).
3. `test_render_help_resources_page_outputs_grouped_doc_links_and_editor_tips` — administrator role; asserts the h1 and intro render, asserts one link-out per named group by its `DocsLinks`-path portion (`DocsLinks::sekYml()`, `DocsLinks::fieldTypesCatalogue()`, `DocsLinks::editingValues()`, not the raw domain literal, so the test survives a `SEK_DOCS_BASE_URL` change), confirms at least one link is a full `sek_docs_url()`-built href, and asserts two of the five editor-tips strings plus a `historyAndClipboard()` URL are present — proving the shared tips list surfaced.
4. `test_help_resources_editor_tips_match_shared_docs_help_tabs_source` — calls `DocsHelpTabs::editorTips()` directly and asserts the shape (5 pairs, each a non-empty `[string $tip, string $docsPath]`), documenting the shared-source contract the hub and the MetaBox tab both depend on.

`tests/DocsHelpTabsTest.php` required **no changes**: its existing assertions (`test_editor_tips_tab_content_links_through_docs_substrate` and the four legacy admin-tab tests) only inspect rendered `sek_docs_url()` output, never the inline array shape, so the factoring is invisible to them and they passed unmodified.

## `make test` result

Ran the canonical gate (`make test`, both suites unconditionally, per `premium-suite-default-test`):

- Free-plugin suite: **594 tests, 1905 assertions, 1 skipped (pre-existing, unrelated) — OK.** (Was 590/1859 before this task; +4 tests, +46 assertions, matching the four new tests added.)
- Premium-plugin suite: **281 tests, 1382 assertions — OK.**

No failures in either suite.

## Voice/terminology compliance

Read `.context/brand/subjects/wp-component-editor/system/voice.yaml`'s `tone-by-context.docs`/`.onboarding`, `voice-signature`, and the full `terminology-bank.banned` list before writing the 17 new `Strings` methods. Ran `git diff -- includes/Strings.php | rg -ni '\b(solution|page builder|component|block|custom|content type|seamless|frictionless|effortless|easy|simple|powerful|robust|disrupt|revolutionary|game-changing|innovative|smart|clever)\b'` over the diff: zero hits. Ran an em-dash scan over the same diff: the only hit is in a PHP section-header comment (`// AdminPages.php — Help & Resources hub (ipd-5-1)`), not inside any `__(...)` literal — consistent with ipd-3-1's established precedent that the em-dash ban scopes to brand-facing translatable copy, not internal code comments (confirmed the rest of the codebase's doc comments already follow this convention).

Registers: the three link-out groups and their 11 labels are in the `docs` register (precise, grounded, e.g. "Undo, redo, source view, and the section clipboard" mirrors the docs-site sidebar's own label almost verbatim); the intro paragraph is `docs`/`onboarding`-adjacent (orienting, calm, states the learning shape up front: "these are short pointers, not the whole story"); the editor-tips section reuses ipd-3-1's five `docsEditorTip*()` strings completely unchanged, as instructed.

## Deviations

None from the prescribed approach. Two judgement calls, both explicitly flagged as defensible in the prompt:

1. **Shared-tips placement**: placed `editorTips()` on `DocsHelpTabs` (alongside the tips it already owned) rather than on `Strings`. `Strings` holds translatable literal strings; `DocsHelpTabs` already owned the private `$tips` array and the tip→link pairing logic, so promoting the existing private array to a public static method kept the pairing (`Strings::docsEditorTip*()` + `DocsLinks::*()` tuples) co-located with the class that authored it, and required editing one fewer file's public surface.
2. **Link-out grouping and per-link labels**: used the prompt's exact suggested grouping (Defining sections / Reference / Editing, same four targets in the first group). Chose descriptive per-link `Strings` labels for all 11 links (rather than defaulting any to the generic `docsFullGuideLabel()`) since the prompt states a descriptive label "reads better on a landing page" — this is a landing page, not an inline single-link affordance, so specificity was preferred throughout rather than mixing generic and descriptive labels inconsistently.

## Coordination notes

None. This is the single implementation task of Phase 5, the last content phase of `in-plugin-docs`. It depends on `ipd-1-1` (the `sek_docs_url()`/`DocsLinks` substrate — read live, unchanged), `ipd-2-1` (`Strings::docsFullGuideLabel()` — reused, unchanged), and `ipd-3-1` (the five editor tips and `DocsHelpTabs`'s existing shape — the file the shared-method extraction was made inside). No sibling task runs in this phase; no cross-task file edits were required beyond the three predecessor-touched files named in the prompt's runtime-read list.

## Verifying `dist/` is untouched

`git diff --stat -- '**/dist'` returned empty. `git diff --stat` (full) shows exactly the four intended files changed: `AdminPages.php`, `DocsHelpTabs.php`, `Strings.php`, `tests/AdminPagesTest.php` — no `dist/`, no `.ts`/`.tsx`, no `build-profiles/`, no `vite.config.ts`.

## Lessons applied

- **`handoff-runtime-read`** (weight 5) — read `AdminPages.php`, `DocsHelpTabs.php`, `Strings.php`, and `DocsLinks.php` live at session start rather than trusting the prompt's advisory line numbers (all four had drifted from ipd-2-1/ipd-2-2/ipd-3-1 edits, as the prompt warned). Read ipd-3-1's `generator-result-1.md` before touching the tips list, confirmed its five tip→link pairs verbatim against the live `DocsHelpTabs.php` private `$tips` array before extracting `editorTips()`, and named it in this handoff's process-reflection `predecessor_reads:` field.
- **`shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`** (weight 3) — factored the tips list once into `DocsHelpTabs::editorTips()` (an N=2 cross-callsite reuse: the MetaBox tab and the hub) rather than inlining it twice, with a doc-comment naming both callsites so a future N=3 addition audits cleanly.
- **`detector-must-not-contain-its-own-token`** — not directly applicable (no in-suite banned-token PHPUnit assertion was added); the equivalent authoring-time check (word-boundary `rg` scan over the `Strings.php` diff for banned terms and em dashes) was run standalone and returned clean.
- **`test-failures-never-out-of-scope`** — not triggered; `make test` was green on the first run with no failures to fix.
- **`agent-git-discipline`** — no `git commit` run; all changes left staged/unstaged for the orchestrator.
