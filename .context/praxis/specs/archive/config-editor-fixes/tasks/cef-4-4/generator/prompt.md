# Generator: cef-4-4 — Stabilise select.options key ordering (SD-1)

You are a generator implementing a small PHP-only transformer fix that aligns the key order of save-path output for `select` field-type options with the canonical authoring order.

## Your Task

The `fontSize` select field in `showcase.yaml` round-trips with its `options` map keys reordered: pre-save has `options` (the list) first and `display: combobox` last; post-save has `display: combobox` first and `options` last. This is purely cosmetic in YAML semantics but adds noise to every future round-trip diff.

Fix: reorder the append sequence in `buildTypeOptionsForConfig` `case 'select'` so the output matches the source convention (`options` first).

## The Bug (verbatim from findings.md SD-1)

> **Pre-save lines:** 128–136
>
> **Before:** `options` list key appears first, `display: combobox` appears last inside the `options` map.
>
> **After:** `display: combobox` appears first, `options` list appears second.
>
> **What changed:** Key ordering within the `options` map changed. YAML maps are semantically unordered, but key order has authoring significance for readability.
>
> **Suspected transformer location:** `ConfigTransformer.php` — save: `buildTypeOptionsForConfig` case `'select'` (lines 357–365). The function appends `multiple`, `display`, `searchable` via `setStringOpt/setBoolOpt` before appending `options` via `stripIds`. This PHP array-append order is fixed regardless of source ordering, causing `display` to always precede `options` in the output.

## Predecessor Output

Three prior tasks in this phase modified `ConfigTransformer.php`:

- `cef-4-1` — children mechanism (load + save) and React reconciliation
- `cef-4-2` — `childrenMultiple` → `multiple` rename
- `cef-4-3` — possibly added a `case 'hidden'` in `buildTypeOptionsForConfig`

Read these handoffs at session start to understand current state:

- `.claude/specs/config-editor-fixes/tasks/cef-4-1/handoffs/generator-result-{latest}.md`
- `.claude/specs/config-editor-fixes/tasks/cef-4-2/handoffs/generator-result-{latest}.md`
- `.claude/specs/config-editor-fixes/tasks/cef-4-3/handoffs/generator-result-{latest}.md`

Then read `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — line numbers from the audit (357–365) may have shifted. Locate the `case 'select'` branch in `buildTypeOptionsForConfig` and read the current append sequence.

## The Fix

Reorder the appends in `case 'select'` so `options` is appended FIRST, before `multiple`, `display`, and `searchable`. The expected output order is `options` → `display` → `searchable` → `multiple` (or whatever the source-fixture convention is — read `showcase.yaml`'s `fontSize` block to confirm; the audit cited line 128 but predecessor changes may have shifted this — locate by the `fontSize` handle, not the line number).

The change is mechanical: move the `stripIds`/`options` append to the top of the case, leaving the `setStringOpt`/`setBoolOpt` calls in their existing relative order below.

## Regression Check

Before applying, scan the rest of `buildTypeOptionsForConfig` for any other case (e.g., `'multi-select'`, `'radio'`, `'checkbox'`) that appends keys in the same family. If any other case has the same structural ordering issue (options-bearing fields where the list comes after meta keys), check whether the source convention in showcase.yaml has the same shape. If yes, fix those too in this commit (per `fix-all-errors` discipline). If no, leave them alone — out of scope.

## Cross-Cutting Grep

```
rg -F "buildTypeOptionsForConfig" site/web/app/plugins/wp-component-editor/
rg -F "stripIds" site/web/app/plugins/wp-component-editor/
```

Use the results to confirm there is no other transformer site reordering select options. If there is, decide case-by-case and document.

## Out-of-Scope

Do not touch:

- DL-1 / DL-2 / DL-3 / DL-4 — already fixed by cef-4-1, cef-4-2, cef-4-3
- SD-2a — should have dissolved with cef-4-1
- SD-2b (empty-array serialisation) — cef-4-5
- Cosmetic differences (quoting, comments, blank lines) — accepted

## Output Format

Return a generator result handoff:

1. **What was implemented** — describe the reorder; list any other transformer cases inspected and whether they were also reordered or left alone (with reasoning)
2. **Files changed** — list every modified file with brief description
3. **Deviations** — any deviation from the fix shape, e.g., found a different ordering convention than expected
4. **Lessons applied** — none prescribed for this task; if you applied any anyway (e.g., `fix-all-errors` for sweeping sibling cases), note that

After implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

## Boundaries

You do not run tests, write progress entries, run git commit/push, or spawn sub-agents.
