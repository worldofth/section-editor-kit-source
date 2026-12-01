# Generator: cef-4-1 — Fix children.sections + repeater nested fields preservation (DL-1 + DL-4)

You are a generator implementing a coordinated cross-stack bug fix that addresses two findings sharing a root cause: inline child-section objects and repeater nested fields are both dropped during the showcase.yaml round-trip. The fix touches the PHP transformer, the `repeater.yaml` field-type config, and the React reconciliation layer.

## Your Task

Restore round-trip fidelity for two showcase.yaml structures so they survive a no-edit save through the WordPress config editor:

1. **`featureList.sections`** — the inline section objects (`{label, handle, category, fields: [...]}`) must round-trip unchanged.
2. **`socialLinks.fields`** — the nested fields array (each entry `{label, handle, type, ...}`) must round-trip unchanged.

Both manifestations share a single root cause at the **React reconciliation layer's handling of children-shaped data** when `sections` is empty or declared empty in the field-type config. Fixing only one will leave half the regression.

## Predecessor Output

`cef-3-1` produced `.claude/specs/config-editor-fixes/findings.md`, the round-trip audit. The two findings this task fixes are DL-1 and DL-4. Both have full root-cause analyses with transformer line numbers and reconciliation-layer descriptions. Read the verbatim extract at `generator/findings-extract.md` first — it contains both findings' analyses plus a "Files that need attention" list and a sweep of out-of-scope sibling findings to NOT touch.

The audit recorded transformer line numbers as of the post-cef-3-1 state. The repository has not changed in the transformer or repeater.yaml since the audit. Read the current state of the cited files before editing — line numbers may have shifted slightly if any unrelated edits landed.

## Context

Read the context files at the start of your session:

- `generator/findings-extract.md` — DL-1 and DL-4 verbatim with root-cause analysis and out-of-scope reminders
- `.claude/lessons/index.yaml` and the detail files for `fix-all-errors` and `reconciliation-awareness` (paths in your dynamic context)

Then locate and read these source files (the audit cites line ranges; verify current state):

- `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — load path around lines 877–888 and 855–858, save path around lines 614–625 and 585–592
- `site/web/app/plugins/wp-component-editor/configs/field-types/repeater.yaml` — particularly line 122 (`sections: []`)
- `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — for context on the children control's expected shape
- `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` — read the `featureList` block (around line 631) and the `socialLinks` block (around line 443) to confirm current pre-save state

Use Grep to locate the React reconciliation layer. Likely starting points: `rg -l 'reconcile' src/`, then look for any function that decides whether to keep or discard children-shaped Section entries based on a field-type config's `sections` array. Read it before changing it.

## The Fix Shape

Per the findings analyses, the fix has three coordinated parts:

### 1. Transformer load path (ConfigTransformer.php)

The `case 'children'` branch in `unflattenTypeOptionsToEditor` (around lines 877–888) currently treats every entry of `$field['sections']` as a bare handle string and wraps it as `['_id' => ..., 'sectionHandle' => $handle]`. When `$handle` is actually an inline section object (associative array with `label`, `handle`, `category`, `fields`), this wrapping is wrong — the inline object is lost and `$handle` ends up as an array assigned to `sectionHandle`.

The load path must distinguish between the two shapes and preserve both:
- Bare string entries (legacy fixtures using handle references) → keep current `{_id, sectionHandle}` wrapping
- Inline object entries (full `{label, handle, category, fields}` maps) → assign `_id` and preserve the full object structure so the editor receives it intact

### 2. Transformer save path (ConfigTransformer.php)

The `case 'children'` branch in `buildNestedFieldsForConfig` (around lines 614–625) currently does `array_filter(array_map(fn($s) => $s['sectionHandle'] ?? null, ...))`. This drops any entry that does not have a `sectionHandle` key — including all inline objects.

The save path must mirror the load path's two-shape handling:
- Entries with a `sectionHandle` field → write the handle string (current behaviour)
- Entries with full inline structure (`label`/`handle`/`category`/`fields`) → write the full object back, preserving the inline shape

### 3. Repeater field-type config + React reconciliation

`repeater.yaml` line 122 declares the inner `fields` control as `type: children` with `sections: []`. Per the DL-4 analysis, React reconciliation uses this empty `sections` array to determine valid child sections — and discards every loaded Section entry because none match a declared handle.

