# Generator Result — ipd-3-1

## What was implemented

Added a fifth WordPress Help tab to the free plugin's `DocsHelpTabs` registrar: an editor-facing "Editing tips" tab on post-edit screens, gated on `$screen->base === 'post' && $metaBox->hasConfig($screen->post_type)`. Unlike the four admin tabs (ipd-2-1), which each hook a fixed `load-{suffix}` action, this tab hooks `current_screen` — post-edit screens have no fixed `load-{suffix}` hook because their screen id is the post-type slug, unknown ahead of time. `current_screen` fires on every admin request, including post-edit screens, and the listener is wired inside `register()` (which itself runs on `admin_menu`, guaranteed to fire before `current_screen`).

`DocsHelpTabs` gained a constructor, `__construct(MetaBox $metaBox)`, storing the instance on a typed property so `addEditorTipsTab()` can consult the same single config-presence gate (`hasConfig()`) already shared by the block-editor takeover and the asset-enqueue closure. `section-editor-kit.php`'s `DocsHelpTabs` construction site now passes the existing `$metaBox` global, which is already constructed earlier in the file — a one-line change, no reordering needed.

The tab content is five short curated tips, each its own paragraph with its own "Full guide →" link (routed through `sek_docs_url(\SEK\DocsLinks::x())`, never a hardcoded URL), assembled by a new private `buildEditorTipsContent()` method rather than forced through the single-paragraph `addTab()` helper (which only supports one link). Escaping mirrors `addTab()`'s existing shape: each tip's text is `esc_html()`'d and each link href is `esc_url()`'d at the output site, and the whole content string is never wrapped in a single `esc_html()` call.

