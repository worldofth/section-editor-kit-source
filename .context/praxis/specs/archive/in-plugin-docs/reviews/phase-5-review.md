# Code Review: in-plugin-docs - Phase 5: Help & Resources hub

## Summary

Phase 5 is the final content phase of `in-plugin-docs`. Its single implementation task (`ipd-5-1`) adds a new "Help & Resources" hub admin page to the FREE plugin: a visible `add_submenu_page('sek-config', …, 'sek-help-resources', …)` in `AdminPages::registerMenu()` plus a `renderHelpResourcesPage()` method that echoes grouped `Full guide` link-outs into the docs-site (three groups — Defining sections / Reference / Editing) and the five curated editor tips first shipped by ipd-3-1. The phase's load-bearing structural change is factoring those five tips out of `DocsHelpTabs::buildEditorTipsContent()`'s private inline array into one shared `public static function DocsHelpTabs::editorTips(): array`, now consumed by both the MetaBox editor-tips Help tab and the hub.

The implementation is clean and correct. Every docs link routes through the free substrate (`sek_docs_url(\SEK\DocsLinks::x())`); all 11 consumed slugs re-verify byte-for-byte against the live `docs-site/astro.config.mjs` sidebar; the shared-tips factoring is byte-preserving (the pre-existing `DocsHelpTabsTest` MetaBox regression passes unmodified); no premium registry method is linked from the free hub; the hub itself gets no Help tab; and both PHPUnit suites are green. The scope is strictly PHP-only — `dist/` is untouched.

One Medium finding: the manifest's documentation-template customisation prescribed grounded partial AVL updates for **A1, A3, and A5** this phase, and the code produced A3-relevant evidence (new descriptive hub prose), but the documentation step updated only A1 and A5 — A3 was silently skipped. This matches the AVL-evidence gap pattern raised as an M1 in every prior phase review of this spec, and the fix is a small `spec.md` edit.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` | +67 | PASS — submenu registration + `renderHelpResourcesPage()` + `renderDocsLinkParagraph()` helper; correct capability guard, wrap/h1/escaping, pure link-outs |
| `site/web/app/plugins/section-editor-kit/includes/DocsHelpTabs.php` | +29/-8 | PASS — five-tip array factored into `public static editorTips()`; `buildEditorTipsContent()` now iterates it; rationale docblock names both callsites; rendering byte-identical |
| `site/web/app/plugins/section-editor-kit/includes/Strings.php` | +105 | PASS — 17 new `__()` strings, all in the free `section-editor-kit` domain via `self::DOMAIN`; no banned words, no em dash in copy |
| `site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php` | +98 | PASS — 4 new tests (submenu registration, capability guard, grouped links + tips output, shared-source contract) |
| `.context/praxis/specs/in-plugin-docs/spec.md` | +2/-2 | WARN — A1 and A5 updated with Phase 5 evidence; A3 not updated despite prescribed evidence (M1) |
| progress/tasks indexes + session-014 + handoffs | — | PASS — deviation session, two pre-approved judgement-call deviations recorded |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | PHP-only phase; no TS/TSX touched (independently confirmed — zero non-`.php` files under `site/`) |
| Lint | N/A | PHP-only; no JS/TS lint surface changed |
| Tests | PASS | `make test` both suites green: free 594 tests / 1905 assertions / 1 pre-existing skip; premium 281 tests / 1382 assertions. Independently re-ran `--testdox` per file: 4 new `AdminPagesTest` hub tests present and passing; `DocsHelpTabsTest` 18 tests all pass, including the MetaBox `test_editor_tips_tab_content_links_through_docs_substrate` regression, unmodified |
| Build | N/A | No bundle rebuild; `git diff --stat -- '**/dist'` empty |

Both-suites discipline (`premium-suite-default-test`) is satisfied. I independently confirmed — not by dot-count but by `--testdox` per file — that both the new free `AdminPagesTest` hub tests and the `DocsHelpTabsTest` regression actually executed and passed. Note the PHPUnit multi-path pitfall the evaluator surfaced (see Process Observations): a combined `--testdox tests/AdminPagesTest.php tests/DocsHelpTabsTest.php` silently runs only the first file; both must be run separately.

