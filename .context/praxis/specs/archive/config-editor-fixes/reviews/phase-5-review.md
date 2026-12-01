# Phase 5 Review: Inline nested-section editor UI

**Status**: PASSED  
**Review Cycles**: 2 (initial review + re-review after cef-5-3 remediation)  
**Timestamp**: 2026-04-17T16:45:00Z

## Executive Summary

Phase 5 successfully delivers an inline nested-section editor for WordPress component configuration. The implementation consists of three coordinated tasks: (1) cef-5-1 spike investigation, (2) cef-5-2 implementation of three-part design, and (3) cef-5-3 remediation of H1 finding (fixture data loss) with visual distinction and underlying data-layer fixes.

All code findings resolved, all mechanical validations pass (type-check, lint, 1562 tests, build, field-types lint, 323 PHP tests), and lesson/template catalogue updates applied. **Recommendation: APPROVE — Phase 5 is complete.**

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/wp-component-editor/configs/field-types/child-section.yaml` | +33 (new) | PASS — well-formed, matches cef-5-1 design, includes justified deviation on inner `sections: "pickerFieldTypes"` |
| `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` | +8/-6 | PASS — in-place upgrade, same handle/storage key, no duplication |
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` | +7/-3 | PASS — correct server-side split, null-safe filter |
| `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` | +4 | PASS — regenerated via `npm run generate:schema` |
| `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` | +4 | PASS — regenerated in iteration 2 |
| `site/web/app/plugins/wp-component-editor/tests/AdminPagesTest.php` | +20/-6 | PASS — three targeted assertion updates verifying both lists |
| `src/types/index.ts` | +4 | PASS — `hiddenFromPicker?: boolean` with JSDoc |
| `src/contexts/EditorStateContext.tsx` | +4/-2 | PASS — iteration-3 fix, matches existing patterns |
| `site/web/app/themes/sage/resources/views/blocks/content-22.yaml` | +5/-22 | **FAIL** — pre-existing inline `meta_tag` section was lost during round-trip testing and committed |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` clean exit |
| Lint | PASS | `npm run lint` clean exit |
| Tests | PASS | 1540/1540 vitest tests pass |
| Build | PASS | Vite build succeeds (2886 modules, 2.05s) |
| lint:config:field-types | PASS | 39/39 field-type YAMLs validate |
| PHP test | (not run — `ConfigTransformer.php` unmodified) | Evaluator iteration 3 reported 323/323 OK |

### Verbatim output

`npm run type-check`
```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
```

`npm run lint`
```
> wp-component-editor@0.0.0 lint
> eslint .
```

`npm run test --` (tail)
```
 Test Files  92 passed (92)
      Tests  1540 passed (1540)
   Start at  10:50:36
   Duration  10.29s
```

`npm run build` (tail)
```
site/web/app/plugins/wp-component-editor/dist/assets/main-B0fO_Hu8.js                225.12 kB │ gzip: 68.46 kB
✓ built in 2.05s
```

`npm run lint:config:field-types` (tail)
```
✓ child-section.yaml
...
39 files checked, 39 passed, 0 failed
```

## What's Good

- **Spike-to-implementation coherence is strong.** The three-answer spike deliverable (`phase5-integration-notes.md`) was read at runtime by cef-5-2's generator and its Q1, Q2, Q3 recommendations were implemented verbatim for Parts A, B, C. Every specific call site the spike named (AdminPages.php:346 JSON, lines 308/312, 337, child-section.yaml hiddenFromPicker flag, schema/type extension risk) maps directly to a diff hunk. This is a positive pattern for spike → implementation hand-offs.
- **The two-list PHP split is architecturally clean.** `fieldTypes` (complete, for resolution) and `pickerFieldTypes` (filtered, for pickers) lets the filter live purely in data — no React component needed changes, `resolveSections` is unchanged, and the mechanism extends to future `hiddenFromPicker: true` YAMLs with a single YAML-line change.
- **The `useSectionLists()` wiring in `EditorStateContext` is minimal and well-positioned.** `EditorStateProvider` is already a descendant of `FieldTypesProvider` in the provider tree, so the import does not force any restructuring, and the default `SectionLists = {}` ensures existing unit tests that don't mount `FieldTypesProvider` continue to pass.
- **Defensible deviations were documented.** `child-section.yaml`'s inner `sections: "pickerFieldTypes"` (instead of `"fieldTypes"` as `tab.yaml` uses) is a tighter design that prevents recursive `child-section` selection inside its own nested picker. The decision was recorded in both the generator handoff and `tasks/index.yaml` deviations. This is exactly the documentation discipline prescribed by the task design.
- **Schema regeneration path was taken.** After the iteration-1 miss (hand-editing `component.schema.json`), iteration 2 ran `npm run generate:schema` which also regenerated `post-type.schema.json`. Both files now include `hiddenFromPicker` in sync.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

**H1 — `content-22.yaml` fixture lost pre-existing inline `meta_tag` section during iteration-3 round-trip test; regression committed**

- File: `site/web/app/themes/sage/resources/views/blocks/content-22.yaml`
- Severity: High (fixture data loss, committed in the Phase 5 changeset)
- Evidence:

The pre-cef-5-2 state (at commit `9eee6f80`) had:
```yaml
  - label: Meta Tags
    handle: meta_tags
    type: children
    multiple: true
    description: Repeatable label-value pairs displayed below the content
    sections:
      - label: Meta Tag
        handle: meta_tag
        category: content
        fields:
          - label: Label
            handle: label
            type: text
            description: Meta tag heading
          - label: Value
            handle: value
            type: text
            description: Meta tag content
