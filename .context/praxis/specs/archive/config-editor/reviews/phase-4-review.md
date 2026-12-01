# Code Review: config-editor - Phase 4: Content-type meta-config

## Summary

Phase 4 contains a single implementation task, ce-4-1, which authors `configs/meta/content-type.yaml` (176 lines) to describe how to edit content-type configs via the existing React editor, and wires `AdminPages::renderEditorPage()` to branch on `$type` and dynamically populate the sections transfer-list via a new `injectSectionOptions()` method. Five PHPUnit tests cover the injection logic, type routing, empty-list safety, and structural verification. The task passed cleanly in two iterations — the initial generator run produced a correct implementation; iteration 2 addressed two minor qualitative findings (unused `$metaConfigPath` variable, missing `break` in the inner loop of `injectSectionOptions`).

Mechanical validation is clean: PHP test suite passes 210/210 (557 assertions) and the four browser checkpoints (editor loads, preview toggle gates debounce, transfer-list populated, save completes) all passed. However, a real save executed during browser testing against the live `site/web/app/themes/sage/config/post-types/main.yaml` exposed three latent issues in the save/dump path (YAML inline depth, bool→string coercion, verbose list-item layout) plus a test-isolation issue (browser tests mutated production data). The meta-config itself has a **completeness gap around tabbed content-type configs** (main.yaml-shaped data) that the round-trip save silently mangles — `triggersPreviewRefresh`, select options, and the sections list inside a `tab`'s `tabFields` cannot be represented in the editor, so editing a tabbed post-type through this meta-config loses data.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml` | +176/-0 | WARN (tabbed-layout completeness gap — see H1) |
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` | +67/-2 | PASS (branch + injectSectionOptions) |
| `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` | +148/-0 | PASS (5 new tests) |

Supporting artefacts (handoffs, process reflections, progress session, screenshots, index updates) are unchanged from the documentation step and are in order.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TypeScript changes |
| Lint | N/A | No TypeScript changes |
| Tests (JS) | N/A | No TypeScript changes |
| Build | N/A | No TypeScript changes |
| PHP tests | PASS | 210 tests, 557 assertions, 0 failures |
| Browser | PASS | 4 checkpoints, both iterations (see evaluator-result-1/2) |

PHP test run was executed locally (`make test`) and passed cleanly. The only stderr output is pre-existing `strpos`/`str_replace` null-deprecation warnings from `wp-includes/functions.php` — unrelated to Phase 4, carry-over from WordPress core on PHP 8.1+.

## What's Good

- **PHP glue is minimal and correct**: `injectSectionOptions()` walks the parsed meta-config array once, guards against missing/malformed structures, uses references + explicit `unset($topField)` / `unset($repeaterField)` to avoid the classic PHP reference-retention bug, and handles the empty section list gracefully (produces an empty options array, tested explicitly).
- **Handle naming discipline**: `sectionsOptions` follows the `{typeName}{PropertyName}` camelCase convention established by `section.yaml` (selectOptions, selectDisplay, tabsFields, etc.). The generator explicitly documented the rationale for not naming the field `sections` (would collide with the `type` select's `value: sections` option).
- **Type routing reused existing plumbing**: `renderContentTypesPage()` already sets `type=content-type` on the edit-link URL in Phase 2, and `renderEditPage()` already dispatched on `$_GET['type']`. Phase 4 did not have to touch URL construction or routing — it added one branch inside `renderEditorPage()` and the new `injectSectionOptions()` helper.
- **showWhen string "true" gotcha respected**: `previewDebounce` correctly uses `showWhen: {field: preview, value: "true"}` as a string, matching the switch-field storage convention documented in the plan and reinforced in the ce-3-1 lesson.
- **Test coverage targets the real concerns**: the five new tests cover (1) injection produces `{label, value}` pairs, (2) empty list is safe, (3) `type=content-type` loads the content-type meta-config, (4) `type=section` still loads the section meta-config, and (5) a structural test decoding the `data-config` JSON and walking the tree to the `sectionsOptions` field. The structural test is particularly strong — it verifies the injection site, not just presence of substrings.
- **Iteration 2 discipline**: both low-severity qualitative findings (unused variable, missing `break`) were fixed despite being non-blocking, consistent with the `review-fix-all-scope` lesson. No scope creep.
- **Robust reference iteration**: The `foreach ... as &$topField` / `unset($topField)` pattern is used correctly for both the outer and inner loops. The missing `break` in the inner loop was caught in iteration 1 and fixed.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

**H1: Content-type meta-config cannot round-trip tabbed configs (main.yaml shape)**

The meta-config describes the flat `post.yaml` shape correctly but is structurally insufficient for the tabbed `main.yaml` shape. Three sub-problems chain together:

1. **No `triggersPreviewRefresh` on nested fields.** Inside `tabFields` (the repeater that shows when `type=tab`), the base fields are only `label / handle / type / description`. The top-level `fields` repeater does include `triggersPreviewRefresh`, but the nested `tabsFields` and `tabFields` repeaters omit it. `main.yaml` has `triggersPreviewRefresh: true` on `bg_color` (a select inside a tab), so loading `main.yaml` into the editor and saving would silently drop that flag.

2. **No type-gated options on nested fields.** Inside `tabFields`, a user can pick `type: select` but there is no `selectOptions` / `selectDisplay` / `selectMultiple` repeater visible — because the type-gated options only live at the *top-level* repeater entry. `main.yaml`'s `bg_color` has a 6-entry options list; editing `main.yaml` via this meta-config and saving would wipe those options entirely.

3. **No way to populate a nested `sections` list inside a tab.** The transfer-list injection only targets the top-level `fields → sectionsOptions` field. `main.yaml` has the sections list nested two levels deep: `fields[0].fields[0].fields[0]` (tabs → tab → sections with a `sections: [hero, cta, …]` array). `tabFields`'s type select does include `sections` as a value, but there is no child `sectionsOptions` field under `tabFields` for that branch. Editing the real `main.yaml` would lose the entire sections list.

Combined, the three problems mean the meta-config is fit for editing `post.yaml`-style flat configs only. `main.yaml` — which is **the other real content-type config in the theme and was used as the browser-test fixture** — will lose `triggersPreviewRefresh`, all select options, and the sections list on the first save through the editor.

The browser test didn't catch this because the evaluator saved the form mid-session without re-opening main.yaml to diff against the source, and the subsequent `git checkout` reverted the damage before commit. In other words: the only reason this slipped through is that the evaluator threw the mutation away.

**Evidence**:
- `configs/meta/content-type.yaml:104-138` — `tabFields` base field list shows no `triggersPreviewRefresh` and no type-conditional sub-fields.
- `configs/meta/content-type.yaml:78-102` — `tabsFields` likewise only permits `type: tab` with four base fields.
- `site/web/app/themes/sage/config/post-types/main.yaml:28-46` — `bg_color` has `triggersPreviewRefresh: true` plus `options.options` with 6 entries.
- `site/web/app/themes/sage/config/post-types/main.yaml:12-23` — `content` field inside the content tab has `type: sections` with a `sections: [hero, tabs_container, cta, …]` array.

**Suggested fix**: either (a) expand `tabsFields` and `tabFields` to mirror the top-level repeater's base fields (`triggersPreviewRefresh`) and type-gated options (`selectOptions`, `selectDisplay`, `selectMultiple`, and a `sectionsOptions`-equivalent), with `injectSectionOptions()` updated to walk to each of those nested locations; or (b) acknowledge the meta-config supports only flat post-type configs and explicitly refuse to load tabbed configs with an admin notice until Phase 5 is done. Option (a) is the right long-term answer because main.yaml is the more common shape. Option (b) is acceptable as a short-term guardrail.

Either fix must include a browser test that opens `main.yaml` (or a fixture shaped like it) and asserts the saved output still contains `triggersPreviewRefresh`, the `bg_color` options, and the nested `sections: [...]` list.

---

**H2: Browser tests mutate production theme config**

The ce-4-1 browser tests drove a real save against `site/web/app/themes/sage/config/post-types/main.yaml`. The mutated file was discarded before commit (confirmed: `git show 7c831b0 -- .../main.yaml` returns empty), but three substantive behaviours were observed that would otherwise have been committed into the theme:

- `preview: true` (bool) became `preview: 'true'` (quoted string) — bool coercion.
- Inline depth collapsed nested maps to flow style (`{a: b, c: d}`).
- List items were emitted on their own line (`-\n  label: …`) instead of compact (`- label: …`).

The evaluator caught these by eye and reverted manually — but relying on human vigilance to undo production-data corruption is not a scalable safety net, and the issues that were observed (H3, H4, H5, H6 below) would never have been visible without the live save.

**Suggested fix**: create a browser-test fixture directory (e.g. `.claude/specs/config-editor/tests/fixtures/post-types/`) with copies of `main.yaml` and `post.yaml`, point `.wce.yml`'s `postTypes` at it for the duration of a test, or use a dedicated test theme. Browser-test scenarios for the editor must not operate on live theme data. Track this as a review-fix — it is related to H1 (completeness) because the fixture would also be the test harness for the expanded meta-config.

---

**H3: `Yaml::dump` inline depth is too shallow for real content-type configs**

`ConfigFileManager::writeFile()` calls `Yaml::dump($data, 4, 2)` — inline=4, indent=2. Symfony's `$inline` parameter is "the level where you switch to inline YAML". With depth 4, any value at nesting ≥ 4 collapses to flow style (`{key: val, key: val}` / `[a, b, c]`), producing YAML that reads like JSON and diffs poorly. Real content-type configs regularly nest 5+ levels deep:

```
fields[0].fields[0].fields[0].options.options   ← depth 6
```

The live save of `main.yaml` demonstrated this — the `bg_color` select's `options.options` entries collapsed to flow style. `Yaml::dump($data, 10, 2)` (or higher) keeps output block-style all the way down, which is the convention in the existing hand-written YAML under `configs/post-types/`.

`duplicateFile()` has the same `Yaml::dump(…, 4, 2)` call and inherits the same problem.

**Evidence**:
- `includes/ConfigFileManager.php:197` — `$yaml = Yaml::dump($data, 4, 2);`
- `includes/ConfigFileManager.php:257` — `file_put_contents($absoluteNew, Yaml::dump($data, 4, 2));`
- `site/web/app/themes/sage/config/post-types/main.yaml` (hand-written source) — block style throughout.

**Suggested fix**: bump the inline depth to `10` (or to a large sentinel like `PHP_INT_MAX`) in both `writeFile()` and `duplicateFile()`. Add a PHPUnit test that round-trips a nested structure and asserts no `{` / flow-style marker appears in the output.

---

**H4: Switch field bool values are coerced to strings on save**

The live save mutated `preview: true` → `preview: 'true'`. This is consistent with the ce-3-1 lesson that switch fields store their values as the string `"true"` / `"false"` in editor state (required for showWhen matching), but it means the editor will silently **change the source type** of every boolean in any round-tripped YAML.

Two observable consequences:
1. Users expect YAML to round-trip byte-for-byte when they save a form without editing any bool fields. It does not.
2. Downstream consumers that strictly type-check (e.g. Sage's `ConfigLoader` or any JSON-schema validation) may reject a string `"true"` where a boolean was expected.

This is not a Phase 4 bug per se — it is a pre-existing behaviour of the switch-field storage contract — but Phase 4 is the first phase where the behaviour actually affects real on-disk data, because content-type configs have top-level bool fields (`preview`, `triggersPreviewRefresh`) whereas section configs do not.

**Suggested fix**: decide whether the editor should cast switch values back to bool at the **save boundary** (a small `json_decode`-time transform in `ConfigFormHandler` or a dedicated JSON→YAML transformer in Phase 5), and whether it should cast bool → string at the **load boundary** (so authors don't get a warning when opening a file with `preview: true`). Both directions are needed to fully close the round-trip. Phase 5 is the natural home for this — add it to the Phase 5 brief explicitly so the transformer covers bool casts as well as handle renames.

---

**H5: Sequence items dumped in expanded (non-compact) form**

Symfony YAML dumper emits sequence items with the marker on its own line when the item is a map:

```yaml
fields:
  -
    label: Page Layout
```

The convention in the hand-written configs is compact:

```yaml
fields:
  - label: Page Layout
```

Both are semantically equivalent, but the expanded form differs from every existing file under `configs/post-types/` and `themes/sage/config/post-types/`, which creates noisy diffs and trains humans to distrust the editor's output. Symfony's dumper has no built-in toggle for compact sequence layout.

**Evidence**: the live save of `main.yaml` produced `fields:\n  -\n    label: …` throughout. Referenced in the review scope as observation (3).

**Suggested fix**: three options in decreasing preference —
1. Post-process the dumper output with a regex that collapses `\s*-\n\s+(\w)` to `- $1` (only where safe — i.e. the next line is a scalar key, not another sequence). Add round-trip tests to prove stability.
2. Swap to a different YAML library (e.g. `yosymfony/yaml-dumper` or a custom dumper) that supports compact sequence layout.
3. Accept the verbose form and update the hand-written configs to match it via a one-time sweep, so future diffs are minimal.

Option (1) is pragmatic for Phase 4 scope; option (2) or (3) are longer-term.

---

### Medium (M)

**M1: `injectSectionOptions()` assumes `fields` is always the first top-level repeater**

The loop breaks on the first top-level entry whose handle is `fields`. This is correct for the current meta-config, but the control flow is fragile:

```php
foreach ($metaConfig['fields'] as &$topField) {
    if (!isset($topField['handle']) || $topField['handle'] !== 'fields') {
        continue;
    }
    // … operate on $topField['fields'] …
    break;
}
```

If a future edit adds a second `fields`-named entry (for a nested config or a hypothetical "advanced fields" repeater), the first match wins silently. There is no assertion that exactly one match was found, and no fallback if zero are found — the method returns the meta-config unchanged and the transfer-list silently stays empty.

This is adjacent to H1 — if the meta-config is expanded to populate nested `sectionsOptions` fields inside `tabFields`, the current "top-level `fields` only" walk is insufficient.

**Suggested fix**: rewrite as a recursive walk that finds **all** fields with `handle === 'sectionsOptions'` (regardless of nesting) and populates each. This future-proofs the method against H1's likely follow-up. Add a test that places a second `sectionsOptions` field one level deeper and asserts both are populated.

---

**M2: PHP injection tests assert substrings, not structure, for three of five cases**

Four of the five new PHPUnit tests use `assertStringContainsString` to verify the rendered output. The structural test (`test_section_handles_are_transformed_into_label_value_option_pairs`) is strong, but the other four can false-pass if the substring appears anywhere in the output for an unrelated reason:

- `test_render_edit_page_content_type_injects_section_handles_as_transfer_options` asserts `"value":"hero"` is in the output — but any section field with a hero-related label could collide.
- `test_render_edit_page_content_type_uses_content_type_meta_config` asserts `"sectionsOptions"` is in the output — fine so long as that string never appears in the section meta-config.
- `test_render_edit_page_section_type_uses_section_meta_config` asserts `"templatePath"` is in the output — same caveat in the other direction.
- `test_render_edit_page_content_type_with_empty_section_list_produces_empty_options` asserts `"value":"hero"` is **not** in the output — which is a weaker assertion than "the options array is empty".

**Suggested fix**: refactor the four substring-based assertions to the structural pattern used in `test_section_handles_are_transformed_into_label_value_option_pairs` — decode the `data-config` JSON, walk to the `sectionsOptions` field, assert on its `options.options` array directly. This eliminates the collision risk and matches the structural test's approach.

---

**M3: `configFileManager->listSections()` is called inside `injectSectionOptions()` — hidden I/O on the render path**

`renderEditorPage()` now calls `listSections()` via `injectSectionOptions()` on every content-type edit page load. `listSections()` recursively walks the sections directory, parses each YAML file with `Yaml::parseFile()`, and returns the result. For a theme with 50+ sections, this is non-trivial work on every page load, and there is no caching layer.

This isn't a regression — `listSections()` is called anywhere the sections list page renders, and WordPress admin pages are not hot paths. But the injection hides the I/O behind a private method name that doesn't hint at filesystem work, which makes it easy for a future maintainer to call `injectSectionOptions()` in an unexpected place and be surprised.

**Suggested fix**: document the cost in the `injectSectionOptions()` docblock (`@note Calls ConfigFileManager::listSections() which performs filesystem I/O`). Optionally, memoize `listSections()` within a single request in `ConfigFileManager` (a cheap static-cache pattern). Low priority — flag, don't block.

---

**M4: No test for the `listSections()` shape contract at the injection boundary**

`injectSectionOptions()` does `$section['label'] ?? $section['handle'] ?? ''` and `$section['handle'] ?? ''`. If a future change to `ConfigFileManager::listSections()` returns a different shape (e.g. nests the handle under `meta.handle`), the injection would silently fall through to empty strings and the transfer-list would render with blank labels — which is hard to catch in browser tests because the user sees "no options" rather than an error.

**Suggested fix**: add a PHPUnit test that asserts the injection method receives the exact `{path, handle, label, category}` shape documented in `ConfigFileManager::listSections()` and asserts what happens when a field is missing (fallback to handle → empty string).

---

### Low (L)

**L1: `injectSectionOptions()` never handles the case where a section has neither `label` nor `handle`**

The fallback chain is `$section['label'] ?? $section['handle'] ?? ''`. If both are missing, both the label and the value become `''`, and the resulting option is unusable (empty value, empty label). There is no test for this edge case. A discovered section with a malformed YAML that lacks both keys would still appear in `listSections()` results because `listSections()` only filters on valid YAML and `is_array($parsed)` — it does not filter on having a handle.

**Suggested fix**: in `injectSectionOptions()`, skip sections whose handle is empty (these cannot be referenced by handle anyway). Add a test with a malformed fixture.

---

**L2: `configs/meta/content-type.yaml` lacks a top-level description comment**

`section.yaml` opens with a header comment block explaining the structure and the handle-naming convention (see line 1-3 of `section.yaml`'s top-level property block). `content-type.yaml` jumps straight into `fields:`. A one-line header comment explaining the file's purpose and its relationship to `section.yaml` would improve discoverability.

**Suggested fix**: add a header block. Low priority, cosmetic.

---

**L3: Meta-config allows `type: textarea` but provides no type-gated options for it**

The top-level repeater's type select exposes `textarea` as a value, but there is no `textareaMinLength` / `textareaMaxLength` type-gated field (unlike `section.yaml` which has both). Since content-type configs in the theme don't use textarea fields, this is cosmetic rather than broken — but it's inconsistent with the section meta-config's treatment of textarea.

**Suggested fix**: either add the textarea type-gated options for consistency, or remove `textarea` from the type select. Low priority.

---

**L4: Content-type meta-config's `previewDebounce` field has no `description` or default guidance**

The field is a `number` with no units, no min/max, no default hint, and no description. Users have to know from the plan docs that the unit is milliseconds. The label says `Preview Debounce (ms)` which is a partial fix, but an explicit `description: "Milliseconds to wait after the last change before refreshing the preview."` would be better UX.

**Suggested fix**: add a description string. Cosmetic, non-blocking.

---

## Section 2: Task Design Assessment

**Prompt effectiveness.** The ce-4-1 generator prompt was effective — both iterations produced correct output and the one design deviation (`sectionsOptions` handle instead of `sections`) was a good call that the generator explained upfront. The prompt's explicit `showWhen` string-"true" reminder was honoured. The scope restriction (subset of field types: sections/tabs/tab/select/text/textarea/number/switch) kept the YAML manageable.

**Prompt issues.** The prompt did not require the generator to enumerate which real content-type configs the meta-config must round-trip. It said "the meta-config must describe both flat and tabbed patterns" but did not require the generator to walk `main.yaml` and confirm that **every** field it contains can be edited through the meta-config. The result is H1 — the tabbed case has structural coverage (`tabs`/`tab` in the type select) but missing content coverage inside the nested repeaters. A "write a checklist of every unique field-option combination in `main.yaml` and confirm each is reachable in the meta-config" step would have caught it.

**Template catalogue usage.** `generator/general.md` adaptation was appropriate. The evaluator's two-validation set (`php-test`, `browser`) was correct.

**Validations accuracy.** The `[php-test, browser]` validations are the right pair, but the browser validation was weak in two respects:
1. No round-trip check — the browser test saved and confirmed "save completed successfully", but never re-loaded the file to verify the saved content matches the input.
2. No fixture isolation — the test saved against live theme data (H2).

Both should be flagged as template-level improvements for future tasks that touch the save path, not just ce-4-1.

---

## Section 3: Process Observations

**Friction patterns** (from `process-reflection-*.md`):

1. **WordPress admin page slug discovery** — the evaluator had to guess `wce-config-content-types` through trial and error. This is a recurring friction (seen in earlier phases) and is worth adding to `.claude/config/commands.json` under `wordpress.admin-pages`. Captured as an evaluator suggestion already.
2. **React-controlled combobox ref instability under agent-browser select** — the evaluator had to fall back to `agent-browser eval` with a manual change-event dispatch. Another recurring pattern worth documenting in the agent-browser patterns notes in MEMORY.md.
3. **`grep -E` alias conflict** — already documented in MEMORY.md as "grep is aliased to rg", iteration-2 evaluator hit it anyway. A prompt reminder in the evaluator template might help.

**Effective patterns**:
- Both generator iterations handed off with clean git state and no dead code.
- Evaluator iteration 1's two findings were specific, actionable, and fixed in one pass. Iteration 2 re-ran the same browser checkpoints to catch regressions.
- Documentation step correctly recorded the `main.yaml` artefact in session-009 and flagged it as a browser-testing artifact.

---

## Section 4: Lesson Alignment Verification

ce-4-1 has no prescribed lessons in the task index (the index shows `lessons: [acceptance-criteria]` but the handoff docs list `[fix-all-errors, review-fix-all-scope]` — a minor index drift, not blocking).

Non-prescribed lessons checked against the changes:

- **`premature-abstraction`**: honoured — `injectSectionOptions()` is inlined at its single callsite, not extracted to a helper class.
- **`fix-all-errors`**: honoured — both qualitative findings fixed in iteration 2 despite being low-severity.
- **`review-fix-all-scope`**: honoured — iteration 2 explicitly cited this lesson.
- **`acceptance-criteria`**: partially honoured — the five tests verify the stated task goals (injection, routing, empty-list safety). The gap is that "acceptance criteria" did not extend to round-trip verification against main.yaml, which is where H1 lives. This is a template-level gap, not an ce-4-1 author failing.
- **`out-of-scope-validation`**: tentatively violated — the evaluator hit the bool-coercion and inline-depth issues during the live save and did **not** flag them as review findings. It treated them as "out of scope for ce-4-1" (which is arguably correct for the switch-field storage issue) and silently moved on. The lesson says out-of-scope blockers should be flagged to human — in this case the user explicitly brought them into phase 4 review scope in the prompt, so the final outcome is correct, but only because the user intervened.

---

## Section 5: Template Evolution Analysis

**Manifest vs execution comparison**: `ce-4-1/manifest.yaml` is not listed in the handoffs index. The planned flow was standard (generator → evaluator → documentation) and executed as two generator + two evaluator iterations + one documentation step. No manifest deviations.

**Customisation candidates** for `generator/general.md` when applied to meta-config authoring:
1. Add a "round-trip verification" checklist step: for each real-world config file in scope, enumerate every field + option combination and confirm each is reachable in the meta-config. This would have caught H1.
2. Add a "fixture isolation" reminder: browser tests that exercise the save path must use a fixture directory, not live data. This would have caught H2 before it happened.

**Customisation candidates** for `evaluator/prompt.md`:
1. Add a round-trip validation gate for save-path tasks: load file → edit form → save → re-load → diff against original, asserting only intentional changes appear.
2. Flag bool-coercion, flow-style collapse, and verbose sequence layout as save-path-specific checks the evaluator should run when a task touches `ConfigFileManager::writeFile()` or anything that ultimately calls `Yaml::dump()`.

**Handoff format issues**: none. The five handoff files are well-structured and consistent with phases 1-3.

---

## Section 6: Lessons to Propose

No new lessons are proposed from Phase 4 directly, but two existing lessons warrant reinforcement in future spec creation:

- **`acceptance-criteria`**: should explicitly extend to round-trip / reverse-direction verification for tasks that touch serialization boundaries.
- **`out-of-scope-validation`**: the evaluator saw the save-path issues and let them slide. The lesson is clear, but the signal to the evaluator was weak because the issues were visible as "file dump artefacts" during the side-effect of a browser test rather than as a dedicated validation step. Consider a follow-on lesson or note: "If a browser test mutates any file as a side-effect, diff the file against its previous state and flag every unexpected change as a finding."

---

## Recommendation

**REQUEST_CHANGES**

Rationale:
- H1 is a real data-loss risk for the primary tabbed content-type config in the theme. It should be fixed (or explicitly guarded against) before Phase 5, because Phase 5's JSON-YAML transformer will codify assumptions about which field types the editor can handle.
- H2 is a pre-existing-test-hygiene issue that must be fixed before the next browser test runs — future tests cannot be allowed to mutate production theme data.
- H3, H4, H5 surfaced only because of the main.yaml mutation; they represent pre-existing (not Phase-4-introduced) defects in the save path, but the user has explicitly brought them into scope for Phase 4 review. They should be fixed together as "save-path hardening" before Phase 5 relies on round-trip stability.
- M1-M4 and L1-L4 are lower-priority and can be bundled with the H-level fixes.

**What the review-fix step should cover**:

1. **H1** — expand `content-type.yaml` to support tabbed-layout editing (`triggersPreviewRefresh`, type-gated options, nested sections) OR add a runtime guard that refuses to load tabbed configs until Phase 5.
2. **H2** — introduce a browser-test fixture directory and point the test at it rather than live theme data.
3. **H3** — bump `Yaml::dump()` inline depth to 10 in `ConfigFileManager::writeFile()` and `duplicateFile()`, add a round-trip test.
4. **H4** — add a deliberate bool ↔ "true"/"false" cast at the save/load boundary. Coordinate with Phase 5 spec — may belong there.
5. **H5** — post-process the Yaml::dump output (or swap libraries) to produce compact sequence layout; add a test.
6. **M1** — make `injectSectionOptions()` recursive so it can populate nested `sectionsOptions` fields once H1's fix lands.
7. **M2** — convert the four substring-based PHPUnit assertions to structural JSON walks.
8. **M3** — document the I/O cost of `injectSectionOptions()` in a docblock note. Optional: memoize `listSections()` per request.
9. **M4** — add a test asserting the `listSections()` shape contract at the injection boundary, including missing-key fallback.
10. **L1** — skip sections with empty handles in `injectSectionOptions()` and add a test.
11. **L2** — add a header comment to `content-type.yaml`.
12. **L3** — add textarea type-gated options or remove textarea from the type select.
13. **L4** — add a description to the `previewDebounce` field.

All items are small to medium effort. H1 is the only one that could push into a ~half-day if the tabbed-layout path is expanded properly with new tests.

---

## Files referenced

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/meta/section.yaml`
- `/data/projects/wp-component-editor/site/web/app/themes/sage/config/post-types/main.yaml`
- `/data/projects/wp-component-editor/site/web/app/themes/sage/config/post-types/post.yaml`
- `/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-4-1/handoffs/*`
- `/data/projects/wp-component-editor/.claude/specs/config-editor/progress/session-009.md`
