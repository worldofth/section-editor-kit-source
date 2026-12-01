# pds-4.5-3 Generator Result (iteration 1)

## Reproduction first (real client code, before any change)

**Method.** I built the probe from the re-review's Appendix A.1 scripts. All scripts are in `handoffs/probe-scripts.txt`.

1. **Render (free php-cli).** In a throwaway `/tmp/pds453/theme` in the container, the real `\SEK\AdminPages::renderEditPage()` renders `data-config`, the `sek_config_data` initial value and `data-field-types` (38 forms).
2. **Client (host node, jiti).** The real `reconcileValues()`, `migrateAfterReconcile()` and `migrateFieldsLevel()` run in main.tsx's order, and the payload is serialised with HiddenInput's shape rule. "Unmounted" posts PHP's initial value as it is.
3. **Save (free php-cli).** The payload goes through the real `\SEK\ConfigFormHandler::handleSubmission()` (nonce, admin, `terminate()` overridden), then `readFile()`.
4. **Compare (host).** `yaml.safe_load(seed) == yaml.safe_load(saved)`, a per-field diff by handle, and a recursive L1 leak scan for these names:
   - `_id`, `id`, `sectionHandle`, `lostValues`, `__kind`, `_inline`, `$sekWrapper`, `_filePath`, `values`;
   - `showWhenField`, `showWhenValue`, the four `adornment*` handles, `minLengthValue`, `maxLengthValue`, `childrenSections`;
   - any dotted key.

I removed `/tmp/pds453*` from the container afterwards (verified absent). The working tree was never written.

**Seeds.**
- **Section editor:** starter `sek-feature-highlights.yaml`.
- **Post-type editor:** starter `page.yaml`.
- **Classes**, each seeded at 4 depths (top-level; repeater → field; tabs → tab → field; children inline section → field):
  - K: `text` with `x_s`/`x_m`.
  - F: `auto-uuid`, `migration-path`, `section-picker` with `sections: [sek-hero]`, and `global-section` (free has no form for it).
  - L2: an `auto-uuid` with description, triggersPreviewRefresh, showWhen, a pre/post adornment, `required` and `minLength` validation rules, and `x_s`.
  - R: children `sections: [sek-hero]`.
  - M: children `sections: [sek-hero, {inline card}, sek-feature-highlights]`.
- **Shapes:** wrapped (section `x_top: keep`, post type `sections: [sek-hero]`), flat mounted, flat unmounted.

Raw output: `handoffs/probe-before.txt` and `handoffs/probe-after.txt`.

### Probe domain: class × depth, per shape × editor (6 cells, 4 depths each)

| Cell (shape × editor) | K (C5) | F: auto-uuid / migration-path / section-picker / global-section (C1, C3) | L2 | R (C2, C4) | M (C4) | Whole file | L1 leaks |
|---|---|---|---|---|---|---|---|
| wrapped × section, **before** | ok ×4 | **top:** `handle` = type name, `type` dropped (`section-picker` `sections` dropped too); **nested ×3:** whole field deleted | same as F | `sections` dropped ×4 | `sections` 3 → 1 (inline kept, both refs gone) ×4 | NO | none |
| flat mounted × section, **before** | ok | same | same | same | same | NO | none |
| unmounted × section, before | ok | ok | ok | ok | ok | YES | none |
| wrapped × post type, **before** | ok | same as section | same | same | same | NO | none |
| flat mounted × post type, **before** | ok | same | same | same | same | NO | none |
| unmounted × post type, before | ok | ok | ok | ok | ok | YES | none |
| all 6 cells, **after** | ok | ok at all 4 depths | ok | ok, `sections: [sek-hero]` | ok, order kept | **YES ×6** | none |

The analyser reports a corrupted top-level F field as `LOST`, because it looks fields up by the seeded handle and the save replaced that handle with the type name. The whole-file diff lines under each cell in `probe-before.txt` show the exact corruption, for example `/fields[5]/handle CHANGED 'uid_top'->'auto-uuid'` and `/fields[5]/type DROPPED`.

