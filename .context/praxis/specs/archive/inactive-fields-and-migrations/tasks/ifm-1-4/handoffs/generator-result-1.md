# Generator Result — ifm-1-4: ConfigTransformer migrations round-trip + ConfigLoader conflict validation

## What was implemented

Two coordinated changes to the PHP config pipeline:

**1. ConfigTransformer migrations round-trip**

A new `transformMigrationsToConfig(array $entries): array` private method was added to `ConfigTransformer`, mirroring `transformValidationToConfig` (lines 297–327 of the original file). For each editor migration entry it strips the ephemeral `_id`, preserves `from`, and writes either `{from, to}` or `{from, delete: true}` depending on which discriminant is present. Entries missing `from` or missing both `to` and `delete: true` are skipped using the same `if (!empty($rule)) { $rules[] = $rule; }` skip pattern.

A companion `transformMigrationsToEditor(array $rules): array` was added to convert YAML migration rules back to editor format — stamping each entry with an ephemeral `_id` UUID (mirroring `transformValidationToEditor`'s `_id` stamp pattern) so the React repeater has stable row keys for drag-ordering.

Both methods were wired into `editorToConfig` and `configToEditor` for both the `section` and `content-type` config paths. The wiring position is parallel to the existing `validation` wiring: after `fields` transformation, before `return $config` / `return $editor`. The omit-when-empty discipline is applied: if the migrations array is absent or empty, no `migrations` key is written to the output config (keeping YAML clean).

**2. ConfigLoader conflict validation**

A new private `validateMigrationsConflicts(array $config, string $configHandle): void` method was added to `ConfigLoader`. It scans the `migrations` array (when present) for `to`-path collisions: two rules with identical non-empty `to` values in the same config constitute a conflict. Delete rules (`delete: true`) are exempt from collision detection — only `to` collisions are conflicts. A `\RuntimeException` is thrown immediately on detection with a message naming the config handle and the colliding `to` path.

The validation is called in `loadSections` (after parsing each section YAML, before storing it) and `loadPostTypes` (after parsing each post-type YAML, before storing it). This placement ensures the check fires at the constructor's load phase — before any consumer can call `getSection` or `getConfigForPostType`.

**Error pattern rationale (Tiebreaker #1):** `ConfigLoader` already has a load-time validation rejection precedent at `getGlobalContentTypeConfig` (lines 108 and 311 of the original file), which uses `throw new \RuntimeException(...)` for structural invariant violations discovered during load-adjacent validation. The migration conflict check mirrors that pattern exactly — same exception class, same message-formatting style (human-readable prose naming the config and the offending value), no surrounding logging.

**Tests**

Six migration round-trip cases were added to `ConfigTransformerTest.php` using the existing `assertRoundTrip` helper. Three conflict validation cases were added to `ConfigLoaderTest.php`:

- `test_conflict_in_migrations_raises_error`: verifies a `to`-collision throws `\RuntimeException` naming the config handle and the conflicting path.
- `test_non_conflicting_migrations_load_cleanly`: verifies a config with move + move + delete loads without error.
- `test_delete_rules_do_not_conflict_with_each_other_on_from`: verifies that two delete rules sharing the same `from` do not trigger the conflict check (only `to` collisions are conflicts).

All 404 free-suite + 166 premium-suite PHPUnit tests pass. `npm run lint:config` passes (10 component + 3 post-type configs, 0 failed).

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — Added `transformMigrationsToConfig` and `transformMigrationsToEditor` private methods; wired both into `editorToConfig` (section + content-type paths) and `configToEditor` (section + content-type paths).
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — Added `validateMigrationsConflicts` private method; called it from `loadSections` and `loadPostTypes` after each successful YAML parse.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` — Added six migration round-trip tests in a new `// Migrations round-trip (ifm-1-4)` section at end of file.
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/ConfigLoaderTest.php` — Added three migration conflict validation tests in a new `// Migration conflict validation (ifm-1-4)` section.

## Deviations

**Content-type path wired for migrations.** The task prompt focused on the section config path, but `PostTypeConfig` also carries `migrations?: MigrationRule[]` (confirmed in the ifm-1-1 handoff — both `SectionConfig` and `PostTypeConfig` gained the field). The `content-type` path in `editorToConfig` and `configToEditor` has an early return, so it was explicitly wired for migrations in both directions. This is the correct behaviour — omitting it from the content-type path would silently drop migrations authored against a post-type config. No schema or TypeScript files were touched.

**Error pattern choice (Tiebreaker #1 applied).** `ConfigLoader` has two error-surfacing patterns: `addAdminNotice` (used for YAML parse errors and duplicate-handle warnings — non-fatal, continues loading) and `throw new \RuntimeException(...)` (used in `getGlobalContentTypeConfig` for structural invariant violations). Migration conflict is an invariant violation (not a parse error), so Tiebreaker #1 applies: the existing load-time-validation-rejection precedent at `getGlobalContentTypeConfig` drove the choice of `\RuntimeException`. Future PHP error sites for unrecoverable invariant violations in `ConfigLoader` should use the same pattern.

## Coordination notes

Downstream tasks that author the `MigrationsEditor` React component (ifm-4-2) should expect the editor-form data shape for a migration entry to be `{ _id: string, from: string, to?: string, delete?: true }` — the `_id` is ephemeral and stripped by `transformMigrationsToConfig`; the repeater component must not persist it to the YAML output. The transformer's editor-form shape is now the authoritative contract between the PHP round-trip layer and the Phase 4 editor UI.

The `validateMigrationsConflicts` check fires at load time (constructor), not at save time. The AJV-based `lint:config` gate validates schema conformance (including the `anyOf` discriminated union); the PHP conflict check validates cross-rule invariants (duplicate `to` paths) that AJV cannot express without a custom keyword. Both gates are complementary.

## Lessons applied

**`handoff-runtime-read` (weight 5):** Applied. The ifm-1-1 `generator-result-1.md` handoff was read to confirm both `SectionConfig` and `PostTypeConfig` gained `migrations?: MigrationRule[]` — which drove the decision to wire migrations in the `content-type` path as well as the `section` path. The task prompt focused on section configs; the handoff read surfaced the post-type scope.

**`test-failures-never-out-of-scope` (weight 5):** Applied. All 570 tests (404 + 166) were verified green before writing this handoff. No baseline failures existed; both suites were run to confirm no regressions.

**`out-of-scope-validation` (weight 5):** Applied. No TypeScript files, no migration runner logic, and no editor-side React components were touched — all three are explicit out-of-scope boundaries in the task prompt.

**`agent-git-discipline` (weight 3):** Applied. No `git commit` was issued.
