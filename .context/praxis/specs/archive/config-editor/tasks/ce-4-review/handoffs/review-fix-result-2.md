# Review Fix Result — Wave 2: Meta-config expansion + tests + templates

Wave 2 of the two-wave Phase 4 review-fix split. Covers H1, M1, M2, M3, M4,
L1–L4, lesson reinforcements, and template updates. Wave 1 (H2, H3, H5, H4
deferral) is already committed in `1a53166` and was not re-touched here.

## Fixes applied

### M1 — Recursive walk in `injectSectionOptions()`

**File:** `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php`

Rewrote `injectSectionOptions()` as a recursive walk that traverses the
entire parsed meta-config tree and populates every field whose
`handle === 'sectionsOptions'` with the discovered sections list. The old
two-level nested `foreach` is gone; the outer loop searching for a top-level
`handle === 'fields'` entry has been removed because the top-level shape is
always `fields: [...]` by design.

Implementation details:

- `injectSectionOptions()` builds the options list once, then delegates to
  a private `populateSectionsOptionsRecursive(array &$node, array $sectionOptions)`.
- The recursive helper tests each node for `handle === 'sectionsOptions'`
  and, if matched, assigns `$node['options']['options']`. It then recurses
  into every array child with `foreach ... as &$value` + explicit `unset($value)`
  after the loop to avoid the classic PHP reference-retention bug.
- L1 is folded in here: the options array is built with a `continue` that
  skips any section whose handle is the empty string (covers both `null`
  and `''`). The label fallback simplifies to `label ?? handle` since
  `handle` is now guaranteed non-empty by construction.
- M3 is folded in here: the `@note` paragraph is added to the
  `injectSectionOptions()` docblock.

Behaviour matrix:

| Scenario                                                  | Result                                 |
|-----------------------------------------------------------|-----------------------------------------|
| Top-level `sectionsOptions` only (flat post-type config)  | Populated (same as before)              |
| `sectionsOptions` nested inside `tabFields` (L1, L2)      | Populated (NEW — was silently empty)    |
| Multiple `sectionsOptions` at different depths            | All populated with the same list        |
| Section with empty/null handle                            | Filtered before options are produced    |
| Section with handle but no label                          | Label falls back to handle (L1)         |
| `options` key missing on a sectionsOptions node           | Auto-initialised to `[]` then populated |

### H1 — Expand `content-type.yaml`

**File:** `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml`

Full rewrite of the file (not an in-place patch) so `tabsFields` and
`tabFields` mirror the top-level `fields` repeater's base properties and
type-gated options. The expanded meta-config:

- **L2 header comment block** at the top of the file: documents the
  file's purpose, its relationship to `section.yaml`, the handle-naming
  convention, the nested-repeater design decision, and the dynamic
  `sectionsOptions` injection contract. Explicit call-out that
  "YAML has no literal self-reference — anchors expand at parse time
  and do not express recursion" to pre-empt future maintainers
  re-opening the decision.
- **L4 description** on `previewDebounce`:
  `"Milliseconds to wait after the last change before refreshing the preview."`
- **Top-level `fields` repeater**: unchanged base props + added
  `textareaMinLength` and `textareaMaxLength` at the bottom (gated on
  `type: textarea`) for L3 consistency with `section.yaml`.
