# Session 008: ipd-3-1 Documentation — Editor MetaBox tips Help tab

**Timestamp**: 2026-09-21T00:00:00Z  
**Task**: ipd-3-1  
**Status**: passed  
**Generator iteration**: 1  
**Evaluator iteration**: 1  

## What Shipped

The fifth WordPress Help tab for the free plugin — an editor-facing "Editing tips" tab on post-edit screens configured with SEK sections, gated on `$screen->base === 'post' && $metaBox->hasConfig($screen->post_type)`. Unlike the four admin tabs (Phase 2), which hook fixed `load-{suffix}` actions, this tab hooks `current_screen` because post-edit screens have no pre-known suffix (the screen id is the post-type slug, only known at render time).

### Implementation Shape

- **`DocsHelpTabs` constructor change**: Added `MetaBox $metaBox` typed parameter, stored on typed property `$this->metaBox`, enabling the `addEditorTipsTab()` method to gate on the same `hasConfig()` single source of truth already reused for metabox takeover, block-editor disable, and asset enqueue. One-line wiring change in `section-editor-kit.php` (constructs `$metaBox` early, passes it to `new DocsHelpTabs($metaBox)`).

- **`current_screen` hook strategy**: The `register()` method (wired on `admin_menu` action) now registers an internal `current_screen` listener before returning. This listener fires on every admin request, including post-edit screens, and calls `addEditorTipsTab()` to conditionally attach the tab when both conditions hold: post-base screen AND config present.

- **Five curated tips**: Rather than an exhaustive manual, the tab carries exactly the five topics the task's "What you do NOT do" section names verbatim: (1) saving a section half-finished is safe; (2) recovering Inactive Fields; (3) undo/redo; (4) source view; (5) the section clipboard. Each tip is a short paragraph with its own "Full guide →" link routed through `sek_docs_url(DocsLinks::x())`.

- **Tip → `DocsLinks` mapping**: All five tips map cleanly to existing `DocsLinks` methods from Phase 1 (ipd-1-1). No new method was needed because the `editing/*` set already covered every curated tip. Three tips link to `historyAndClipboard()` (undo/redo, source view, and section clipboard all covered by one docs page whose Starlight sidebar label reads "Undo/redo, source view, and section clipboard"); one each to `editingValues()` (saving half-finished) and `lostValues()` (Inactive Fields recovery).

- **Strings methods and voice register**: Six new `Strings.php` methods under the ipd-3-1 section: `docsEditorTipsTabTitle()` (the distinct tab title "Editing tips", separate from the admin tabs' shared "Documentation" title) plus five tip methods (`docsEditorTipSavingHalfFinished()`, `docsEditorTipInactiveFields()`, `docsEditorTipUndoRedo()`, `docsEditorTipSourceView()`, `docsEditorTipSectionClipboard()`). All follow the onboarding/support/handover voice register — warm, second-person, reassuring on recovery (e.g., "You can save a section half-finished… nothing blocks a draft: come back to it whenever you're ready"), deliberately echoing the brand's `ddp-10` ("guardrails that catch you, not walls that stop you") and `ddp-13` ("don't-lose-value promise made concrete") principles. All use `self::DOMAIN` (the free plugin's text domain, `section-editor-kit`).

