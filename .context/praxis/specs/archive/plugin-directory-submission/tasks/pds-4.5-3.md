# pds-4.5-3 — Config editor save keeps form-less field types and a children field's handle-reference sections, at every depth

**Source:** pds-4.5-re-review finding **M1** (`reviews/phase-4.5-re-review.md` § Section 1 → Medium, and Appendix A.3), routed from pds-4.5-2's coordination notes 3 and 4 (`progress/session-026.md`, now re-addressed `[pds-4.5-2 → pds-4.5-3]`). The maker's decision (`tasks/pds-4.5-re-review/handoffs/human-decision-result-1.md`, verbatim "code fix all", then "lessons and templates approve"), recorded by the orchestrator as route (b):

> **PHP:** `ConfigTransformer::transformFieldEntryToConfig()` treats an entry with no `values` and a `lostValues` map (the client's lost-value stub for a form-less field type: `auto-uuid`, `migration-path`, `section-picker`, and any other type with no editor form) as a stub — its type is the entry `handle`, its values are its `lostValues` — so `handle`, `type`, `label` and every key survive a mounted save. Extend the schema guard (`ConfigTransformerTest.php:2366` `if (isset($forms[$formType]))`) so form-less types also run the real lost-stub round trip.
>
> **Client:** `reconcileFields()`'s children branch (`src/lib/sectionsDataLayer.ts:270`) keeps handle-reference items (`{_id, sectionHandle}`) instead of dropping them, so a children field's `sections: [hero]` list survives a mounted save.

The reviewer offered a docs-only deferral (route (a)); the maker chose to fix it in code now, with Phase 5 waiting. Do not re-open that choice.

## The defect (confirmed with the real client code)

The pds-4.5-re-review ran the real `AdminPages::renderEditPage()` output through the real client pre-mount path (`reconcileValues()`, `migrateAfterReconcile()`, `migrateFieldsLevel()`, HiddenInput's shape rule) in node via `jiti`, then the real `handleSubmission()` → `writeFile()` → `readFile()`:

| Seed field (added to starter `sek-hero.yaml`) | Mounted save (a normal Save Config) | Unmounted save |
|---|---|---|
| `{label: Uid, handle: uid, type: auto-uuid}` | `{label: Uid, handle: auto-uuid}`: `handle` replaced by the type name, `type` deleted | parse-equal |
| `{label: Mig, handle: mig, type: migration-path}` | `{label: Mig, handle: migration-path}` | not run (same path) |
| `{label: Pick, handle: pick, type: section-picker, sections: [sek-hero]}` | `handle` replaced by `section-picker`; `type` and `sections` deleted | parse-equal |
| `{label: Kids, handle: kids, type: children, multiple: true, sections: [sek-hero]}` | `sections` deleted | parse-equal |

**Cause 1, form-less types (PHP half).** None of `auto-uuid`, `migration-path`, `section-picker` has a form in `configs/field-types/` (free or premium); `global-section` has a form only in the premium plugin. The client's `reconcileSections()` turns such an entry into a lost-value stub `{id, handle: <type>, lostValues: {label, handle, …}}` with no `values` (`flattenSectionToLostValues()` merges the entry's `values` and `lostValues`). `transformFieldEntryToConfig()` then takes its "flat structure" fallback: `$type = $entry['type'] ?? ''` is empty and `$values = $entry`. `$values` already holds the stub's own `handle` (the type name), so the `$values += $orphans` merge cannot restore the author's `handle`, and no `type` is written. The section-picker's `sections` (D1, now maker-approved) is lost because the type-specific branch never runs.

**Cause 2, handle-reference children (client half).** `reconcileFields()`'s children branch matches items by `handle` (`resolvedSections.find((c) => c.handle === item.handle)`). PHP loads a bare-string children `sections:` entry as `{_id, sectionHandle}` (`unflattenTypeOptionsToEditor()`, case `children`, shape (a)), which has no `handle`, so it is dropped before the save.

**Cause 3, found at task creation: form-less types nested in a field list are dropped outright (client half).** The same children branch handles every nested field list: a repeater's `fields`, a tab's `fields` and an inline child section's `fields` are `type: children` form fields with `sections: "fieldTypes"`. An item whose type has no form matches no config there, so it is **dropped**, not stubbed. Only the top-level `content` list goes through `reconcileSections()`, which keeps a stub. The task-creation probe (real `reconcileSections()` via `jiti`, the field-type YAMLs as `sectionLists.fieldTypes`) returned, for a `repeater` entry whose `fields` held a `text` and an `auto-uuid` entry, `fields: [text]` only; for a top-level `auto-uuid` entry, a stub `{handle: 'auto-uuid', lostValues: {label, handle}}`; for a children entry with `childrenSections: [{_id, sectionHandle: 'sek-hero'}]`, `childrenSections: []`. This is the M1 defect class at nested depth, which the re-review's top-level seeds did not reach. Reproduce it first (probe C3 below); if it holds, it is in scope (the maker's decision is that a form-less field survives a mounted save, and template Rec 1 requires every depth).

Not a regression: against the pre-pds-4.5-2 transformer the top-level stub lost `label` too. Still, a normal save silently corrupts or deletes fields of documented public types (`field-types.mdx`, `reference/field-types-catalogue.mdx`), with no message and no Inactive Fields entry, and the field then fails the schema.

## Required outcome

**A field of a type with no editor form, and a children field's handle-reference sections, survive a mounted Save Config verbatim, at every depth of nested fields, in both editors and all three payload shapes; nothing editor-only reaches the YAML.** Specifically:

1. **PHP, lost stub.** `transformFieldEntryToConfig()` recognises the client's lost-value stub (no `values`, a `lostValues` array, a string `handle`) and treats it as an entry whose type is its `handle` and whose values are its `lostValues`, so `label`, `handle`, `type` and every other key come back. Because nested entries reach this method through `transformFieldsToConfig()`, the rule applies at every depth with no second copy.
2. **PHP, replace the fallback.** Decide what the old flat fallback (`$entry['type']`, "legacy data or direct test injection") is still for. Find every caller and test that posts a flat `type`-keyed entry (`rg` the plugin, its tests and `src/`). If nothing real posts it, replace it with the stub rule (lesson `refactors-replace`); if something does, keep it only for that shape, name the caller in a why-comment, and make sure a stub can never fall into it. Record the decision.
3. **Client, children branch.** In `reconcileFields()`'s children branch, an item that matches no config is no longer silently dropped:
   - a handle-reference item (a `sectionHandle` string and no `handle`) is kept verbatim, in place;
   - any other unmatched item is kept the way `reconcileSections()` keeps an unmatched section when `preserveLostValues` is true (a lost-value stub), sharing that code rather than copying it.
   Keep the order of items. Decide and record what happens when `preserveLostValues` is false (content editing), and check every caller of `reconcileFields()` / `reconcileSections()` so that content editing does not regress (a content children field's items always have a `handle`).
4. **Client, the rest of the pre-mount path.** `migrateAfterReconcile()` and `migrateFieldsLevel()` (`src/lib/migrations/`) walk the same tree. Confirm with the probe that neither drops a handle-reference item or a stub; fix at the same boundary if one does.
5. **UI.** A kept handle-reference item and a nested stub must not crash or blank the field cards (`src/components/fields/ChildrenField.tsx`, `src/hooks/useChildrenFieldValue.ts`, the component list). Record what the author sees for each: whether a form-less field shows any card or Inactive Fields entry, and whether a handle-reference child shows. Keeping the data is required; a new UI for authoring these items is out of scope.
6. **Leak direction.** No `_id`, `id`, `sectionHandle` (outside a children item's own save shape), `lostValues`, `__kind`, `_inline`, `$sekWrapper`, editor form handle or dotted key reaches the YAML at any depth.
7. **Precedence** (pds-4.5-2's rule, unchanged): a key the transform writes wins over a same-named orphan.

## Probe domain (template Rec 1: both directions, every payload shape, every depth, every entry class, real client code)

Produce every mounted payload with the **real client code**, not a hand-written split. From the session scratchpad, import `src/lib/sectionsDataLayer.ts`, `src/lib/migrations/runner.ts` and `src/lib/migrations/migrateSections.ts` with `jiti` (`createJiti(import.meta.url, {alias: {'@': '/data/projects/wp-component-editor/src'}})`), feed them `AdminPages::renderEditPage()`'s `data-config`, the `sek_config_data` initial value and `data-field-types` (rendered in the free php-cli container with `wp eval-file` and the fully qualified `\SEK\AdminPages` / `\SEK\ConfigFileManager`), run `main.tsx`'s pre-mount sequence, and serialise with HiddenInput's rule (the `$sekWrapper` wrapper when top-level `lostValues` exist, flat values otherwise). "Unmounted" posts PHP's initial value as is. Save through the real `\SEK\ConfigFormHandler::handleSubmission()` (valid nonce, admin user, `terminate()` overridden) on a throwaway `/tmp` theme dir in the container that you remove afterwards, read the file back with `readFile()`, and compare `yaml.safe_load(seed) == yaml.safe_load(saved)`. The re-review's scripts (`reviews/phase-4.5-re-review.md` Appendix A.1) are the model. Use `$GLOBALS` or parameters inside `eval-file` scripts (`config/commands.json` → `wp-eval-bootstrap-globals`).

**Dimensions:**

- **Entry class:** (F) form-less type: `auto-uuid`, `migration-path`, `section-picker` (with `sections: [sek-hero]`), and `global-section` on the free site without premium; (R) a children field with handle-reference `sections: [sek-hero]`; (M) a children field mixing a handle reference and an inline section; (K) control: a form-matched field carrying `x_s: keep` and `x_m: {owner: tom}` (pds-4.5-2's class, must not regress).
- **Depth:** top-level field; repeater → field; tabs → tab → field; children inline section → field.
- **Shape:** wrapped (add a top-level `x_top: keep` so HiddenInput posts the wrapper); flat mounted; flat unmounted.
- **Editor:** section (`sek-hero.yaml` or `sek-feature-highlights.yaml` copy); post type (`page.yaml` copy).

| # | Class | Depth | Shapes × editors | Expect today | Expect after |
|---|---|---|---|---|---|
| C1 | F (each type) | top-level | all | mounted: `handle` = type name, `type` (and section-picker `sections`) deleted; unmounted parse-equal | parse-equal everywhere |
| C2 | R | top-level | all | mounted: `sections` deleted | parse-equal |
| C3 | F (`auto-uuid` at least; all four if cheap) | repeater → field, tabs → tab → field, children inline → field | all | mounted: the whole nested field deleted (task-creation trace) | parse-equal |
| C4 | R and M | inside a repeater, and inside a children inline section's fields | all | mounted: `sections` (the handle refs) deleted | parse-equal, item order kept |
| C5 | K | every depth | all | parse-equal (pds-4.5-2) | still parse-equal (no regression) |
| L1 | leak | every cell above | all | none | none: scan the saved YAML for `_id`, `id`, `sectionHandle` outside a children item's save shape, `lostValues`, `__kind`, `_inline`, `$sekWrapper`, `showWhenField`, `showWhenValue`, `adornmentPre*`/`adornmentPost*`, `minLengthValue`, `maxLengthValue`, `childrenSections` and any dotted key |
| L2 | stub carrying editor values | top-level and nested | wrapped and flat | n/a | a form-less field seeded with `showWhen`, `validation` and an `adornment` (the stub's `lostValues` then hold `showWhenField`, `showWhenValue`, a `__kind: tabs` adornment and validation rows) is written back in YAML shape (`showWhen: {field, value}`, `adornment: {pre, post}`, `validation` rules), with no handle leaking |
| R1 | corpus | all | `configToEditor()` → `editorToConfig()` | `equal=45 differ=0` | still `equal=45 differ=0` (the 45-file list in `reviews/phase-4.5-re-review.md` Appendix A.4) |

Record each cell's input and output before any edit, and again after the fix, as an appendix table in the handoff (class × depth × shape × editor), as the re-review did.

**Guards that skip a class are blind there.** The schema guard (`test_every_schema_valid_field_key_survives_the_save_with_and_without_a_form_input`) runs the reconciled round trip only `if (isset($forms[$formType]))`, and samples a children field's `sections` only with an inline section. The PHP mirror of the client (`tests/Support/EmulatesFieldEntryReconcile.php`) asserts loudly on a form-less entry instead of producing a stub, and drops unmatched children items. Both must cover the two classes after this task (see the generator prompt's Step 2).

## Docs

`docs-site/src/content/docs/defining-sections/config-editor.mdx` (nested repo) states what Save Config keeps at top level and at field level, including the field-level exception list the pds-4.5-re-review review-fix extended (marker names, `{}` written back as `[]`). It says nothing about form-less types or handle-reference children, because both were silently broken. After the fix, check every claim on that page against your probe and add one sentence only if the behaviour the author sees needs saying (for example, that a field whose type has no editor form is kept unchanged but is not shown as a card, if that is what the UI does). Run the four docs gates from `docs-site/` if you edit it.

## Files to examine

Plugin paths are under `site/web/app/plugins/section-editor-kit/`:

- `includes/ConfigTransformer.php`: `transformFieldsToConfig()`, `transformFieldEntryToConfig()` (the flat fallback), `writeBackEntryOrphans()`, `isPreservableEntryKey()`, `buildNestedFieldsForConfig()` (cases `sections`/`section-picker` and `children`, shape (a) and (b)), `transformFieldsToEditor()`, `unflattenTypeOptionsToEditor()` (cases `section-picker`, `children`).
- `includes/ConfigFormHandler.php` (`handleSubmission()`), `includes/AdminPages.php` (`renderEditPage()`, `data-field-types`).
- `configs/field-types/*.yaml` (which types have forms; `children.yaml`'s `childrenSections`, `repeater.yaml`/`tabs.yaml` nested `fields` with `sections: "fieldTypes"`), the premium plugin's `configs/field-types/global-section.yaml`.
- `schemas/section.schema.json` (`SectionConfigField` variants for `auto-uuid`, `migration-path`, `section-picker`, `global-section`, `children`).
- `tests/ConfigTransformerTest.php` (the schema guard, `sampleFieldProperty()`), `tests/ConfigFormHandlerTest.php` (the real-YAML round trip with rendered `data-field-types`), `tests/Support/EmulatesFieldEntryReconcile.php`.
- Monorepo: `src/lib/sectionsDataLayer.ts` (`reconcileSections()`, `flattenSectionToLostValues()`, `reconcileSection()`, `reconcileFields()` children branch), `src/lib/sectionLists.ts` (`resolveSections()`), `src/lib/migrations/runner.ts`, `src/lib/migrations/migrateSections.ts`, `src/main.tsx` (pre-mount sequence), `src/components/HiddenInput.tsx`, `src/components/fields/ChildrenField.tsx`, `src/hooks/useChildrenFieldValue.ts`, and their tests (`src/lib/sectionsDataLayer.test.ts`, `src/components/HiddenInput.test.tsx`, `src/components/fields/ChildrenField.test.tsx`, `src/test/testUtils.ts` `CONFIG_EDITOR_FIELD_TYPES`).

## Patterns to follow

- `templates/generator/general.md` (including its new bullet: run `npm run type-check` right after writing a `.ts`/`.tsx` test).
- pds-4.5-2's fix as the model: one boundary, stated precedence, explicit editor-only exclusion set, schema-driven guards, tests that fail without the fix, a reversion proof (`tasks/pds-4.5-2/handoffs/generator-result-1.md`).
- Lessons `lossless-transform-boundaries-pass-unknown-keys-through` (weight 3, with the entry-class clause), `refactors-replace`, `fixture-isolation-for-round-trip-tests`, `playwright-concurrent-dispatch-shared-docker-race`, `test-failures-never-out-of-scope`, `capture-evidence-verified-not-re-run-for-asset-gates` (hash-compare before and after captures).
- The live save check reuses pds-4-3's state bracket as pds-4.5-1 and pds-4.5-2 ran it, including `wp option delete sek_starter_install` after Remove demo install.

## Out of scope

- pds-4.5-1's top-level behaviour and pds-4.5-2's field-level orphan rule (do not change them, except where a shared helper is the natural home).
- The field-level sub-object keys and form-handle-named or dotted keys (`[pds-4.5-2 → pds-review-full]`, stated in the docs).
- The Inactive Fields panel copy and the `_inline` marker shown under Inactive Fields (maker labelling matters).
- An authoring UI for form-less types or handle-reference children (only keeping the data is required).
- The premium global-section editor's own REST routes, `readme.txt`, `wporg-assets/`.
