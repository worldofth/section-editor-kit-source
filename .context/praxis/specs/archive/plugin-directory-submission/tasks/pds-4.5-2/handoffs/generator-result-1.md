# pds-4.5-2 Generator Result (iteration 1)

## Reproduction (before any change)

All probes ran through the real code in the free php-cli container (`docker cp` + `wp eval-file`, fully qualified `\SEK\ConfigTransformer` / `\SEK\ConfigFormHandler`). The scripts are in `handoffs/probe-transformer.php.txt` and `handoffs/probe-handler.php.txt`. The full outputs are in `probe-before.txt` / `probe-after.txt` and `probe-handler-before.txt` / `probe-handler-after.txt`.

| # | Input | Before the fix | After the fix |
|---|---|---|---|
| P1 | `fields: [{label: A, handle: a, type: text, x_note: keep}]` → `configToEditor` | `{"handle":"text","values":{"label":"A","handle":"a"}}`: `x_note` gone | `…,"lostValues":{"x_note":"keep"}` |
| P2 | repeater `r` with nested `{label: T, handle: t, type: text, x_inner: keep}` | nested entry without `x_inner` | nested entry `lostValues: {x_inner: keep}` |
| P3 | tabs → tab `one` → field `d` with `x_deep: keep` | lost | delivered in that field entry's `lostValues` |
| P4 | children inline section `card` → field `h` with `x_child: keep` | lost | delivered in that field entry's `lostValues` |
| S1 | wrapped, entry `{handle: text, values: {label: A, handle: a}, lostValues: {x_note: keep, x_map: {owner: tom, tags: [a, b]}}}` | `[{"label":"A","handle":"a","type":"text"}]` | `[{"label":"A","handle":"a","type":"text","x_note":"keep","x_map":{"owner":"tom","tags":["a","b"]}}]` |
| S2 | the same entry in a flat payload | same drop | same as S1 |
| S3 | P1–P4 configs posted exactly as `configToEditor()` emitted them (no reconcile) | `equal=no`, all four keys dropped | `equal=yes` |
| S4 | repeater/tab/children-inline nested entries carrying `lostValues`, wrapped and flat | every `x_*` dropped | `x_inner`, `x_deep`, `x_child` written at their own depth in both shapes |
| L1 | number entries (top level and inside a repeater) whose values carry `showWhenField: ''`, `showWhenValue: ''`, an adornment `__kind: tabs` value, a validation row with `minLengthValue`, `min/max/step`, empty defaults | `leaks=[]` | `leaks=[]`, identical output |
| L2 | text entry whose `lostValues` hold `adornment.pre.adornmentPreIcon`, `adornment.extra.foo`, `min`, `placeholder`, `_id`, `__kind`, `_inline` and `x_keep` | everything dropped, `x_keep` too | `leaks=[]`; only `x_keep: yes` written |
| PREC | values `label: New`, orphans `label: stale, type: number, handle: old` | `{"label":"New","handle":"a","type":"text"}` | unchanged (the transformed value wins) |
| R1 | the 45-file corpus (`themes/{sage,starterkit}/resources/views/blocks`, `themes/starterkit-classic/blocks`, `themes/*/config/post-types`, plugin `starter/`) through `configToEditor` → `editorToConfig` | `files=45 strict_equal=45 loose_equal=45` | `files=45 strict_equal=45 loose_equal=45` (no regression) |
| H1 | real save path: starter `sek-feature-highlights.yaml` + `fields[0].x_note: keep me` + `fields[2].fields[0].x_inner: {owner: tom}`, written to a throwaway `/tmp/pds452-theme` through `writeFile()`, loaded, wrapped with a top-level orphan, posted through `handleSubmission()` (nonce, admin user, `terminate()` overridden), read back | `fields[0]` without `x_note`, nested `fields[0]` without `x_inner`, `parse_equal=no` | both written, `parse_equal=yes`; theme dir removed |

The probe found two extra cases besides the task table:

| # | Input | Before the fix | After the fix |
|---|---|---|---|
| X1 | shortcode field `placeholder: Pick one` (schema `ShortcodeField.placeholder`, a form input) | load drops it; save of `values.placeholder: 'Typed in the editor'` drops it too | carried both ways |
| X2 | keys a type's form has no input for, as reconcile leaves them: a tabs entry with `lostValues.description`, and a hidden entry with `lostValues` `showWhenField/showWhenValue/triggersPreviewRefresh` | all dropped (`tabs` written without `description`, `hidden` without `showWhen`) | written in YAML shape (`description: Tabs help`, `showWhen: {field: mode, value: on}`, `triggersPreviewRefresh: true`) |