- **Three-way gate tests**: Four new tests in `DocsHelpTabsTest.php` confirmed both halves of the gate independently: (1) tab present on configured post-edit screen (`test_editor_tips_tab_registers_on_configured_post_edit_screen`, POSITIVE); (2) tab absent on non-configured post type via bare `.sek.yml` with no post-type YAML and no `main.yaml` catch-all (`test_editor_tips_tab_absent_on_non_configured_post_type`, NEGATIVE, load-bearing); (3) tab absent on non-`post`-base screen even with config (`test_editor_tips_tab_absent_on_non_post_base_screen`, NEGATIVE, gate-isolation); (4) tab content contains all three distinct `DocsLinks` targets and renders unescaped (`test_editor_tips_tab_content_links_through_docs_substrate`). Pre-existing admin-tab tests remained green after the constructor change (they never fire `current_screen`'s `addEditorTipsTab()` gate, only the legacy `load-{suffix}` actions).

### Changes by File

- **`DocsHelpTabs.php`** — Added constructor with `MetaBox $metaBox` typed property; added `current_screen` listener registration inside `register()`; added `addEditorTipsTab(\WP_Screen $screen)` gate + tab attachment; added `buildEditorTipsContent()` escaping-aware content builder; updated class docblock to describe the fifth tab and `current_screen` strategy.

- **`Strings.php`** — Added new ipd-3-1 section with six methods (tab title + five tips), each `public static` with `__('literal', self::DOMAIN)` inline, following the onboarding/support/handover voice register; verified no banned terms and no em dashes per brand constraint.

- **`section-editor-kit.php`** — One-line change: `new \SEK\DocsHelpTabs($metaBox);` (was `new \SEK\DocsHelpTabs();`).

- **`tests/DocsHelpTabsTest.php`** — Reworked `setUp()` to construct a temp-theme `MetaBox` (bare `.sek.yml` for non-configured fixture). Added `createDocsHelpTabsWithConfiguredPage()` (dedicated temp-theme + `MetaBox` + `post-types/page.yaml` for configured positive test). Added `removeDir()` recursive cleanup. Added four new tests (per gate shape above). Extended `test_docs_help_strings_use_section_editor_kit_domain()` to also cover the six new `Strings` methods.

## Scoping Decision (No Deviation)

The generator kept the curated tip set to exactly the five topics named in the task's "What you do NOT do" section (saving half-finished, Inactive Fields, undo/redo, source view, section clipboard) rather than also including `livePreview()` or `composingPages()` tips that were mentioned only in the mapping-guidance paragraph as alternate options. This was a deliberate "stay tight to the named list" reading of an explicitly judgement-call instruction, not a deviation from a hard requirement. No new `DocsLinks` methods were needed; the existing `editing/*` set sufficed.

This is documented in the generator result as a **scoping decision** (intentional narrowing of alternatives), not a **deviation** (unplanned divergence from the stated approach). The prescribed approach (`negative-enqueue-assertion-discipline`, `config-enablement`) was followed without divergence.

## Gate Results

- **`make test` (PHP)**: Free-plugin suite 590 tests/1859 assertions/1 skipped (pre-existing) — OK. Premium-plugin suite 262 tests/1349 assertions — OK. No failures.
- **Testdox verification**: Ran `phpunit --testdox tests/DocsHelpTabsTest.php` against `sek_premium_php_cli`: 18 tests, 45 assertions, OK. All four pre-existing admin-tab tests plus cross-screen-leak test plus the four new editor-tips tests passed.
- **Voice/terminology sweep**: Read `.context/brand/subjects/wp-component-editor/system/voice.yaml` banned-terms list fresh. Ran word-boundary scan (`\b<term>\b`, case-insensitive) plus em-dash character scan over the new `Strings.php` block: zero hits for banned terms; em dashes exist only in developer-facing code comments (consistent with codebase convention), not in translatable `__(...)` copy.
- **Browser checkpoint**: Logged into free site, navigated to post-new.php?post_type=page (a configured SEK post type). Opened Help dropdown, confirmed "Editing tips" tab present and active alongside WP-core tabs. Verified five `<p>` entries each with tip text and "Full guide →" link resolving to http://localhost:4321/editing/{slug} via the `sek_docs_url()` built URL (not hardcoded). Screenshot confirms visual render.
- **dist/ unchanged**: `git diff --stat -- '**/dist'` returned empty. No compiled assets changed; no React bundle; no build-profiles/ edit.
- **No hardcoded docs URLs**: `rg -n -F 'localhost:4321' site/web/app/plugins/section-editor-kit -g '!**/tests/**'` returned exactly one hit — the `SEK_DOCS_BASE_URL` constant definition. No hardcoded domain in new code.

## Assumption Validation Log Audit

The spec carries five assumptions (A1–A5). This phase produces evidence for **A5** and touches **A3** again:

| ID | Assumption | Current Status | Validated When | Validation Method | Outcome | Change This Phase |
|----|-----------|---|---|---|---|---|
| A1 | Docs-site slugs are provisional; renames absorbed by `DocsLinks` registry | Pending | Phase 1 (ipd-1-1) — partial; Phase 2 (ipd-2-2) — partial | `DocsLinks` class created with methods; every slug verified byte-for-byte against live `astro.config.mjs`; ipd-2-2 consumed inline links; tests + browser confirmed all targets render | Registry centralises every docs target in one file; 16 methods now in use across three phases; all targets verified end-to-end in browser | No change — A1 remains Pending (centralisation proven across multiple consumers, not overclaimed to full lifecycle) |
| A3 | Help-tab prose describing behaviours/concepts will not drift badly as React UI evolves | Pending | Phase 2 (ipd-2-1) — partial | Four admin help tabs authored against `docs` voice register (behaviour/concept, not exact labels); verified in-browser at rendered, unescaped HTML level | Help prose describing behaviours (not exact labels) rendered correctly unescaped; A3 holds for Phase 2's four tabs | **PARTIAL UPDATE**: Phase 3 (ipd-3-1) adds five editor-tips tabs authored in `onboarding`/`support`/`handover` voice register (warm, reassuring, behaviour-focused: "saving a section half-finished", "recovering Inactive Fields", "undo/redo", not exact button labels). Verified in-browser at rendered level; escaping path confirmed correct. A3 now covers nine help-tab instances across two voice registers — stays Pending (multiple surfaces proven behavioural, not overclaimed to premium/hub lifecycle). |
| A5 | The MetaBox help tab is acceptable editor-facing discoverability under the no-React boundary | Pending | Phase 3 (ipd-3-1) — partial | Editor tips tab present and gated on hasConfig() at render time; five curated tips render unescaped with resolvable "Full guide →" links; PHPUnit three-way gate tests (configured post type, non-configured post type via temp-theme-dir, non-post-base screen) all green; browser screenshot confirms visual render on a SEK-configured post-edit screen | The MetaBox tips tab ships as an acceptable in-plugin orientation surface under the no-React boundary; the absent branch (non-configured post type) is tested via PHPUnit temp-theme-dir and proven unreachable live (no Docker site ships an unconfigured post type — all carry `main.yaml` catch-all). A5 holds for the editor-facing tips tab as a discovery mechanism within the no-React constraint. | **PARTIAL UPDATE**: A5 validated when (Phase 3 ipd-3-1), validation method (tab renders, gate tests pass, browser confirms visible), outcome (MetaBox help tab acceptable; absent branch unreachable live, proven in PHPUnit). Stays Pending — not overclaimed to full UX acceptability pending live editor feedback; the positive render branch is proven, the unreachable absent branch is proven in isolation (PHPUnit, no live navigate-and-fail), no feedback-based observation yet. |

**AVL disposition**: A1 remains Pending (centralisation logic proven, lifecycle unfolded). A3 updated with Phase 3 partial evidence (nine help-tab instances covering two voice registers, behaviours not exact labels held; stays Pending, not overclaimed to premium/hub). **A5 updated with Phase 3 partial evidence** (MetaBox tips tab rendered and gated correctly; gate tests and browser confirmed; stays Pending pending live feedback on acceptability as an editor-facing discovery mechanism). No row closes this phase — all three stay at Pending with grounded partial evidence recorded.

## Lessons Applied

- **`negative-enqueue-assertion-discipline`** (prescribed, load-bearing) — Applied directly: four new tests pair positive/negative shapes covering both halves of the gate independently (non-configured post type via temp-theme-dir with no post-type YAML or main.yaml catch-all; non-post-base screen), and `freshScreen()`'s existing `set_current_screen()` + `remove_help_tabs()` reset pattern was reused unchanged so no negative assertion could false-pass on a tab leaked by earlier test.

- **`config-enablement`** (prescribed, load-bearing) — The unit-test coordinate is the temp-theme-dir config built by `createDocsHelpTabsWithConfiguredPage()` (mirroring `MetaBoxTest::setUp()` pattern), not an assumed flag; the browser-reachable coordinate this gate protects is `page` post-edit screen against the shipped theme config, consistent with the lesson's stated coordinate.

- **`premium-suite-default-test`** (universal, load-bearing) — Ran `make test` verbatim, which runs both free and premium suites unconditionally; both passed green (590 + 262 tests).

- **`test-failures-never-out-of-scope`** (universal, load-bearing) — Not triggered; no failures surfaced during implementation or final `make test` run.

- **`agent-git-discipline`** (universal, load-bearing) — No `git commit` run; all changes left staged/unstaged for the orchestrator to commit.

- **`detector-must-not-contain-its-own-token`** (universal, load-bearing) — Not directly applicable (no in-suite banned-token assertion was added to DocsHelpTabsTest.php), but the equivalent authoring-time check (word-boundary scan over new `Strings.php` copy for banned terms and em dashes, run as a standalone verification step rather than an in-suite PHPUnit assertion per the generator result) was performed and returned clean.

## No Coordination Notes

No out-of-scope findings were deferred. The generator and evaluator made no handoff findings requiring downstream coordination.

## Files Changed

```
 M .context/praxis/specs/in-plugin-docs/tasks/ipd-3-1/handoffs/index.yaml
 M site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php
 M site/web/app/plugins/section-editor-kit/includes/Strings.php
 M site/web/app/plugins/section-editor-kit/section-editor-kit.php
 M site/web/app/plugins/section-editor-kit/tests/DocsHelpTabsTest.php
```

301 insertions, 22 deletions. No `.ts`/`.tsx`, no `build-profiles/`, no `vite.config.ts` — PHP-only feature. No `dist/` changes.

## Iteration History

**Generator iteration 1**: Completed ipd-3-1 on first iteration. No rework needed.  
**Evaluator iteration 1**: PHPUnit and browser gates passed. No rework needed.  

Both primary gates (make test, agent-browser) passed on the first run. Phase 3 complete.