- **Top-level `tabsFields`** (`type: tabs`): added `triggersPreviewRefresh`
  switch to the base props. Type select stays limited to `tab` (a
  `tabs` field's children are always tabs).
- **Top-level `tabFields`** (`type: tab`): expanded from 4 base props to
  the full set mirroring the top-level repeater:
  - Base: `label`, `handle`, `type`, `description`, `triggersPreviewRefresh`
  - Type select: `sections`, `tabs`, `tab`, `select`, `text`, `textarea`,
    `number`, `switch` (the same set as the top-level repeater)
  - Type-gated options: `sectionsOptions`, nested `tabsFields`, nested
    `tabFields`, `selectMultiple`, `selectDisplay`, `selectOptions`,
    `textareaMinLength`, `textareaMaxLength`
- **Nested `tabFields` level 2** (inside top-level `tabFields`): same
  expanded set — supports `tabs → tab → tabs → tab → fields` depth.
- **Nested `tabFields` level 3** (inside level-2 `tabFields`): base
  props only, deepest explicit level. Real content-type configs do
  not approach this depth.

Type-gated options added at every applicable nesting level:

- `sectionsOptions` (recursive walk populates ALL instances from M1)
- Nested `tabsFields` / `tabFields` repeater definitions (explicit
  nesting rather than YAML anchors or runtime inline-expansion)
- `selectMultiple` / `selectDisplay` / `selectOptions`
- `textareaMinLength` / `textareaMaxLength`

#### H1 nested-recursion approach — option (a)

Chose **option (a)**: explicit 3-level nesting of `tabFields` with the
deepest level degrading to base properties only. Rationale:

- **(a) explicit nesting**: pragmatic and transparent. The editor
  infrastructure is identical at every level; no runtime surprises.
  Verbose but one-file-greppable. Picked.
- **(b) YAML anchors**: expresses repeated structure but NOT recursion.
  Symfony YAML parses anchors at parse time — the alias-expanded tree
  is identical to a copy-paste, so the depth cap is the same as (a)
  while making the source harder to read.
- **(c) PHP inline-expansion**: adds a runtime transform step in
  `AdminPages::renderEditorPage()`. Breaks the "meta-config is a pure
  YAML file" contract and introduces a new failure mode (the
  expansion shape has to match what the React editor expects). Too
  much scope for a review-fix.

The depth cap is `tabs → tab → tabs → tab → fields`. A grep of
`site/web/app/themes/sage/config/post-types/` shows the deepest real
config is `main.yaml` at `tabs → tab → sections` (2 levels), so there
is massive headroom. No known real config exercises level 3, and the
base-props fallback at level 3 still lets a user author any non-tabbed
field without data loss.

### L1 — Skip empty handles (inside M1)

Folded into M1's rewrite. The options-building loop now has:

```php
foreach ($sections as $section) {
    $handle = $section['handle'] ?? '';
    if ($handle === '') {
        continue;
    }
    $sectionOptions[] = [
        'label' => $section['label'] ?? $handle,
        'value' => $handle,
    ];
}
```

Tests added:

- `test_inject_section_options_skips_sections_with_empty_handle` —
  malformed and blank-handle sections filtered out, valid section kept.
- `test_list_sections_missing_both_label_and_handle_is_filtered` —
  the dedicated M4 shape-contract test that also exercises L1's
  filter from a separate angle.

### L2, L3, L4 — Comment header, textarea options, description

All inside the H1 content-type.yaml rewrite (documented above).

### M2 — Structural JSON walks in `AdminPagesTest.php`

**File:** `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`

Rewrote the four substring-based tests to decode the `data-config` JSON
and walk the parsed structure, matching the pattern already used in
`test_section_handles_are_transformed_into_label_value_option_pairs`:

- `test_render_edit_page_content_type_injects_section_handles_as_transfer_options`:
  now decodes JSON, walks to the first `sectionsOptions` field, and
  asserts the full `[{label, value}, …]` array structurally.
- `test_render_edit_page_content_type_with_empty_section_list_produces_empty_options`:
  now asserts `options.options === []` structurally (strong
  contract — the old test only checked that the string `"value":"hero"`
  was absent).
- `test_render_edit_page_content_type_uses_content_type_meta_config`:
  now asserts top-level handles include `preview` AND `fields`, and
  that a `sectionsOptions` field is reachable via the recursive walk.
  Replaces the substring check on `sectionsOptions`.
- `test_render_edit_page_section_type_uses_section_meta_config`:
  now asserts `templatePath` IS present as a top-level field AND
  `preview` IS NOT (negative assertion excludes accidental
  content-type-config loading).

Added three helper methods on the test class:

- `decodeDataConfig(string $output): array` — extracts the JSON from
  the `<script type="application/json" data-config>…</script>` tag and
  decodes it (with `html_entity_decode` for the `JSON_HEX_*` flags).
- `findSectionsOptionsFieldOptions(array $node): ?array` — recursive
  walk returning the first `sectionsOptions.options.options` or `null`.
- `collectAllSectionsOptionsArrays(array $node): array` /
  `collectAllSectionsOptionsArraysInto(array $node, array &$matches): void`
  — collects EVERY `sectionsOptions` instance for tests that assert
  multiple nested fields are populated.

