# pds-4.5-1 Generator Result (iteration 1)

## Reproduction (before any change)

Free php-cli, `cd docker/free-site && docker compose exec -T -w /var/www/html php-cli wp eval …`:

```
editorToConfig(['$sekWrapper'=>true,'values'=>['label'=>'Hero','handle'=>'sek-hero','content'=>[]],'lostValues'=>['image'=>'x.png']],'section')
→ array ( 'fields' => array ( ), )

configToEditor(['label'=>'Hero','handle'=>'h','category'=>'c','fields'=>[],'image'=>'i.png','x_custom_note'=>'keep me'],'section')
→ array ( 'label' => 'Hero', 'handle' => 'h', 'category' => 'c', 'image' => 'i.png', 'content' => array ( ), )   // x_custom_note gone

editorToConfig(['label'=>'Hero','handle'=>'h','content'=>[],'x_custom_note'=>'keep me'],'section')
→ array ( 'label' => 'Hero', 'handle' => 'h', 'fields' => array ( ), )   // flat path drops it too
```

The task's probe reproduced exactly. The two extra probes found a second drop layer the task context did not name: **`configToEditor()` also drops every unknown top-level key at load**, so an unknown key never even reached the editor's Inactive Fields; the next save deleted it from the file whatever the payload shape.

After the fix, the task's probe returns `['label'=>'Hero','handle'=>'sek-hero','fields'=>[],'image'=>'x.png']`.

## Root cause

The config editor's save had no notion of keys it does not show. `HiddenInput.tsx` posts `{ "$sekWrapper": true, "values", "lostValues" }` whenever reconcile leaves a top-level orphan, but `ConfigFormHandler::handleSubmission()` passed that wrapper to `ConfigTransformer::editorToConfig()`, which read top-level keys from a fixed whitelist and found none of them (they were all under `values`), so it wrote `fields: []` alone. Independently, both transformer directions were whitelists: `configToEditor()` never passed an unknown top-level key to the editor, and `editorToConfig()` never wrote one back, so even the flat payload lost any key outside the whitelist.

## What was implemented

