# Human Decision: Phase 4 Review

Decisions recorded in dialogue with the human via the orchestrator on 2026-04-10.
Source review: `.claude/specs/config-editor/reviews/phase-4-review.md`.

---

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES**

The review surfaced 0 Critical / 5 High / 4 Medium / 4 Low findings. The human accepted the review's REQUEST_CHANGES recommendation with the scope below.

### Fixes to apply in review-fix

| ID | Severity | Action | Notes |
|----|----------|--------|-------|
| H1 | High | **Fix** | Expand `configs/meta/content-type.yaml` so `tabsFields` and `tabFields` mirror the top-level `fields` repeater's base properties and type-gated options. Add `triggersPreviewRefresh`, `selectMultiple`, `selectDisplay`, `selectOptions`, `sectionsOptions`, and any other type-gated fields present at the top level. **Tabs nesting is arbitrary depth — do not cap at two levels.** Browser test must open a fixture shaped like `main.yaml` and assert saved output preserves `triggersPreviewRefresh`, the `bg_color` options list, and the nested `sections: [...]` array. Merged with M1 (recursive walk). |
| H2 | High | **Fix** | Create a browser-test fixture directory (e.g. `.claude/specs/config-editor/tests/fixtures/post-types/`) with copies of `main.yaml` and `post.yaml`. Point a scoped `.wce.yml` at the fixture for the duration of browser tests. Browser tests must not operate on live theme data. |
| H3 | High | **Fix** | In `ConfigFileManager::writeFile()` and `duplicateFile()`, replace `Yaml::dump($data, 4, 2)` with `Yaml::dump($data, self::NO_INLINE, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING)` where `private const NO_INLINE = PHP_INT_MAX;`. Bump the `symfony/yaml` composer constraint from `^7.0` to `^7.3` (the flag was introduced in 7.3; lock is already at 7.4.1). Add a round-trip PHPUnit test that loads a nested fixture, saves it, and asserts no flow-style markers (`{`, `}`, `- \n<indent>`) appear in the output. |
| H4 | High | **Defer to Phase 5** | Switch-field bool↔string coercion is a save/load-boundary concern. Add explicit requirement to the Phase 5 spec: the JSON-YAML transformer must cast switch values back to bool at the save boundary and bool→string at the load boundary so round-trip is type-stable. Do not touch this in Phase 4 review-fix. |
| H5 | High | **Fix** | Resolved by the same change as H3 — `Yaml::DUMP_COMPACT_NESTED_MAPPING` (bit flag 16384, symfony/yaml 7.3+) emits sequence items in compact form. No regex post-processing, no library swap. Research verified flag exists in vendored symfony/yaml 7.4.1 at `vendor/symfony/yaml/Dumper.php:68`. |
| M1 | Medium | **Fix** | Rewrite `injectSectionOptions()` as a recursive walk that finds **every** field whose `handle === 'sectionsOptions'` anywhere in the meta-config tree and populates each. Remove the redundant outer loop searching for a top-level `fields` handle — top-level is always `fields:` by design (confirmed by human). Add a test placing a second `sectionsOptions` field nested inside a `tabFields` branch and assert both are populated. |
| M2 | Medium | **Fix** | Refactor the four substring-based assertions in `AdminPagesTest.php` to the structural pattern already used in `test_section_handles_are_transformed_into_label_value_option_pairs`: decode `data-config` JSON, walk to the target field, assert on structure. |
| M3 | Medium | **Fix** | Add `@note` docblock on `injectSectionOptions()` documenting that it calls `ConfigFileManager::listSections()` which performs recursive filesystem I/O. Memoization is optional and not required for this fix. |
| M4 | Medium | **Fix** | Add a PHPUnit test that asserts the `listSections()` shape contract at the injection boundary — including the `{path, handle, label, category}` shape and the missing-key fallback chain (`label ?? handle ?? ''`, `handle ?? ''`). |
| L1 | Low | **Fix** | In `injectSectionOptions()`, skip sections whose `handle` is empty or missing before producing options. Add a test with a malformed fixture section lacking both `label` and `handle`. |
| L2 | Low | **Fix** | Add a header comment block at the top of `configs/meta/content-type.yaml` explaining the file's purpose, its relationship to `section.yaml`, and the handle-naming convention. |
| L3 | Low | **Fix: add type-gated options** | Add `textareaMinLength` and `textareaMaxLength` type-gated fields for `type: textarea` in both the top-level `fields` repeater AND inside `tabFields` (picked up by H1's expansion). This keeps the content-type meta-config consistent with `section.yaml`. |
| L4 | Low | **Fix** | Add `description: "Milliseconds to wait after the last change before refreshing the preview."` to the `previewDebounce` field in `content-type.yaml`. |

### Out of scope for review-fix

- **Index drift** mentioned at the end of the review (`tasks/index.yaml` lists `lessons: [acceptance-criteria]` vs handoff docs' `[fix-all-errors, review-fix-all-scope]`) — reviewer marked non-blocking. Not tracked as a review-fix item.
- Anything not in the table above.

---

## Decision 2: Lessons

Both items from the review's Section 6 are reinforcements of existing lessons, not new lessons.

### 2a: Reinforce `acceptance-criteria` — APPROVED

Extend the existing `acceptance-criteria.md` lesson detail to include:

> For tasks that touch serialization or data-persistence boundaries, acceptance criteria must explicitly include round-trip verification: load a real file → edit via the form → save → re-load → diff against the original. Absence of a round-trip check is treated as a missing acceptance criterion, not as an optional extra.

### 2b: Reinforce `out-of-scope-validation` — APPROVED (as reinforcement, not new lesson)

The human leaned toward reinforcement of the existing lesson over a net-new lesson. Extend `out-of-scope-validation.md` to include:

> If a test mutates any file as a side-effect (e.g. a browser-driven save executed by the evaluator), the evaluator MUST diff the mutated file against its previous state and flag every unexpected change as a review finding. Silently reverting the mutation and moving on is a violation of this lesson. The bar is "unexpected changes are findings", not "only changes the task intended are findings".

Both updates are edits to existing lesson detail files. No new lesson IDs are created. `lessons/index.yaml` does not need to be incremented.

---

## Decision 3: Template Catalogue

Four template updates from the review's Section 5, with one modification.

### 3a: `generator/general.md` — round-trip verification checklist — APPROVED (as written)

Add a "round-trip verification" checklist step to the generator template: for each real-world config file in scope, enumerate every field + option combination and confirm each is reachable in the meta-config being authored. Explicitly required for tasks whose scope includes meta-config authoring or any form-to-file serialization.

### 3b: `generator/general.md` — fixture isolation reminder — APPROVED (as written)

Add to the generator template: browser tests that exercise the save path MUST operate on a fixture directory, not on live theme / production data. If the task touches a save path and no fixture exists, the generator is responsible for creating one as part of the task.

### 3c: `evaluator/prompt.md` — round-trip validation gate — APPROVED (as written)

Add a hard gate to the evaluator template for save-path tasks: load fixture → edit form → save → re-load → diff against original. Only intentional changes from the test scenario are permitted in the diff. This gate would have caught both H1 (missing field coverage) and H2 (live-data mutation) in ce-4-1.

### 3d: `evaluator/prompt.md` — save-path-specific checks — APPROVED WITH MODIFICATION

The review's original recommendation was to hardcode symptom-specific checks (bool-coercion, flow-style collapse, verbose sequence layout). This is fragile because after the H3+H5 fix lands, flow-style collapse and verbose sequence layout will no longer occur at the source.

**Modified recommendation**: when a task touches the save path (`Yaml::dump()`, `ConfigFileManager::writeFile()`, or equivalent), the evaluator MUST perform a byte-level diff of the round-trip output against the fixture and flag every unexpected change as a finding. This is symptom-agnostic and absorbs bool-coercion, any future serialization regressions, and the hardcoded checks the review proposed.

---

## Routing

`review-fix` is required. The review-fix step should address all items in Decision 1's scope table (everything except H4 which is deferred).

Template updates from Decision 3 and lesson reinforcements from Decision 2 should be applied as part of review-fix's scope.

---

## Notes for review-fix

1. **Fix order matters**: apply H3+H5 (dumper config) BEFORE H1 (meta-config expansion), because H1's expansion makes the saved YAML deeper and will expose H3's flow-style collapse even more aggressively if H3 is still broken when H1 lands.
2. **H2 is a prerequisite for H1's test**: the fixture directory must exist before H1's round-trip browser test can be written.
3. **M1 and H1 are merged**: the recursive walk in `injectSectionOptions()` is a single change that closes M1 and enables H1's nested `sectionsOptions` population.
4. **Composer constraint bump** for H3 is small but load-bearing — do not skip it.
5. **Phase 5 spec handoff**: review-fix should leave a note/TODO for the Phase 5 spec author documenting the deferred H4 scope (bool↔string cast in the transformer).
