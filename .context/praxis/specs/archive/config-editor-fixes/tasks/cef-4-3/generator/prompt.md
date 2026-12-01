# Generator: cef-4-3 — Create hidden.yaml field-type with config-edit value control (DL-3)

You are a generator implementing a new field-type for the wp-component-editor plugin. The fix touches three layers:

1. A new `hidden.yaml` field-type config (config-edit form definition)
2. A new `HiddenField` React component (renders nothing in content-edit mode but binds form state)
3. Possibly a new `case 'hidden'` in the PHP transformer (verify-then-add)

## Your Task

Restore round-trip fidelity for `type: hidden` fields so the `sectionId` field in showcase.yaml round-trips with its `label`, `handle`, `type`, and `description` intact, AND so the field renders nothing visible in content-edit mode while preserving its `value` in saved data.

## Context

Read at the start of your session:

- `generator/findings-extract-dl3.md` — DL-3 verbatim with root-cause analysis AND the four design decisions already made (form-control shape, picker visibility, content-edit invisibility, verify-then-fix on transformer)
- `.claude/lessons/index.yaml` and the `reconciliation-awareness` detail file
- `.claude/specs/config-editor-fixes/tasks/cef-4-1/handoffs/generator-result-{latest}.md` — what cef-4-1 changed in `case 'children'` and reconciliation
- `.claude/specs/config-editor-fixes/tasks/cef-4-2/handoffs/generator-result-{latest}.md` — what cef-4-2 changed (the childrenMultiple rename)

Then locate and read these source files:

- `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — simplest existing field-type analogue; the new `hidden.yaml` should mirror its SectionConfig structure
- `site/web/app/plugins/wp-component-editor/configs/field-types/` — list the directory to see all existing field-types and the canonical category list usage
- `src/components/fields/FieldRenderer.tsx` — the `FIELD_COMPONENTS` registry where the new `HiddenField` component must be registered (per memory: "Refactored from switch/case to FIELD_COMPONENTS registry map. Future field types: add import + one map entry")
- `src/components/fields/` — list the directory to find an existing simple field component (e.g., `TextField.tsx`) as a structural reference
- `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — `transformFieldEntryToConfig` (around line 162) and `buildTypeOptionsForConfig` (around line 331) — read the current state to understand what the round-trip will produce for a hidden field BEFORE you decide whether a `case 'hidden'` is needed
- `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` — the `sectionId` field around line 645 to see the pre-save shape

## Predecessor Output

Both cef-4-1 and cef-4-2 modified `ConfigTransformer.php`. cef-4-1 changed `case 'children'` (load and save paths) and React reconciliation. cef-4-2 renamed `childrenMultiple` to `multiple`. Read the current state of `ConfigTransformer.php` — line numbers from the audit may have shifted.

Both predecessors landed cleanly per the pipeline; if either failed, the orchestrator would not have advanced. Read their handoffs for context on how they shaped the transformer, but the current file state is the source of truth.

## The Fix Shape (three layers)

### Layer 1: `hidden.yaml` field-type config

Create `site/web/app/plugins/wp-component-editor/configs/field-types/hidden.yaml`. Mirror the simplest existing field-type YAML (likely `text.yaml`) for the SectionConfig shape — same metadata, same common-fields block.

**Form controls** (the four already decided — do NOT propose alternatives):

1. `label` (text input — name shown to admins editing the config)
2. `handle` (text input — the form-state key)
3. `description` (text or textarea — admin-facing help text)
4. `value` (text input — the actual value the hidden field carries)

**Category**: pick the best fit from the canonical list (Text, Selection, Range, Color, Date & Time, Icon, Layout, Compound, WordPress Media, WordPress Relational, WordPress Content). A hidden field carries a single string value — likely "Text" or its own logical grouping. Note your choice and rationale in the handoff.

**Picker visibility**: do NOT add any exclusion mechanism. Per the template's default rule, all YAMLs in `configs/field-types/` appear in the picker. Hidden fields are pickable by content authors.

### Layer 2: `HiddenField` React component

Create the component at `src/components/fields/HiddenField.tsx`. It must:

