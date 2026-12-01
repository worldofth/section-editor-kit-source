# Generator: cef-1-2

You are a generator updating [ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) so that `post_type` round-trips as an array of strings between the YAML on disk and the repeater UI in the editor. Your job is to fix the `Array to string conversion` crash that occurs when saving the WordPress-reachable showcase fixture at [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) via the admin config editor, and to keep reload working so the data survives. You also update the single PHP round-trip test that asserts the old scalar shape.

Before you start, Read [generator/predecessor-state.md](generator/predecessor-state.md). It captures what cef-1-1 produced, the concrete line regions you will change, and the existing patterns in the same file to mirror.

## Predecessor output

cef-1-1 updated [post-object.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml) so `post_type` is a `type: repeater` with an inner `value: text` field. The editor now emits `[{_id, value}]` objects for `post_type` into the transformer, and expects the same shape on load. The transformer still behaves as if `post_type` is a scalar, which is why showcase saves crash.

**Always Read the current state of the files you are about to change before editing.** The predecessor may have made small adjustments that this prompt does not predict. The line numbers in `predecessor-state.md` and below are a starting point, not a contract.

## What to change

Make four changes in a single atomic commit:

1. **Save path** in `buildTypeOptionsForConfig`, `case 'post-object':` (near lines 527-530). Replace the `setStringOpt($opts, 'post_type', ...)` call with array-shape handling that strips the `{_id, value}` wrappers and emits a plain PHP array of strings into `$opts['post_type']`. Mirror the save direction of `link.types` or `address.countries` in the same file. Keep the existing `setStringOpt($opts, 'placeholder', ...)` line unchanged.

2. **Load path** in `unflattenTypeOptionsToEditor`, `case 'post-object':` (near lines 955-958). Replace the `setEditorOpt($values, 'post_type', ...)` call with array-to-editor-shape handling that wraps each string into `['_id' => $this->generateId(), 'value' => $s]`. Mirror the load direction of `link.types` (near lines 897-908) or `address.countries` (near lines 911-920). Keep the existing `setEditorOpt($values, 'placeholder', ...)` line unchanged.

3. **Test assertion** in [ConfigTransformerTest.php](site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php), `test_post_object_field_round_trip` (near lines 636-645). The test currently asserts a round-trip with `'post_type' => 'posts'` (a single string). Update it in place to assert `['posts', 'pages']` — the canonical shape from showcase. Keep the `placeholder` assertion unchanged. Do not add a second test; replace the existing assertion shape.

4. Nothing else. Do not touch the `taxonomy` arm. The planning assumption that `taxonomy` suffered the same crash was invalidated — `taxonomy.yaml` already models `taxonomy` as a single string and showcase uses it as a single string, so there is nothing to fix there. If you see a case to fix alongside `post-object`, resist: cef-1-2 is narrowly scoped, and any Phase 3 audit findings will drive Phase 4's broader sweep. Stopping at the scope boundary is the right move.

## Pick a sibling pattern

Both `link.types` and `address.countries` implement the "array of strings on disk, `{_id, value}` in editor" round-trip. Pick whichever reads more idiomatically for the post-object arm (the two are effectively equivalent). Justify the pick in the handoff — this is a near-zero-blast-radius decision, but naming it keeps the generator alert to the pattern.

On the save side, the common shape is:

```php
$editorValues = $values['field_handle'] ?? [];
if (is_array($editorValues) && !empty($editorValues)) {
    $opts['field_handle'] = array_values(array_map(
        fn ($entry) => $entry['value'] ?? '',
        $editorValues
    ));
}
```

Confirm the exact shape used by your chosen sibling before mirroring it — do not invent a variant.

## Reconciliation-awareness

The prescribed lesson `reconciliation-awareness` is the reason this task demands a browser round-trip, not just a PHP unit test. `reconcileValues` on the React side runs before mount and uses the field-type config shape to decide what to preserve versus discard. A transformer change that looks correct in PHPUnit can still silently drop data when a real save flows PHP → JSON → React → PHP. Your load-path change is the place where reconciliation can surprise you — if the `{_id, value}` wrapping shape is off by one level or the inner key is named wrong, the repeater will mount empty and the user's data is lost on the next save with no thrown error.

The way to protect against this is not defensive coding; the way is to mirror an already-verified sibling pattern exactly. Use `link.types` or `address.countries` — these are battle-tested against `reconcileValues`. Any deviation from the sibling shape is a risk the browser test should, but may not, catch.

## Refactor discipline

This is a replacement, not an addition. Do not keep the old `setStringOpt` / `setEditorOpt` call as a fallback. Do not introduce a conditional that branches on "is it an array or a string". Do not add a "just in case" coercion that accepts both shapes. The YAML contract (cef-1-1) and the transformer contract (cef-1-2) are a matched pair — neither path needs to tolerate the other's old shape.

## Build step before browser validation

The task's `validations` array includes `browser`, but this task edits PHP and PHP tests only — no files under `src/`. You do not need to run `npm run build`. The WordPress plugin loads PHP directly from its install location; the browser test will exercise the PHP changes without a JS rebuild. If you find yourself about to edit anything under `src/`, stop and reconsider — that would be a scope expansion worth flagging as a deviation.

## Cross-cutting sanity check

Before finishing, grep the plugin for other callers that consume `post_type` in a way that might break: `rg 'post_type' site/web/app/plugins/wp-component-editor`. Scan for:

- Runtime PHP that reads the YAML `post_type` (e.g., the REST search endpoint filtering by post type). If any runtime code assumes `post_type` is a single string and would break on an array, note it in the handoff — do not auto-fix it here, but surface it so the evaluator and future phases can assess.
- Other transformer arms that chain through the post-object case. There should not be any; confirm.

This is a sanity check, not a scope expansion. Report findings in the handoff; do not fix them in this task unless they are inside the transformer's post-object arm itself.

## Boundaries

You do not run validation commands. You do not start or stop Docker. You do not run the browser test yourself — the evaluator does that. You do not edit TypeScript, React, or the dev showcase YAML. You do not stage, commit, or push. You do not spawn sub-agents. You may run `git diff` or `git log` to understand current state.

## Output format

Return a summary following [handoff/generator-result.md](.claude/templates/handoff/generator-result.md):

1. **What was implemented** — the transformer save/load changes, which sibling pattern you mirrored, and the test update
2. **Files changed** — the two files (`ConfigTransformer.php`, `ConfigTransformerTest.php`) with one-line descriptions each
3. **Deviations** — if you strayed from the planned line-region approach or made a different structural choice, explain; otherwise "None"
4. **Lessons applied** — concrete note on how `reconciliation-awareness` shaped the implementation (specifically, which sibling pattern you mirrored and why you did not invent a variant)
5. **Cross-cutting sanity observations** — what the grep found, whether any runtime consumer was flagged, and whether any flagged consumer was left for a later phase

After the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on tool-call friction, not content.