## What's Good

- **The shared-tips factoring is textbook.** `DocsHelpTabs::editorTips()` is the single source of the five tip→link pairs, consumed by `buildEditorTipsContent()` (MetaBox tab) and `AdminPages::renderHelpResourcesPage()` (hub). Its docblock explicitly names both callsites and warns a future N=3 consumer to read from it rather than inline a third copy — exactly the `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` discipline. The five `Strings::docsEditorTip*()` strings are unchanged, and the MetaBox rendered output is provably byte-identical (the pre-existing regression test passes without modification).
- **No copy-paste duplicate.** The five `docsEditorTip*()` calls appear exactly once each in the tree — inside `editorTips()` — with no second inline list anywhere.
- **`renderDocsLinkParagraph()` helper** keeps the 11 link-out anchor markup + escaping shape (`esc_url(sek_docs_url())` + `esc_html()` + `rel="noopener"`) in one place.
- **Correct hub shape.** `renderHelpResourcesPage()` mirrors the shipped `renderContentTypesPage()` shell (capability guard → `wp_die`, `<div class="wrap">`, `<h1>`, escaped output) but as a pure link-out page with no `handleAction()`, no `isConfigured()` gate, no list-table — so the hub renders regardless of theme config.
- **No Help tab on the hub.** No `load-config-editor_page_sek-help-resources` hook is registered, no `add_help_tab()` targets the hub, and `addEditorTipsTab()` gates on `$screen->base === 'post'` so it cannot leak onto the hub screen. The evaluator confirmed the absence in-browser.
- **Tests assert on `DocsLinks`-path substrings, not the domain literal**, so they survive a `SEK_DOCS_BASE_URL` change — a deliberate, robust choice.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Assumption Validation Log: A3 not updated with Phase 5 partial evidence** (`spec.md:52`)

The manifest's documentation-template customisation explicitly stated that "AVL A1 …, A3 (help-tab/hub prose describing behaviours won't drift), and A5 … all gain grounded partial updates this phase." The documentation step updated A1 (→ "Phase 5 — final") and A5 (→ "Phase 5 — partial") but did **not** touch A3, whose `Validated When` still reads only "Phase 2 (ipd-2-1) — partial; Phase 3 (ipd-3-1) — partial". The documentation process-reflection confirms the gap: it records identifying "A1 and A5 as candidates for ipd-5-1 evidence" and authoring "two partial-evidence updates" — A3 was never considered.

The hub is a genuine A3 evidence surface: it adds new descriptive prose — the orienting intro paragraph plus three group headings and 11 concept/topic-oriented link labels (e.g. "The Config Editor admin UI", "Editing field values and conditional visibility") that describe behaviours/concepts rather than exact React UI labels, which is precisely the drift-resistance A3 tracks. A grounded "Phase 5 (ipd-5-1) — partial" row should have been added, preferring partial-evidence over overclaiming.

This is the same AVL-evidence-gap finding raised as M1 in the Phase 3 review (A5+A3 partial) and Phase 4 review (A1+A4 partial); the fix is a small `spec.md` edit, not a code change. Route to review-fix. (A1 and A5 were updated correctly and are not over-claimed — both stay Pending with accurate "rename-absorption untested" / "no direct editor feedback yet" rationale.)

### Low (L)

**L1 — Tip-paragraph rendering markup is duplicated across the two consuming surfaces** (`AdminPages.php` render loop vs `DocsHelpTabs.php buildEditorTipsContent()`)