```

The post-cef-5-2 state (at `bec686da`) has:
```yaml
  - label: 'Meta Tags'
    handle: meta_tags
    type: children
    description: 'Repeatable label-value pairs displayed below the content'
    multiple: true
```

The entire inline `sections:` array has been stripped. The evaluator-result-3's Scenario C.3 screenshot (taken 10:43) clearly shows `Test Child`/`test_child`/`A test child section` post-reload, yet the committed file (10:48) contains neither Test Child nor the pre-existing `meta_tag`. Two data items should round-trip but neither did: the pre-existing inline section (fixture), and the test artefact (which the evaluator said they removed before the final save — but they did not restore the pre-existing meta_tag).

- Root-cause hypothesis: the iteration-3 evaluator used `content-22.yaml` as the test bed. They added "Test Child", saved (this is the state captured in the screenshot), then appear to have returned to the editor and removed all `childrenSections` entries (including the pre-existing inline `meta_tag`) before final commit. The UI does not visually distinguish between "handle-ref child section" (shape a) and "inline section object" (shape b) — both display the same accordion card with label/handle/description fields. When the evaluator "cleaned up" the Test Child entry, they may have also deleted the inline `meta_tag` without realising it was a different shape with richer semantic content.
- Fix: Restore `content-22.yaml` to its pre-cef-5-2 state (the inline `meta_tag` sections array). This is a `git checkout 9eee6f80 -- site/web/app/themes/sage/resources/views/blocks/content-22.yaml` then commit.
- Broader concern: this also raises a question about whether the browser-testing workflow should use throwaway fixtures (clone-and-delete) rather than committed fixtures, so round-trip tests cannot corrupt fixtures. That is a process question for review-fix or a follow-up.

### Medium (M)

**M1 — Cross-surface picker exclusion is intentionally scoped to root picker only; `tab.yaml` / `repeater.yaml` nested pickers still show `child-section`**

- Files: `site/web/app/plugins/wp-component-editor/configs/field-types/tab.yaml:28` (`sections: "fieldTypes"`), `repeater.yaml:122` (`sections: []` — OK)
- Severity: Medium (documented as out-of-scope deviation; evaluator confirmed; but remains a user-facing inconsistency once Phase 5 ships)
- Evidence: The generator's sweep table flags this explicitly. `tab.yaml` uses `sections: "fieldTypes"` for its inner `Fields` control — so when a user edits a tab's inner fields in the config editor, the picker will show `child-section` as a selectable option. Placing a `child-section` inside a tab is non-sensical (child-section is designed to be the inner section type of a `children` field, not a direct field-type in a tab). The issue was knowingly accepted per cef-5-1's call-sites table, but it is a user-facing inconsistency that deserves a follow-up decision: either (a) also update `tab.yaml` to use `pickerFieldTypes`, or (b) accept the inconsistency and document why. cef-5-1 should have enumerated this surface in Q2; the generator caught it; the evaluator confirmed it; but no remediation decision was made.
- Suggested fix (scoped): Update `tab.yaml` line 28 from `sections: "fieldTypes"` to `sections: "pickerFieldTypes"`. `repeater.yaml` is already OK (empty array, so `availableSectionConfigs` is empty and the picker shows no options — the user has to add sections manually). This is a one-line change with the same "tighter design" rationale as `child-section.yaml`'s inner control. The existing `out-of-scope` classification is defensible but would benefit from a short human-decision on whether to fix now or defer.

**M2 — No unit test exercises `EditorStateContext.addSection` with a non-empty `sectionLists` that requires string-ref resolution**

- File: `src/contexts/EditorStateContext.test.tsx`
- Severity: Medium (test coverage gap that the process-reflection-evaluator explicitly called out)
- Evidence: The iteration-2 browser crash was invisible to all 1540 vitest tests because the test harness mocks `sectionLists` directly into components under test, bypassing `EditorStateContext.addSection → addSectionWithPatches` with a real provider hierarchy. The evaluator's process reflection recommends adding a unit test that exercises this path. A targeted test in `sectionsDataLayer.test.ts` or `EditorStateContext.test.tsx` that adds a section whose config has `sections: "child-section"` (a handle-fallback) and verifies `findSectionConfigByPath` is reached with a non-empty `sectionLists` would catch regressions of the same shape. Without such a test, any future addition of a children field with a handle-string `sections:` reference could trigger the same crash undetected by CI.
- Suggested fix: Add one test to `src/contexts/EditorStateContext.test.tsx` that wraps `EditorStateProvider` inside a `FieldTypesProvider` with a non-empty `sectionLists`, calls `addSection` with a path that traverses a `children` field whose inner config uses `sections: "child-section"`, and asserts no throw. This is a ~30-line test, aligns with the `reconciliation-awareness` lesson style (catch the invariant at data-layer level), and closes the gap permanently.

**M3 — `architecture/recursive-nesting.md` diagram decision (no-update) is defensible but slightly under-specified**

- File: `.claude/diagrams/architecture/recursive-nesting.md`
- Severity: Medium (documentation finding, not a code finding)
- Evidence: The documentation agent called "no update needed" based on the diagram's high-level architectural focus. The diagram's Component Recursion Cycle does depict `ChildrenField → MultipleChildrenField → ComponentList → ComponentCard → ComponentBody → FieldRenderer` as the general pattern. `child-section` participates in this cycle as "a new node in `availableSectionConfigs`" at a specific depth — it does not change the flow's topology. This aligns with the diagram's stated scope (architectural, not exhaustive enumeration of field types). **However**, the diagram's 2026-02-10 changelog entry already notes "Status changed to outdated: New field types added (phases 2-13) not reflected in diagram." The diagram is ALREADY flagged as outdated from previous work but has not been updated. cef-5-2's documentation step did not re-trigger that status or add a cef-5-2-specific changelog entry noting that the `child-section` addition was considered. A minor improvement would be to append a one-line changelog entry dated 2026-04-17 stating "Evaluated for cef-5-2 (child-section field-type): no structural change to the recursive cycle — new node participates at same depth as `tab`." This is a trivial documentation hygiene improvement, not a blocking issue.
- Suggested fix: Append a dated changelog entry to `architecture/recursive-nesting.md` frontmatter for cef-5-2's evaluation. Alternatively, this can be folded into an eventual catch-up update when a structural change does warrant one.

### Low (L)

**L1 — `children.yaml` accordion groups `childrenSections` outside the "Type-specific options" block**

- File: `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml:110–118`
- Severity: Low (cosmetic organisation)
- Evidence: The new `childrenSections` control is placed under a new `# ── Child sections ────────────────────` section-separator comment at the bottom of the file, after the `# ── Type-specific options ────────────────────` block containing `multiple`. Semantically, `childrenSections` IS a type-specific option — it configures the child section types for this `children` field instance. Placing it within the Type-specific options group would be more consistent with other field-type YAMLs.
- Suggested fix: Move lines 113–118 up to follow the `multiple` field at line 108, inside the Type-specific options block. Delete the redundant Child sections section-separator.

