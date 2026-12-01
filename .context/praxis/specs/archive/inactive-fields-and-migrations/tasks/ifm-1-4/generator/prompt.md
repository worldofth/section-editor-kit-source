# Generator — ifm-1-4: ConfigTransformer migrations round-trip + ConfigLoader conflict validation

You are a generator adding migrations-array round-trip support to `ConfigTransformer` (PHP) and a load-time conflict-validation step to `ConfigLoader` (PHP). Working directory: `/data/projects/wp-component-editor/`. Pure PHP work — no TypeScript, no React, no praxis-infra.

## What you are building

Two coordinated changes to the PHP config pipeline:

### 1. `ConfigTransformer` migrations round-trip

Today, `ConfigTransformer` round-trips the `validation:` array via the asymmetric pattern at `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` lines 297–327. Read that method (`transformValidationToConfig`) closely — it's the structural model to mirror, but note the asymmetry: there is **no** `transformValidationToEditor` method; the editor-side conversion is handled inside `transformFieldsToEditor`'s per-field loop, which stamps an ephemeral `_id` UUID on each validation entry so the React-side repeater can track rows. The class docstring at line 88 says: "Generated `_id` values are ephemeral … and are stripped again by editorToConfig() before saving."

Add migrations support mirroring this exact asymmetric shape:

- A new `transformMigrationsToConfig(array $entries): array` method, mirroring `transformValidationToConfig` (lines 297–327). For each migration entry:
  - Strip the `_id` (ephemeral, editor-only).
  - Preserve `from` (always present).
  - If `to` is present and non-empty, write a `{from, to}` shape.
  - If `delete: true` is present, write a `{from, delete: true}` shape.
  - The two shapes are mutually exclusive (per the spec's `MigrationRule` discriminated union from ifm-1-1). If an entry has both `to` and `delete`, the migrations-array schema's `oneOf` would have rejected it at lint-config time — so by the time `transformMigrationsToConfig` runs, the entry is already validated. Defensive code is fine but not required; mirror the existing transformer's tolerance level (it doesn't defensively reject bad input either).
  - Skip entries that have no `from`, or that have neither `to` nor `delete: true`. Mirror the existing transformer's `if (!empty($rule)) { $rules[] = $rule; }` skip pattern.
