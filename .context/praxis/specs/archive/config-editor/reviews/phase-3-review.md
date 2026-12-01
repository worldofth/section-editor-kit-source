# Code Review: config-editor - Phase 3: Section meta-config

## Summary

Phase 3 contains a single implementation task, ce-3-1, which authors the section meta-config YAML (`configs/meta/section.yaml`, 1022 lines) that describes how to edit a `SectionConfig` via the existing React editor, and wires it into `AdminPages::renderEditorPage()`. The task required three iterations and two fixes to runtime infrastructure in `EditorStateContext.getFieldValue` and `RepeaterField.handleFieldChange` to make `showWhen` conditions function inside repeater entries. Iteration 3 passed all 12 browser checkpoints.

The meta-config covers all 38 members of the `FieldType` union and all 27 `*FieldOptions` schemas in `component.schema.json`. The infrastructure changes add a new `notifySubscribers` context method plus a `useNotifySubscribers` hook, and refine the numeric-segment handling in `getFieldValue` to distinguish Section arrays from repeater entry arrays. Phase 3 is the critical reality-test for spec assumptions A1 (showWhen cascading) and A4 (repeater recursion) and surfaced a real infrastructure gap that would otherwise have blocked Phase 4.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` | +1022/-0 | PASS |
| `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` | +5/-8 | PASS |
| `src/contexts/EditorStateContext.tsx` | +35/-5 | WARN (heuristic fragility, no unit test) |
| `src/components/fields/RepeaterField.tsx` | +12/-1 | WARN (notify placement inside updater) |
| `src/components/fields/RepeaterField.test.tsx` | +4/-0 | PASS |
| `src/components/fields/FieldRenderer.test.tsx` | +1/-0 | PASS (stray blank line) |
| `site/web/app/plugins/wp-component-editor/dist/assets/*` | regenerated | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | PASS | 0 errors, 2 pre-existing warnings in `usePreview.ts` (unused eslint-disable directives, unrelated) |
| Tests | PASS | 1473 tests passing across 89 files |
| Build | PASS | `npm run build` clean, main bundle `main-wMkynVZD.js` contains the infrastructure fix |

## What's Good

- **Complete field-type coverage**: all 38 `FieldType` union members appear as Type-select options, and every `*FieldOptions` schema is represented. The spot-check across select, number, map, icon, block-padding, and repeater is exhaustive at the schema level.
- **Handle naming discipline**: every type-specific handle follows the `{typeName}{PropertyName}` camelCase convention (`selectMultiple`, `numberMin`, `blockPaddingBreakpoints`, etc.). Shared property names like `placeholder` and `multiple` are correctly duplicated per type with unique handles, preventing collisions in the flat per-entry key space. `addressCountries` and `locationCountries` are likewise segregated.
- **showWhen correctness**: every type-specific field references `field: type` and the correct discriminator value. The `field` reference is always a sibling at the same nesting level, matching the showWhen sibling constraint.
- **Root-cause follow-through**: iteration 1's evaluator correctly diagnosed the pre-existing `getFieldValue` bug rather than rewriting the YAML. The fix surfaces a latent infrastructure limitation that would have bitten Phase 4 had the meta-config not been authored first.
- **Test mock discipline**: `useNotifySubscribers` hook pattern (safe no-op outside provider) preserves the existing test ergonomic of not requiring `EditorStateProvider` wrappers in `RepeaterField.test.tsx`.
- **Lessons applied authentically**: `premature-abstraction` is visibly honoured — the 38-option FieldType dropdown is inlined three times rather than collapsed into a YAML anchor, matching the lesson prescription.
- **PHP glue is minimal and correct**: `dirname(__DIR__) . '/configs/meta/section.yaml'` resolves correctly from `includes/AdminPages.php`; `Yaml::parseFile()` + `json_encode()` with `JSON_HEX_TAG | JSON_HEX_AMP` preserves the existing escape contract; the data-config script tag output is unchanged.
- **Iteration narrative is honest**: session-007.md and process reflections document the three iterations clearly, including the build-step miss and the `tab`-option omission, rather than glossing them as single-pass successes.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

**H1: Infrastructure fix has no unit test coverage**

`EditorStateContext.getFieldValue` was changed to distinguish Section arrays from repeater entry arrays, and a new `notifySubscribers` callback was added. Neither change has any unit test.

- `src/contexts/EditorStateContext.test.tsx` contains a `describe('getFieldValue', ...)` block (lines 320-381) covering root-section reads, deep tabs structure reads, nonexistent paths, and post-update reads — but zero tests for the new repeater-entry path branch (`element?.values !== undefined`).
- There is no test asserting that `notifySubscribers` fires callbacks at the given path, nor that subscriptions registered at `["fields", N, "type"]` receive updates when the repeater entry changes.
- `src/hooks/__tests__/useFieldVisibility.test.tsx` contains no repeater scenario either.

The browser checkpoints proved the fix works in one specific configuration (the meta-config editing itself), but that leaves regression risk — any future refactor of `getFieldValue` could break the heuristic with no red tests.

**Evidence**: Grep for `notifySubscribers` and repeater paths in `src/**/*.test.tsx` returns no matches.

**Suggested fix**: add at minimum two tests to `EditorStateContext.test.tsx`:
1. `getFieldValue` reads a nested repeater entry field value at path `['repeaterHandle', 0, 'subField']` when the repeater value is an array of plain objects (not Sections).
2. `notifySubscribers` fires registered subscribers at the given path with the given value, and does not mutate state (no history entry created).

And one integration test (either in `useFieldVisibility.test.tsx` or a new repeater showWhen test) that asserts a showWhen field inside a repeater entry becomes visible when the sibling `type` field changes.

**H2: `element?.values !== undefined` heuristic is a structural coincidence, not a type-safe discriminator**

The fix in `EditorStateContext.getFieldValue` uses this heuristic:

```typescript
current = element?.values !== undefined ? element.values : element
```

It works because `Section` objects always carry a `values` property (`src/lib/sectionsDataLayer.ts:422` creates empty sections with `values: createEmptyValues(...)`) and repeater entries never do. But the `Section` interface declares `values` as optional (`src/types/index.ts:1337` — `values?: Record<string, Field>`), so the type system does not guarantee the invariant.

Two failure modes exist:
1. **A future refactor** creates a Section without `values` (e.g. during reconciliation of a malformed config). The heuristic would treat it as a repeater entry and skip the `.values` indirection, silently returning the wrong subtree.
2. **A user-authored repeater** has a field whose handle is literally `values` (e.g. `{handle: 'values', type: 'text'}`). The heuristic would incorrectly index into the text value as if it were a Section's `values` record.

Neither is likely in the current codebase, but the fix is fragile. A type-safe alternative would be:
- Pass a context flag to `getFieldValue` indicating whether it's walking a repeater subpath, or
- Check a structural marker unique to Section (e.g. `'id' in element && 'handle' in element`), or
- Use `Array.isArray(current) && typeof element === 'object'` and introspect the config at the call site to decide.

**Evidence**: `src/contexts/EditorStateContext.tsx:274-284`, `src/types/index.ts:1337`, `src/lib/sectionsDataLayer.ts:417-423`.

**Priority**: high because the fix touches core state-access infrastructure that Phase 4 and Phase 5 will depend on. Worth addressing before more code depends on the heuristic.

### Medium (M)

**M1: `notifySubscribers` called inside the `setEntries` state updater**

In `src/components/fields/RepeaterField.tsx:181-202`, `notifySubscribers` is invoked inside the `setEntries((prev) => {...})` updater, alongside `onChange(toExternalEntries(next))`. This is inconsistent with how `updateField` calls subscribers in `EditorStateContext.tsx:194-198` — there subscribers fire OUTSIDE the `setValuesInternal` updater.

Under React StrictMode (which the editor uses in development), state updaters are double-invoked. That means:
- `onChange` (which eventually triggers another setState upstream) fires twice.
- `notifySubscribers` fires twice, calling each subscriber twice.

The existing `updateField` has a `lastNotifiedPatchesRef` dedup guard specifically to handle this (see `EditorStateContext.tsx:121` and the comment block at lines 113-121). The RepeaterField version has no such guard. In practice it is harmless because `useFieldVisibility`'s `setIsVisible(newValue === watchValueRef.current)` is idempotent (React bails out on identical state). But it is a pattern inconsistency worth flagging:

- The fix works only because subscribers happen to be idempotent today.
- Anyone adding a non-idempotent subscriber (e.g. analytics ping, async fetch debounce reset) will get double-fires in dev and not production, which is a classic source of StrictMode bugs.
- The in-updater placement also means the notification is coupled to React's execution schedule; moving it outside the updater would eliminate the double-fire regardless of subscriber behaviour.

**Suggested fix**: capture `entryIndex` with a `useRef` or compute it from `prev` outside the updater (or inside a `setTimeout(fn, 0)` / `queueMicrotask` pattern) and call `notifySubscribers` after `setEntries` returns. Or document the constraint explicitly above `handleFieldChange`.

**Evidence**: `src/components/fields/RepeaterField.tsx:183-199` vs `src/contexts/EditorStateContext.tsx:183-199`.

**M2: Children field `sections` modeled as comma-separated text**

The YAML models `children.sections` as a single `text` field (`childrenSections`, lines 763-768):

```yaml
- label: Sections (comma-separated handles)
  handle: childrenSections
  type: text