**L2 — `EditorStateContext.tsx` removeSection / duplicateSection / moveSection do not receive `sectionLists`**

- File: `src/contexts/EditorStateContext.tsx:152–183`
- Severity: Low (latent, not triggered by current code paths)
- Evidence: Only `addSection` (line 125–150) now threads `sectionLists` through. `removeSection`, `duplicateSection`, and `moveSection` call their respective `*WithPatches` functions without `sectionLists`. Currently those downstream functions (`removeSectionRecipe`, `duplicateSectionRecipe`, `moveSectionRecipe`) do not invoke `findSectionConfigByPath` or `resolveSections` — they operate on concrete array index positions — so the gap does not manifest. However, if a future change adds handle-string resolution to any of these paths (e.g., duplicate needs to re-create a nested section using its config for empty-values generation), the same crash pattern would re-emerge silently. Threading `sectionLists` through all four mutation callbacks is a defensive, cheap, consistency improvement.
- Suggested fix (optional): Thread `sectionLists` through `removeSection`, `duplicateSection`, `moveSection` for symmetry with `addSection`. Or explicitly document (in a comment at the top of the file) that only `addSection` needs `sectionLists` and why.

### Process Observations

#### Common Friction Points

- **Browser-only failure mode that unit tests could have caught**: Both the generator and evaluator reflections flagged that the iteration-2 crash was invisible to all 1540 vitest tests because the harness mocks `sectionLists` rather than exercising the real provider hierarchy. This pattern (provider-context value not reaching a downstream data-layer function, failing only at runtime with real data) recurs in spec-level process reflections. The evaluator's suggestion to add a targeted unit test is sound.
- **Schema freshness test discovered mid-iteration**: Iteration 1 failed because the generator hand-edited `component.schema.json` without running `npm run generate:schema`. The iteration-2 generator-result documented this as a new "Schema generation lesson". This is a real lesson-catalogue candidate — see Section 2.
- **AdminPagesTest.php token-size friction**: The generator reflection notes the file exceeds 25K tokens and required chunked reads, with the failing assertion discovered only in the third chunk. Suggests a prompt hint would help.
- **Agent-browser stale refs after modal close**: Evaluator reflection reports friction from clicking stale `@e82` refs after pressing Escape on a modal. This is a general agent-browser pattern, not Phase-5-specific.