- **Unwrap at the boundary, in one place.** `ConfigTransformer::unwrapEditorPayload()` (private) splits the posted payload into `values` and `lostValues`, using the `$sekWrapper === true` sentinel as the only discriminator (the same primary discriminator as `main.tsx`). `editorToConfig()` calls it first, so `editorToConfig()` now accepts exactly what the editor posts. The handler's call site carries a why-comment citing the pds-4-review observation.
- **Legacy two-key shape: not recognised (judged unreachable).** `main.tsx` accepts it for post `_sek_data` saved by pre-sentinel builds. The config editor's `sek_config_data` is always written either by the bundle that renders the page (which always sets the sentinel) or, if the editor never mounts, by PHP's own flat `configToEditor()` output. Adding it would be a second discriminator with no reachable producer. `test_only_the_true_sentinel_marks_a_wrapper` pins this: a flat config whose own keys are `values`/`lostValues` is written back verbatim, not unwrapped.
- **Orphans preserved verbatim.** `preserveUntransformedKeys()` writes every top-level `lostValues` key back under its own key with its own value (strings, maps, lists, ints, bools all unchanged).
- **Precedence rule:** a key present in the editor's `values` (even with an empty value) or already written by the transform (e.g. `fields`, built from `content`) wins over an orphan of the same name. Reason: the editor shows that key, so its value is the author's latest word; an orphan copy can only be stale. Editor-only keys (`_filePath`) are never written from either source. Tested by `test_values_take_precedence_over_an_orphan_of_the_same_key`.
- **Flat-path preservation, both directions.** `configToEditor()` now passes every top-level key it does not transform to the editor verbatim (so the editor's reconcile shows it under Inactive Fields and the save posts it back as an orphan). `editorToConfig()` writes back any `values` key it does not consume (so a flat payload from an editor that never mounted still keeps the keys). Consumed keys = the transformed scalars, `fields`, `migrations` (+ `preview`, `previewDebounce` for post types), the editor's `content`, and the editor-only `_filePath`. `_id`s stay inside content entries and are stripped by the existing `stripId()` path; a test asserts no `_id` reaches the output.
- **Deletion stays possible.** Preservation is driven only by what the editor posts, never by re-reading the file on disk, so removing an entry from Inactive Fields before saving deletes the key from the file.
- **Both editors.** The post-type editor goes through the same handler and transformer and gets the same behaviour (tested: wrapped payload, round trip). Notably the post-type schema's valid `sections:` key and the shared scalars (`label`, `handle`…) that the post-type editor has no field for were in the same trap and are now preserved.
- **Premium global-section editor: not covered, because not on this path.** It saves through its own form/REST routes in `section-editor-kit-pro` (`AdminPages` global-sections edit form, `RestController` `/global-sections`), which store JSON, not YAML via `ConfigFormHandler`. Its own wrapper handling (`RestController::extractValuesAndLostValues()`, `UsageIndexer`) already exists.
- **Write-time validation: none exists, so "preserve verbatim" holds with no deviation.** `ConfigFileManager::writeFile()` only validates the path and `Yaml::dump()`s; `ConfigLoader::loadSections()/loadPostTypes()` read YAML at runtime without schema validation (only `validateMigrationsConflicts()`), storing the parsed array; consumers read the keys they know and ignore the rest. Schema validation (`additionalProperties: false`) lives only in the dev-time `npm run lint:config` (`scripts/lint-config-core.js`, ajv), which would flag an unknown key exactly as it flags a hand edit. So the save now does what a hand edit does: it writes the key. A config is never written with `fields: []` because an orphan existed.
- **`image` field: added.** Section editor gets an `Image` text field (handle `image`, after Icon, description "Thumbnail image URL shown for the section in the section picker."). Why: `image` is schema-valid (`SectionConfig.image`) and consumed (`ComponentListItem`/`ComponentGridItem` use it as the picker thumbnail `src`), so listing it under Inactive Fields mislabels a valid key as lost, the same reasoning as pds-4-review M2(d)'s Description field. Preservation without a field is still in place and tested (the transformer tests post `image` as an orphan). The field labels in `$editorConfigData` are not `__()` strings, so no `.pot` change.
- **e2e label sweep before adding the field** (lesson `string-rename-breaks-value-asserting-e2e-specs`): `rg` over every `tests/e2e` spec that opens `sek-config-edit` for `getByLabel`/`getByRole('textbox')`/`nth(`: the only config-editor label locators are `getByLabel('Label'|'Handle'|'Template Path'|'Category'|'File Path')` (premium `spot-check-section-yaml-save`, premium `kitchen-sink`, `spot-check-post-type-yaml-save`). None is a substring of "Image" and "Image" contains none of them; both Playwright projects ran green.
- **Annotation reason kept true.** `ConfigFormHandler`'s `phpcs:ignore …InputNotSanitized` reason and comment said the body was "rebuilt from a key whitelist", which is no longer true. They now say the decoded JSON is rebuilt as a config array (known keys transformed, other top-level keys carried as plain data) and serialised by `Yaml::dump()` as YAML data (lesson `prefer-escaping-fix-over-annotation`: the reason must be true of every value that reaches the sink).
- **Docs.** `docs-site/src/content/docs/defining-sections/config-editor.mdx` (nested repo, uncommitted): adds `image` to the section editor's field list and a paragraph stating that a top-level key with no field loads as an Inactive Fields entry, is written back unchanged on save, and is deleted from the file if removed from Inactive Fields before saving. `docs-site` `npm test` exit 0 (101 tests, incl. the voice/em-dash gates).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php`: key-set constants (`SCALAR_KEYS`, `CONTENT_TYPE_SCALAR_KEYS`, `EDITOR_ONLY_KEYS`, `EDITOR_RESERVED_KEYS`, `WRAPPER_SENTINEL`); `editorToConfig()` unwraps then transforms from `values` (the duplicated content-type/section field+migration blocks merged into one path, same output order) and ends with `preserveUntransformedKeys()`; `configToEditor()` passes untransformed keys through; new private `unwrapEditorPayload()`, `preserveUntransformedKeys()`, `transformedConfigKeys()`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ConfigFormHandler.php`: boundary why-comment at the `editorToConfig()` call; truthful phpcs annotation reason and comment.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/AdminPages.php`: `Image` text field in the section editor's inline field list.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/ConfigTransformerTest.php`: 7 new tests (below).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/ConfigFormHandlerTest.php`: `submitAndCaptureWrite()` helper, 2 wrapped-payload tests, a 2-case round-trip test (`roundTripConfigProvider`), `sortMapKeys()` normaliser.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminPagesTest.php`: `test_section_editor_exposes_an_image_field_before_the_fields_list`.
- `/data/projects/wp-component-editor/src/test/testUtils.ts`: `SECTION_CONFIG_EDITOR_FIELDS`, the AdminPages section-editor field list mirror (now including Image and Migrations), shared by both Vitest files instead of an inline copy.
- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.test.ts`: pds-4-review block now uses the shared mirror; 2 new tests.
- `/data/projects/wp-component-editor/src/components/HiddenInput.test.tsx`: `renderWithProviders` extended with optional `initialValues` and `config`; 1 new contract test.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/config-editor.mdx` (nested repo, not committed): as above.
- Evidence in `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-4.5-1/handoffs/`: `live-state-before.txt`, `live-state-after.txt`, `live-sek-hero-seeded.yaml`, `live-sek-hero-saved.yaml`, `live-config-editor-after-save.png`.

## Tests and reversion proof

New PHP tests (12 test cases):

| Test | What it locks |
|---|---|
| `ConfigTransformerTest::test_wrapped_payload_writes_every_field_known_key_and_orphan_verbatim` | wrapper with values (label, handle, category, templatePath, icon, description, two-field `content`, two migrations, `_filePath`) + lostValues (`image: images/hero.png`, `x_custom_note`, nested `x_custom_map`) → `assertEquals($config + $orphans)`, each orphan `assertSame`, no `$sekWrapper`/`values`/`lostValues`/`_filePath` keys; `assertNotSame(['fields'=>[]])` |
| `…::test_flat_payload_preserves_an_untransformed_key_and_never_leaks_editor_only_keys` | flat payload keeps `x_custom_note`; no `_filePath`, no `content`, no `_id` anywhere |
| `…::test_values_take_precedence_over_an_orphan_of_the_same_key` | precedence rule incl. empty value in values, `fields` orphan, `_filePath` orphan |
| `…::test_wrapped_content_type_payload_writes_fields_scalars_and_orphans` | post-type wrapper (preview, previewDebounce, sections field, migrations; orphans `sections`, `label`, `x_custom_note`) |
| `…::test_only_the_true_sentinel_marks_a_wrapper` | legacy two-key decision |
| `…::test_configToEditor_passes_untransformed_top_level_keys_through_verbatim` | load-side passthrough + flat round trip |
| `…::test_configToEditor_passes_a_section_only_key_through_on_a_post_type` | load-side passthrough on post types |
| `ConfigFormHandlerTest::test_handleSubmission_writes_a_wrapped_section_payload_with_every_field_and_orphan` | through `handleSubmission()`, `writeFile()` capture |
| `…::test_handleSubmission_writes_a_wrapped_post_type_payload_with_every_field_and_orphan` | same for `sek_config_type=content-type` → `postTypes` |
| `…::test_editor_round_trip_writes_back_the_original_yaml` × 2 (`starter section sek-hero`, `starter post type page`) | real starter YAML + `image`/`sections` + `x_custom_note` + nested `x_custom_map` → real `AdminPages::renderEditPage()` → field handles from the rendered data-config and initial values from the rendered `sek_config_data` → split as `reconcileValues` would (field keys in values with the editor's empty defaults for missing fields, the rest in lostValues; asserts exactly which keys are orphans) → wrapper → `handleSubmission()` → `assertSame` with the original |
| `AdminPagesTest::test_section_editor_exposes_an_image_field_before_the_fields_list` | the Image field |

Round-trip normalisation (recorded): associative-array keys are sorted recursively before `assertSame`; lists are compared in order. Justification: YAML maps are unordered, and the save writes the transformer's canonical order (known keys first, preserved keys after). Everything else is byte-for-byte `assertSame`.

**Reversion proof.** Backed up the pre-fix `ConfigTransformer.php`, `ConfigFormHandler.php`, `AdminPages.php` (sha256 `61382b65…`, `c1ed98eb…`, `3ad5e082…`), copied them over the fixed files, ran `phpunit --filter 'wrapped|flat_payload|values_take_precedence|only_the_true_sentinel|passes_untransformed|passes_a_section_only_key|editor_round_trip|exposes_an_image_field'`: **exit 2, `Tests: 12, Assertions: 22, Errors: 4, Failures: 8`**, i.e. all 12 fail (errors are `Undefined array key "icon"/"values"/"x_custom_note"/"sections"`; failures include "two arrays are not identical" against `['fields'=>[]]` and "null is identical to 'keep me'"). Restored the fixed files from the backup copy: `sha256sum -c` OK for all three and `cmp` identical. Re-run: **exit 0, OK (12 tests, 78 assertions)**.

Vitest (3 new): `sectionsDataLayer.test.ts` "keeps image in values and moves exactly the keys without a field to lostValues, verbatim" (`lostValues` toEqual `{x_custom_note, x_custom_map}`, key order asserted) and "orphans image as well when the field list lacks it (the pre-pds-4.5-1 field list)"; `HiddenInput.test.tsx` "wraps the section config editor's top-level orphans in the $sekWrapper shape, verbatim (pds-4.5-1)" (reconcile with the shared mirror → render → top-level keys exactly `$sekWrapper, lostValues, values`, orphans verbatim, image in values). These lock the client half of the contract, which was already correct; they fail only if the mirror loses the Image field (first test) or if reconcile/HiddenInput regress. They are not fail-without-the-PHP-fix tests by nature, since the defect was server-side.

## Live save check (agent-browser, free site, pds-4-3 state bracket)

- Probe: `agent-browser open about:blank` exit 0, `close` exit 0; ran it myself (no runbook).
- **Before dump** (`live-state-dump.php` via `docker cp`, `wp eval-file`): identical to `pds-4-3a/handoffs/live-state-before.txt` (`diff` empty): `starterkit-classic`, `twentytwentyone_installed=no`, `_sek_demo_content[1]=16`, pages 10, attachments 12, max_post_id 42, `sek_starter_*` ABSENT, options_total 140, uploads 114; theme dir absent; `git status --porcelain -- site/web/app/themes/` empty. Saved as `handoffs/live-state-before.txt`.
- **Install:** `wp theme install twentytwentyone --activate` exit 0; `npm run build:free` exit 0; `set media reduced-motion`, `set viewport 1440 900`, login via `snapshot -i` refs; `page=sek-config` → **Review the changes** (`@e71`) → **Confirm and install** (`@e70`) → `notice=starter_installed`.
- **Seed:** appended to the throwaway `sections/sek-hero.yaml`: `image: images/hero-preview.png`, `x_custom_note: keep me`, and a nested `x_custom_map: {owner: tom, tags: [a, b]}`. Seeded file: `handoffs/live-sek-hero-seeded.yaml`.
- **Load** `admin.php?page=sek-config-edit&type=section&path=sek-hero.yaml`: Image textbox holds `images/hero-preview.png`; **Inactive Fields 2** = `x_custom_note` ("keep me") and `x_custom_map` (`{"owner":"tom","tags":["a","b"]}`); the hidden input is the `$sekWrapper` shape with exactly those two lostValues. (`image` is not inactive because the Image field was added.)
- **Save** (`@e130` Save Config) → `notice=saved`. Read back and parsed both files: **PARSE-EQUAL** (dict-equal, lists in order): 10 top-level keys each, 7 fields each, `description`, `image`, `x_custom_note: keep me`, `x_custom_map` intact. Only key order and quoting differ (`handoffs/live-sek-hero-saved.yaml`).
- **Reload screenshot:** `handoffs/live-config-editor-after-save.png` (full page, 1440 wide, Inactive Fields expanded showing both entries, Image populated).
- **Restore:** **Remove demo install** (`@e73`, not "Remove demo content" `@e74`) → **Confirm and remove** (`@e70`) → `notice=starter_removed`; the save had left `sek_starter_install` pointing at the throwaway theme (kept `sections/sek-hero.yaml`), as pds-4-review documented; `wp theme activate starterkit-classic`, `wp theme delete twentytwentyone`, `wp option delete sek_starter_install` (ABSENT before).
- **After dump:** `diff state-before state-after` exit 0: **STATE-IDENTICAL** (`handoffs/live-state-after.txt`). Theme dir absent, themes git status empty. `agent-browser close`; container temp files `/tmp/pds451-*` removed (verified absent). `starterkit-classic` and tracked theme files untouched.

## Gates (each run on its own, output to a log, `echo "exit=$?"`)

| Gate | Exit | Counts |
|---|---|---|
| `make isAccessible SITE=free` | 0 | |
| `make isAccessible SITE=premium` | 0 | |
| `make test` | 0 | free **817** tests, 1 skipped (baseline 805 + 12 new); premium **317** OK (baseline 317) |
| `make check-pot` | 0 | up to date (no `__()` string changed; `make make-pot` not run) |
| `npm run type-check` | 0 | |
| `npm run lint` | 0 | |
| `npm run test -- --run` | 0 | 136 files, **2247** tests (baseline 2244 + 3 new) |
| `npm run build:free` | 0 | |
| `npm run build:premium` | 0 | |
| `npx playwright test --project=spot-check-free --output=test-results/pds-4.5-1/free` | 0 | **25 passed, 2 skipped** (baseline) |
| then `--project=spot-check-premium --output=test-results/pds-4.5-1/premium` | 0 | **33 passed** (baseline) |
| `cd docs-site && npm test` (docs edited) | 0 | 3 files, 101 tests |

## Deviations

None. Every design choice above is one the prompt asked the generator to make and record (unwrap location, precedence, flat-path preservation, write-time behaviour, `image` field yes/no). Extending the passthrough to `configToEditor()` is within Step 1.3 ("so that a key the editor did not show survives in both payload shapes") and was required for the prompt's own live expectation (an unknown key appearing under Inactive Fields).

Known limitations (recorded, not deviations):
- A top-level YAML key literally named `content` or `_filePath` cannot round-trip: the editor uses those handles itself (`EDITOR_RESERVED_KEYS`). Neither is a schema key.
- An unknown top-level key whose value is an empty list (`x: []`) is dropped client-side by `reconcileFields()`'s Step 3 (it skips empty arrays when collecting lostValues, a shared data-layer rule for empty section arrays). Changing that shared page-editor rule was out of this task's save-path scope. Empty YAML maps were already indistinguishable from empty lists in PHP.
- Known top-level scalars with an empty value (`icon: ''`) are still omitted on save (the existing `test_optional_top_level_properties_omitted_when_absent` contract).

## Coordination notes

- **Field-level unknown keys are dropped too (sibling defect, outside "top-level").** Probe: a field config `{label: A, handle: a, type: text, x_note: field-level}` round-trips through `configToEditor()`→`editorToConfig()` without `x_note`; the per-field transforms (`buildFieldValues()` / `transformFieldEntryToConfig()`) are whitelists too. Not touched here (the task is scoped to top-level keys). Routed to pds-4.5-review to decide whether it needs a task.
- **UX observation (no action):** the config editor's Inactive Fields copy says "Lost values from fields that aren't in the current config. Re-add a field with the same handle…", which reads oddly for a hand-written YAML key that is now deliberately kept. Out of scope (field-card labelling/UX).
- `COORDINATION-NOTE (open): [pds-4-review → pds-4.5-1]` is satisfied by this task: the documentation step can flip it.

## Lessons applied

- `refactors-replace`: the wrapper is handled at the one boundary (`editorToConfig()` via `unwrapEditorPayload()`); no fallback keeps the old whitelist-drop behaviour anywhere; the duplicated content-type/section field and migration blocks in `editorToConfig()`/`configToEditor()` were merged rather than both patched; the handler comment and phpcs reason that described the whitelist were rewritten, not left stale; the inline Vitest field mirror was replaced by one shared constant.
- `fixture-isolation-for-round-trip-tests`: the PHPUnit round trip reads the committed starter YAML read-only and writes through a mocked `writeFile()`; the live Save Config ran only against the throwaway `twentytwentyone` install's copy, never `starterkit-classic` or a tracked file; themes git status empty before and after.
- `playwright-concurrent-dispatch-shared-docker-race`: the two Playwright projects ran strictly one after the other, each after the previous process exited, with no other Playwright process running.
- `test-failures-never-out-of-scope`: every gate ran and is exit 0; I also ran the docs-site suite because I edited a docs page.

## Validation evidence location

Logs: `/tmp/claude-1000/-data-projects-wp-component-editor/871e1746-65b5-46ca-b391-211fcbbda544/scratchpad/gates/`, reversion logs `revert.log` / `restored.log` in the same scratchpad. No git command beyond `status`/`diff` was run in either repo.
