# Phase 4 Review: Section Config Edit Experience

**Spec**: config-editor-v2
**Phase**: 4 — Section Config Edit Experience
**Tasks reviewed**: cev2-4-1, cev2-4-2
**Commits**: `596171f` (cev2-4-1), `7fa0f94` (cev2-4-2)
**Review type**: Initial review (no prior phase-4 review exists)
**Date**: 2026-04-14

---

## Section 1: Code Findings

### Validation Results

| Check | Result |
|-------|--------|
| Type-check | PASS (0 errors) |
| Lint | PASS (0 errors, 2 pre-existing warnings in usePreview.ts) |
| Tests | PASS (1511/1511 across 90 files) |
| Build | PASS (2.24s) |

### Architectural Validation: Does the field-type-as-section approach work?

**Verdict: Yes, convincingly.** Phase 4 validates the core architectural bet of this spec. The evidence:

1. **Field-type configs flow correctly from PHP to React.** AdminPages.php builds a `PageTypeConfig` wrapper around the field-type configs loaded from YAML, and the React pipeline (`main.tsx` -> `ConfigProvider` -> `TopLevelFields` -> `SectionsField` -> `ComponentList` -> `ComponentCard` -> `FieldRenderer`) consumes them identically to content-editor sections. No special-casing was needed in the rendering pipeline.

2. **cev2-4-1 required zero code changes.** The entire pipeline was already functional from Phases 2 and 3. This is the strongest possible validation signal: the architecture was designed correctly and field-type configs slot into the existing pipeline without modification.

3. **No strain signals.** There are no workarounds, no brittle assumptions, and no components that don't fit naturally. The only modification needed was in the config lookup algorithm (breadth-first vs depth-first), which is a clean fix to a pre-existing limitation rather than a sign of architectural strain.

### Recursive Nesting Correctness

**Verdict: Correct and well-tested.**

1. **Recursion follows the established pattern**: ChildrenField -> ComponentList -> ComponentCard -> FieldRenderer -> ChildrenField. The YAML changes (`type: children, multiple: true, sections: []`) in tabs.yaml and repeater.yaml trigger this loop correctly.

2. **Independent DnD context**: Each nesting level creates its own `DndContext` via `ComponentList`. Browser testing confirmed drag handles appear at all levels.

3. **PHP injection is correctly bounded**: `injectChildrenSections` stops at depth 1 (does not recurse into injected configs). This prevents exponential config growth while enabling one level of recursive nesting.

4. **Breadth-first lookup fix**: The depth-first collision bug (found during cev2-4-2 iteration 1) was correctly diagnosed and fixed by separating `findSectionConfigByHandle` into two passes: direct-match pass first, recursion pass second. The fix is backwards-compatible with the content editor.

### Data Flow Integrity

The data flow from PHP (YAML -> AdminPages -> JSON) to React (ConfigProvider -> ComponentList -> FieldRenderer) is clean and traceable. No data shape assumptions were found that would break when ConfigTransformer is updated in Phase 5. The field-type configs use the same `SectionConfig` shape the transformer already understands; the only Phase 5 work is teaching the transformer how to write field-type-specific YAML (which is a serialization concern, not a shape concern).

### Findings

**No Critical or High findings.**

#### M1: Nested tabs/repeater recursion limited to 1 level by PHP injection design

The PHP `injectChildrenSections` method only injects one level deep. If a user adds Tabs inside Repeater, the inner Tabs card's "Fields" area will have an empty sections array (no Add Component button). This is a correct design choice for bounding config size, but it is not surfaced to the user in any way. A nested Tabs or Repeater card will silently lack its field-type picker at depth 2+.

**Impact**: Users cannot nest deeper than 1 level (e.g., Tabs inside Repeater is fine, but Tabs inside Tabs inside Repeater is not). This may be intentional but should be confirmed with the spec.

**Recommendation**: If this is the intended behavior, add a visual indicator or a disabled state message in the ChildrenField when `sections` is empty. If 2+ levels are needed, the injection depth would need to increase (with config size implications).

#### L1: PHP test helper `invokeInjectChildrenSections` returns value via reference parameter

The reflection helper `invokeInjectChildrenSections` accepts `&$meta` by reference, calls the method, then returns `$meta`. The return is redundant since the caller's `$meta` is already modified by reference. This is not a bug (the return value and the reference point to the same data), but it is inconsistent with how `invokeInjectSectionOptions` works (which returns via return value, not by-reference).

**Recommendation**: Minor style issue; no action needed unless a future cleanup task touches this area.

#### L2: Integration test fixtures use minimal 2-section configs vs production's 34

The `multiTypePageConfig` fixture correctly reproduces the depth-first bug scenario with 2 section types at root (repeater + tabs). However, the production config has 34 field types. Edge cases that only manifest with the full set (e.g., name collisions, modal search behavior with many items) are not covered. The browser testing compensates for this gap, but it is worth noting.

**Recommendation**: No action needed. Browser testing with the real 34-field-type config confirmed correct behavior.

### Process Observations

#### Common friction points

1. **PHP file location discovery**: Both the generator and evaluator had to discover the PHP plugin path (`site/web/app/plugins/wp-component-editor/includes/`) through trial-and-error Glob calls. The generator reflection and evaluator reflection both recommend including the full path in prompts.

2. **Docker containers not running**: The evaluator had to start Docker before browser testing. The reflection recommends adding a pre-check step to the evaluator prompt.

3. **Test strategy mismatch with AddComponentButton behavior**: The cev2-4-2 generator initially wrote tests using "Add Tabs" button text, but the multi-section config triggers the modal path ("Add Component"), requiring test rewrites.

#### Effective patterns