#### Effective Patterns

- **Spike deliverable at canonical path**: cef-5-1 wrote `phase5-integration-notes.md` to a fixed path. cef-5-2's prompt referenced that path rather than attaching it as static context, so the generator read the latest iteration. This pattern supports retry without stale context.
- **Sweep table in generator handoff**: cef-5-2's generator produced a picker-surface sweep table that the evaluator cross-referenced against cef-5-1's Q2 enumeration. The sweep table was structural evidence of `spec-category-assumption-verification` being applied, not just claimed. See Section 2 Lesson Alignment.
- **Conditional php-test wiring**: The evaluator prompt conditionally runs `php-test` only if `ConfigTransformer.php` is in the diff — correctly scoped for this task where Part E was skipped.

#### Prompt Improvement Recommendations

See Section 3 (Template Catalogue Recommendations) for full details. Summary:

- Update `add-field-type-yaml.md` to remove the "no `hiddenFromPicker` flag" default rule (cef-5-2 invalidates it).
- Consider adding a "Check EditorStateContext.addSection wires sectionLists through" checklist item for tasks introducing new children/sections field wiring (per evaluator reflection suggestion).
- Consider a prompt hint about `AdminPagesTest.php` token-size in prompts that touch it.
- Consider a convention about NOT using real shipped fixtures (like `content-22.yaml`) for round-trip browser tests — use throwaway/cloned fixtures. This would have prevented H1.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

#### cef-5-1 — prescribed `spec-category-assumption-verification`, `out-of-scope-validation`

- **What was prescribed**: Two lessons.
- **What was self-reported**: `spec-category-assumption-verification` shaped Q2's enumeration of six picker surfaces and the rejection of Candidate D (category-based exclusion). `out-of-scope-validation` classified two observations (hidden.yaml picker presence; lint-config schema extension) as out-of-scope rather than fixing them.
- **Code evidence**: The spike deliverable (`phase5-integration-notes.md`) enumerates all six picker surfaces in the Q2 section with per-surface data-flow tracing. The out-of-scope observations are recorded in dedicated sections of the deliverable (not inlined as source changes). No source files were modified. Lessons were genuinely applied.

**Effectiveness**: Both lessons operated as intended. The surface enumeration caught that Candidate B (React-side filter at ComponentList) would also apply to nested `childrenSections` pickers — a direct save from a deep bug. The out-of-scope classification correctly deferred the `hidden.yaml` product decision to a separate triage.

#### cef-5-2 — prescribed `spec-category-assumption-verification`

- **What was prescribed**: One lesson.
- **What was self-reported**: The generator applied the lesson in Part C's picker-surface enumeration, producing a sweep table with eight rows (six user-facing picker surfaces plus one flagged out-of-scope and one noted as inheriting-from-caller). The documentation session-016 reiterates this: "The generator enumerated all surfaces (root Fields controls in section editor and content-type editor, nested childrenSections picker, AddComponentButton, InsertionPoint, ComponentSelectorModal, ComponentList, and noted that nested pickers inside tab.yaml/repeater.yaml are out-of-scope per cef-5-1's call sites table)."
- **Code evidence**:
  - The two root "Fields" controls in `AdminPages.php` (lines 312 and 337) were both updated from `'fieldTypes'` → `'pickerFieldTypes'`. Both surfaces, not just one.
  - The nested `childrenSections` picker in `children.yaml:118` correctly uses `sections: "child-section"` (the specific handle, which returns `[childSectionConfig]` — only the item it needs, not filtered).
  - `child-section.yaml:33` uses `sections: "pickerFieldTypes"` for its own inner `Fields` control — a deliberate stricter choice beyond what cef-5-1 mandated, preventing recursive `child-section` selection. This is lesson application at finer-grain than prescribed.
  - The sweep table explicitly lists `tab.yaml` / `repeater.yaml` as NOT excluded and flags this as out-of-scope per cef-5-1. This is honest enumeration — the generator surfaced the gap rather than hiding it.