**Tip → `DocsLinks` mapping** (each verified live against `docs-site/astro.config.mjs`'s Starlight sidebar before use):

| Tip | `DocsLinks` method | Slug |
|---|---|---|
| Saving a section half-finished is safe (no data loss, come back later) | `editingValues()` | `editing/editing-values` |
| A removed field's value recovers via Inactive Fields | `lostValues()` | `editing/lost-values` |
| Undo/redo | `historyAndClipboard()` | `editing/history-and-clipboard` |
| Source view (raw field values) | `historyAndClipboard()` | `editing/history-and-clipboard` |
| The section clipboard (copy/paste between pages) | `historyAndClipboard()` | `editing/history-and-clipboard` |

The three-way mapping to `historyAndClipboard()` is not a guess: `docs-site/astro.config.mjs` line 54 labels that exact page "Undo/redo, source view, and section clipboard" — the docs page genuinely covers all three, confirming the task prompt's guidance. No new `DocsLinks` method was needed; the full `editing/*` set from ipd-1-1 already covered every curated tip.

I scoped the curated set to exactly the five tips the task's "What you do NOT do" section names verbatim ("saving a section half-finished, recovering Inactive Fields, undo/redo, source view, and the section clipboard") rather than also adding "live preview" or "composing a page" tips — those two `DocsLinks` methods (`livePreview()`, `composingPages()`) are mentioned only in the task's mapping-*guidance* paragraph as alternate link options, not as required tip topics, and the "do NOT write an exhaustive manual" instruction argues for staying tight to the named list rather than inventing additional tips.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` — Added `MetaBox $metaBox` constructor + typed property; added `current_screen` listener registration inside `register()`; added `addEditorTipsTab(\WP_Screen $screen): void` (the gate + `add_help_tab()` call); added `buildEditorTipsContent(): string` (assembles the five tips, each escaped independently); updated the class docblock to describe the fifth tab and the `current_screen` attach strategy.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/Strings.php` — Added a new `DocsHelpTabs.php — editor-facing "Editing tips" Help tab (ipd-3-1)` section with six methods: `docsEditorTipsTabTitle()` (the distinct tab title, "Editing tips") and one method per tip (`docsEditorTipSavingHalfFinished()`, `docsEditorTipInactiveFields()`, `docsEditorTipUndoRedo()`, `docsEditorTipSourceView()`, `docsEditorTipSectionClipboard()`), each a self-contained `__('literal', self::DOMAIN)` in the onboarding/support/handover voice register.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php` — Changed `$docsHelpTabs = new \SEK\DocsHelpTabs();` to `new \SEK\DocsHelpTabs($metaBox);`; no other wiring changed (the existing `add_action('admin_menu', [$docsHelpTabs, 'register']);` line is untouched — `register()` now also wires the `current_screen` listener internally).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/DocsHelpTabsTest.php` — Reworked `setUp()`/`tearDown()` to build a bare temp-theme `MetaBox` (no post-type YAML, no `main.yaml`) so `DocsHelpTabs`'s new constructor argument is satisfied for the four pre-existing admin-tab tests (which never exercise the `current_screen` gate) and doubles as the fixture for the tips tab's non-configured-post-type negative test. Added `createDocsHelpTabsWithConfiguredPage()` (a dedicated temp theme + `MetaBox` + `DocsHelpTabs` with `post-types/page.yaml` present, built before construction because `ConfigLoader` loads config eagerly in its constructor) and `removeDir()` (mirrors `MetaBoxTest`'s recursive cleanup). Added four new tests (see below) and extended the existing `test_docs_help_strings_use_section_editor_kit_domain()` gettext-domain spy to also cover the six new `Strings` methods.

## Deviations

None from the prescribed approach. One scoping decision (documented above under "What was implemented"): the curated tip set was kept to exactly the five topics the task's "What you do NOT do" section names, rather than also including `livePreview()`/`composingPages()`-linked tips that only appear in the mapping-guidance paragraph as alternate options — this is a deliberate "stay tight to the named list" reading of an explicitly judgement-call instruction, not a deviation from a hard requirement.

## Coordination notes

None. This task's only formal dependency is ipd-1-1 (the `sek_docs_url()`/`DocsLinks` substrate, already shipped and unchanged), plus the existing `MetaBox::hasConfig()` gate (unchanged — read, not modified). No sibling task in this phase (ipd-3-1 is the single task of Phase 3) and no cross-task file edits were required.

## Tests added (paired positive/negative per `negative-enqueue-assertion-discipline`)

All four new tests live in `tests/DocsHelpTabsTest.php`:

- `test_editor_tips_tab_registers_on_configured_post_edit_screen` — **POSITIVE**. Builds a dedicated temp-theme `MetaBox` with `post-types/page.yaml` present, simulates the `page` post-edit screen (`set_current_screen('page')`, asserting `$screen->base === 'post'` and `$screen->post_type === 'page'` as a sanity check on the WP-core screen-resolution behavior the whole test design depends on), registers, fires `current_screen`, and asserts the tab id is present.
- `test_editor_tips_tab_absent_on_non_configured_post_type` — **NEGATIVE, half 1 (load-bearing)**. Reuses the base `setUp()` `MetaBox` (bare `.sek.yml`, no post-type YAML, no `main.yaml` catch-all — genuinely non-configured, unlike the shipped Docker themes which ship a `main.yaml` apply-to-all catch-all), simulates the `post` post-edit screen, and asserts the tab id is absent.
- `test_editor_tips_tab_absent_on_non_post_base_screen` — **NEGATIVE, half 2**. A configured `MetaBox` (via `createDocsHelpTabsWithConfiguredPage()`) but a non-`post`-base screen (`dashboard`); asserts the tab id is absent, catching a gate that checks only `hasConfig()` and forgets the base check.
- `test_editor_tips_tab_content_links_through_docs_substrate` — asserts the tab title matches `Strings::docsEditorTipsTabTitle()` and the content contains `sek_docs_url()` output for `lostValues()`, `historyAndClipboard()`, and `editingValues()` — confirming all three distinct `DocsLinks` targets used by the five tips resolve through the ipd-1-1 substrate.

**Keeping the four existing admin-tab tests green**: `DocsHelpTabsTest::setUp()` now constructs a `MetaBox` (against a bare temp theme dir, mirroring `MetaBoxTest::setUp()`'s pattern) and passes it to `new DocsHelpTabs($metaBox)`. The four legacy tests (`test_sections_list_tab_*`, `test_post_types_list_tab_*`, `test_config_edit_tab_*`, `test_google_maps_settings_tab_*`, plus the cross-screen-leak test) never trigger `current_screen`'s `addEditorTipsTab` gate — they only fire `load-{suffix}` actions directly via `do_action()`, and `set_current_screen()` (called inside `freshScreen()`, itself called BEFORE `register()` in every existing test) fires its own `current_screen` action before the listener is registered, so the tips-tab gate is never exercised by the pre-existing tests. All four passed unmodified in behavior, only the construction-site MetaBox argument changed.

## `make test` result

Ran the canonical gate (`make test`, which runs both PHPUnit suites unconditionally per `premium-suite-default-test`):

- Free-plugin suite: 590 tests, 1859 assertions, 1 skipped (pre-existing, unrelated) — **OK**.
- Premium-plugin suite: 262 tests, 1349 assertions — **OK**.

No failures in either suite.

## Voice/terminology compliance

Read `.context/brand/subjects/wp-component-editor/system/voice.yaml`'s `tone-by-context.onboarding`/`.support`/`.handover`, `voice-signature`, and the full `terminology-bank.banned` list before writing copy. The "saving a section half-finished" tip deliberately echoes `do-dont-pairs` `ddp-10`'s "guardrails that catch you, not walls that stop you" principle; the "Inactive Fields" tip echoes `ddp-13`'s "don't-lose-value promise made concrete." Ran a word-boundary banned-term scan (`\b<term>\b`, case-insensitive) plus an em-dash character scan over the new `Strings.php` block: zero hits. (A naive substring scan initially flagged "block" inside "blocks" — a false positive; "nothing blocks a draft" is the verb form, and matches the brand's own `ddp-10` canonical example text almost verbatim, not the banned Gutenberg-noun "block".) PHP doc-comment em dashes elsewhere in `DocsHelpTabs.php` are consistent with pre-existing codebase convention (`MetaBox.php` and `DocsLinks.php` already use em dashes in developer-facing doc comments) — the em-dash ban is scoped to brand-facing translatable copy (`Strings.php` literals), not internal code comments.

## Verifying `dist/` is untouched

`git diff --stat -- '**/dist'` returned empty. `git status --short` shows exactly the four intended files changed (`DocsHelpTabs.php`, `Strings.php`, `section-editor-kit.php`, `tests/DocsHelpTabsTest.php`) — no `dist/`, no `.ts`/`.tsx`, no `build-profiles/`, no `vite.config.ts`.

## Lessons applied

- **`negative-enqueue-assertion-discipline`** — applied directly: the paired positive/negative shape covers both halves of the gate (non-configured post type absent via the temp-theme-dir-with-no-`main.yaml` fixture; non-`post`-base screen absent), and `freshScreen()`'s existing `set_current_screen()` + `remove_help_tabs()` reset pattern was reused unchanged so no negative assertion could false-pass on a tab leaked by an earlier test.
- **`config-enablement`** — the unit-test coordinate is the temp-theme-dir config built by `createDocsHelpTabsWithConfiguredPage()` (mirroring `MetaBoxTest::setUp()`'s approach), not an assumed flag; the browser-reachable coordinate this gate protects is `page` at `post-new.php?post_type=page` against the shipped theme config, consistent with the lesson's stated coordinate.
- **`premium-suite-default-test`** — ran `make test` verbatim, which runs both suites unconditionally; both passed.
- **`test-failures-never-out-of-scope`** — not triggered; no failures surfaced during implementation or the final `make test` run.
- **`agent-git-discipline`** — no `git commit` run; all changes left staged/unstaged for the orchestrator.
- **`detector-must-not-contain-its-own-token`** — not directly applicable (no in-suite banned-token assertion was added to the test file), but the equivalent authoring-time check (word-boundary scan over the new `Strings.php` copy for banned terms and em dashes, run as a standalone verification step rather than an in-suite PHPUnit assertion) was performed and returned clean.
