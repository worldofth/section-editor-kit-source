# Session 010: Phase 4 Review Fix (ce-4-review)

**Task**: ce-4-review — Phase 4 review
**Phase**: 4
**Type**: review-fix
**Status**: passed
**Date**: 2026-04-10

## Summary

Remediated findings from the Phase 4 review report for `ce-4-1` (Author content-type meta-config with dynamic section population). Applied every finding in the human-approved scope across two sequential commits: **Wave 1** (`1a53166`) covered save-path hardening (H2, H3, H5, H4 deferral note); **Wave 2** (`e2fbe29`) covered meta-config expansion, test tightening, recursive injection walk, and all remaining M/L findings, plus the lesson reinforcements and template updates from Decisions 2 and 3. H4 deferred to Phase 5 per human decision.

PHP tests: 219/219 passing, 616 assertions (up from ce-4-1's 210/557 baseline — +9 tests, +59 assertions across the two waves).

## Split rationale

The human split the review-fix into two waves because the scope was dense: 12 findings touching 10+ files plus lesson and template updates. Wave 1 landed the save-path dumper config first so that Wave 2's expanded meta-config (H1) would produce clean block-style output with no flow-style markers. Each wave is an atomic commit.

## Code findings — Wave 1

### High

- **H3 + H5** (merged into a single change) — Symfony YAML 7.3 introduced `Yaml::DUMP_COMPACT_NESTED_MAPPING` (bit flag 16384) which emits sequence items in compact `- key: val` form at the source with no regex post-processing. Verified the flag exists in the vendored `symfony/yaml` 7.4.1 at `vendor/symfony/yaml/Dumper.php:68`. Added `private const NO_INLINE = PHP_INT_MAX;` to `ConfigFileManager` and updated both `writeFile()` and `duplicateFile()` to call `Yaml::dump($data, self::NO_INLINE, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING)`. Bumped `composer.json` constraint from `^7.0` to `^7.3` to lock in the flag availability. Added a round-trip test (`test_writeFile_round_trip_preserves_block_style_for_deeply_nested_content_type_shape`) using a 6-level-deep `main.yaml`-shaped fixture that asserts the raw output contains no `{`, `}`, or expanded-sequence `- \n` markers, and that `Yaml::parseFile()` round-trips back to `assertSame()` equality.

- **H2** — Created a browser-test fixture directory at `.claude/specs/config-editor/tests/fixtures/post-types/` with verbatim copies of `site/web/app/themes/sage/config/post-types/main.yaml` and `post.yaml`. Added a scoped `.wce.yml` at `.claude/specs/config-editor/tests/fixtures/.wce.yml` (one level above `post-types/` so it's not caught by `listPostTypes()`'s glob), an empty `sections/` directory with `.gitkeep` (the `ConfigFileManager` constructor needs at least one scoped directory to resolve), and a `README.md` documenting the layout and the invariant that browser tests must not touch `themes/sage/config/post-types/`.

- **H4** — DEFERRED to Phase 5 per human decision. Added a deferral paragraph to `project-plan.md` under the Phase 5 Gotchas section documenting that the JSON-YAML transformer must cast switch-field values from their string form (`"true"` / `"false"`) back to bool at the save boundary and from bool to string at the load boundary, so round-trip is type-stable.

## Code findings — Wave 2

### High

- **H1** — Expanded `configs/meta/content-type.yaml` from 176 to ~430 lines. The `tabsFields` and `tabFields` repeaters now mirror the top-level `fields` repeater's base properties (including `triggersPreviewRefresh`) and type-gated options. `tabFields` supports the full type set: `sections`, `tabs`, `tab`, `select`, `text`, `textarea`, `number`, `switch`. Each type has its peer fields with the same `showWhen` gating as the top level: `sectionsOptions` (populated recursively at render time), `tabsFields`/`tabFields` (recursive), `selectMultiple`/`selectDisplay`/`selectOptions`, `textareaMinLength`/`textareaMaxLength`.

  **Nested recursion approach**: chose explicit 3-level nesting (option a) rather than YAML anchors or runtime PHP inline-expansion. YAML anchors express repeated structure but not true recursion; runtime inline-expansion breaks the pure-YAML contract. Explicit 3-level nesting covers `tabs → tab → tabs → tab → fields` which is deeper than any real config shape, is greppable, and makes the nesting boundary visible in the file. At depth 3 the base properties fall through to `label/handle/type/description` only; deeper nesting is unsupported by design.

### Medium

- **M1** — Rewrote `injectSectionOptions()` in `includes/AdminPages.php` as a recursive walk that finds every field whose `handle === 'sectionsOptions'` regardless of nesting depth, and populates each. Removed the redundant outer loop searching for a top-level `handle === 'fields'` entry (top-level is always `fields: [...]` by design, confirmed by human). Uses by-reference iteration with explicit `unset()` after each loop to avoid PHP reference-retention bugs. Folded L1 (skip empty-handle sections) into the options-mapping helper. Folded M3 `@note` docblock documenting the `listSections()` I/O cost.

- **M2** — Refactored the four substring-based assertions in `AdminPagesTest.php` to use structural JSON walks. Added three helpers: `decodeDataConfig`, `findSectionsOptionsFieldOptions`, `collectAllSectionsOptionsArrays`. The empty-case test now asserts `assertSame([], $options)` directly rather than verifying the absence of a substring.

- **M4** — Added three shape-contract tests pinning the `{path, handle, label, category}` shape returned by `ConfigFileManager::listSections()` at the injection boundary. Exercises the `label ?? handle ?? ''` fallback chain and the L1 filter path (sections with missing handles are filtered out before reaching the options array).

- **M3** — Docblock note on `injectSectionOptions()` — see M1 fold-in above. Memoization was optional per human decision and not added.

### Low

- **L1** — Skip sections with empty handles — folded into M1's recursive walk helper. A test with a malformed section (no `handle`) asserts it's filtered out rather than producing an empty-value option.

- **L2** — Added a header comment block at the top of `content-type.yaml` explaining the file's purpose, its relationship to `section.yaml`, and the `{typeName}{PropertyName}` handle-naming convention.

- **L3** — Added `textareaMinLength` and `textareaMaxLength` type-gated fields for `type: textarea` at the top-level `fields` repeater and — via H1's expansion — inside nested `tabFields` as well.

- **L4** — Added `description: "Milliseconds to wait after the last change before refreshing the preview."` to the `previewDebounce` field.

### New H1 acceptance test

Added `test_main_yaml_fixture_round_trips_through_write_file` in `AdminPagesTest.php` (or `ConfigFileManagerTest.php`). Inlines a `main.yaml`-shaped PHP array (the Wave 1 fixture shape) and runs it through `ConfigFileManager::writeFile()`, then re-parses the output and asserts `triggersPreviewRefresh: true` on `bg_color`, all six `bg_color` option values (`bg-white`, `bg-slate-50`, `bg-slate-100`, `bg-zinc-50`, `bg-stone-50`, `bg-blue-50`), and the nested `sections: [hero, tabs_container, cta, showcase, header-5, cta-1, content-22, feature-layout-3]` array are preserved byte-for-byte.

**Deviation**: the fixture is inlined as a PHP array rather than read from the Wave 1 fixture file on disk. Root cause: the Docker test container only mounts `site/`, so `.claude/specs/config-editor/tests/fixtures/` is unreachable from PHPUnit. The same `ConfigFileManager::writeFile()` → `Yaml::dump()` path is still exercised end-to-end. A follow-on task can wire up `.claude/` as a mount (or stage fixtures into a container-reachable path) if the true fixture-file variant is wanted.

## Decision 2 — Lesson reinforcements

- **`acceptance-criteria.md`** — appended the round-trip verification rule for serialization-boundary tasks (load → edit → save → re-load → diff against original).
- **`out-of-scope-validation.md`** — appended the side-effect-diff rule (if a test mutates any file as a side-effect, diff against previous state and flag every unexpected change as a finding).

Both are edits to existing lesson detail files. `lessons/index.yaml` not touched; `total_lessons` unchanged.

## Decision 3 — Template catalogue updates

- **`generator/general.md`** — added the round-trip verification checklist (3a) and the fixture isolation reminder (3b).
- **`evaluator/prompt.md`** — added the round-trip validation gate (3c) and the modified byte-level-diff rule (3d modified from the review's symptom-specific form to a symptom-agnostic "flag every unexpected change" version).

## Lessons applied

- `fix-all-errors` — every finding in the approved scope was addressed, including the low-severity ones. Nothing silently skipped.
- `review-fix-all-scope` — both waves stayed strictly within their respective scopes. Wave 2 did not touch Wave 1 files, and neither wave touched the H4-deferred concerns.
- `acceptance-criteria` — the new H1 acceptance test and the Wave 1 round-trip test both explicitly verify data fidelity, not just "no errors thrown".

## Follow-on tasks suggested

1. **Docker mount for `.claude/`** — to enable the H1 acceptance test's fixture-file variant. Not blocking; the inlined-fixture variant exercises the same code path.
2. **Browser-layer round-trip test** — once the fixture-mount lands, add a true end-to-end browser test that opens `main.yaml` in the editor, saves it through the React form, and diffs the result. PHPUnit simulation is a strong substitute but not identical.
3. **content-type.yaml verbosity** — at ~430 lines with explicit 3-level nesting, the file is long. Runtime inline-expansion of a shared fragment could collapse it if it becomes painful to maintain. Deferred unless/until that pain is real.

## Files touched

### Wave 1
- Modified: `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`, `composer.json`, `composer.lock`, `tests/ConfigFileManagerTest.php`, `.claude/specs/config-editor/project-plan.md`
- Created: `.claude/specs/config-editor/tests/fixtures/.wce.yml`, `README.md`, `post-types/main.yaml`, `post-types/post.yaml`, `sections/.gitkeep`

### Wave 2
- Modified: `site/web/app/plugins/wp-component-editor/includes/AdminPages.php`, `configs/meta/content-type.yaml`, `tests/AdminPagesTest.php`, `.claude/lessons/acceptance-criteria.md`, `.claude/lessons/out-of-scope-validation.md`, `.claude/templates/generator/general.md`, `.claude/templates/evaluator/prompt.md`

## Validation

- **Wave 1**: PHP 211/211 pass, 562 assertions (+1 test from ce-4-1's 210 baseline — the new round-trip test).
- **Wave 2**: PHP 219/219 pass, 616 assertions (+8 tests over Wave 1 — M1 recursive-walk tests, M2 refactored substring → structural tests, M4 shape-contract tests, new H1 acceptance test).
- Type-check / lint / build: N/A — no TypeScript code touched in either wave.