```

The schema defines `children.sections` as `SectionConfig[]` — an array of full section configurations the user can add. Modeling it as comma-separated text does two things:

1. Forces the user to author references as a delimited string, not select from a live list of known sections.
2. Requires Phase 5's JSON-YAML transformation to parse the string and look up each handle, which is out of scope for the current transformer.

For Phase 3 this is an acceptable compromise (full recursive `SectionConfig[]` authoring would require infinite repeater depth, which is explicitly out of scope per the task spec). It is worth capturing as a known limitation so Phase 4/5 doesn't assume the children field is fully editable.

**Suggested fix**: add a comment in the YAML noting this is a limited form, and file a follow-up note in the spec's known limitations so it is surfaced at full-spec review time. The Phase 5 transformer will need to handle this case specifically (treating `childrenSections` as a cross-reference, not raw data).

**Evidence**: `configs/meta/section.yaml:755-768`, `component.schema.json:761-766` (children.sections is `SectionConfig[]`).

**M3: `selectSearchable` shown unconditionally for `select`, not gated by `display=transfer`**

The schema documents that `SelectFieldOptions.searchable` is most meaningful for transfer/combobox display modes, and the task-creation prompt (`task-creation-result.md:40`) explicitly called this out as a known workaround: "show it whenever type=select rather than attempting unsupported multi-condition logic."

The YAML implements this correctly (`selectSearchable` shows whenever `type=select`). This is not a bug but it means users can set `searchable: true` on a `display=dropdown` select, which the runtime ignores. A helpful description on the field would improve UX:

```yaml
- label: Searchable
  handle: selectSearchable
  description: "Only meaningful for display=transfer or combobox."
  ...