**Client stages** (`probe-*.txt` § client stages):
- `migrateAfterReconcile()` and `migrateFieldsLevel()` returned their input unchanged in every mounted cell, before and after. Neither drops a handle reference or a stub: `migrateFieldsLevel` leaves an unmatched instance untouched, by design.
- Before the fix, `rows.fields` was `[cell, k_rep, kids_rep, mix_rep]`. The five form-less entries were gone, `kids_*.childrenSections` was `[]`, and `mix_*` held only the child-section.
- After the fix, every form-less entry is a stub in place, and the handle references stay in order.

**C3 reproduced.** At every nested depth, the client deleted the whole form-less field before the save (`fields LEN 9->4` in the repeater, `8->3` in the tab, `9->4` in the inline section).

**L1:** clean in every cell, before and after.

**L2:** the stub carrying editor values is written back in YAML shape at every depth after the fix: `showWhen: {field, value}`, `adornment: {pre: {icon}, post: {text}}`, the validation rules (including `value: 3`), `description`, `triggersPreviewRefresh: true` and `x_s`. No handle leaks.

**R1** (45-file corpus, `configToEditor()` → `editorToConfig()`; the list I regenerated from the tree matched the re-review's): `equal=45 differ=0` before and after.

## Root causes

1. **PHP, form-less stub.** The client turns a field entry whose type has no form into a lost-value stub `{id, handle: <type>, lostValues}` with no `values`. `transformFieldEntryToConfig()` sent anything without `values` to a flat fallback. That fallback read `type` from the entry (absent, so no `type` was written) and used the stub itself as the values, so the stub's own `handle` (the type name) became the field's handle. The `sections` of a `section-picker` was dropped because no type-specific branch ran.
2. **Client, handle references.** `reconcileFields()`'s children branch matched items by `handle`. PHP loads a bare `sections: [hero]` entry as `{_id, sectionHandle}`, which has no `handle`, so the item was dropped before the save.
3. **Client, nested form-less fields (C3).** The same children branch drops every unmatched item. A repeater's `fields`, a tab's `fields` and an inline child section's `fields` are all children lists (`sections: fieldTypes`), so a nested form-less field was deleted outright, not stubbed. Only the top-level `content` list (`reconcileSections()`) kept a stub.
4. **Client, save blocked (found in the live check; not in the task).** `SaveValidator.tsx` blocks the form submit unless every top-level field entry has `values.label` and `values.handle`. A stub has no `values`, so any section with a top-level form-less field could not be saved at all: the "Cannot save" alert fires and `preventDefault()` runs. agent-browser dismissed the alert silently, so the first Save Config click did nothing. The URL stayed on the edit page and the file mtime did not change. The re-review's probe called `handleSubmission()` directly, so it never met this guard. Fixed as D1.

## What was implemented

- **PHP stub rule** (`ConfigTransformer::transformFieldEntryToConfig()`). The type is always the entry `handle`. The values are the entry's `values`, or `[]` for a stub. The existing `$values += $orphans` merge then makes a stub's `lostValues` its values, so base keys, showWhen, adornment, validation, type options, nested fields and the orphan write-back all run as for a form-matched entry. A why-comment cites pds-4.5-re-review M1. Because nested entries come through `transformFieldsToConfig()`, the rule applies at every depth with one copy.
- **Fate of the flat fallback: replaced, not narrowed.** I looked for anything that posts a flat `type`-keyed entry:
  - The only caller of `editorToConfig()` is `ConfigFormHandler`.
  - The client posts only entries from `configToEditor()`, from reconcile, or from `createEmptySection`, and all of them carry `values`, or `lostValues` for a stub.
  - I made the fallback throw temporarily and ran both PHPUnit suites (free 835, premium 317): zero tests reached it. I restored the file afterwards (`sha256sum -c` OK, `cmp` identical).

  So I removed the fallback (lesson `refactors-replace`). An entry with neither `values` nor `lostValues` is skipped in `transformFieldsToConfig()`. That mirrors the client, whose `reconcileSections()` keeps a stub only when it has lost values.
- **Client children rule** (`sectionsDataLayer.ts`). I extracted the stub construction from `reconcileSections()` into `lostSectionStub()`, now shared by both callers, and added an exported `isHandleReference()` (`sectionHandle` is a string and `handle` is undefined). In the children branch:
  - a handle reference is kept verbatim, in place, in every mode;
  - a matched item is reconciled as before;
  - an unmatched item with a handle becomes `lostSectionStub(item)` when `preserveLostValues` is true. When it is false the item is dropped, as `reconcileSections()` drops a lost section.

  Item order is kept.
- **`preserveLostValues === false`.** I checked every caller of `reconcileFields()`/`reconcileSections()`/`reconcileValues()`. The only production caller is main.tsx, with `true`; `false` is used only in tests. With `false`, handle references are still kept, because they are part of the field's value, not lost values. Only the config editor produces them; content sections always have a handle. Unmatched items are dropped as before.
- **Content-editing consequence (recorded).** The content editor also reconciles with `true`. A content children item whose section type was removed from the config is now kept as a stub, where it used to be silently deleted on the next post save. That is how a `sections` field already treats a lost section. Every walker treats `sections` and `children` the same way and skips an instance with no matching config:
  - PHP `SectionRenderService::descendFields`, `SectionDataSanitizer`, `DemoImporter`, premium `SectionDescent`;
  - TS `ValidationContext`, `migrateSections`, `useGlobalSectionOrphanReconciliation`.

  The vitest "content editing: … one whose section was removed is now kept as a stub only when lost values are kept" locks this.
- **UI guard (Step 1.5).** `ChildrenField`'s list gives a displayed handle reference its `_id` as `id`. This is a display copy; the stored item is untouched, so the save still writes the reference string. Without it, the reference had no React key (a `console.error` in dev) and no drag id. `ComponentCard`'s no-config branch shows `Referenced section: <handle>` (new string `editorStrings.sectionReference`) instead of "Unknown section type: undefined". No authoring UI was added.
- **Save guard (D1).** `SaveValidator` reads a stub's label and handle from its `lostValues` (`section.values ?? section.lostValues`). A stub without a handle still blocks the save.

**What the author sees** (live, `live-config-editor-loaded.png`):
- **Form-less field:** a collapsed "Unknown section type: auto-uuid / migration-path / section-picker" card in red, at the top level and inside the repeater. It has no inputs, no Inactive Fields panel and no remove action, and it is saved back unchanged.
- **Handle-reference child:** a muted "Referenced section: sek-hero" card in the Child Sections list, at the top level and nested. It is read-only and saved back unchanged.
- There is no console error and no page error (`agent-browser errors` empty; console shows only JQMIGRATE and the React DevTools info line).

**Precedence and pds-4.5-1/-2 behaviour** are unchanged:
- `writeBackEntryOrphans()`, `isPreservableEntryKey()`, the constants and the top-level code were not touched.
- All pds-4.5-1/-2 tests pass.
- Probe class K is ok in every cell.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ConfigTransformer.php`:
  - `transformFieldsToConfig()` skips an entry with neither `values` nor `lostValues`;
  - `transformFieldEntryToConfig()` applies the stub rule and the flat fallback is removed (sha256 `7bbd8748…`).
- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.ts`: new `lostSectionStub()` (shared) and exported `isHandleReference()`; children branch keeps references and stubs (`4839a224…`).
- `/data/projects/wp-component-editor/src/components/fields/ChildrenField.tsx`: display id for handle references (`398d6b47…`).
- `/data/projects/wp-component-editor/src/components/ComponentCard.tsx`: "Referenced section" label in the no-config branch (`f356b9dd…`).
- `/data/projects/wp-component-editor/src/strings/editor.ts`: `sectionReference` (`fe23a85b…`).
- `/data/projects/wp-component-editor/src/components/SaveValidator.tsx`: reads a stub's `lostValues` (D1, `1497c3f8…`).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/Support/EmulatesFieldEntryReconcile.php`: mirrors `lostSectionStub()` at the top level and in a children branch, keeps handle references, and no longer fails loudly on a form-less entry.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/ConfigTransformerTest.php`:
  - schema guard extended;
  - `sampleFieldPropertyVariants()`;
  - 3 new test methods (7 cases).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/ConfigFormHandlerTest.php`: `$appendFields` parameter plus 2 provider cases.
- `/data/projects/wp-component-editor/src/test/testUtils.ts`: `CONFIG_EDITOR_FIELD_TYPES` gains the `children` form, mirrored from `children.yaml`.
- `/data/projects/wp-component-editor/src/lib/sectionsDataLayer.test.ts` (5 new), `src/components/HiddenInput.test.tsx` (1 new), `src/components/fields/ChildrenField.test.tsx` (2 new), `src/components/SaveValidator.test.tsx` (new file, 2).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/config-editor.mdx`: nested repo, committed by the orchestrator as `[pds-4.5-3]: docs - State what the config editor shows and keeps for form-less fields and section references`.
- Evidence in `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-4.5-3/handoffs/`:
  - probes: `probe-before.txt`, `probe-after.txt`, `probe-mirror.txt`, `probe-scripts.txt`;
  - state dumps: `live-state-before.txt`, `live-state-after.txt`;
  - YAML and payload: `live-sek-hero-seeded.yaml`, `live-sek-hero-saved.yaml`, `live-posted-before-save.json`;
  - screenshots: `live-config-editor-loaded.png`, `live-config-editor-after-save.png`.

## Tests and reversion proof

### PHP

| Test | Locks |
|---|---|
| `test_a_lost_value_stub_is_written_as_its_field_type_at_every_depth` × {wrapped, flat} × {section, post type} | `auto-uuid`, `migration-path` and `section-picker` (with `sections`) stubs written as `{label, handle, type[, sections]}` at the top level, in a repeater, in a tab, and in an inline child section; exact `assertSame` plus vocabulary scan |
| `test_a_lost_value_stub_writes_the_editor_values_it_carries_in_yaml_shape` × {wrapped, flat} | L2 at the top level and in a repeater: `showWhenField`/`showWhenValue`, the `__kind: tabs` adornment, validation rows with `_id`/`minLengthValue`, `'true'` → YAML shape; `x_keep` written; nothing editor-only |
| `test_reconciled_round_trip_keeps_form_less_fields_and_handle_references_at_every_depth` | config with all 4 form-less types, R and M at 4 depths → `configToEditor` → trait reconcile → both shapes × both editors: equal to the seed; asserts the entry is a stub and the reference is kept verbatim |
| schema guard `test_every_schema_valid_field_key_survives_the_save_with_and_without_a_form_input` | every type now runs the reconciled round trip. A form-less type must reconcile into a stub (asserted). The four form-less types must all be reached (`assertEqualsCanonicalizing`). Children `sections` is sampled as an inline section, as a handle reference (`['hero']`), and as a mixed list in order |
| `ConfigFormHandlerTest::test_editor_round_trip_writes_back_the_original_yaml`, cases "…, form-less fields and handle references" (section `sek-feature-highlights`, post type `page`) | rendered `data-field-types` forms → trait reconcile → wrapper → `handleSubmission()`. Seeds: the four M1 fields at the top level, plus a nested `auto-uuid` and a nested handle-reference children field (`sections: [sek-hero, sek-feature-highlights]`) in a repeater. Asserts that a stub is posted, and that the written YAML is `assertSame` with the seed (keys sorted) |

**Reversion (PHP).**
1. I backed up the fixed `ConfigTransformer.php` (`7bbd8748…`) and wrote `git show HEAD:` over it (`bf7f40d1…`).
2. `phpunit --filter 'lost_value_stub|form_less_fields_and_handle_references|every_schema_valid_field_key|editor_round_trip'` gave **exit 1, `Tests: 14, Failures: 10`**. All 10 new cases fail. The schema guard fails at `auto-uuid.adornment: reconciled round trip` with `'handle' => 'auto-uuid'` and no `type`, which is M1 itself. The 4 passing cases are the pre-existing pds-4.5-1/-2 round trips.
3. I restored from the backup: `sha256sum -c` OK, `cmp` identical. The re-run gave **exit 0, `OK (14 tests, 2626 assertions)`**.

Logs: scratchpad `pds453/rev/php-revert.log` and `php-restored.log`.

### TypeScript

| Test | Locks |
|---|---|
| sectionsDataLayer "keeps a handle reference verbatim and in place, beside an inline section, at the top level and in a repeater" | R/M via `reconcileValues()`, order kept |
| "keeps a nested field whose type has no form as a lost-value stub, in a repeater and in an inline child section" | C3 client half |
| "reconcileSections() keeps the same items when it reconciles a field entry directly" | the other entry point |
| "with preserveLostValues false, keeps a handle reference and drops an unmatched item…" | the recorded `false` rule |
| "content editing: a children item of a known section is reconciled as before; one whose section was removed is now kept as a stub only when lost values are kept" | the content-editing consequence |
| HiddenInput "serialises handle references and nested lost-value stubs in place in both top-level shapes" | top-level stub, reference, nested stub; flat and wrapped |
| ChildrenField "renders handle references as read-only cards beside an inline section, without a console error" | UI guard (spies `console.error`) |
| ChildrenField "renders a nested lost-value stub as an unknown-type card (locks the existing card; passes without the fix)" | lock only, stated in its name |
| SaveValidator "lets a config save when it holds a … lost-value stub" / "still blocks the save when a field, a stub included, has no handle" | D1 |

All Vitest cases use `CONFIG_EDITOR_FIELD_TYPES` (extended in `testUtils.ts`), with no inline forms. I ran `npm run type-check` after each `.ts`/`.tsx` test edit; the one TS2322, boolean `Field` values in my new test, was fixed before any build.

**Reversion (TS).** I backed up the four production files (hashes above).
- **(a) All four at HEAD:** `vitest -t 'pds-4.5-3'` → exit 1; all 7 fix tests fail (5 sectionsDataLayer, HiddenInput, the ChildrenField guard test).
- **(b) UI guard only at HEAD** (ChildrenField, ComponentCard, editor.ts), data-layer fix kept → exit 1; only the ChildrenField guard test fails (missing-key `console.error`, no "Referenced section" text).
- **Restore:** `sha256sum -c` OK ×4, `cmp` identical ×4; re-run exit 0.
- **SaveValidator.tsx** separately: at HEAD both its tests fail (exit 1); restored (`sha256sum -c` OK, `cmp` identical), both pass.

No `git checkout` or `git stash` was used anywhere.

### PHP mirror proven equal to the client: probe (jiti), not a fixture pair

`probe-mirror.txt`, `mirror.sh` in `probe-scripts.txt`. The same rendered input (`SEC-flatmount` and `PT-flatmount`) went through the real `reconcileValues()` via jiti and through the trait (`reconcileFieldEntries()` with the rendered forms), in the container. I compared the `content` arrays after dropping `id`/`_id`/`order`/`templatePath` and sorting keys:
- `SEC-flatmount: client==trait True (entries=15, sectionHandle items=12)`;
- `PT-flatmount: client==trait True (entries=12, …=12)`.

This covers every stub class at 4 depths and every handle reference.

## Live save check (agent-browser, free site, pds-4-3 state bracket)

- **Probe:** `open about:blank` exit 0, `close` exit 0.
- **Before dump:** `live-state-before.txt` is `diff`-identical to pds-4.5-2's before dump: `starterkit-classic`, `twentytwentyone_installed=no`, `sek_starter_install` ABSENT. The `twentytwentyone` dir was absent, and the themes `git status --porcelain` was empty.
- **Install:**
  - `wp theme install twentytwentyone --activate` exit 0;
  - `npm run build:free` exit 0;
  - login with `set media reduced-motion` and `set viewport 1440 900`;
  - `page=sek-config`: **Review the changes** (`@e71`) → **Confirm and install** (`@e70`) → `notice=starter_installed`.
- **Seed:** `sections/sek-hero.yaml` in the throwaway theme gained:
  - top level: Uid `auto-uuid`, Mig `migration-path`, Pick `section-picker` `[sek-hero]`, Kids `children` `multiple: true` `[sek-hero]`;
  - repeater `rows` with `cell` text, Item Id `auto-uuid`, and Related `children` `[sek-hero]`.

  Seed file: `live-sek-hero-seeded.yaml` (sha256 `31799356…`).
- **First save attempt was blocked.** I found and fixed cause 4 (D1), then rebuilt `build:free` (bundle `main-CYzGjQPn.js` → `main-CrzRuh4Z.js`; the page script src was confirmed as `main-CrzRuh4Z.js`). The theme file was still byte-equal to the seed.
- **Load.** The hidden input after mount was the flat shape, recorded in `live-posted-before-save.json`:
  - top-level stubs `auto-uuid {label: Uid, handle: uid}`, `migration-path`, `section-picker {…, sections: [sek-hero]}`;
  - `kids.childrenSections = [{_id, sectionHandle: sek-hero}]`;
  - `rows.fields = [text, STUB auto-uuid {label: Item Id, handle: itemId}, children]`, with `related.childrenSections = [{_id, sectionHandle: sek-hero}]`.

  What the editor shows: see "What the author sees" above. No console or page error.
- **Save.** **Save Config** (`@e184`) → `page=sek-config&notice=saved`, and the file mtime was updated. The read-back `live-sek-hero-saved.yaml` (sha256 `0c1af3dd…`) is **PARSE-EQUAL** to the seed; the bytes differ only in Symfony's list-item layout.
- **Screenshots** (both viewed):
  - `/data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-4.5-3/handoffs/live-config-editor-loaded.png` (sha256 `d0300621d107daab…`);
  - `…/live-config-editor-after-save.png` (sha256 `d0300621d107daab…`).

  The two are **byte-identical**. That is expected, and it is the evidence: the saved YAML parses equal to the seed, so the reload rebuilds the same editor state. I expanded the same three cards. Ids are not displayed, and motion is reduced. The after-save capture is a fresh one: the page was reopened by URL after the redirect and the cards were re-expanded with new `@ref`s (lesson `capture-evidence-verified-not-re-run-for-asset-gates`). The loaded capture was retaken on the fixed bundle; the pre-D1 capture was overwritten.
- **Restore:**
  - **Remove demo install** (`@e73`, not "Remove demo content" `@e74`) → **Confirm and remove** (`@e70`) → `notice=starter_removed`;
  - `sek_starter_install` still pointed at the throwaway theme, as documented;
  - `wp theme activate starterkit-classic`, `wp theme delete twentytwentyone`, `wp option delete sek_starter_install`.
- **After dump:** `diff` empty, **STATE-IDENTICAL**. The theme dir is absent and the themes porcelain is empty. I ran `agent-browser close`. The container temp files (`/tmp/pds453*`) are removed in both containers. `starterkit-classic` and the tracked theme files were never touched.

## Gates (one command at a time, logs in scratchpad `pds453/gates/`)

| Gate | Exit | Counts |
|---|---|---|
| `make isAccessible SITE=free` | 0 | |
| `make isAccessible SITE=premium` | 0 | |
| `make test` | 0 | free **844** tests, 1 skipped (835 + 9 new); premium **317** OK |
| `make check-pot` | 0 | both up to date (no `__()` change; the new string is a client TS string) |
| `npm run type-check` | 0 | |
| `npm run lint` | 0 | |
| `npm run test -- --run` | 0 | **137** files, **2260** tests (136/2250 + 1 file, 10 tests) |
| `npm run build:free` | 0 | |
| `npm run build:premium` | 0 | |
| `npx playwright test --project=spot-check-free --output=test-results/pds-4.5-3/free` | 0 | 25 passed, 2 skipped |
| then `--project=spot-check-premium --output=test-results/pds-4.5-3/premium` | 0 | 33 passed |
| docs-site `npm test` / `type-check` / `check:field-reference` / `build` | 0 / 0 / 0 / 0 | 101 tests; 0 errors, warnings or hints; 43 fragments up to date; 34 pages |

## Docs edit

`docs-site/src/content/docs/defining-sections/config-editor.mdx` is in the nested repo; the orchestrator commits it as `[pds-4.5-3]: docs - State what the config editor shows and keeps for form-less fields and section references`. I checked every claim on the page against the probe, and they all hold (top-level orphans, field-level orphans, the exception lists). I added one paragraph after the field-level paragraph. It says that:
- a field whose type has no editor form (`auto-uuid`, `migration-path`, `section-picker`, and `global-section` without premium) shows as an **Unknown section type** card with no inputs;
- a children `sections:` handle entry shows as a **Referenced section** card;
- saving writes both back unchanged at every depth;
- neither can be edited or removed in the editor, so authors change them in the YAML.

The page has no em dash, and the voice gate passed.

## Deviations

- **D1: `SaveValidator.tsx` fixed (cause 4).** It blocked every save of a config holding a top-level form-less field. This is not in the task's file list, but the live check's primary target (a mounted Save Config keeps the field) cannot be reached without it. It is one self-contained change with two tests and a reversion proof.
  - pre_approved: true (`templates/generator/general.md` § Boundaries: "In-scope override for primary-deliverable-blocking latent bugs: … fix the bug in scope and record as a Deviation with `pre_approved: true, budget_counted: false`")
  - budget_counted: false
- **D2: the UI guard touches `ComponentCard.tsx` and `src/strings/editor.ts` besides `ChildrenField.tsx`.** The prompt allows "any minimal ChildrenField/hook guard Step 1.5 needs". A card label could not be fixed from `ChildrenField` alone. Mapping the reference's `handle` to its `sectionHandle` would have made `getSectionConfig()` find the real section in the page's `sections` list and render an editable section card bound to the reference item. So the no-config branch of `ComponentCard` labels a reference itself (one string, read-only).
  - pre_approved: false
  - budget_counted: true

Design choices the prompt asked me to make are recorded above and are not deviations: the stub rule, the removed fallback, the children rule and its `preserveLostValues === false` behaviour, no migration-runner change (none needed: the probe shows both walkers leave the tree unchanged), and the probe-based mirror proof.

## Coordination notes

- Both `[pds-4.5-2 → pds-4.5-3]` notes (session-026 notes 3 and 4: form-less types mis-written by the flat fallback; handle-reference children dropped by the client) are **satisfied** by this task. The documentation step can close them at every copy.
- **New observation for pds-review-full:** the children field form's **Multiple** switch shows *off* for a field stored with `multiple: true` (both Kids and Related in the live screenshots). The save still writes `multiple: true`: probe and live read-back are parse-equal, because the switch value is never changed by the author. This is pre-existing, display only, and out of this task's scope. The candidate emission is `COORDINATION-NOTE (open): [pds-4.5-3 → pds-review-full]` "children form Multiple switch renders off for a stored boolean true".
- **Observation, code trace only, no producer:** PHP's children shape (b-legacy) writes an unknown item verbatim. Since the client now stubs an unmatched children item, a stub inside a `childrenSections` list with a handle other than `child-section` would be written with its `id`/`lostValues`. Nothing produces such an item: PHP delivers only references and `child-section` items there. I did not change it, and the L1 scan is clean in every probe cell. No note is needed unless the reviewer wants one.

## Lessons applied

- `lossless-transform-boundaries-pass-unknown-keys-through`: I ran the full entry-class probe with the real client code before editing: 8 classes, 4 depths, 3 shapes, 2 editors, plus L1, L2 and R1. It reproduced C1–C4 and confirmed C3. The fix keeps every class at every depth through one boundary per side: the PHP stub rule, and the client children rule sharing `lostSectionStub()`. The precedence and form-handle rules were left untouched. The guards that skipped a class (the schema guard's `isset($forms…)`, the trait's loud failure and its children drop) now cover both classes, and the mirror is proven equal to the client.
- `refactors-replace`: the flat fallback was removed, not kept beside the stub rule. I proved it had no caller by instrumenting it across both PHPUnit suites, then restored the file and verified it. The stub construction was extracted and shared, not copied.
- `fixture-isolation-for-round-trip-tests`: the PHPUnit round trips read the committed starter YAML read-only and capture `writeFile()` through a mock. The probe wrote only to `/tmp/pds453` in the container, removed afterwards. The live Save Config ran only on the throwaway `twentytwentyone` copy; the themes porcelain was empty before and after.
- `playwright-concurrent-dispatch-shared-docker-race`: I checked that no `playwright test` process was running, then ran the free project and the premium project strictly one after the other.
- `test-failures-never-out-of-scope`: every gate exits 0. The reds I hit were in my own new test (TS2322) and in a blocked save (D1); both were fixed in place.
- `capture-evidence-verified-not-re-run-for-asset-gates`: I recorded both screenshots' sha256. They are byte-identical, and the reason is stated above. Both were viewed, and the pre-fix loaded capture was replaced by one taken on the rebuilt bundle (its script src was verified).
