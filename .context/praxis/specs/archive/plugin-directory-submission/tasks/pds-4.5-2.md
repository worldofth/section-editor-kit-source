# pds-4.5-2 — Config editor save preserves unknown keys inside a field's config, at every nesting depth

**Source:** pds-4.5-review finding **M1** (`reviews/phase-4.5-review.md` § Section 1 → Medium), routed from the coordination note `[pds-4.5-1 → pds-4.5-review]` (`progress/session-024.md:53`, now re-addressed to `[pds-4.5-1 → pds-4.5-2]`). The maker's decision (`tasks/pds-4.5-review/handoffs/human-decision-result-1.md`, verbatim "code fix all", then "approve all"):

> **M1 (b):** create `pds-4.5-2` (Task Creation Path) … field-level unknown keys preserved on save, recursively through nested fields; write back only each content entry's `lostValues`, never unconsumed field-form values, so editor-only handles such as `showWhenField`/`showWhenValue`/`minLengthValue`/adornment-tab values do not leak into YAML … with Phase 5 waiting on it.

The reviewer leaned to documenting the limitation instead (route (a)); the maker chose to fix it now. Do not re-open that choice.

## The defect

pds-4.5-1 made the config editor's save keep every **top-level** key it has no field for. The same whitelist shape sits one level down, inside each field's config, and it is still a silent-deletion sink:

- **Load:** `ConfigTransformer::transformFieldsToEditor()` → `buildFieldValues()` (`site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php`, locate by name) builds a field entry's `values` from a fixed set of keys: `label`, `handle`, `description`, `triggersPreviewRefresh`, `showWhen` (flattened to `showWhenField`/`showWhenValue`), `adornment` (re-shaped to a `__kind: tabs` value), `validation`, and the type's `options` (flattened by `unflattenTypeOptionsToEditor()`), plus nested `fields` for tabs/tab/repeater and `sections` for sections/children. Any other key on the field config never reaches the editor.
- **Save:** `transformFieldsToConfig()` → `transformFieldEntryToConfig()` writes a field config from the same fixed set (plus `buildTypeOptionsForConfig()` and `buildNestedFieldsForConfig()`). Any other key in the entry is not written.

The reviewer's probe F1, through the real save path (`ConfigFormHandler::handleSubmission()` → `ConfigFileManager::writeFile()` → `readFile()`): a starter `sek-hero.yaml` whose first field carries `x_note: field-level` saves with `fields[0]` keys `label, handle, type, description`. `x_note` is gone, with no Inactive Fields entry and no message. The pds-4.5-1 generator recorded the same with `configToEditor()` → `editorToConfig()` on `{label: A, handle: a, type: text, x_note: field-level}` (`tasks/pds-4.5-1/handoffs/generator-result-1.md` § Known limitations).

What the loss is limited to today: keys that are not schema-valid. A transformer round trip over all 45 committed section and post-type YAMLs returned `equal=45 differ=0` (review Appendix A), and every `SectionConfigField` variant is `additionalProperties: false`. It still matters because it is the same silent deletion the maker rejected at the top level, including for a field-level key a later schema adds that the transformer is not taught about.

## The client already keeps field-level orphans