```

**Evidence**: `configs/meta/section.yaml:328-333`, `component.schema.json:3854-3887`.

**M4: `post_type` modeled as text, not repeater or select-with-text-option**

The schema defines `post-object.post_type` as `string | string[]`:

```json
"post_type": { "anyOf": [ { "type": "string" }, { "type": "array", "items": { "type": "string" } } ] }
```

The YAML models it as a single text field (`postObjectPostType`, lines 956-961). This forces single-post-type use and prevents multi-post-type search. Two valid alternatives:
- A repeater of strings (supports multi-type, loses single-type compactness).
- A comma-separated text field with documented parsing (like `childrenSections`).

Current choice forces Phase 5's transformer to handle only the string case. Worth documenting in the YAML or bumping to a repeater.

**Evidence**: `configs/meta/section.yaml:956-961`, `component.schema.json:400-413`.

**M5: `link.types` repeater shape is awkward**

```yaml
- label: Link Types
  handle: linkTypes
  type: repeater
  ...
  fields:
    - label: Type Value
      handle: typeValue
      type: text
```

`LinkFieldOptions.types` is `string[]` in the schema, not `FieldOption[]`. Modeling it as a repeater with a single `typeValue` text field works mechanically but produces awkward JSON at the edge: `[{typeValue: "url"}, {typeValue: "page"}]`. The Phase 5 transformer will need to strip the wrapper object down to a raw string array.

A cleaner approach would be a single-column repeater or a comma-separated text input (matching the `childrenSections` pattern). Either requires Phase 5 awareness, but the comma-separated version would be half the JSON.

Not a blocker — just friction for the downstream transformer.

**Evidence**: `configs/meta/section.yaml:819-829`, `component.schema.json:262-268`.

**M6: Adornment config is flattened into four scalar fields instead of two nested pre/post objects**

The YAML flattens `adornment.{pre,post}.{icon,text}` into four top-level fields (`adornmentPreIcon`, `adornmentPreText`, `adornmentPostIcon`, `adornmentPostText`). The schema defines `adornment` as a nested object with `pre` and `post` sub-objects.

Flattening is functionally equivalent — the Phase 5 transformer will re-nest — but it spreads the adornment config across four form fields with no visual grouping. A future enhancement could introduce a `tabs` field (pre / post) with two text inputs each, keeping the JSON structure visible in the form layout. Not a blocker for Phase 3.

**Evidence**: `configs/meta/section.yaml:158-173`.

### Low (L)

**L1: Stray blank line added to `FieldRenderer.test.tsx`**

```diff
 vi.mock('@/hooks/useFieldVisibility', () => ({
   useFieldVisibility: () => true,
 }))