- Accept the standard field props (whatever shape `TextField.tsx` or other registry-registered components use — match the `TextFieldProps` interface per memory)
- Bind to form state so the field's `value` is preserved in saved data
- Return `null` from render — no visible UI, no wrapper, no label, no input, no help text

Then register it in `src/components/fields/FieldRenderer.tsx`'s `FIELD_COMPONENTS` map: add the import and one map entry. Per memory: "Future field types: add import + one map entry."

### Layer 3: Transformer `case 'hidden'` (verify-then-add)

Per findings.md DL-3's L2 implication, the missing `hidden.yaml` is the primary cause. Once the YAML and component exist, reconciliation will preserve `label`, `handle`, `description`, and `value` because the form controls are bound to those keys. The save path's `transformFieldEntryToConfig` writes base properties via `setIfPresent` — `label`, `handle`, `description` should round-trip without a transformer case.

The `value` field is NEW (no existing transformer logic handles it for type `hidden`). It may need a `case 'hidden'` in `buildTypeOptionsForConfig` to write `value` as a sibling key, OR the generic base-property extraction may handle it if `value` is treated as a normal form-state key.

**Verify-then-fix procedure**:

1. Implement Layer 1 (hidden.yaml) and Layer 2 (HiddenField component + registry entry)
2. Run the build (`npm run build`) so dist is current
3. Inspect the round-trip mentally: trace what `transformFieldEntryToConfig` will do when it receives `$values = {label: 'Section ID', handle: 'sectionId', description: '...', value: 'something'}`. Will the existing logic write `value` to disk?
4. If your trace says NO (value will be dropped), add a minimal `case 'hidden'` in `buildTypeOptionsForConfig` that writes `setStringOpt($options, 'value', $values['value'] ?? null)` — or whatever the existing helper convention is
5. If your trace says YES (existing `setIfPresent` covers it), do not add a transformer case
6. Document your decision in the handoff with the specific reasoning

The evaluator's browser round-trip will catch a wrong decision in either direction.

## Lesson: Reconciliation-Awareness

The DL-3 root cause is reconciliation discarding values when no form controls bind them. The fix's correctness hinges on the form-control declarations in `hidden.yaml` exactly matching the keys the transformer reads/writes. If `hidden.yaml` declares a control with `handle: value` but the transformer expects something else, reconciliation will silently drop `value` again.

Verify the binding consistency before declaring done. The browser round-trip is the load-bearing test — type-check and unit tests will pass even with a key mismatch.

## Cross-Cutting Grep

Before declaring done, grep for any other site that might need attention:

```
rg -F "type: hidden" site/web/app/themes/sage/resources/views/blocks/
rg -F "'hidden'" site/web/app/plugins/wp-component-editor/
rg -F '"hidden"' src/
```

For each hit, decide whether it should also change. Document decisions in the handoff.

## Build Step Before Browser Validation

Your changes touch `src/` (HiddenField + FieldRenderer registry edit). You MUST run `npm run build` after the source changes — see `.claude/config/commands.json` for the exact command. The plugin serves `dist/assets/`; stale dist will look identical to broken source in the browser.

## Out-of-Scope

Do not address:

- DL-1 / DL-4 (already fixed by cef-4-1)
- DL-2 (already fixed by cef-4-2)
- SD-1 (cef-4-4)
- SD-2b (cef-4-5)
- The pre-existing absence of any other field-type YAML

If you discover that `hidden` is referenced in unexpected places (e.g., a typed Field union in TS code), include those changes in this commit so the type system stays consistent — that's not scope creep, it's necessary cross-cutting work.

## Output Format

Return a generator result handoff:

1. **What was implemented** — describe the YAML structure (form controls, category choice and rationale), the React component, the registry entry, the transformer-case decision (added or skipped, with reasoning)
2. **Files changed** — list every modified file with brief description
3. **Deviations** — any deviation from the decided form-control shape, picker visibility, or content-edit invisibility constraints; explain why if so
4. **Lessons applied** — for `reconciliation-awareness`, describe how it influenced your verification approach (especially the form-control / transformer key consistency check)

After completing implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

## Boundaries

You do not run tests, write progress entries, run git commit/push, or spawn sub-agents.