The load-bearing requirement — the tip *data* living in one source — is fully met by `editorTips()`. However, the per-tip *markup* (`<p>` + `esc_html($tip)` + ` ` + `<a href=esc_url(sek_docs_url($docsPath)) target="_blank" rel="noopener">` + `docsFullGuideLabel()` + `</a></p>`) is written out inline in both `renderHelpResourcesPage()` and `buildEditorTipsContent()`. This is acceptable and I do not recommend changing it: the two output contexts genuinely differ (one echoes directly, the other accumulates a return-string for `add_help_tab`'s `content`), the escaping is identical and correct in both, and a shared tip-paragraph renderer would have to bridge echo-vs-return. Noted only for completeness — if a future surface adds a third tip render, a shared `renderTipParagraph()` returning a string (echoed or concatenated by callers) would be the natural consolidation. No action required this phase.

### Process Observations

#### Common Friction Points

- **PHPUnit silently drops the second positional test-path in a multi-file `--testdox` invocation.** The evaluator's prompt-suggested command `vendor/bin/phpunit --testdox tests/AdminPagesTest.php tests/DocsHelpTabsTest.php` exited "OK (75 tests…)" — exactly `AdminPagesTest.php`'s own count — and printed no `DocsHelpTabs` group at all, silently dropping the regression file. The evaluator caught this and re-ran each file separately (and I independently reproduced the per-file runs). Had the evaluator trusted the combined count, the MetaBox non-regression proof would have rested on a run that never executed the regression test — the exact "pass resting on a count that never confirmed the new tests ran" failure mode the phase prompt warns is a High finding. It was caught, so no finding results, but the prompt-suggested command shape is a latent template defect (see Section 3, Recommendation 1).
- **agent-browser click-then-navigate and scoped-snapshot backpressure.** The evaluator hit transient `os error 11` backpressure on consecutive scoped snapshots and a non-navigating sidebar click; both were worked around by `agent-browser open '<quoted-admin-url>'` and an unscoped `snapshot -i` grep. Consistent with existing agent-browser MEMORY.md idioms; no new lesson needed.

#### Effective Patterns

- **Batched runtime-reads before any edit.** The generator read all six runtime-read-list files (AdminPages, DocsHelpTabs, Strings, DocsLinks, astro.config.mjs, ipd-3-1 handoff) in one pass, so every `Edit` matched its `old_string` first try — `handoff-runtime-read` applied as designed, catching that the four predecessor files had drifted from their advisory line numbers.
- **Voice-aware authoring up front.** New copy was written with `voice.yaml`'s banned list in mind, so the em-dash + banned-word sweep needed no fix-up pass.

#### Prompt Improvement Recommendations

See Section 3, Recommendation 1 (evaluator template `--testdox` multi-path note) and Recommendation 2 (documentation template AVL row-completeness against the manifest's prescribed rows). Both are supported by this phase's process reflections.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`ipd-5-1` prescribed two lessons: `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 3) and `handoff-runtime-read` (weight 5). Both were self-reported in session-014 and both are confirmed by the code evidence.

- **`shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`** — PRESCRIBED, APPLIED, CONFIRMED. The five-tip array was factored once into `DocsHelpTabs::editorTips()` (an N=2 cross-callsite reuse: MetaBox tab + hub) rather than inlined twice, with a docblock naming both callsites and directing a future N=3 consumer to read from it. The diff (`DocsHelpTabs.php` new `editorTips()` + docblock; no second `docsEditorTip*()` call site) is exactly what the lesson prescribes. Effective — this is the phase's load-bearing decision and the lesson framed it correctly, including the N=2-borderline "factor because it is curated content the surfaces must not drift on" rationale.
- **`handoff-runtime-read`** — PRESCRIBED, APPLIED, CONFIRMED. The generator read the live predecessor files rather than trusting the prompt's advisory line numbers, confirmed the five tip→link pairs verbatim before extracting, and achieved byte-identical MetaBox output (proven by the unchanged, passing regression test). The process-reflection's `predecessor_reads` block names the ipd-3-1 and ipd-1-1 reads. Effective — directly prevented a copy-paste tips duplicate, the drift failure this lesson exists to stop.

Universals reported in session-014 (`detector-must-not-contain-its-own-token`, `test-failures-never-out-of-scope`, `agent-git-discipline`) are consistent with the evidence: the banned-word/em-dash sweep encoded the em dash by codepoint (not the literal glyph), `make test` was green first run with no failure to fix, and no `git commit` was run by the agent.

No lesson was claimed but contradicted by the code; no non-prescribed lesson was clearly violated.

### Suggested Actions

- **New lessons**: None recommended. The two prescribed lessons already capture this phase's patterns (shared-source factoring + runtime-read), and both applied cleanly.
- **Weight adjustments**: None. `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 3) applied successfully as its first real cross-callsite factoring in this spec, but a single successful application is not grounds for a bump; leave at 3. `handoff-runtime-read` (weight 5) is already at max.
- **Summary rewrites / deprecations / merges**: None. Both lessons' one-liners guided implementation accurately.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ipd-5-1` has a `task-creation-result.md` handoff and a manifest with seven customisations over `templates/generator/general.md` + `templates/evaluator/prompt.md` + `templates/documentation/deviation.md`.

- **Prompt effectiveness**: High. The generator produced exactly what the task-creation reasoning intended — the shared-tips factoring landed as `DocsHelpTabs::editorTips()` (the prompt's named shape), the grouped link-outs matched the suggested Defining sections / Reference / Editing IA, no new `DocsLinks` method was needed, and the hub got no Help tab. The two recorded deviations are both pre-approved prompt-anticipated judgement calls (shared-tips placement on `DocsHelpTabs` vs `Strings`; descriptive per-link labels vs generic), not plan departures.
- **Prompt issues**: One. The evaluator prompt suggested a combined multi-file `--testdox` command that silently drops the second file (see Recommendation 1). The generator prompt had no traceable friction (all edit sites located first try).
- **Template catalogue usage**: Appropriate. `deviation.md` was correctly chosen over `standard.md` given the genuine latitude on factoring shape and link grouping. The generator's `general.md` "static context declined for canonical project files" pattern (annotated runtime-read list) worked well.
- **Validations accuracy**: Strong. The evaluator's bespoke gates (dist-unchanged; the one-hit `localhost:4321` sweep; em-dash-by-codepoint; banned-word; slug re-verification; DocsHelpTabs regression) all fired correctly and matched my independent re-runs. The one gap was the multi-path `--testdox` shape, which the evaluator itself compensated for.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ipd-5-1 | `templates/base/standard-pipeline.yaml` | 7 customisations (FREE submenu-page adaptation of general.md; shared editor-tips factoring; grouped free-surface link-outs; no-Help-tab-on-hub gotcha; static-context-declined runtime-read list; PHP+free-browser evaluator with one-hit URL sweep; deviation.md for latitude + AVL A1/A3/A5) | None structural — generator followed the general.md echo-method shape and deviation.md documentation spine faithfully |

### Pattern Observations

- **Customisation candidates**: The "FREE-plugin admin submenu page mirroring `renderContentTypesPage()` shell" adaptation of `general.md` has now recurred across the free admin-page tasks in this spec (ipd-2-1, ipd-2-2, ipd-5-1). It remains a per-task customisation rather than a template, which is fine for a spec-local pattern; not yet worth a dedicated template.
- **Context removal candidates**: None. The declared runtime-read list files were all used.
- **Optional step candidates**: None — single-task phase.
- **Handoff format candidates**: None — all handoffs parsed cleanly downstream.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` § the test-execution / `--testdox` confirmation guidance (the section instructing the evaluator to confirm named tests ran via `--testdox`).
- **Change**: Add a one-line caveat that a single `phpunit --testdox` invocation with **multiple positional test-path arguments silently honours only the first** — instruct the evaluator to run each test file in a **separate** `--testdox` invocation (or use a directory/testsuite filter), never a space-separated list of file paths.
- **Evidence**: ipd-5-1 evaluator process-reflection (`tool_friction`, count 1) and evaluator-result-1.md discovery note: the suggested `--testdox tests/AdminPagesTest.php tests/DocsHelpTabsTest.php` returned "75 tests" (AdminPagesTest alone) and dropped DocsHelpTabsTest entirely; the evaluator re-ran per file. The evaluator itself flagged this as likely to recur "across remaining in-plugin-docs tasks that ship both a submenu test file and a Help-tab regression test file."
- **Rationale**: This exact command shape is the canonical way this spec confirms "both the new test and the regression test ran," and the phase prompt classifies a pass resting on an unconfirmed test-run as a High finding. Codifying the single-argument caveat removes a per-task rediscovery cost and closes the latent gap where a combined count could mask a never-executed regression file.

**Recommendation 2** (priority: low)
- **Template**: `templates/documentation/deviation.md` § the Assumption Validation Log update step.
- **Change**: When the task's manifest / task-creation prompt names specific AVL rows to update this phase, instruct the documentation step to enumerate *that prescribed set* and disposition each row explicitly (update with partial evidence, or record why no evidence was produced) — rather than re-deriving candidate rows from scratch, which can miss a prescribed row.
- **Evidence**: ipd-5-1's manifest prescribed A1, A3, and A5 partial updates; the documentation reflection records identifying only "A1 and A5 as candidates" and A3 was skipped (M1). The same AVL-evidence gap was raised as M1 in this spec's Phase 3 and Phase 4 reviews — a recurring pattern the review-fix step keeps having to catch after the fact.
- **Rationale**: Anchoring the AVL update to the manifest's prescribed row set (rather than the documenter's independent re-derivation) prevents the recurring "prescribed row silently unlogged" gap and reduces downstream review-fix churn.

---

## Phase 5-Specific Analyses

### Appendix A — Phase 5 Content Acceptance Closure

**Slug re-verification (review trigger).** Every `DocsLinks` method the hub link-outs consume, re-grepped independently against the live `docs-site/astro.config.mjs` sidebar (not the frozen list):

| DocsLinks method | Returned slug | In live `astro.config.mjs` sidebar? |
|---|---|---|
| `sekYml()` | `defining-sections/sek-yml` | Y (line 39) |
| `configEditor()` | `defining-sections/config-editor` | Y (line 46) |
| `configAndYaml()` | `defining-sections/config-and-yaml` | Y (line 36) |
| `fieldTypes()` | `defining-sections/field-types` | Y (line 37) |
| `fieldTypesCatalogue()` | `reference/field-types-catalogue` | Y (line 72) |
| `configuration()` | `reference/configuration` | Y (line 71) |
| `editingValues()` | `editing/editing-values` | Y (line 53) |
| `historyAndClipboard()` | `editing/history-and-clipboard` | Y (line 54) |
| `livePreview()` | `editing/live-preview` | Y (line 56) |
| `lostValues()` | `editing/lost-values` | Y (line 55) |
| `composingPages()` | `editing/composing-pages` | Y (line 52) |

All 11 present. Group placement is on-topic: the Defining-sections group's four slugs all live under the sidebar's "Defining Sections · For developers" group; the Reference group's two under "Reference"; the Editing group's five under "Editing · For content editors". Note `lostValues()` correctly returns the `editing/lost-values` slug (line 55), not the distinct `core-concepts/lost-values` slug (line 29). With the hub added, this trigger is now exercised across every consuming surface in the spec: the free admin help tabs, the two inline links, the MetaBox tips tab, the premium tabs, and this hub. **MET.**

**Submenu registration.** `sek-help-resources` registers under the `sek-config` parent with `manage_options`, placed third among the visible submenus (Sections, Content Types, Help & Resources), before the hidden `sek-config-edit` page (parent `null`). Cited: `AdminPagesTest::test_register_menu_adds_help_resources_submenu_under_sek_config_with_manage_options` (asserts slug present under `sek-config`, `manage_options` capability, and — negatively — that `sek-help-resources` is not itself a parent slug), passing in my independent `--testdox` run; the evaluator's in-browser `#adminmenu` snapshot confirmed the item's position. **MET.**

**Hub renders link-outs + editor-tips list.** `renderHelpResourcesPage()` outputs the h1, intro, three `<h2>` group headings with their link-outs, and the five editor tips. Cited: `AdminPagesTest::test_render_help_resources_page_outputs_grouped_doc_links_and_editor_tips` (asserts one link per group + a tip string + the `sek_docs_url()`-built href), passing; the evaluator confirmed in-browser that the grouped link-outs and all five tips render. **MET.**

**Links resolve.** Each `Full guide` href is `sek_docs_url(DocsLinks::x())`-built (no bare-path or domain literal). Cited: evaluator in-browser confirmation that all 11 group links and 5 tip links resolve to correct `sek_docs_url()`-built paths, plus the PHPUnit assertion on `sek_docs_url(DocsLinks::sekYml())` / `sek_docs_url(DocsLinks::historyAndClipboard())` appearing in output. **MET.**

**Shared-tips factoring / MetaBox non-regression.** The five tips live in one shared source (`DocsHelpTabs::editorTips()`); the MetaBox editor-tips tab's rendered output is unchanged — the pre-existing `DocsHelpTabsTest::test_editor_tips_tab_content_links_through_docs_substrate` regression passes **unmodified** (I confirmed `DocsHelpTabsTest.php` is not in the diff and all 18 of its tests pass via `--testdox`), and the evaluator's live spot-check on `post-new.php?post_type=page` showed the five tips rendering with identical text/hrefs (checkpoint-02 screenshot). No copy-paste duplicate exists — the five `docsEditorTip*()` calls appear exactly once each, inside `editorTips()`. The `editorTips()` docblock names both callsites. **MET.**

**Voice-ban closure (mixed registers) + free domain.** Independent re-greps over the new hub strings:
- Em dash (U+2014) over the new region (`sed -n '671,780p' Strings.php | rg $'—'`): the only hit is the section comment `// AdminPages.php — Help & Resources hub (ipd-5-1)` — a PHP comment, not translatable copy; zero em dashes in any `__()` literal (matches the ipd-3-1 precedent that comment-only em dashes are acceptable, since the voice ban governs copy).
- Banned words (`rg -in '\b(solution|page builder|component|block|custom|content type|seamless|frictionless|effortless|easy|simple|powerful|robust|disrupt|revolutionary|game-changing|innovative|smart|clever)\b'` over the new region): zero hits (exit 1).
- Domain: all 18 `__()` calls in the new region carry `self::DOMAIN` (== `section-editor-kit`, the free domain); no bare `__()`; `docsFullGuideLabel()` is reused, not duplicated.

Judgement: the config/reference link-out copy reads in the `docs` register (concept/topic-oriented labels, orienting intro), and the editor-tips section carries ipd-3-1's onboarding/support register unchanged (the strings are byte-identical, drawn from the shared source). **MET.**

**Zero hardcoded docs URLs (free source, one-hit semantics).** `rg -n 'localhost:4321' site/web/app/plugins/section-editor-kit --glob '!**/tests/**' --glob '!**/dist/**'` returns exactly one line — `section-editor-kit.php:29: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/')` — the sole legitimate constant definition. No hit in `renderHelpResourcesPage()`, `renderDocsLinkParagraph()`, or any new `Strings.php` hub method. No premium-only registry method (`massMigration` / `globalSections` / `globalSectionsAuthoring`) is linked from the free hub. **MET.**

**`dist/` unchanged.** `git diff da8ad5e5..7cb0092c --stat -- '**/dist'` returns empty. The diff touches no `.ts`/`.tsx` and no build config (independently confirmed: zero non-`.php` files changed under `site/`). **MET.**

---

## Recommendation: APPROVE

Phase 5 is sound. The hub is correctly registered (`sek-config` parent, `manage_options`, visible submenu), the render method follows the shipped list-page shell as a pure link-out page with no config gate and no self-Help-tab, every link routes through the `sek_docs_url(\SEK\DocsLinks::x())` substrate with all 11 slugs re-verified against the live sidebar and no premium leakage, the voice/domain closure is clean, and — most importantly — the load-bearing shared-tips factoring is byte-preserving with the MetaBox regression test passing unmodified and no copy-paste duplicate anywhere. Both PHPUnit suites are green and both the new tests and the regression were independently confirmed to have executed. `dist/` is untouched.

The single Medium finding (M1: A3 not given its prescribed Phase 5 partial-evidence AVL row) is a small `spec.md` documentation edit with no bearing on code correctness, consistent with the AVL-evidence-gap pattern this spec's review-fix step has handled cleanly in Phases 3 and 4. The L1 markup-duplication note requires no action. I recommend **APPROVE**, with M1 (and, optionally, the two low-priority Section 3 template recommendations) routed to a Phase 5 review-fix before the full-spec review and spec closure.