Sub-object probes (unmounted round trip):

| Sub-object | Input | After the fix |
|---|---|---|
| `options` map | `options: {min: 1, x_opt: keep}` | `x_opt` dropped (**limitation**) |
| validation rule | `[{type: required, x_rule: keep}]` | `x_rule` dropped (**limitation**) |
| `showWhen` | `{field: f, value: v, x_sw: keep}` | `x_sw` dropped (**limitation**) |
| `adornment` | `{pre: {icon: i, x_adorn: keep}}` | `x_adorn` dropped (**limitation**) |
| children inline section's own keys | `{label, handle, x_sect: keep, fields}` | **kept** (`x_sect: keep` written back) |

## Root cause

The field transform was a key whitelist in both directions, at every depth. `transformFieldsToEditor()` → `buildFieldValues()` copied a fixed set of keys into each field entry's `values` and dropped the rest. `transformFieldEntryToConfig()` wrote a fixed set back and ignored the entry's `lostValues`, so an unknown key never reached the editor, and the save would have dropped it even if it had. Nested `fields` (tabs, tab, repeater, the fields of a children field's inline section) go through the same two methods, so the loss recurred at every depth. A second, quieter layer sits in the same method. Reconcile moves into an entry's `lostValues` any loaded value whose handle the type's form lacks: the `tabs`, `tab` and `sections` forms have no description, showWhen, validation, adornment or triggersPreviewRefresh input, and the `hidden` form has only description among them. The save then never read those keys, so a mounted save also deleted schema-valid keys (X2). The shortcode `placeholder` was never taught to either direction (X1).

## What was implemented

All of this is in `ConfigTransformer.php`. `ConfigFormHandler.php` needed no change, because the field entries already travel inside `values.content` in both top-level shapes and `unwrapEditorPayload()` handles the outer shape.

- **Field-level write-back lives in `transformFieldEntryToConfig()`**. The entry's `lostValues` (`$orphans`) are read once. The transform reads its handles from `values + orphans` (`$values += $orphans`, values win), so a known key the type's form cannot show still comes back in YAML shape (X2). The orphans the transform does not consume are then written back verbatim by `writeBackEntryOrphans()`. Unconsumed `values` are never written (maker's rule 2).
- **Recursion.** Nested `fields` of tabs, tab and repeater, and an inline section's `fields`, already go through `transformFieldsToConfig()` → `transformFieldEntryToConfig()`. The rule therefore applies at every depth from one copy of the logic. The children shape (b) branch now uses the same two helpers for the inline section's own keys (`untransformedEntryKeys()` on load, `writeBackEntryOrphans()` on save, with `INLINE_SECTION_TRANSFORMED_KEYS`). Its four-key `$vals[...] ?? $lostVals[...]` read became the same `values + lostValues` read the field entry uses.
- **Load-side delivery: the entry's `lostValues`.** `transformFieldsToEditor()` sets `lostValues` (only when non-empty) to the field config's keys the transform does not read (`untransformedEntryKeys()`). The key then travels the same way in every shape. An unmounted editor posts PHP's entry as-is. A mounted editor's reconcile keeps incoming entry `lostValues` that match no form field (locked by Vitest, below). The author sees the key in that field card's **Inactive Fields** panel (live screenshot), and can delete it there. The load delivers only keys the save would write back, so nothing is shown and then dropped.
- **Precedence.** A key the transform owns (`FIELD_TRANSFORMED_KEYS`: label, handle, type, description, value, placeholder, triggersPreviewRefresh, showWhen, adornment, validation, options, fields, sections, multiple), or one it has just written, wins over a same-named orphan, which is never copied. Reason (why-comment on `writeBackEntryOrphans()`): the load hands every transformed key to the form, so an orphan with such a name is never the config's own value. Where it is the editor's copy of one, the transform has already read it. This matches pds-4.5-1's top-level rule. Tested by `test_a_transformed_key_wins_over_a_same_named_orphan`.
- **L2 form-handle rule: an explicit exclusion set built from the field-type YAMLs.** `isPreservableEntryKey()` rejects three kinds of key. The first is any field-type form handle: `FIELD_FORM_HANDLES` is the exact union of top-level handles across `configs/field-types/*.yaml`, the premium dir and the inline `tab` form, plus `FIELD_NESTED_FORM_HANDLES`, the task's named nested handles: minLengthValue, maxLengthValue, the four adornment handles and sectionHandle. The second is an editor marker (`ENTRY_EDITOR_MARKERS`: `_id`, `id`, `__kind`, `_inline`, `lostValues`, `_filePath`, `$sekWrapper`). The third is any dotted key (reconcile's tabs path). I chose this over a provenance marker because a marker would have to survive reconcile inside `lostValues` and would show in the author's Inactive Fields panel as an odd key (production TS was out of scope). Plain keys show as `x_note`, exactly like the top-level panel.
- **Why the L2 rule is safe for a later key.** Any later field-level key with a new name is kept with no transformer change. A later key that reuses an editor form handle's name would be dropped. The schema guard test `test_every_schema_valid_field_key_survives_the_save_with_and_without_a_form_input` catches that. It round-trips every property of every `SectionConfigField` variant in `schemas/section.schema.json` (225+ cases, `options` excluded because its shape is per-type and covered by the corpus), both unmounted and after a reconcile against the type's real form. A new schema property that collides with a form handle and is not taught fails it. The drift test `test_field_form_handles_match_the_field_type_forms` fails if a field-type YAML gains or loses a handle without the constant following. The guard is what found X1 and the section-picker gap.
- **Sub-objects.** The children inline section's own keys are covered by the same mechanism. Unknown keys inside `options`, a validation rule, `showWhen` and `adornment` are not covered. Keeping them would need a merge into an already-transformed sub-object, which is a second mechanism. They are recorded as limitations in the docs page and in the coordination note below.
- **Both editors.** The post-type editor uses the same field entries and transform. `test_wrapped_post_type_payload_writes_field_level_lost_values` and the new real-YAML round-trip case `starter post type page, field-level key` cover it.
- **pds-4.5-1's top-level behaviour is unchanged.** `editorToConfig()` / `preserveUntransformedKeys()` / `unwrapEditorPayload()` are untouched; only the docblocks were extended. All its tests still pass.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php`:
  - new constants `FIELD_TRANSFORMED_KEYS`, `FIELD_FORM_HANDLES`, `FIELD_NESTED_FORM_HANDLES`, `ENTRY_EDITOR_MARKERS` and `INLINE_SECTION_TRANSFORMED_KEYS`;
  - new private `untransformedEntryKeys()`, `writeBackEntryOrphans()`, `isPreservableEntryKey()` and `fieldFormHandles()`;
  - `transformFieldEntryToConfig()` reads orphans, merges them under the values and writes the unconsumed ones back;
  - `transformFieldsToEditor()` and the children inline load deliver orphans in `lostValues`;
  - the children shape (b) save uses the shared helpers;
  - shortcode `placeholder` is carried in both directions, and `section-picker` shares the `sections` case in both directions (D1);
  - the `editorToConfig()` / `configToEditor()` docblocks are extended.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/Support/EmulatesFieldEntryReconcile.php` (new): a test trait that mirrors `reconcileSection()`/`reconcileFields()` (Steps 1–3) for field entries against the field-type forms, plus `fieldTypeForms()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/ConfigTransformerTest.php`: 14 new test methods (18 cases with providers).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/ConfigFormHandlerTest.php`: the real-YAML round trip now reconciles field entries against the rendered `data-field-types` forms, takes an optional `$fieldKeys`, and asserts each field-level key is in its entry's `lostValues`. Two new provider cases: `sek-feature-highlights` with `fields[0].x_note` and `fields[2].fields[0].x_inner`, and post type `page` with `fields[0].x_note`.
- `/data/projects/wp-component-editor/src/test/testUtils.ts`: `CONFIG_EDITOR_FIELD_TYPES`, the text and repeater field-type forms mirrored from `configs/field-types/{text,repeater}.yaml`.
- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.test.ts`: 2 new tests.
- `/data/projects/wp-component-editor/src/components/HiddenInput.test.tsx`: 1 new test.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/config-editor.mdx` (nested repo, **uncommitted**): a new paragraph after the top-level Inactive Fields paragraph.
- Evidence in `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-4.5-2/handoffs/`:
  - probes: `probe-*.txt`;
  - state dumps: `live-state-before.txt`, `live-state-after.txt`;
  - YAML: `live-sek-feature-highlights-seeded.yaml`, `live-sek-feature-highlights-saved.yaml`;
  - screenshots: `live-config-editor-before-save.png`, `live-config-editor-after-save.png`.

## Tests and reversion proof

New PHPUnit cases (all in `ConfigTransformerTest` unless noted):

| Test | Locks |
|---|---|
| `test_a_field_entrys_lost_values_are_written_into_its_field_config_verbatim` × wrapped/flat | `x_note: 'keep me'` + `x_map: {owner: tom, tags: [a, b]}` at `fields[1]`, exact `assertSame`; `fields[0]` untouched |
| `test_nested_field_entries_write_their_own_lost_values_at_their_depth` × wrapped/flat | repeater → field, tabs → tab (+ the tab's own `x_tab`) → field, children inline section (+ its own `x_sect`) → field |
| `test_configToEditor_delivers_a_field_configs_unknown_keys_in_its_entrys_lost_values_at_every_depth` | P1–P4 delivery; unknowns never in `values`; no `lostValues` when none |
| `test_unmounted_flat_round_trip_keeps_field_level_unknown_keys_at_every_depth` | `editorToConfig(configToEditor($yaml))` equal at every depth |
| `test_reconciled_round_trip_keeps_field_level_unknown_keys_at_every_depth` | the same after the reconcile emulation, both shapes |
| `test_editor_only_values_and_orphaned_form_handles_never_reach_the_config` × wrapped/flat | L1 + L2: recursive scan finds no editor-only name or dotted key; only `x_keep` is written |
| `test_configToEditor_delivers_only_keys_the_save_writes_back` | form-handle, marker and dotted field keys are not delivered |
| `test_a_transformed_key_wins_over_a_same_named_orphan` | precedence |
| `test_a_known_key_the_types_form_has_no_input_for_is_written_back_from_the_orphan` | X2 for tabs, tab and hidden, after the reconcile emulation |
| `test_wrapped_post_type_payload_writes_field_level_lost_values` | the post-type editor, wrapped |
| `test_shortcode_placeholder_and_section_picker_sections_round_trip` | X1 + section-picker |
| `test_field_form_handles_match_the_field_type_forms` | drift guard against the YAMLs |
| `test_every_schema_valid_field_key_survives_the_save_with_and_without_a_form_input` | schema guard |
| `ConfigFormHandlerTest::test_editor_round_trip_writes_back_the_original_yaml` "starter section sek-feature-highlights, field-level keys" and "starter post type page, field-level key" | rendered `AdminPages::renderEditPage()` → top-level and field-entry reconcile emulation → wrapper → `handleSubmission()` → `assertSame` with the seeded YAML (keys sorted, lists in order) |

**Corpus no-regression:** recorded as probe R1 (`strict_equal=45`), before and after.

**Reversion proof.** I backed up the fixed `ConfigTransformer.php` (sha256 `bf7f40d1…f059`). I then wrote `git show HEAD:…/ConfigTransformer.php` over it (sha256 `348d3ecb…7a87`, equal to the pre-fix hash recorded at the start) and ran `phpunit --filter "lost_values|nested_field_entries|configToEditor_delivers|unmounted_flat_round_trip|reconciled_round_trip|editor_only_values_and_orphaned|transformed_key_wins|known_key_the_types_form|wrapped_post_type_payload_writes_field_level|shortcode_placeholder|field_form_handles_match|every_schema_valid_field_key|editor_round_trip"`.

- Result: **exit 2, `Tests: 21, Assertions: 366, Errors: 3, Failures: 15`**. All 18 new cases fail.
- Errors: `Undefined array key "lostValues"` / `"x_note"`, and `ReflectionException: Constant …FIELD_FORM_HANDLES does not exist`.
- Failures: "two arrays are identical" and "null is identical to Array".
- The 3 passing cases are pds-4.5-1's two original round-trip cases and the unrelated `DocsLinksTest::test_lost_values` that the filter also matches.
- I restored from the backup copy: `sha256sum -c` → `OK`, and `cmp` reported identical. Re-run: **exit 0, `OK (21 tests, 1526 assertions)`**. No `git checkout` or `git stash` was used.

**Vitest (3 new):**
- `sectionsDataLayer.test.ts` "keeps the lostValues PHP delivers on a field entry and on its nested entry, verbatim".
- `sectionsDataLayer.test.ts` "moves an unknown value in a field entry's values to that entry's lostValues, recursively".
- `HiddenInput.test.tsx` "serialises every field entry's lostValues at its depth in both top-level shapes (pds-4.5-2)".

These lock existing client behaviour. They pass without the PHP fix by nature, and the test comments say so. They use the shared `CONFIG_EDITOR_FIELD_TYPES` mirror and confirm that the PHP reconcile emulation agrees with the real reconcile on entry `lostValues`.

## Live save check (agent-browser, free site, pds-4-3 state bracket)

- **Probe:** `agent-browser open about:blank` exit 0, `close` exit 0, so I ran the check myself.
- **Before dump:** identical (`diff` empty) to `pds-4.5-1/handoffs/live-state-before.txt`:
  - `starterkit-classic`, `twentytwentyone_installed=no`, `_sek_demo_content[1]=16`;
  - pages 10, attachments 12, max_post_id 42, options_total 140, uploads 114;
  - `sek_starter_install` ABSENT.

  The `twentytwentyone` dir was absent and the themes `git status --porcelain` was empty.
- **Install:** `wp theme install twentytwentyone --activate` exit 0. The first `npm run build:free` failed (`TS2322`, a numeric `maxEntries` in my new Vitest), which I fixed. The rebuild exited 0. Login used `set media reduced-motion` and `set viewport 1440 900`. In `page=sek-config`, **Review the changes** (`@e71`) → **Confirm and install** (`@e70`) → `notice=starter_installed`.
- **Seed:** in the throwaway theme's `sections/sek-feature-highlights.yaml` I added `x_note: keep me` to field `eyebrow` and `x_inner: {owner: tom}` to the `features` repeater's nested field `title`. Seeded file: `live-sek-feature-highlights-seeded.yaml` (parsed JSON recorded in the session).
- **Load:** the posted hidden input after mount was the flat shape (no top-level orphan), with `content[0].lostValues = {x_note: keep me}` and `content[2].values.fields[0].lostValues = {x_inner: {owner: tom}}`; other entries had none. In the UI, the Eyebrow field card shows **Inactive Fields 1** → `x_note` "keep me", and the nested Title card inside the Features repeater shows **Inactive Fields 1** → `x_inner` `{"owner":"tom"}`, each with copy and remove buttons (`live-config-editor-before-save.png`).
- **Save:** **Save Config** (`@e149`) → `notice=saved`. Read-back: **PARSE-EQUAL** (`yaml.safe_load`). `fields[0] = {label: Eyebrow, handle: eyebrow, type: text, description: …, x_note: keep me}` and `fields[2].fields[0] = {label: Title, handle: title, type: text, x_inner: {owner: tom}}`. Only quoting differs (`live-sek-feature-highlights-saved.yaml`).
- **Reload screenshot:** `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-4.5-2/handoffs/live-config-editor-after-save.png` (full page; both field-level Inactive Fields panels expanded; viewed).
- **Restore:**
  - **Remove demo install** (`@e73`, not "Remove demo content" `@e74`) → **Confirm and remove** (`@e70`) → `notice=starter_removed`;
  - `sek_starter_install` still pointed at the throwaway theme, as documented;
  - `wp theme activate starterkit-classic`, `wp theme delete twentytwentyone`, `wp option delete sek_starter_install`.
- **After dump:** `diff` exit 0: **STATE-IDENTICAL**. The theme dir is absent and the themes git status is empty. I ran `agent-browser close`. The container's `/tmp/pds452-*` files were removed (verified absent). `starterkit-classic` and tracked theme files were never touched.

## Gates (each on its own, output to a log, `echo "exit=$?"`)

| Gate | Exit | Counts |
|---|---|---|
| `make isAccessible SITE=free` | 0 | |
| `make isAccessible SITE=premium` | 0 | |
| `make test` | 0 | free **835** tests, 1 skipped (baseline 817 + 18 new); premium **317** OK (baseline) |
| `make check-pot` | 0 | both `.pot` up to date (no `__()` change) |
| `npm run type-check` | 0 | |
| `npm run lint` | 0 | |
| `npm run test -- --run` | 0 | 136 files, **2250** tests (baseline 2247 + 3) |
| `npm run build:free` | 0 | |
| `npm run build:premium` | 0 | |
| `npx playwright test --project=spot-check-free --output=test-results/pds-4.5-2/free` | 0 | 25 passed, 2 skipped (baseline) |
| then `--project=spot-check-premium --output=test-results/pds-4.5-2/premium` | 0 | 33 passed (baseline) |
| `docs-site`: `npm test` / `type-check` / `check:field-reference` / `build` | 0 / 0 / 0 / 0 | 101 tests; 0 errors/warnings/hints; 43 fragments up to date; 34 pages |

Logs: `/tmp/claude-1000/-data-projects-wp-component-editor/871e1746-65b5-46ca-b391-211fcbbda544/scratchpad/pds452/gates/`. Reversion logs: `…/pds452/revert.log` and `restored.log`.

## Docs edit

I edited `docs-site/src/content/docs/defining-sections/config-editor.mdx` (nested repo, uncommitted). A new paragraph after the top-level Inactive Fields paragraph says:

- a key inside a field's config that the field's form has no input for is kept the same way, at every nesting depth, including a children field's inline section's own keys;
- it shows in the Inactive Fields panel inside that field's card, and removing it there before saving deletes it;
- a field-level key is not kept when its name is one of the editor's field-form inputs (`min`, `placeholder`, `options` on a type that does not use them) or contains a dot;
- unknown keys inside a field's `options`, `validation` rules, `showWhen` or `adornment` are not kept.

There is no em dash; the voice gate passed.

## Deviations

- D1: Two schema-valid field keys that the transformer never carried are now transformed in both directions. The first is the shortcode field's top-level `placeholder` (schema `ShortcodeField.placeholder`; the editor's Placeholder input was never saved, probe X1). The second is a `section-picker` field's `sections` (it now shares the `sections` case). The schema guard found both. Without D1 the shortcode key would be dropped on every save. `placeholder` is a form handle, so the save could not keep it as an orphan, and leaving it would have kept a dropping path (`refactors-replace`).
  - pre_approved: false
  - budget_counted: true

Design choices the prompt asked me to make and record are not deviations: the location of the write-back, load-side delivery in `lostValues`, the exclusion-set L2 rule, the precedence, reading known keys from orphans (X2), inline-section keys through the same helpers, and the new test trait.

## Coordination notes

- **For the documentation step to emit:** `COORDINATION-NOTE (open): [pds-4.5-2 → pds-review-full]` Field-level sub-object limitations. Unknown keys inside a field's `options` map, a `validation` rule, `showWhen` and `adornment` are still dropped on save (probes in `probe-after.txt` § SUB). A field-level key named like an editor field-form handle (`FIELD_FORM_HANDLES`, for example `min`/`placeholder`/`options` on a type that does not use them) or containing a dot is also not kept. All of these are stated in `config-editor.mdx`.
- **Observation for pds-review-full (code trace, not run):** a children field's handle-reference entries (`sections: [hero]`, loaded as `{_id, sectionHandle}` items with no `handle`) are dropped by the client's `reconcileFields()` children branch (`resolvedSections.find(c => c.handle === item.handle)` never matches). A mounted save would therefore remove them. This is pre-existing and out of this task's scope: it is not a key inside a field config. The PHP emulation mirrors this, so the schema guard samples a children `sections` value with an inline section.
- **Observation (code trace):** field types with no editor form in the free plugin (`auto-uuid`, `migration-path`, `section-picker`, and `global-section` without premium) reconcile into lost-section stubs that have no `values`. The save's flat fallback then mis-writes them (`handle` = the type name). This is pre-existing; none appears in the corpus.
- `[pds-4.5-1 → pds-4.5-2]` (re-addressed from `session-024.md:53`) is satisfied by this task: the documentation step can flip it.

## Lessons applied

- `lossless-transform-boundaries-pass-unknown-keys-through`: I probed both directions, every payload shape and every nesting depth before editing, plus extra probes (X1, X2) that found two further whitelist gaps. Unknown keys now pass through by default under a stated precedence rule, with the editor-only set named explicitly (form handles, markers, dotted keys).
- `refactors-replace`: the field write-back is one helper pair used at every depth and by the inline-section branch. The old four-key inline special case was replaced, not kept beside the new code. No fallback keeps the dropping behaviour.
- `fixture-isolation-for-round-trip-tests`: the PHPUnit round trips read the committed starter YAML read-only and capture `writeFile()` through a mock. The handler probe wrote only to `/tmp/pds452-theme` in the container (removed afterwards). The live Save Config ran only against the throwaway `twentytwentyone` copy, and the themes git status was empty before and after.
- `playwright-concurrent-dispatch-shared-docker-race`: I ran the two Playwright projects strictly one after the other, after checking that no other `playwright test` process was running.
- `test-failures-never-out-of-scope`: every gate ran and exits 0. The one red I hit (a `build:free` `TS2322` in my own new test) was fixed in place.