### M3 — Docblock note

Folded into M1's rewrite. The new `injectSectionOptions()` docblock
contains:

```
 * @note Calls ConfigFileManager::listSections() which performs recursive
 *       filesystem I/O. Callers should be aware this runs on every
 *       content-type edit page render.
```

No memoization was added — the handoff explicitly allowed deferring it.

### M4 — Shape-contract tests

**File:** `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`

Three new tests under the "listSections() shape contract at injection
boundary" heading:

- `test_list_sections_shape_contract_is_stable_at_injection_boundary` —
  asserts that the `{path, handle, label, category}` keys required by
  `injectSectionOptions()` are all present in every row, then exercises
  the injection with a well-formed input to prove end-to-end shape
  compatibility.
- `test_list_sections_missing_label_falls_back_to_handle` — missing
  `label` → display label becomes the handle.
- `test_list_sections_missing_both_label_and_handle_is_filtered` —
  missing both → section filtered entirely, options array stays empty.

Plus a reflection helper `invokeInjectSectionOptions(array $meta): array`
that calls the private method directly for tests that want to verify
behaviour without going through `renderEditPage()`.

### New H1 acceptance test — round-trip via `ConfigFileManager::writeFile()`

**File:** `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`

`test_main_yaml_fixture_round_trips_through_write_file` mirrors the Wave 1
fixture (`.claude/specs/config-editor/tests/fixtures/post-types/main.yaml`)
as a PHP array literal, instantiates a real `ConfigFileManager` against a
temporary theme dir, writes the structure via `writeFile()`, re-parses the
written output via `Yaml::parseFile()`, and asserts:

1. Full `assertSame($originalData, $roundTripped)` equality — every field
   must survive byte-identical round-trip.
2. `triggersPreviewRefresh` on `bg_color` remains `bool(true)` (not
   coerced to string — this would catch a regression of the Wave 1 H3/H5
   dumper fix).
3. The six `bg_color` option values are preserved in order:
   `[bg-white, bg-slate-50, bg-slate-100, bg-zinc-50, bg-stone-50, bg-blue-50]`.
4. The nested `sections: [hero, tabs_container, cta, showcase, header-5,
   cta-1, content-22, feature-layout-3]` array is preserved in order.

**Fixture-file discovery constraint**: the Wave 1 fixture file itself
lives under `.claude/specs/config-editor/tests/fixtures/post-types/main.yaml`,
and the `.claude/` directory is NOT mounted into the Docker test
container (`/var/www/html` is the `site/` subtree only). The test
therefore inlines the fixture's structure as a PHP array literal. This
was the initial blocker on the first test run — the round-trip test
tried to read the fixture via absolute path and failed. Inlining keeps
the test self-contained inside the container while still exercising the
same `ConfigFileManager::writeFile()` → `Yaml::dump()` code path. When a
future test harness task mounts `.claude/` into the container (or copies
the fixture into a container-reachable path), this test can be updated
to parse the fixture file directly. The test docblock documents this
follow-up.

A full browser-driven round-trip is out of scope for Wave 2 — the
PHPUnit-level round-trip catches the serialization regressions the
Wave 1 H3/H5 fix was meant to prevent, without needing a live WordPress
admin page.

### Decision 2 — Lesson reinforcements

**Files modified (no new lesson files, no index increment):**

- `/data/projects/wp-component-editor/.claude/lessons/acceptance-criteria.md`
  — appended Reinforcement paragraph (Decision 2a wording, verbatim)
  below the existing Validation line.
- `/data/projects/wp-component-editor/.claude/lessons/out-of-scope-validation.md`
  — inserted a "Reinforcement (Phase 4, 2026-04-10)" section before
  the Related links block (Decision 2b wording, verbatim).

`lessons/index.yaml` is unchanged. `total_lessons` stays at 17.

### Decision 3 — Template catalogue updates

**Files modified:**

- `/data/projects/wp-component-editor/.claude/templates/generator/general.md`
  — added two new paragraphs to the "How to Work" section immediately
  after the "Build step before browser validation" paragraph:
  - **Round-trip verification checklist (meta-config and serialization
    tasks)** — Decision 3a, exact wording from the human-decision handoff.
  - **Fixture isolation for save-path browser tests** — Decision 3b,
    exact wording from the human-decision handoff.