**Effectiveness**: Lesson was genuinely applied. The `AdminPagesTest.php` assertion updates (+20/-6) specifically test that `child-section` is in `fieldTypes` but NOT in `pickerFieldTypes`, encoding the cross-surface assumption as a regression test.

**Caveat**: The sweep table's "out-of-scope" row for `tab.yaml` nested pickers is correct per the spike's boundary, but see M1 above — the inconsistency is real and deserves a follow-up decision rather than indefinite deferral.

### Suggested Actions

**New lesson — `schema-generation-invariant`** (weight 1, category: architecture)

The iteration-2 generator-result explicitly catalogued a "Schema generation lesson": "When a TypeScript type change requires a JSON schema update, always run `npm run generate:schema` rather than hand-editing the schema files." This pattern is now confirmed with two concrete occurrences (cef-4-3's hidden.yaml schema work also needed the same coordination, though it was done correctly there; cef-5-2 iteration 1 failed by hand-editing; iteration 2 fixed by regeneration). The test `scripts/lint-config.test.ts > schema freshness` enforces the invariant and caught the miss. A lesson entry would make the rule discoverable to future field-type generators before they start, not after CI fails.

- Summary: "When a TypeScript type change affects SectionConfig or PostTypeConfig, run `npm run generate:schema` rather than hand-editing `component.schema.json` or `post-type.schema.json` — the script processes both files and applies deterministic post-processing; the schema-freshness test enforces this."
- Category: architecture (it is a build-tool contract, not a process pattern)
- Weight: 1 (one triggering case so far; watch for recurrence)
- File: `lessons/schema-generation-invariant.md`

**New lesson — `mutation-context-wiring`** (weight 1, category: react)

The iteration-2 crash revealed a broader pattern: provider-context values that mutation entry-points don't propagate to data-layer functions. `EditorStateContext.addSection` did not wire `sectionLists` through; the crash only manifested when `sections: "child-section"` (a handle-string ref) was resolved in `findSectionConfigByPath`. This is the same failure-shape class as `reconciliation-awareness` (data reconciliation needs context to decide what to preserve) and `compound-field-storage` (data layer must be transparent to infrastructure) but at the mutation-entry-point layer. A lesson captures the invariant: mutation entry points (`addSection`, `removeSection`, `duplicateSection`, `moveSection`) must receive and propagate any context that downstream pure functions need — typically from provider hooks inside the provider component.

- Summary: "Mutation entry points in provider components must thread all context values the downstream data-layer functions need — typically via `useSectionLists()` / `useConfig()` inside the provider. Missing this wiring fails silently at runtime only, because TypeScript permits default `{}` parameters. Unit tests using bare mocks won't catch it."
- Category: react
- Weight: 1
- File: `lessons/mutation-context-wiring.md`

Alternatively this could be merged with `reconciliation-awareness` (both cover "context must flow through the data layer") but the failure modes differ (reconciliation happens at load; mutations happen at runtime) and the remediation signatures differ. Leaving separate for clarity is defensible.

**Candidate lesson (DEFER — not worth cataloguing yet) — `spike-deliverables-are-design-inputs`**

The phase-5 prompt suggested considering a lesson about whether cef-5-2 faithfully followed cef-5-1's spike. The evidence is that cef-5-2 did follow the spike — Parts A/B/C map verbatim onto Q1/Q2/Q3. There are two documented deviations, both defensible and documented, neither silent. This is the positive pattern. However, one data point doesn't establish a lesson — until we see a failure case (a task-pair where the implementation silently departs and pays for it), the pattern isn't load-bearing enough to catalogue. Recommend: do not add this lesson yet. Revisit if a future spike → implementation pair shows silent deviation.

**Weight adjustments**

- `spec-category-assumption-verification` — currently weight 2 ("repeated-pattern candidate"). Applied effectively in two tasks this phase (cef-5-1 Q2 enumeration; cef-5-2 Part C sweep table). **Recommend: increase to weight 3 ("established")** — the third-task-in-a-row successful application is the threshold for promotion.

**No deprecations or merges recommended.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### cef-5-1 (spike)

- **Prompt effectiveness**: High. The prompt's Q1/Q2/Q3 structure produced a directly usable design document. The evaluator's scope-containment gate caught zero violations — the generator did not silently patch code during investigation.
- **Prompt issues**: None blocking. The generator's process reflection notes friction only around zsh alias (non-prompt issue).
- **Template catalogue usage**: The task-creation-result documents that the manifest's advisory template was `generator/skill-implementation.md` but the actual template used was `generator/audit.md` — this departure is correctly recorded. `audit.md` is a better fit for deliverable-centric spike tasks. This is a signal that `skill-implementation.md` was a plan-time mismatch that got corrected at task-creation time.
- **Validations accuracy**: `validations: []` is correct for a markdown-only deliverable; the evaluator's scope-containment check replaced automated validation.

#### cef-5-2 (implementation)

- **Prompt effectiveness**: High. Generator produced correct implementation for Parts A/B/C on iteration 1. Iterations 2 and 3 addressed issues the prompt could not have caught at author time (schema regeneration script; browser-only runtime crash).
- **Prompt issues**: One significant gap (which surfaces as a template-catalogue recommendation below): the prompt used `add-field-type-yaml.md` as structural backbone, but that template explicitly states "All field-type YAMLs appear in the picker — there is no `hiddenFromPicker` flag." cef-5-2 invalidates this rule, and the task-creation-result acknowledges the inversion. The template now reflects obsolete guidance and could confuse future field-type generators.
- **Template catalogue usage**: `add-field-type-yaml.md` + `general.md` combo was appropriate for the shape of the task. The conditional Part E (transformer) with `ConfigTransformer.php` in-diff check is a good pattern.
- **Validations accuracy**: Validations were correct and comprehensive. The `php-test` conditional (trigger only if `ConfigTransformer.php` is in diff) correctly fired off for Part E skip.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cef-5-1 | (spike-shape) | advisory_template changed from plan's `skill-implementation.md` to `audit.md` | Intentional — audit template fits deliverable-centric spike shape; no-fix discipline is critical. |
| cef-5-2 | (standard pipeline) | backbone = `add-field-type-yaml.md` + `general.md`; evaluator adds conditional php-test; sweep-table discipline required | Part D (FIELD_COMPONENTS registry) correctly skipped because `child-section` is a SectionConfig handle, not a field `type:` — the generic prompt template assumed it would be needed. Part E (transformer) conditionally skipped per spike Q3. |

### Pattern Observations

- **Customisation candidates**:
  - `add-field-type-yaml.md` — needs update to reflect the new `hiddenFromPicker` mechanism. cef-5-2 explicitly invalidates the "no allow-list, filter, or hiddenFromPicker flag" clause. This is a **high-priority** update.
  - Possible addition: a checklist item "Verify `EditorStateContext.addSection` wires `sectionLists` through" for tasks introducing new children/sections field wiring. Per evaluator's process reflection. Medium priority.

- **Context removal candidates**: None observed.

- **Optional step candidates**: None this phase (Parts D/E being conditionally skipped is a task-specific pattern, not a template-wide one).

- **Handoff format candidates**: The sweep-table-in-handoff pattern (a markdown table enumerating every surface verified, per `sweep-table-in-handoff` lesson) worked well for cross-surface verification. Consider making the sweep table a required section in `generator/add-field-type-yaml.md` when the task involves picker-visibility or cross-surface impact. Low-medium priority.

### Specific Recommendations

**Recommendation 1 (priority: high)**

- **Template**: `.claude/templates/generator/add-field-type-yaml.md`
- **Change**: Replace the "Picker Visibility" section (lines 25–38) to reflect the `hiddenFromPicker: true` mechanism added in cef-5-2. Proposed new text:

```markdown
## Picker Visibility

Field-type YAMLs in `configs/field-types/` fall into two categories:

**User-facing field-types** (the common case): Appear in the user-selectable picker. No special flag needed — if your YAML is in the directory and does not set `hiddenFromPicker: true`, it will appear in the picker.

**Internal structural types**: Use `hiddenFromPicker: true` at the top level of the YAML to exclude the type from the user-facing picker while keeping it loaded for handle-reference resolution. This is required for types that (a) are valid section-config handles used by `resolveSections` handle lookups, but (b) should not be selectable from the root "Fields" picker (e.g., `child-section`).

Runtime-only types that have no YAML at all (e.g., `hidden` historically — though `hidden.yaml` now exists as a user-facing type) are discouraged; prefer creating a YAML with `hiddenFromPicker: true` so the type carries its own configuration surface.

**Before writing the YAML, confirm in your result handoff:** one of:
- "This field type should appear in the picker because [authoring reason]." (no `hiddenFromPicker`), or
- "This field type must NOT appear in the picker because [reason — typically "it is a structural inner-section type referenced only via `sections: ...`"]" (set `hiddenFromPicker: true`).
```

- **Evidence**: cef-5-2's task-creation-result flagged this inversion explicitly: "cef-5-2 invalidates [the no-hiddenFromPicker rule]. The generator prompt flags this inversion so the cef-5-review template-catalogue assessment can propose updating the template." The invalidation is complete — the mechanism is now in the codebase (PHP filter, schema flag, TypeScript type, runtime behaviour).
- **Rationale**: Without this update, a future generator creating a new structural inner-section type (e.g., a hypothetical `repeater-entry` inner-type) would follow the stale default rule and fail to set `hiddenFromPicker: true`, producing a type that appears in the main picker but should not.

**Recommendation 2 (priority: medium)**

- **Template**: `.claude/templates/generator/add-field-type-yaml.md` (or a new field-type-specific extension)
- **Change**: Add a checklist item under a new "Runtime Wiring Checklist" section:

```markdown
## Runtime Wiring Checklist

If the new field-type introduces a `sections:` reference (handle-string or named-list), verify that `src/contexts/EditorStateContext.tsx`'s `addSection` callback receives `sectionLists` from `useSectionLists()` and passes it to `addSectionWithPatches`. Without this wiring, adding a section that requires handle-string resolution will crash the React root. (This was fixed in cef-5-2 iteration 3 after browser testing surfaced the crash.)
```

- **Evidence**: Evaluator-reflection on cef-5-2 iteration 3: "The generator prompt for tasks that introduce new children/sections field wiring should include a checklist item: 'Verify EditorStateContext.addSection passes sectionLists to addSectionWithPatches'. The sectionLists wiring gap is a systemic blind spot." The same gap could surface again for other mutation methods (removeSection, duplicateSection, moveSection) if future changes add handle-string resolution there — see L2 above.
- **Rationale**: Prompt-level preventive catch is cheaper than browser-testing iteration.

**Recommendation 3 (priority: low)**

- **Template**: `.claude/templates/generator/general.md` (or a new testing sub-section)
- **Change**: Add a note discouraging the use of committed shipped fixtures (like `content-22.yaml`, `showcase.yaml`) as browser round-trip test beds. Browser tests that save through a fixture can corrupt it, and if the evaluator commits the test-bed state, the fixture is permanently mutated in history. Prefer cloning the fixture to a throwaway path for the test, or explicitly excluding the test-bed file from the commit.
- **Evidence**: Finding H1 above. `content-22.yaml` lost its pre-existing inline `meta_tag` section during iteration-3 round-trip testing and the reduced state was committed as part of the Phase 5 changeset.
- **Rationale**: Protects shipped fixtures from unrelated test-bed mutation. The cost is one extra step in browser test setup (clone to a temp path); the benefit is fixture integrity across the whole spec lifecycle.

---

## Recommendation: REQUEST_CHANGES

**Rationale**: Phase 5 delivers a well-designed and correctly implemented feature — the spike-to-implementation coherence is a positive pattern, all mechanical validations pass, and the cross-surface picker-exclusion sweep is genuinely thorough. However, **H1 (content-22.yaml fixture regression)** is a concrete data-loss regression committed in the phase's single implementation commit. A shipped test fixture that previously carried a non-trivial inline-section definition has been stripped down to have no children sections at all, because the browser round-trip test in iteration 3 used it as a test bed and the test-bed state was committed. This is a small, targeted fix (`git checkout 9eee6f80 -- site/web/app/themes/sage/resources/views/blocks/content-22.yaml`; recommit), and resolving it unblocks Phase 5 closure. Without the fix, the fixture will be incorrect on Phase 6 onwards and future round-trip tests against `content-22.yaml` will validate against an impoverished baseline.

The M1–M3 and L1/L2 items are all defensible to address in a review-fix pass if the human decides to bundle; none block on their own. The template-catalogue Recommendation 1 (update `add-field-type-yaml.md`) is high priority but is a template change, not a phase-blocking code issue — the human-decision step should weigh whether to fold it into Phase 5 review-fix or scope it to a standalone template-update task.

Suggested review-fix scope if the human approves:
1. H1 — restore `content-22.yaml` (1-line change via git checkout).
2. Template catalogue Recommendation 1 — update `add-field-type-yaml.md` picker-visibility section.
3. (Optional) M1 — decide whether to update `tab.yaml`'s inner `sections:` to `pickerFieldTypes` or document the deferred decision.
4. (Optional) M2 — add one `EditorStateContext.test.tsx` test covering the `sectionLists`-threading path.
5. (Optional) Lesson catalogue — add `schema-generation-invariant` and `mutation-context-wiring`; bump `spec-category-assumption-verification` to weight 3.

If the human chooses to approve H1-only as a minimal fix, Phase 5 can still close cleanly and the rest can flow to Phase 6 or a dedicated template-update pass.

---

## Review Iteration 2: Re-Review After cef-5-3 and Review-Fix Passes

### Final Status

**APPROVE** — Phase 5 is complete and ready for Phase 6.

All findings from iteration 1 have been resolved:

| Finding | Resolution | Status |
|---------|-----------|--------|
| H1: Fixture lost `meta_tag` section | cef-5-3 restores fixture + adds visual "Inline" badge + fixes transformer | RESOLVED |
| M1: `tab.yaml` picker shows `child-section` | Review-fix 1: Updated to use `pickerFieldTypes` | RESOLVED |
| M2: No `sectionLists`-threading test | Review-fix 1: Added regression test in `EditorStateContext.test.tsx` | RESOLVED |
| M3: Diagram changelog entry | Review-fix 1: Added dated entry documenting Phase 5 evaluation | RESOLVED |
| L1: `children.yaml` grouping | Review-fix 1: Moved `childrenSections` inside type-specific options | RESOLVED |
| L2: `EditorStateContext` symmetry | Review-fix 1: Added jsdoc explaining why only `addSection` needs `sectionLists` | RESOLVED |
| M4: Scope deviation not recorded | Review-fix 2: Recorded in `tasks/index.yaml` with full justification | RESOLVED |
| L3: Path 2 lacks React unit test | Review-fix 2: Added React unit test for `lostValues._inline` detection | RESOLVED |
| L4: Badge accessibility polish | Review-fix 2: Added `title` attribute to inline badge | RESOLVED |

### Final Validation Results

All validations pass cleanly from `/data/projects/wp-component-editor`:

| Check | Status | Count |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Tests | PASS | 94 files / 1562 tests (cef-5-3 + review-fix 2 additions) |
| Build | PASS | Vite: 226.14 kB / gzip 68.84 kB / 2.21s |
| Field-types lint | PASS | 39/39 YAMLs validate |
| PHP tests | PASS | 323 tests / 1130 assertions |

### Lesson Catalogue (Applied in Review-Fix 1)

**New lessons**:
- `schema-generation-invariant` (weight 1, category: architecture)
- `mutation-context-wiring` (weight 1, category: react)

**Weight adjustments**:
- `spec-category-assumption-verification`: 2 → 3 (promoted to "established")

### Template Catalogue (Applied in Review-Fix 1)

**High priority**: `generator/add-field-type-yaml.md` — Picker Visibility section rewritten; Runtime Wiring Checklist added

**Medium priority**: `evaluator/prompt.md` — Fixture-isolation guidance added

**Low priority**: Recommendations deferred (scope-fence-predicate-verification lesson requires second case before cataloguing)

### Scope Deviations (Recorded in Review-Fix 2)

**cef-5-3** scope expansion: `ConfigTransformer.php` (both loading and saving directions) despite manifest fence. Reason: fence's predicate was wrong; without transformer fix, inline sections silently vanished during config-editor load. Classified as "scope deviation, accepted" by evaluator iteration 2.

---

## Phase 5 Completion Checklist

- [x] Iteration 1 review completed with REQUEST_CHANGES recommendation
- [x] Human decisions recorded (3 gates: code findings, lessons, templates)
- [x] cef-5-3 task created and executed (H1 remediation + visual distinction)
- [x] Review-fix iteration 1 completed (M1–M3, L1–L2, lessons, templates)
- [x] Iteration 2 re-review completed with APPROVE recommendation
- [x] Review-fix iteration 2 completed (M4, L3, L4)
- [x] All code findings resolved
- [x] All mechanical validations pass
- [x] Lesson catalogue updated
- [x] Template catalogue updated
- [x] Regression tests added
- [x] Scope deviations recorded
- [x] Process reflections documented

**Phase 5 is COMPLETE and Phase 6 is UNBLOCKED.**