+
 vi.mock('@/hooks/useSvgSprite', () => ({
```

Cosmetic. Remove on next touch.

**Evidence**: `src/components/fields/FieldRenderer.test.tsx:7-8` (diff).

**L2: Documentation handoff cites "28 field types" and "32+ field types"; actual count is 38**

- `documentation-result-1.md:39` says "28 field types"
- `task-creation-result.md:5` says "32+ field types"
- The actual `FieldType` union has 38 members (counted from `src/types/index.ts:39-60`)
- The YAML select dropdown correctly lists 38 options

The documentation miscount does not affect the code, but if a reader relies on the session narrative to verify completeness they will check against the wrong number. Would benefit from a small correction in future session/documentation output.

**Evidence**: `.claude/specs/config-editor/tasks/ce-3-1/handoffs/documentation-result-1.md:39`, `src/types/index.ts:39-60`.

**L3: `renderEditPage` vs `renderEditorPage` naming in task prompt**

The phase review prompt and task spec reference `AdminPages::renderEditPage()`. The actual private method that loads the YAML and outputs HTML is `renderEditorPage()` (`AdminPages.php:192`). `renderEditPage()` is a public menu-callback wrapper at `AdminPages.php:177`. Not a code defect — a documentation/prompt naming inconsistency that slightly obscures which method to audit.

**Evidence**: `.claude/specs/config-editor/tasks/ce-3-review/review/prompt.md:27` (references `renderEditPage()`), `AdminPages.php:177,192`.

**L4: `notifySubscribers` comment could reference the type-safety concern**

The JSDoc for `notifySubscribers` in `EditorStateContext.tsx:254-261` explains the repeater sub-entry use case but does not mention that the new caller pattern (inside a setEntries updater) differs from `updateField`'s (outside setValuesInternal). Adding a short note that subscribers must be idempotent because StrictMode double-invokes updaters would help future maintainers.

**Evidence**: `src/contexts/EditorStateContext.tsx:254-268`.

### Process Observations

#### Common Friction Points

Aggregating across `process-reflection-generator.md`, `process-reflection-evaluator.md`, and `process-reflection-documentation.md`:

1. **`agent-browser` custom combobox handling** reported in all 3 evaluator iterations. The React Radix combobox cannot be controlled via `agent-browser select @ref value` — the pattern requires `click @ref` → re-`snapshot -i` → `click @optionRef`. This is a high-friction pattern that should be promoted to `agent-browser` patterns documentation or the evaluator prompt.
2. **WordPress admin page slug discovery** recurred across iterations 1, 2, and 3. The evaluator repeatedly guessed slugs from menu labels (`component-editor-sections`) and hit 403s. Correct slug `wce-config` was documented in iteration 2's reflection but not retained. Suggest adding the three known slugs (`wce-config`, `wce-config-content-types`, `wce-config-edit`) to an evaluator-facing reference.
3. **Schema file size exceeds Read token limit**. The generator had to use a Bash+Python snippet to extract relevant definitions from `component.schema.json` (4102 lines). For schema-heavy tasks, a small `jq`/`python3 -c` pattern should be surfaced in generator templates.
4. **Missing build step for browser validation** was the sole cause of iteration 2 failure. The source fixes were correct but `npm run build` was not run, leaving stale dist. Browser tests failed identically to iteration 1 for a completely different reason.
5. **Snapshot refs stale after scroll** — a mechanical `agent-browser` quirk not documented in current patterns.

#### Effective Patterns

- **Evaluator root-cause analysis preserved YAML authorship integrity**: iteration 1's evaluator correctly identified the infrastructure bug rather than blaming the YAML. Had it instead suggested "add a JSON-string workaround" or similar, Phase 3 would have shipped with a broken editor and the gap would have emerged in Phase 4 with much higher remediation cost.
- **Inline explicit-over-abstract**: the YAML's three-copy FieldType dropdown is self-contained and easy to review field-by-field. No YAML anchors would have saved ~80 lines at the cost of "jump to anchor" reading overhead.
- **Progressive retry narrative** in session-007.md cleanly separates the three iteration concerns (YAML correct → infra bug → build stale → complete), giving future readers a clear map of what broke at each level.

#### Prompt Improvement Recommendations

1. **Build step mandate for tasks with `browser` validation** (high priority): the generator prompt template `generator/general.md` should add an explicit "If you modified `src/**/*.ts{,x}` and the task includes `browser` validation, run `npm run build` before delivering to the evaluator. Stale dist is indistinguishable from broken source in the browser test." This directly addresses iteration 2's failure.
2. **Combobox pattern in evaluator template** (medium priority): the evaluator prompt `evaluator/prompt.md` (and/or an `agent-browser` patterns reference) should document the React combobox click-open-then-click-option pattern. Referenced by all three evaluator reflections.
3. **Schema extraction helper** (low priority): the generator template should surface a `jq`/`python3` snippet for extracting typed field options from `component.schema.json` rather than letting each task discover Read's token limit friction.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ce-3-1 prescribed lessons**: `premature-abstraction`, `config-enablement`, `acceptance-criteria`.

**premature-abstraction**:
- What was prescribed: Avoid creating utility files / shared references just in case.
- What the generator reported: "Resisted creating YAML anchors or shared references for the repeated type dropdown... Each occurrence is fully inlined and self-contained" (generator-result-1.md:30).
- What the code shows: the 38-option `FieldType` dropdown is fully inlined three times in `section.yaml` at lines 61-139, 551-629, and 672-750. No YAML anchors. `notifySubscribers` is a targeted single-purpose function, not a generic "notify all observers" abstraction. `useNotifySubscribers` is a safe single-purpose hook.
- **Verdict**: correctly applied. Evidence visible in the diff.

**config-enablement**:
- What was prescribed: Task briefs must include config enablement steps; verify paths.
- What the generator reported: "Verified the file path in `AdminPages.php` resolves correctly: `dirname(__DIR__)` from `includes/AdminPages.php` resolves to the plugin root" (generator-result-1.md:32).
- What the code shows: the path resolution is correct and the browser checkpoints validated the edit page loads the meta-config. However, the lesson's emphasis is on *surfacing enablement steps in the task brief*, and the build step was missed in iteration 2 — a clear config-enablement gap. Iteration 3's fix was to run the build; the lesson was applied late.
- **Verdict**: partially applied. The path-verification aspect worked from iteration 1. The build-enablement aspect emerged only in iteration 3 after the evaluator's explicit callout. The lesson summary is specifically about the "I assumed the flag would be there" pattern — a build step is structurally similar ("I assumed the dist would match source") and arguably should be covered by the same lesson.

**acceptance-criteria**:
- What was prescribed: Task acceptance criteria must actually verify stated goals.
- What the generator reported: Not explicitly mentioned (documentation reflection noted this lesson was not cited by the generator).
- What the code shows: The 12 browser checkpoints in evaluator iteration 3 do exercise every stated goal (editor loads, type-specific showWhen cascading for select/number/map/radio, existing config loads, Tab type in dropdown). 
- **Verdict**: applied in practice by the evaluator's checkpoint design, though not explicitly cited in generator narrative.

### Suggested Actions

**Expand `config-enablement` to cover build-step enablement** (medium priority):

The current lesson summary is: *"Task briefs must include config enablement steps — assuming flags 'will be there' wastes browser-testing cycles."*

This phrasing is scoped to feature flags. Iteration 2 of ce-3-1 demonstrates the same anti-pattern with build artefacts: source changes were correct but the dist was stale, producing identical browser failures. A single missed step wasted an entire evaluator iteration.

**Suggested new summary**: *"Task briefs must include all enablement steps (feature flags, build artefacts, cache clearing) before browser validation — assuming the runtime matches source wastes iterations."*

Or create a new lesson `build-before-browser` (weight 1) specifically for build artefact staleness: *"Run `npm run build` after modifying `src/` TypeScript when the task includes browser validation — dist staleness is indistinguishable from broken source in browser tests."*

Evidence: `.claude/specs/config-editor/tasks/ce-3-1/handoffs/evaluator-result-2.md:76-103` — the entire iteration 2 failure traced to a missed build.

**Consider a new `subscription-granularity-mismatch` lesson** (low priority, weight 1):

The pattern discovered in iteration 2 — state mutations happening at a different granularity than subscription registration, requiring a secondary notification mechanism — is a reusable architectural pattern that applies beyond this spec. A lesson capturing it would help future work with repeater-like widgets or any observer pattern where emitter and subscriber granularity differ.

**Suggested summary**: *"When state mutations happen at a coarser granularity than subscription registration (e.g. repeater writes whole array, hooks subscribe per element), a parallel notification mechanism is needed to fire per-element callbacks."*

Evidence: `session-007.md:170-175` (Subscription granularity matching insight), `src/components/fields/RepeaterField.tsx:190-197`.

**No lessons to deprecate or merge.** The three prescribed lessons were all applied (one partially), and no prescribed lesson was contradicted by the code.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ce-3-1** — from `tasks/ce-3-1/handoffs/task-creation-result.md`:

- **Prompt effectiveness**: The generator produced what the task-creation reasoning intended — a complete meta-config covering all field types, correct handle naming, inlined dropdowns, and correct PHP glue. Iteration 1 delivered the YAML correctly; the delay was entirely in the infrastructure discovery, which was not the prompt's fault.
- **Prompt issues**: The prompt did not anticipate that authoring a correct meta-config would surface a pre-existing infrastructure bug. That's an unknowable-in-advance gap, not a prompt defect. However, the prompt did not explicitly require a build step for browser validation (see Process Observations above), which caused iteration 2 to fail. This is a correctable prompt gap.
- **Template catalogue usage**: The task's manifest documents three customisations to `templates/base/standard-pipeline.yaml`, all reasonable: generator prompt authored from scratch (necessary for bespoke YAML task), evaluator stripped to browser-only (correct — no lint-config for meta-config, no type-check for YAML), documentation defaulted to deviation template (correct — high-risk 8hr task). No structural deviations from the template.
- **Validations accuracy**: `[browser]` only is correct per the task-creation rationale. `lint-config` was correctly omitted (it validates user configs, not meta-configs). The evaluator's representative-sampling approach (test select/number/map/radio instead of all 38 types) kept the iteration time reasonable while still catching the infrastructure bug.

The prompt and manifest are sound; the three iterations were driven by infrastructure discovery, not prompt defects.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ce-3-1 | templates/base/standard-pipeline.yaml | 3 (generator body bespoke, evaluator stripped to browser-only, documentation defaulted to deviation template) | None structural; content is task-specific |

### Pattern Observations

With only one implementation task in the phase, cross-task pattern detection is limited. That said:

- **Customisation candidates**: n/a — single task, no recurring customisation.
- **Context removal candidates**: n/a — the task used file:line references rather than static context files, so there's nothing to remove.
- **Optional step candidates**: n/a — all pipeline steps (generator, evaluator, documentation) were used.
- **Handoff format candidates**: The retry narrative across three generator and three evaluator handoffs is readable. The only format friction is that `handoffs/index.yaml` doesn't include iteration numbers in the entry records, making it slightly harder to scan which generator paired with which evaluator. Low priority.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/generator/general.md`
- **Change**: Add a mandatory "Build step before browser validation" section:
  > *If your task modifies files under `src/` and includes `browser` in its validations array, run `npm run build` after the source changes and before declaring the step complete. The WordPress plugin serves compiled assets from `dist/assets/` — stale dist is indistinguishable from broken source in browser tests. See `commands.json` for the build command.*
- **Evidence**: `evaluator-result-2.md:76-103` — the entire iteration 2 failure was caused by missing this step. Documentation reflection (process-reflection-documentation.md:51-53) explicitly calls this out as a pattern to encode.
- **Rationale**: removes one class of browser-validation false negatives entirely.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` (or a new `templates/evaluator/browser-patterns.md` reference)
- **Change**: Document the React combobox interaction pattern:
  > *React combobox/select widgets (Radix, shadcn, custom) do not respond to `agent-browser select @ref value`. Use the pattern: `click @comboboxRef` → `snapshot -i` → `click @optionRef`. This applies to the Type select, display-mode selects, and any Radix-based dropdown in the editor.*
  
  And the WP admin slug reference:
  > *Known WP admin slugs for this plugin: `wce-config` (Sections), `wce-config-content-types` (Content Types), `wce-config-edit` (edit page). Prefer direct `admin.php?page=<slug>` navigation over clicking menu items — submenu clicks are unreliable via agent-browser.*
- **Evidence**: all three evaluator process reflections report the combobox friction and slug-discovery loop. Each iteration paid the 1-2 round-trip tax.
- **Rationale**: compresses a recurring time sink in evaluator runs.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/general.md` (context-loading section)
- **Change**: For schema-heavy tasks, suggest a `python3 -c "import json; ..."` or `jq` pattern to extract relevant definitions from large JSON schemas rather than attempting full-file Read:
  > *For large reference files (`component.schema.json` is ~4100 lines), use `jq` or a Bash+Python snippet to extract only the definitions you need. The Read tool has a 10k-token limit that large schemas exceed.*
- **Evidence**: `process-reflection-generator.md:4-6`.
- **Rationale**: small ergonomic improvement for schema-consuming tasks.

**Recommendation 4** (priority: low)
- **Template**: `templates/base/standard-pipeline.yaml` or `tasks/*/handoffs/index.yaml` format
- **Change**: Add an `iteration` field to handoff index entries so the iteration pairing (generator-1 ↔ evaluator-1, generator-2 ↔ evaluator-2) is explicit rather than inferred from file naming.
- **Evidence**: `tasks/ce-3-1/handoffs/index.yaml` — currently pairs files by timestamp order, which works but is fragile.
- **Rationale**: minor readability win.

---

## Recommendation: REQUEST_CHANGES

The core work is sound and Phase 3 successfully discovered and fixed an infrastructure limitation that would otherwise have blocked Phase 4. The YAML meta-config is complete, the PHP glue is correct, and browser validation passes all 12 checkpoints.

However, two findings are worth addressing before closing the phase:

- **H1 (test coverage)** is the most important: the infrastructure fix (`getFieldValue` repeater-entry branch, `notifySubscribers`, `useNotifySubscribers`) has zero unit-test coverage. The browser checkpoints prove it works in one configuration but give no regression protection. Phase 4 will write content-type meta-config against the same infrastructure; adding two or three targeted tests before Phase 4 starts is cheap insurance.
- **H2 (heuristic fragility)** is a design concern rather than a bug today. The `element?.values !== undefined` discriminator is a structural coincidence that holds in the current codebase but is not guaranteed by the `Section` type. Worth a short follow-up to either harden the discriminator or at least add a runtime assertion + comment block explaining the invariant.

Medium findings M1–M6 are worth capturing but none block Phase 4. Low findings are cosmetic.

**Recommended next step**: run `/review-fix` (or equivalent) targeting H1 and H2, then close the phase. M1 (notifySubscribers inside updater) can be addressed in the same fix pass if convenient.