- `/data/projects/wp-component-editor/.claude/templates/evaluator/prompt.md`
  — added two new subsections inside Phase 2 (Browser Testing),
  immediately after "Form-Rendering Tasks: Save Round-Trip Is Mandatory"
  and before the "For all other command syntax" sentence:
  - **Round-Trip Validation Gate (Save-Path Tasks)** — Decision 3c,
    exact wording from the human-decision handoff.
  - **Byte-Level Diff for Save-Path Changes** — Decision 3d modified,
    exact wording from the human-decision handoff (symptom-agnostic
    form, not the hardcoded-checks form the original review proposed).

## Validation results

| Check       | Status | Notes |
|-------------|--------|-------|
| Type-check  | N/A    | Wave 2 touches no TypeScript files. |
| Lint        | N/A    | Wave 2 touches no TypeScript files. |
| JS tests    | N/A    | Wave 2 touches no TypeScript files. |
| Build       | N/A    | Wave 2 touches no TypeScript files. |
| PHP tests   | PASS   | `make test` — **219 tests, 616 assertions, 0 failures**. Up from Wave 1's 211/562 (+8 tests, +54 assertions). |

Pre-existing WordPress-core `strpos` / `str_replace` null-deprecation
warnings are unchanged — not introduced by Wave 2.

### New tests added (8)

1. `test_inject_section_options_populates_all_nested_sections_options_fields` (M1 + H1 integration)
2. `test_inject_section_options_recursive_walk_finds_nested_field` (M1)
3. `test_inject_section_options_populates_field_only_present_inside_tab_fields` (M1)
4. `test_inject_section_options_skips_sections_with_empty_handle` (L1)
5. `test_list_sections_shape_contract_is_stable_at_injection_boundary` (M4)
6. `test_list_sections_missing_label_falls_back_to_handle` (M4)
7. `test_list_sections_missing_both_label_and_handle_is_filtered` (M4 + L1)
8. `test_main_yaml_fixture_round_trips_through_write_file` (new H1 acceptance test)

### Tests refactored (4) — M2

1. `test_render_edit_page_content_type_injects_section_handles_as_transfer_options`
2. `test_render_edit_page_content_type_with_empty_section_list_produces_empty_options`
3. `test_render_edit_page_content_type_uses_content_type_meta_config`
4. `test_render_edit_page_section_type_uses_section_meta_config`

## Deviations from the plan

1. **Round-trip acceptance test inlines the fixture rather than reading
   it from disk.** The Docker test container only mounts `site/`, not
   `.claude/`. The Wave 1 fixture file lives under `.claude/` and is
   unreachable from PHPUnit inside the container. Instead of moving the
   fixture, I kept the fixture at its Wave 1 location (as it's there for
   future browser-test harness work) and inlined its shape as a PHP
   array literal in the test. This preserves the acceptance intent —
   the same `ConfigFileManager::writeFile()` → `Yaml::dump()` path is
   exercised end-to-end with the exact main.yaml structure — without
   needing a fixture-directory mount. Noted in the test docblock.

2. **M1 helper auto-initialises missing `options` key on
   `sectionsOptions` nodes.** The original helper assumed the YAML
   always declares `options: { display: transfer, options: [] }`. The
   new recursive walker is defensive: if a match doesn't have an
   `options` sub-array it creates one. This is belt-and-braces and
   doesn't affect the current meta-config, but it makes the helper
   robust against future partial-shape meta-configs.

3. **M2 empty-options test now asserts `assertSame([], $options)`**
   rather than "no hero substring". This is stronger than the brief
   required — the brief asked for "length 0" but `assertSame([], …)`
   covers both length and type.

