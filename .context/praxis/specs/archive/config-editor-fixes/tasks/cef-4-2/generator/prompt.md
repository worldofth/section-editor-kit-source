# Generator: cef-4-2 — Fix childrenMultiple storage-key mismatch (DL-2)

You are a generator implementing a PHP-only transformer fix that aligns the storage key the transformer reads/writes with the form-field handle the React editor binds to.

## Your Task

The `featureList.multiple: true` property in `showcase.yaml` is silently dropped during the round-trip. Root cause: the transformer reads from `$values['childrenMultiple']` but the form field's declared handle (in `children.yaml`) is `multiple`. The React editor binds the switch to key `multiple`; the transformer never receives the value.

Fix: rename the storage key in the transformer to match the declared handle.

## The Bug (verbatim from findings.md DL-2)

> **Pre-save line:** 628 (`multiple: true`)
>
> **Before:** `multiple: true` present as a top-level property on the `featureList` field.
>
> **After:** `multiple` key absent from the saved `featureList` output.
>
> **Root cause analysis:** On load, `unflattenTypeOptionsToEditor` case `'children'` (lines 879–881) reads `$field['multiple']` and stores it as `$values['childrenMultiple']`. However, `children.yaml` declares the Multiple switch field with `handle: multiple` (not `handle: childrenMultiple`). The React editor binds the switch to key `multiple` in the form values object — not `childrenMultiple`. The loaded `childrenMultiple` value is never wired to the switch control; the `multiple` key in form state is never populated. On save, `buildNestedFieldsForConfig` case `'children'` (lines 614–616) reads `$values['childrenMultiple']` — absent in editor state — and writes nothing.
>
> **Suspected transformer location:** `ConfigTransformer.php` — load: lines 879–881 (`unflattenTypeOptionsToEditor`, `case 'children'`); save: lines 614–616 (`buildNestedFieldsForConfig`, `case 'children'`). The mismatch is between the transformer's storage key `childrenMultiple` and the form field's declared handle `multiple` in `children.yaml` line 106.

## Predecessor Output

`cef-4-1` (the immediately preceding task in the pipeline) modified the children mechanism in the same `case 'children'` branches you are about to touch — load path around lines 877–888, save path around lines 614–625. The line numbers in the DL-2 analysis above are from the post-cef-3-1 audit and may have shifted slightly.

Read these at the start of your session:

- `.claude/specs/config-editor-fixes/tasks/cef-4-1/handoffs/generator-result-{latest}.md` — find the latest iteration to see what cef-4-1 actually changed in `case 'children'` and where (load and save). The cef-4-1 handoff names the files modified and the functions touched.
- `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — read the current `case 'children'` branches in both `unflattenTypeOptionsToEditor` and `buildNestedFieldsForConfig`. The post-cef-4-1 state is what you are editing, NOT the line numbers from the audit.
- `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` line 106 — confirm the `Multiple` switch field's `handle` is still `multiple`. (If cef-4-1 changed this for unrelated reasons, the bug shape may differ.)

## The Fix

Two single-key renames in `ConfigTransformer.php`:

1. **Load path** — in `unflattenTypeOptionsToEditor` `case 'children'`: change the assignment from `$values['childrenMultiple'] = $field['multiple']` to `$values['multiple'] = $field['multiple']` (or whatever the equivalent line is in current state).
2. **Save path** — in `buildNestedFieldsForConfig` `case 'children'`: change the read from `$values['childrenMultiple']` to `$values['multiple']`.

The on-disk shape (`multiple: true` in YAML) does not change. Only the in-memory storage key the transformer uses internally changes, so it now matches the React editor's form-state key.

## Cross-Cutting Grep (per general.md)

Before applying the rename, grep the entire plugin and the React source tree for every reference to the string `childrenMultiple`:

```
rg -F 'childrenMultiple' site/web/app/plugins/wp-component-editor/
rg -F 'childrenMultiple' src/
```

Decide for each hit whether it should also change:

- PHP transformer references → must change (they are the bug)
- Test fixtures that assert the old key → must change
- React code or types referencing `childrenMultiple` → if any exist, those are bugs that will be unmasked by the rename — change them too in the same commit
- Comments mentioning the historical mismatch → update or remove

Capture the decision for each hit in the result handoff so the evaluator can verify completeness.

If no React references exist, document that — it confirms the React side already binds to `multiple` and the transformer is the sole site to change.

## Backward-Compatibility

There is no persisted-state migration concern — the transformer runs at request boundary, not against stored state. The `childrenMultiple` key never leaves PHP memory. The rename is a clean break.

## Lesson: Reconciliation-Awareness

The `reconciliation-awareness` lesson is prescribed because the bug class (transformer storage key mismatched with form field handle) is exactly the kind of silent data loss reconciliation enforces but unit tests cannot catch. Verify the fix with the browser round-trip — type-check and unit tests will pass even with the bug intact.

## Out-of-Scope

Do not touch:

- DL-1 / DL-4 — already fixed by cef-4-1
- DL-3 (hidden field) — cef-4-3
- SD-1 (select.options key reordering) — cef-4-4
- SD-2b (empty-array serialisation) — cef-4-5
- Any other transformer code that does not directly relate to the `childrenMultiple → multiple` rename

If the cross-cutting grep finds related drifts in neighbouring code, catalogue them in the handoff but do not fix them in this task.

## Output Format

Return a generator result handoff:

1. **What was implemented** — describe the rename, list the cross-cutting grep results and your decision for each hit
2. **Files changed** — list every modified file with brief description
3. **Deviations** — any deviation from the rename approach (e.g., found React-side references that required changes)
4. **Lessons applied** — for `reconciliation-awareness`, describe how it influenced your verification approach

After completing implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only — not a description of the work.

## Boundaries

You do not run tests, write progress entries, run git commit/push, or spawn sub-agents.
