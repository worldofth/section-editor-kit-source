# pds-4.5-1 — Config editor save preserves every top-level key it has no field for

**Source:** pds-4-review review-fix (`tasks/pds-4-review/handoffs/review-fix-result-1.md`, § New observation). This is not a numbered review finding. The review-fix found the defect while fixing M2(d), and the maker scheduled it at the second human-decision gate (`tasks/pds-4-review/handoffs/human-decision-result-2.md`):

> New defect: **fix now, before Phase 5**, via review-fix's Task Creation Path as fractional **Phase 4.5** (`pds-4.5-1` fix + `pds-4.5-review`), mirroring the Phase 1.5 / 2.5 precedent. pds-5-1 must depend on `pds-4.5-review`.

Maker's words (verbatim): "yes".

## The defect (data loss in the shipped free plugin)

A section config (or post-type config) that carries a top-level key the config editor has no field for loses data when it is saved from the config editor. The editor drops **every** value, not only the orphaned key.

The chain, as traced by the review-fix:

1. `AdminPages.php` renders the config editor with a fixed inline field list. For a section, after pds-4-review these are `label`, `handle`, `templatePath`, `category`, `icon`, `description`, `_filePath`, `content` (the Fields list) and `migrations`. `ConfigTransformer::configToEditor()` emits every top-level scalar it knows (`label`, `handle`, `templatePath`, `category`, `icon`, `image`, `description`), and the YAML may hold keys outside that set.
2. On mount, `src/main.tsx` reconciles the parsed values against the field list (`reconcileValues`). Every top-level key without a field becomes a top-level `lostValues` entry, shown as an "Inactive Fields" badge.
3. `src/components/HiddenInput.tsx` serialises the wrapper shape `{ "$sekWrapper": true, "values": …, "lostValues": … }` whenever top-level `lostValues` is non-empty. It serialises the flat shape otherwise.
4. `ConfigFormHandler::handleSubmission()` passes the decoded JSON straight to `ConfigTransformer::editorToConfig()`. That method reads top-level keys from a fixed whitelist and reads `content`/`fields` at the top level. It has no `$sekWrapper` unwrap, so it gets nothing.

Probe (free php-cli, `wp eval`):

```
editorToConfig(['$sekWrapper'=>true,'values'=>['label'=>'Hero','handle'=>'sek-hero','content'=>[]],'lostValues'=>['image'=>'x.png']],'section')
→ ['fields' => []]
```

The pds-4-review M2(d) Description field closed this for the two starter sections, whose only orphan was `description:`. The path is still open for:

- the schema-valid `image:` key (`schemas/section.schema.json` `SectionConfig.properties.image`), which `configToEditor()` emits but which has no section-editor field;
- any other key the editor has no field for: a key a later schema adds, a hand-written key, a typo;
- the post-type editor's equivalent path (same wrapper, same handler), which the task must check.

Even in the flat shape, `editorToConfig()`'s whitelist drops any top-level key it does not know.

## Required outcome (the maker's decision)

**The config editor's save preserves every top-level key it has no field for, verbatim, and never drops the fields or the known keys because an orphan exists.** That includes the valid `image:` key and any unknown key. Fix the root cause; a workaround beside it is not acceptable (lesson `refactors-replace`). In particular:

- The save path must understand the wrapper shape the editor really posts. The PHP side has to accept what `HiddenInput.tsx` emits, with `$sekWrapper` as the discriminator, in the same way `main.tsx` decodes it.
- Top-level `lostValues` from the editor are the YAML's own keys that the editor could not show. They go back into the written config unchanged. They are never discarded, and never moved under another key.
- The fields list, the migrations and every known top-level key survive a save whether or not orphans exist.
- Decide (and record why) whether `image` also gets a section-editor field. Adding the field is optional polish; preserving `image:` when there is no field is required either way.

## Files to examine

All plugin paths are under `site/web/app/plugins/section-editor-kit/`:

- `includes/ConfigFormHandler.php`
- `includes/ConfigTransformer.php`: `editorToConfig()`, `configToEditor()`, the top-level whitelists
- `includes/AdminPages.php`: the inline field lists for both editors, and the `sek_config_data` hidden input
- `includes/ConfigFileManager.php`: `writeFile()`, including any schema validation on write
- `schemas/section.schema.json` (`SectionConfig`, `additionalProperties: false`) and the post-type schema
- `tests/ConfigFormHandlerTest.php`, `tests/ConfigTransformerTest.php`, `tests/AdminPagesTest.php`

In the monorepo `src/`: `src/components/HiddenInput.tsx` (the wrapper emit), `src/main.tsx` (the wrapper decode), and `src/lib/sectionsDataLayer.ts` (`reconcileValues`).

## Patterns to follow

- `templates/generator/general.md`.
- Lessons `fixture-isolation-for-round-trip-tests` (live check on a throwaway theme), `refactors-replace`, `test-failures-never-out-of-scope` and `playwright-concurrent-dispatch-shared-docker-race`.
- The pds-4-3 / pds-4-review state bracket for the live check (`tasks/pds-4-3/handoffs/generator-result-2.md` § Capture log, and `tasks/pds-4-review/handoffs/review-fix-result-1.md` § Screenshot-4 capture log, including its note on what a Save does to Remove demo install).

## Out of scope

- The readme. No readme claim covers the config editor's save.
- `wporg-assets/`.
- The type-labelled collapsed field cards (a UX observation).
- Any premium-only editor. If the premium global-section editor shares the save path, the fix covers it, and the generator says so.