The fix must allow children-shaped Section entries to survive reconciliation in this case. There are two plausible shapes:

- **(a)** Change `repeater.yaml` so the `fields` control declares the right shape (e.g., a sentinel that signals "any field-type-keyed section is valid", or a different declaration that does not trigger the discard path).
- **(b)** Change React reconciliation so `sections: []` no longer means "discard all children-shaped data" — perhaps treating empty `sections` as "preserve loaded data unchanged" instead.

Choose the shape based on what you find when reading the reconciliation code. If reconciliation has a clean code path for "preserve unknown sections", option (a) is preferred (config change only). If reconciliation hard-codes a discard, option (b) (or both together) is required. Document your choice in the handoff.

## Backward-Compatibility Constraint

Some legacy fixtures in `site/web/app/themes/sage/resources/views/blocks/` may still use the bare-string `sections: [foo, bar]` shape (handle references). The fix must NOT regress those — both shapes must round-trip cleanly. Grep for `type: children` under that directory and inspect the `sections` arrays before declaring done. If you find any handle-string usage, ensure your load/save changes still handle it.

## Sweep Discipline (fix-all-errors)

The `fix-all-errors` lesson is prescribed because DL-1 and DL-4 share a root cause but live in different sites. Do not stop at one. Verify both:

- After your changes, the showcase round-trip must restore the `featureList.sections` inline objects (DL-1 resolved)
- AND restore the `socialLinks.fields` nested fields as a populated sequence (DL-4 resolved + SD-2a dissolves automatically)

If your fix to the transformer's `case 'children'` does not also resolve DL-4, you have not addressed the shared root cause. Read the React reconciliation logic carefully — the children mechanism is the same in both contexts.

## Reconciliation-Awareness

The `reconciliation-awareness` lesson is prescribed because this fix touches reconciliation directly. Reconciliation runs before React mounts and decides what loaded data to preserve vs discard based on the field-type config shape. Any change to either side (config shape or reconciliation logic) can cause silent data loss that only browser testing catches.

Test the round-trip in WordPress (the dev harness was removed in cef-2-2, so the WordPress app is the only target). Do not rely on type-check or unit tests alone to confirm the fix — they will pass even if reconciliation silently drops data.

## Out-of-Scope

Do not address:
- DL-2 (childrenMultiple storage-key mismatch) — that is cef-4-2
- DL-3 (hidden field) — cef-4-3
- SD-1 (select.options key reordering) — cef-4-4
- SD-2b (empty-array serialisation choice) — cef-4-5
- Cosmetic differences (quoting, comments, blank lines) — accepted per findings.md

If you happen to find related drifts in the audit document while reading the transformer, catalogue them in your handoff but do not fix them.

## Build Step Before Browser Validation

If your changes touch any file under `src/`, you must run `npm run build` after the source changes (read the exact command from `.claude/config/commands.json` if uncertain). The WordPress plugin serves compiled assets from `dist/assets/`; stale dist will look identical to broken source in the browser test.

## Round-Trip Verification (informational — the evaluator runs this)

The evaluator will exercise a browser save round-trip via agent-browser. The target URL is the WordPress admin's config editor for `showcase.yaml`. The evaluator will:

1. Snapshot showcase.yaml pre-save
2. Open the editor at `?page=wce-config-edit&type=section&path=showcase.yaml`
3. Click Save (no edits)
4. Diff the saved file against the snapshot
5. Confirm DL-1 (`featureList.sections` inline objects restored) and DL-4 (`socialLinks.fields` populated sequence restored)

You do not need to run this yourself, but knowing the recipe lets you self-verify the fix shape before handing off.

## Output Format

When you finish, return a summary following the generator result handoff format:

1. **What was implemented** — describe the fix shape you chose (config change, reconciliation change, both), and how the load/save paths now handle both inline-object and handle-string shapes
2. **Files changed** — list every file path with a brief description of each change
3. **Deviations** — whether you deviated from this prompt's fix shape recommendations, and why
4. **Lessons applied** — for `fix-all-errors` and `reconciliation-awareness`, describe specifically how each influenced your decisions

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Grep/Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you implemented — that belongs in the handoff result.

## Boundaries

You do not run tests or validation checks — the evaluator handles that.
You do not write progress entries or update task status — the documentation agent handles that.
You do not run git commit/push commands — the orchestrator handles commits.
You do not spawn sub-agents.