1. **Read-before-implement**: The cev2-4-1 generator's thorough read of all pipeline files correctly determined that no changes were needed. This saved an unnecessary implementation cycle.

2. **Evaluator depth-first bug diagnosis**: The cev2-4-2 evaluator's root-cause analysis was thorough (curl to confirm PHP injection, Node.js simulation, browser DOM inspection) and produced actionable fix suggestions with three options.

3. **Regression test design**: The fix included regression tests (`multiTypePageConfig`, `repeaterWithInjectedSections`) that reproduce the exact production scenario, not just simplified happy-path configs.

#### Prompt improvement recommendations

1. Include the full PHP plugin path in generator and evaluator prompts for tasks that touch PHP files.
2. Add a Docker pre-check step (`make isAccessible` -> `make up` if needed) to evaluator prompts with browser testing.
3. For config-editor integration tests, note in the prompt that multi-section configs trigger the modal path, not the direct-add path.

---

## Section 2: Lesson Recommendations

### Prescribed Lesson Alignment

**`acceptance-criteria` (prescribed for cev2-4-1 and cev2-4-review)**:

- **cev2-4-1 generator**: Applied. The generator went beyond "tests pass" by tracing the full data pipeline through 8+ source files. It correctly identified that browser testing was the evaluator's responsibility and documented the expected UI behavior for the evaluator to verify.

- **cev2-4-1 evaluator**: Applied. The evaluator ran 6 browser checkpoints covering the full user flow: navigate to section edit page, open modal with field types displayed (with icons, descriptions, categories), search/filter, select a field type, verify accordion card renders with correct fields, add a second field type and verify drag handles. This goes well beyond "tests pass."

- **cev2-4-2 evaluator**: The lesson's value was demonstrated in iteration 1. Mechanical checks (type-check, lint, test, build) all passed, but browser testing caught the depth-first lookup bug. Without the acceptance-criteria lesson mandating browser testing, this task would have "passed" while the nested picker was completely non-functional. The iteration 1 failure and subsequent fix is exactly the scenario the lesson exists to prevent.

### Suggested Lesson Actions

**No new lessons recommended.** The existing `acceptance-criteria` lesson performed its role correctly in this phase. The breadth-first vs depth-first lookup issue is a one-time architectural fix, not a recurring pattern that warrants a new lesson.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### cev2-4-1: Wire up section config editing

- **Prompt effectiveness**: High. The prompt correctly anticipated that this might be a verification-only task ("potential areas needing changes"), and the generator's read-before-implement approach produced the correct outcome (zero code changes).
- **Prompt issues**: None significant. Minor friction with PHP file path discovery.
- **Template selection**: `templates/generator/react-component.md` was appropriate for the React pipeline verification, even though no React code was ultimately changed. The template's "read existing patterns" guidance drove the thorough analysis.
- **Validations accuracy**: Correct. type-check, lint, test, build, and browser were all appropriate. Browser testing was the most valuable validation (confirmed the pipeline actually works in production).

#### cev2-4-2: Recursive nesting for tabs and repeater

- **Prompt effectiveness**: Good. The prompt correctly instructed the generator to check the cev2-4-1 predecessor output and determine the YAML structure from code inspection. The YAML change from `type: repeater` to `type: children` was discovered naturally.
- **Prompt issues**: The prompt did not anticipate the depth-first lookup collision, but this is reasonable — the bug only manifests with the full 34-field-type config where alphabetical ordering creates the ambiguity. The evaluator's browser testing caught it correctly.
- **Template selection**: `templates/generator/react-component.md` was appropriate. The `templates/evaluator/prompt.md` was also well-applied, with browser scenarios correctly customized for recursive nesting depth.
- **Validations accuracy**: Correct. All five validations were valuable. The browser validation caught the only real bug in the phase.

### Manifest Summary

Both tasks used the `standard-pipeline` base with `react-component` generator, standard evaluator, and standard documentation. Customizations were minimal and well-targeted:
- cev2-4-1: Added predecessor output from Phases 2/3, embedded round-trip scope exclusion, acceptance-criteria lesson integration
- cev2-4-2: Added predecessor output from cev2-4-1, recursive nesting guidance, YAML modification instructions

### Pattern Observations

1. **Verification-only tasks work well with the standard pipeline.** cev2-4-1 produced zero code changes but still followed the full generator-evaluator-documentation pipeline. The pipeline correctly handles this case without overhead.

2. **Iteration 1 -> 2 cycle was efficient.** The cev2-4-2 failure was caught by the evaluator (not by the reviewer), the root cause was clearly diagnosed, and the fix was minimal. This is the pipeline working as intended.

3. **Browser testing is the highest-value validation for UI wiring tasks.** In both tasks, mechanical checks passed on iteration 1. Browser testing was the only validation that caught the production-visible bug. For Phase 5+ tasks that change data flow, browser testing should remain mandatory.

### Specific Recommendations

1. **Template improvement**: Add a "PHP file paths" section to the `react-component` generator template for tasks that cross the PHP/React boundary. This would eliminate the file-discovery friction both agents reported.

2. **Evaluator template improvement**: Add a Docker pre-check step to the evaluator template's browser testing section. This would eliminate the "containers not running" friction.

3. **No new template types needed.** The existing templates handled both a verification-only task and a multi-iteration implementation task without strain.

---

## Final Recommendation

**APPROVE**

Phase 4 validates the core architectural bet of the config-editor-v2 spec: field-type YAML configs flow through the existing React pipeline without modification. The recursive nesting implementation is correct, the breadth-first lookup fix is clean and well-tested, and all validations pass. The one medium finding (M1: depth limit not surfaced to users) is a UX consideration that can be addressed in a future phase if needed, not a blocking issue. No critical, high, or security findings.