- Integrate the new method into the per-config dispatch in `editorToConfig` and `configToEditor`. Find where `transformValidationToConfig` is called and add a parallel `transformMigrationsToConfig` call for the `migrations` key. The pattern is symmetric: if `editorToConfig` reads `$editorData['migrations'] ?? []` and the array is non-empty, transform it to the config-form and write to `$config['migrations']`. If absent or empty, omit `migrations` from the output config (don't write `migrations: []` — keep YAML clean).
- The editor-side direction (config → editor): `transformFieldsToEditor` already stamps `_id` on each per-field validation entry. Find the top-level loop that walks the config's top-level keys (label, handle, fields, validation, etc.) and add `migrations` to the keys it round-trips. Stamping `_id` on each migration entry mirrors the validation pattern — every row in the editor's repeater needs a stable `_id` to be drag-orderable.

### 2. `ConfigLoader` conflict validation

`ConfigLoader.php` is currently a simple read/cache layer (lines 8–47 per the briefing). Add a conflict-validation step that fires when a config is loaded:

- For each config (section or post-type) being loaded, scan its `migrations` array (if present).
- Two rules where both have a non-empty `to` and the `to` paths are identical = conflict. (Two rules where both `delete: true` with the same `from` is *also* a conflict — but `from` collision is fine when one rule is a move and another is a delete that the move overrides.)
- The canonical conflict shape is: two rules in the same config where `migration[i].to === migration[j].to` and both are non-empty. Raise a clear, named error / exception with the config handle and the conflicting `to` path. The error should be loud enough that the operator sees it during dev — match the existing ConfigLoader's error-surfacing pattern (read the file and find how other errors surface, mirror that).
- Loading must NOT silently continue past a conflict; the config is rejected. Mirror whatever the existing code does for unrecoverable errors (probably `throw new \RuntimeException(...)` or `wp_die(...)` — read first, decide).

**Tiebreaker if ConfigLoader uses multiple error-surfacing patterns.** ConfigLoader may surface errors in more than one shape (e.g., some paths `wp_die`, some `throw new \RuntimeException(...)`, some `return null` with a `WP_Error` accumulator). Choose by this priority:

1. **If there is a "load-time validation rejection" precedent already** (any existing site where ConfigLoader rejects a malformed config at the same load step you're inserting into), mirror THAT precedent exactly — same exception class, same message-formatting style, same surrounding logging if any. This is the most specific match.
2. **Else if ConfigLoader has a consistent pattern for unrecoverable errors** (the same exception class / wp_die call used at every error site), use that pattern.
3. **Else (multiple patterns, no load-time-rejection precedent)**, default to `throw new \RuntimeException(...)` because it's the canonical PHP shape for unrecoverable invariant violations, it's catchable by PHPUnit's `$this->expectException(...)` without WordPress-test-harness contortions, and it's what `\WP_UnitTestCase` consumers expect for invariant tests.

Record the chosen pattern and the tiebreaker that drove the choice in your handoff's "Deviations" section (or under "Coordination notes" if no deviation is needed but the choice is non-obvious). Future PHP error sites added by Phase 4+ should follow this same precedent — making the choice auditable now reduces drift later.

### 3. Tests

PHPUnit coverage in two files. Both extend `\WP_UnitTestCase` and use `namespace WCE\Tests;` matching the existing convention (see `tests/ConfigTransformerTest.php` line 20).

**`tests/ConfigTransformerTest.php`** (extend the existing file):

Add round-trip cases mirroring the existing `assertRoundTrip` helper pattern (lines 38–44). The helper:

```php
private function assertRoundTrip(array $config, string $configType = 'section'): void
{
    $editorData     = $this->transformer->configToEditor($config, $configType);
    $configRestored = $this->transformer->editorToConfig($editorData, $configType);
    $this->assertEquals($config, $configRestored, 'Round-trip failed: …');
}
```

New test cases:

- `test_migrations_move_rule_round_trips`: a config with `migrations: [{from: 'heading', to: 'title'}]` round-trips losslessly.
- `test_migrations_delete_rule_round_trips`: a config with `migrations: [{from: 'old_subhead', delete: true}]` round-trips losslessly.
- `test_migrations_mixed_shapes_round_trip`: a config with both `{from, to}` and `{from, delete: true}` rules in the same array round-trips losslessly.
- `test_migrations_dotted_path_round_trips`: a config with `migrations: [{from: 'tabs.seo.meta_desc', to: 'tabs.seo.description'}]` round-trips losslessly (verifies the dotted-path source/destination format works through serialisation).
- `test_migrations_empty_array_omitted`: a config with `migrations: []` (empty) round-trips and the empty array is omitted in the YAML output. Or: when `migrations` key is absent in the input, it's absent in the output.
- `test_migrations_absent_round_trips`: a config with no `migrations` key round-trips and no `migrations` key appears in the output (no `migrations: []` insertion).

Add each test as `public function test_*(): void` matching the existing naming convention (e.g., line 83's `test_top_level_required_properties_round_trip`).

**`tests/ConfigLoaderTest.php`** (extend the existing file if present, else create):

- `test_conflict_in_migrations_raises_error`: a config with two migration rules whose `to` paths collide (e.g., `[{from: 'a', to: 'b'}, {from: 'c', to: 'b'}]`) is rejected at load time. Use `$this->expectException(\RuntimeException::class)` or whichever exception type matches the existing ConfigLoader's error-surfacing pattern.
- `test_non_conflicting_migrations_load_cleanly`: a config with multiple non-conflicting migration rules loads without error.
- `test_delete_rules_do_not_conflict_with_each_other_on_from`: two delete rules with the same `from` value do NOT conflict (they're idempotent deletions; only `to` collisions are conflicts).

## Predecessor output (ifm-1-1)

ifm-1-1 added `MigrationRule` and `migrations?: MigrationRule[]` to both `SectionConfig` and the post-type config interface in TypeScript, regenerated the JSON schemas, and added the handle-pattern constraint. None of these changes touch PHP directly — but the regenerated schemas (`site/web/app/plugins/wp-component-editor/schemas/component.schema.json` and `post-type.schema.json`) now include the `migrations` array shape with the `oneOf` discriminated union. Before editing:

- Read `tasks/ifm-1-1/handoffs/generator-result-*.md` (latest iteration) — confirm the schemas were regenerated and `migrations` is now in the schemas.
- Spot-check: `cd /data/projects/wp-component-editor/ && rg -F 'migrations' site/web/app/plugins/wp-component-editor/schemas/component.schema.json | head -20`. You should see hits.
- The PHP transformer doesn't validate against the JSON schemas itself — the AJV-based TS lint:config gate does. But the round-trip behaviour you're implementing must be schema-compatible: if your transformer drops a key the schema requires, or adds a key the schema rejects, the lint:config gate will fail.

## Lessons to apply

No lessons are explicitly prescribed for this task. Universal lessons (`test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `agent-git-discipline`) apply by default.

The `cross-source-schema-parity` lesson (weight 5) is logically relevant but reserved for Phase 5 where the shared `parity-cases.json` fixture is the canonical surface. Here, the PHP round-trip pattern is hand-derived from the TypeScript types via the JSON schemas — the parity surface is one level removed.

## Order of operations

1. Read `tasks/ifm-1-1/handoffs/generator-result-*.md` (latest iteration) — confirm the schemas were regenerated.
2. Read `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` end-to-end. Specifically: `editorToConfig` at line 36, `configToEditor` at line 94, `transformValidationToConfig` at lines 297–327, plus `transformFieldsToConfig` / `transformFieldsToEditor` to understand the per-field iteration loops and where `_id` stamping happens.
3. Read `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` end-to-end. Identify the load entry point (where `getSection` / `getPostTypeConfig` read from the underlying YAML cache) and where error-surfacing happens.
4. Read `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` for the `assertRoundTrip` helper and the existing test naming convention.
5. Confirm a `ConfigLoaderTest.php` exists (the briefing confirms `ConfigLoaderTest.php` is in `tests/`). Read it for the existing test patterns. If it doesn't exist, create it following the same `namespace WCE\Tests;` + `\WP_UnitTestCase` shape.
6. Implement `transformMigrationsToConfig` in `ConfigTransformer.php` (mirror `transformValidationToConfig`).
7. Wire `transformMigrationsToConfig` into `editorToConfig` and the config-to-editor direction (per the asymmetric pattern — find the loop, add the key).
8. Implement conflict validation in `ConfigLoader.php`.
9. Add the round-trip tests to `ConfigTransformerTest.php`.
10. Add the conflict-validation tests to `ConfigLoaderTest.php`.
11. Run `make test` and `npm run lint:config` locally to verify both green before handing off.

## Boundaries

- **Do not** touch TypeScript files. The TS-side `MigrationRule` and schemas are ifm-1-1's deliverable; consume them, don't re-author them.
- **Do not** add a `MigrationRule` PHP class. PHP migration rules are associative arrays (`['from' => ..., 'to' => ...]`) — match the existing PHP convention for validation rules.
- **Do not** invent a new error-surfacing pattern in `ConfigLoader`. Read the file, find how existing errors surface, mirror the pattern.
- **Do not** implement the migration runner. Phase 5 (ifm-5-2) owns that. The conflict validation here is a load-time check, not a runtime transform.
- **Do not** add an editor-side surface. Phase 4 (ifm-4-2) owns the `MigrationsEditor` React component. The transformer must round-trip correctly; the editor that consumes the transformer's editor-form output comes later.

## Output format

Write your generator-result handoff at `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`:

- **What was implemented** — describe the two coordinated changes (transformer round-trip + loader conflict validation) and how each mirrors an existing pattern.
- **Files changed** — `ConfigTransformer.php`, `ConfigLoader.php`, `ConfigTransformerTest.php`, possibly `ConfigLoaderTest.php`.
- **Deviations** — say "None" if you followed the plan. If the existing ConfigLoader error-surfacing pattern turned out to be exotic (e.g., uses a custom logger), note your decision in the rationale.
- **Lessons applied** — none prescribed; mention `handoff-runtime-read` if line-number reconciliation was needed against ifm-1-1's output.

Write a process reflection to `handoffs/process-reflection-generator.md` after the handoff.

Working directory for every command: `/data/projects/wp-component-editor/`. No commits.