The editor reconciles each `content` entry (a `Section` whose `handle` is the field type and whose `values` are the field-type form's values) with `preserveLostValues = true`. `reconcileSection()` / `reconcileFields()` in `src/lib/sectionsDataLayer.ts` move any value with no form field into that entry's `lostValues`, recursively through nested Section arrays (a tabs/repeater field's `fields`, a children field's inline sections). `HiddenInput.tsx` serialises the whole values tree, so each entry's `lostValues` reaches the POST in **both** top-level shapes (flat and `$sekWrapper`). The PHP side ignores it.

## Required outcome (the maker's decision)

**An unknown key inside a field's config survives a Save Config verbatim, at every depth of nested fields, in both editors, in both top-level payload shapes; no editor-only value reaches the YAML.** Specifically:

1. On save, a field entry's own `lostValues` keys are written back into that field's config, unchanged and under their own key. This applies recursively: the entries of a tabs/tab/repeater field's nested `fields`, and the fields of a children field's inline sections.
2. **Only `lostValues` are written back, never unconsumed field-form values.** The entry's `values` carry editor-only handles (`showWhenField`, `showWhenValue`, the adornment tabs value with `adornmentPreIcon` and friends, `minLengthValue`/`maxLengthValue` inside validation rows, every type's flattened option handles, and empty defaults reconcile adds for every form field). Writing any of those back at field level is a leak and a regression.
3. A key the transform already writes (`label`, `handle`, `type`, `options`, `fields`, …) wins over a same-named orphan, matching pds-4.5-1's top-level precedence rule. State the rule and test it.
4. The load side must deliver the unknown key so that rule 1 can write it back in every shape the save receives, including the **flat payload of an editor that never mounted** (PHP's own initial values, posted without reconcile). One way: `configToEditor()` puts a field config's untransformed keys straight into that entry's `lostValues` rather than its `values`, so the key travels the same way whether or not reconcile runs (reconcile keeps incoming entry `lostValues` it cannot re-apply). Choose and record the design.
5. Fix at the boundary and replace, do not add a parallel path (lesson `refactors-replace`). No fallback that keeps the dropping behaviour.

## Probes to reproduce before any edit (template Rec 1: both directions, every payload shape, top level and nested)

Run each through the real code, record input and output, and only then edit. Use `docker cp` + `wp eval-file` in the free php-cli container, with the class fully qualified (`\SEK\ConfigTransformer`, `\SEK\ConfigFormHandler`; the plugin's classes are in `namespace SEK;`). Inside an `eval-file` script, top-level variables are not globals: use `$GLOBALS` or pass parameters. Service wiring is in `config/commands.json` → `wp-eval-bootstrap-globals`.

| # | Direction | Shape | Depth | Input | Expect today | Expect after |
|---|---|---|---|---|---|---|
| P1 | load (`configToEditor`) | n/a | top-level field | `fields: [{label: A, handle: a, type: text, x_note: keep}]` | entry has no `x_note` anywhere | `x_note: keep` delivered in the entry (in `lostValues` or `values`, per your design) |
| P2 | load | n/a | nested field (repeater) | `{type: repeater, handle: r, fields: [{label: T, handle: t, type: text, x_inner: keep}]}` | `x_inner` lost | delivered in the nested entry |
| P3 | load | n/a | nested field (tabs → tab → field) | a tabs field whose tab's field carries `x_deep: keep` | lost | delivered |
| P4 | load | n/a | children inline section's field | a children field with an inline section whose field carries `x_child: keep` | lost | delivered |
| S1 | save (`editorToConfig`) | wrapped (`$sekWrapper`) | top-level field | entry `{handle: text, values: {label: A, handle: a}, lostValues: {x_note: keep}}` | `x_note` dropped | written at `fields[0].x_note` |
| S2 | save | flat (mounted, no top-level orphan) | top-level field | same entry in a flat payload | dropped | written |
| S3 | save | flat (unmounted: exactly `configToEditor()`'s output, no reconcile) | top-level and nested | P1–P4 outputs posted as-is | dropped | written at every depth |
| S4 | save | wrapped and flat | nested (repeater, tabs/tab, children inline) | nested entries carrying `lostValues` | dropped | written at the matching depth |
| L1 | save (leak) | wrapped and flat | every depth | entries whose `values` carry `showWhenField: ''`, `showWhenValue: ''`, an adornment tabs value, validation rows with `minLengthValue`, option handles, and reconcile's empty defaults | nothing leaks | **still nothing leaks** (no editor-only handle, no `_id`, no `id`, no `__kind`, no dotted tabs key) |
| L2 | save (leak) | wrapped | any | an entry `lostValues` holding a **form handle** orphaned by the editor (for example a dotted `adornment.pre.adornmentPreIcon` key from reconcile's tab-loss path, or an option handle left over after a field's type changed in the editor) | dropped | decide and record: these are editor form handles, not YAML keys, so they must not be written as field-config keys; preserve only keys that originated in the YAML, or document why the distinction is not needed |
| R1 | round trip | both editors | all | the 45-file corpus the reviewer used (`themes/{sage,starterkit}/resources/views/blocks`, `themes/starterkit-classic/blocks`, `themes/*/config/post-types`, the plugin's `starter/`) through `configToEditor()` → `editorToConfig()` | `equal=45` | still `equal=45` (no regression) |

Also probe, and record the outcome for, unknown keys inside a field's **sub-objects**: an `options` map (`options: {min: 1, x_opt: keep}`), a validation rule (`{type: required, x_rule: keep}`), `showWhen` (`{field: f, value: v, x_sw: keep}`), `adornment` (`{pre: {icon: i, x_adorn: keep}}`) and a children inline section's own top-level keys (`{label, handle, x_sect: keep, fields}`). These are not covered by "a field entry's `lostValues`" and the maker's decision names field configs and nested fields. Preserve them if your design covers them without a second mechanism; otherwise list each as a stated limitation in the handoff and in the docs page (below), and emit it for the documentation step as a coordination note `[pds-4.5-2 → pds-review-full]`. Never leave one silently undocumented.

Editor-only keys that must never reach disk at any depth: `_filePath`, `_id`, `id`, `$sekWrapper`, `lostValues` itself, `__kind`, every field-type form handle that is not a YAML key (`showWhenField`, `showWhenValue`, `adornmentPreIcon`, `adornmentPreText`, `adornmentPostIcon`, `adornmentPostText`, `minLengthValue`, `maxLengthValue`, `childrenSections`, `sectionHandle`, option handles such as `min`/`max`/`step` when they are not under `options`).

## Docs

`docs-site/src/content/docs/defining-sections/config-editor.mdx` (nested repo) states the save behaviour for top-level keys, and since the pds-4.5-review review-fix it lists the top-level keys that are not kept (empty list or map values; keys named `content` or `_filePath`). It says nothing yet about keys inside a field's config. Add one or two sentences, true after this task: a key inside a field's config that the editor has no form field for is kept on save the same way, at every nesting depth, plus any sub-object limitation you recorded. Where a field-level orphan is shown to the author (if at all; field-entry `lostValues` may not render a badge), say it accurately. Run the four docs gates from `docs-site/`.

## Files to examine

Plugin paths are under `site/web/app/plugins/section-editor-kit/`:

- `includes/ConfigTransformer.php`: `transformFieldsToEditor()`, `buildFieldValues()`, `unflattenTypeOptionsToEditor()`, `transformFieldsToConfig()`, `transformFieldEntryToConfig()`, `buildTypeOptionsForConfig()`, `buildNestedFieldsForConfig()` (including the children shape (b) branch, which already reads an inline section's `lostValues` for four metadata keys), `preserveUntransformedKeys()` and `unwrapEditorPayload()` (pds-4.5-1's top-level design to mirror)
- `includes/ConfigFormHandler.php` (`handleSubmission()`), `includes/AdminPages.php` (the editor render and `_filePath` injection)
- `configs/field-types/*.yaml` (the form handles each field type's editor uses; these are the editor-only handles)
- `schemas/section.schema.json` (`SectionConfigField` variants, `additionalProperties: false`) and the post-type schema
- `tests/ConfigTransformerTest.php`, `tests/ConfigFormHandlerTest.php` (pds-4.5-1's real-YAML round trip driven from `AdminPages::renderEditPage()`)
- monorepo: `src/lib/sectionsDataLayer.ts` (`reconcileSection`, `reconcileFields` Steps 1–3, the tabs dotted-key path), `src/components/HiddenInput.tsx`, `src/main.tsx`, `src/test/testUtils.ts` (`SECTION_CONFIG_EDITOR_FIELDS`), `src/lib/sectionsDataLayer.test.ts`, `src/components/HiddenInput.test.tsx`

## Patterns to follow

- `templates/generator/general.md`.
- pds-4.5-1's top-level fix as the model: one boundary, stated precedence, editor-only exclusion list, tests that fail without the fix, a reversion proof (`tasks/pds-4.5-1/handoffs/generator-result-1.md`).
- Lessons `lossless-transform-boundaries-pass-unknown-keys-through`, `refactors-replace`, `fixture-isolation-for-round-trip-tests`, `playwright-concurrent-dispatch-shared-docker-race`, `test-failures-never-out-of-scope`.
- The live save check reuses pds-4-3's state bracket as pds-4.5-1 ran it (`tasks/pds-4.5-1/generator/prompt.md` Step 3 and its live evidence files), including `wp option delete sek_starter_install` after Remove demo install.

## Out of scope

- The top-level save behaviour pds-4.5-1 landed (do not change it, except where a shared helper is the natural home for both levels).
- The top-level empty-list/map and `content`/`_filePath` limitations (documented by the pds-4.5-review review-fix).
- The Inactive Fields panel copy (a maker labelling matter, recorded as an observation).
- The pre-existing `TypeError` on a non-object JSON body (recorded for pds-review-full).
- The premium global-section editor (own REST routes, not this save path).
- `readme.txt`, `wporg-assets/`.