4. **Added negative assertion in `test_render_edit_page_section_type_uses_section_meta_config`**:
   it now verifies that `preview` is NOT a top-level handle (i.e. the
   content-type meta-config wasn't accidentally loaded). The original
   test only asserted `templatePath` was present.

## Issues that suggest a follow-on task

1. **Fixture-directory mount into Docker test container.** The Wave 1
   browser-test fixture under `.claude/specs/config-editor/tests/fixtures/`
   is not reachable from PHPUnit inside the container. For a true
   fixture-based H1 test (rather than inline round-trip) a follow-on
   task needs to either:
   - add `.claude/` as a bind mount in `docker-compose.yml`
   - copy the fixture into a container-reachable path at test-harness
     setup time
   - write the fixture to a temp dir at test setup time via a helper

2. **Content-type meta-config verbosity.** The expanded content-type.yaml
   is now 430+ lines (up from 176) because of the explicit 3-level
   `tabFields` nesting. It is grep-able and the redundancy is the cost
   of not having recursion in YAML, but a future task could explore
   runtime inline-expansion (option (c) from the design matrix) if the
   file becomes painful to maintain. Not urgent — the current file is
   still readable and the recursive walk in `injectSectionOptions()`
   means adding another nesting level is a pure copy-paste.

3. **No browser-layer round-trip test** (as the brief explicitly
   allowed). The PHPUnit round-trip is symptom-equivalent — a future
   browser harness task should still layer a true click-driven
   round-trip test on top, once the fixture-mount / isolated-harness
   question (follow-on #1) is resolved.

## Suggested commit message

```
[ce-4-review]: fix - Phase 4 review wave 2 - meta-config expansion + tests + templates

Addresses Phase 4 review findings H1, M1-M4, L1-L4, plus lesson
reinforcements (Decisions 2a, 2b) and template catalogue updates
(Decisions 3a, 3b, 3c, 3d). Wave 1 (H2, H3, H5, H4 deferral) landed
in 1a53166.

H1: content-type.yaml expanded so tabsFields and tabFields mirror the
top-level fields repeater. Base props include triggersPreviewRefresh;
type-gated options include sectionsOptions (recursively populated),
nested tabsFields/tabFields (3 explicit levels), selectMultiple/
selectDisplay/selectOptions, textareaMinLength/textareaMaxLength. L2
header comment + L4 previewDebounce description folded in.

M1: injectSectionOptions() rewritten as a recursive walk that populates
every sectionsOptions field regardless of nesting depth. Folds in L1
(skip sections with empty handles) and M3 (docblock @note about
listSections() I/O cost).

M2: Four substring-based AdminPagesTest assertions refactored to
structural JSON walks matching the existing strong-contract test.
Empty-options case now asserts options.options === [] directly.

M4: Three new shape-contract tests pin the {path, handle, label,
category} contract at the injection boundary and exercise the full
label-then-handle fallback chain.

L1-L4 folded in: L1 handle-skip (inside M1), L2 header comment block
in content-type.yaml, L3 textarea type-gated options in both top-level
and nested repeaters, L4 description on previewDebounce.

New H1 acceptance test: round-trips the Wave 1 main.yaml fixture shape
through ConfigFileManager::writeFile() and Yaml::parseFile(), asserting
triggersPreviewRefresh stays bool(true), the six bg_color option values
are preserved, and the nested sections list is preserved.

Lesson reinforcements: acceptance-criteria now requires round-trip
verification for serialization-boundary tasks; out-of-scope-validation
now requires diffing any side-effect file mutations.

Template updates: generator/general.md gains round-trip verification
and fixture-isolation guidance; evaluator/prompt.md gains a hard
round-trip gate and a byte-level-diff rule for save-path tasks.

PHP tests: 219/219, 616 assertions (+8 tests, +54 assertions vs Wave 1).
```

## Files touched

### Created

- `/data/projects/wp-component-editor/.claude/specs/config-editor/tasks/ce-4-review/handoffs/review-fix-result-2.md` (this file)

### Modified

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/AdminPages.php`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml`
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php`
- `/data/projects/wp-component-editor/.claude/lessons/acceptance-criteria.md`
- `/data/projects/wp-component-editor/.claude/lessons/out-of-scope-validation.md`
- `/data/projects/wp-component-editor/.claude/templates/generator/general.md`
- `/data/projects/wp-component-editor/.claude/templates/evaluator/prompt.md`

### Not touched (explicit Wave 2 hard constraints)

- `includes/ConfigFileManager.php` (Wave 1 scope)
- `composer.json`, `composer.lock` (Wave 1 scope)
- `project-plan.md` (Wave 1 scope — Phase 5 deferral note already landed)
- Files under `.claude/specs/config-editor/tests/fixtures/` (created in
  Wave 1 — read only, never written)
- `lessons/index.yaml` (no new lessons, no counter increment)
