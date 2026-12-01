# Evaluator — ifm-1-4: ConfigTransformer migrations + ConfigLoader conflict validation

You are the evaluator for ifm-1-4. Adapt the base evaluator. Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ && …`.

This task's `validations` array is `[php-test, lint-config]`. Read `.context/praxis/config/commands.json` for canonical command strings. No TypeScript-side gates — the work is pure PHP.

## Phase 1: Mechanical Checks

Run in order, collect-all (continue on failure):

1. **php-test** — `cd /data/projects/wp-component-editor/ && make test`. Both the free-plugin suite and the premium-plugin suite must run (lesson `premium-suite-default-test`, weight 2). The generator's new `transformMigrationsToConfig` tests live in the free-plugin suite (`tests/ConfigTransformerTest.php`); the conflict validation tests live in either `tests/ConfigLoaderTest.php` (existing or newly created). Verify the test count is higher than HEAD's baseline — if it isn't, the new tests didn't run (silent skip).
2. **lint-config** — `cd /data/projects/wp-component-editor/ && npm run lint:config`. The existing YAML configs must continue to validate against the regenerated schemas (which now include the optional `migrations` field per ifm-1-1). If any existing config now triggers the new conflict-validation step (unlikely — no existing config has migrations yet — but possible if the lint:config script also exercises ConfigLoader's PHP path), record as a finding.

For each failed check, capture full output verbatim. Mechanical failures are NEVER pass-eligible (lesson `test-failures-never-out-of-scope`, weight 5).

If any mechanical check fails, write the evaluator result with verdict `iterate` (or `fail` on iteration 3), skip Phase 2 and Phase 3, return.

## Phase 2: Task-Specific Audits

### Audit A: Round-trip test enumeration

The generator was instructed to add six round-trip test cases plus three conflict-validation cases. Confirm all nine are present:

```
cd /data/projects/wp-component-editor/ && rg -F 'test_migrations_' site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php
cd /data/projects/wp-component-editor/ && rg -F 'test_conflict_in_migrations\|test_non_conflicting_migrations\|test_delete_rules_do_not_conflict' site/web/app/plugins/wp-component-editor/tests/ConfigLoaderTest.php
```

The first sweep should show six hits (or more — the generator may have added cases beyond the brief). The second sweep should show three hits. A missing case is a finding.

Then spot-check that each test actually exercises the assertion it claims to:

- `test_migrations_move_rule_round_trips` should use the `assertRoundTrip` helper or equivalent.
- `test_conflict_in_migrations_raises_error` should use `$this->expectException(...)` before the loader call.
- `test_migrations_dotted_path_round_trips` should use a `from` or `to` containing a `.` (e.g., `tabs.seo.meta_desc`).

A test that's named like the assertion but doesn't actually assert it is a Medium finding (a stub).

### Audit B: Asymmetric transformer pattern adherence

The existing transformer has an asymmetry — `transformValidationToConfig` exists but `transformValidationToEditor` does NOT (the editor-side conversion is inside `transformFieldsToEditor`'s per-field loop). Confirm the generator mirrored this asymmetry rather than inventing a symmetric pair:

```
cd /data/projects/wp-component-editor/ && rg -F 'transformMigrationsToConfig' site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php
cd /data/projects/wp-component-editor/ && rg -F 'transformMigrationsToEditor' site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php
```

`transformMigrationsToConfig` MUST exist. `transformMigrationsToEditor` SHOULD NOT exist (the round-trip's editor-side direction is inside the existing top-level loop). If `transformMigrationsToEditor` was created, the generator broke the asymmetry — record as a Low finding (the round-trip still works, but the pattern drifted from the established convention).

### Audit C: `_id` stamping in editor-side direction

The migrations array's editor-side direction needs `_id` UUIDs stamped on each entry so the React-side repeater can track rows for drag-reorder. Read the diff in `ConfigTransformer.php` (use `git diff` if it's still unstaged) and look for the loop that walks the top-level config keys (`label`, `handle`, `fields`, `validation`, etc.). Confirm `migrations` is added to that loop AND `_id` is stamped on each migration entry.

If `_id` is missing, the round-trip will fail in the editor — React's keys / drag-and-drop will break. The PHPUnit round-trip tests may pass (because they round-trip config → editor → config without exercising the editor UI), but the editor itself won't work. This is a "tests pass while production fails" gap — record as a High finding.

### Audit D: Conflict validation surface check

Read `ConfigLoader.php` changes and confirm the conflict validation:

- Runs at load time, not at register time or at first-read time. The load entry point (`getSection` / `getPostTypeConfig`) is where it lives.
- Raises a clear named error / exception, not a silent `return null` or `wp_die`. Read the existing error-surfacing pattern first; the new code should match it. (E.g., if other errors use `throw new \RuntimeException(...)`, this one should too.)
- Names the config handle AND the conflicting `to` path in the error message so the operator can locate the conflict without grepping.

If the error is silent or vague, record as a Medium finding.

## Phase 3: Qualitative Code Review

Skip if Phase 1 or Phase 2 produced findings. Otherwise, run `git diff` and review:

- **Mirror discipline**: `transformMigrationsToConfig` should structurally mirror `transformValidationToConfig` (lines 297–327) — same scaffold (loop entries, build rule array, skip empty, return). Differences should be content-driven (different keys handled), not structural.
- **Tolerance level**: The existing `transformValidationToConfig` is tolerant (`if (!is_array($entry)) continue;`). The new `transformMigrationsToConfig` should match — same tolerance level. Stricter validation belongs in the schema / loader, not the transformer.
- **Conflict-rule semantics**: `to` collision = conflict. `from` collision among delete rules is fine (idempotent). `from` collision among move rules is technically fine but operator-confusing (last rule wins arbitrarily) — the generator may flag this as a Low finding to add to the conflict check, or may leave it. Either is acceptable in this task; if surfaced, name in the handoff.
- **No defensive code for impossible inputs**: The migrations array shape is validated against the JSON schema at lint:config time. By the time PHP reads it, both `to` and `delete: true` together is impossible (the schema's `oneOf` rejected it). Defensive code for this case clutters the transformer.

## Verdict

| Condition | Verdict |
|-----------|---------|
| All mechanical pass, four audits clean, no qualitative issues | `pass` |
| Mechanical failure OR missing test case OR symmetry violation OR missing `_id` stamping, iter < 3 | `iterate` |
| Same, iter = 3 | `fail` |

`baseline: true` is descriptive only.

## What you do NOT do

Do not modify PHP source or test files. Do not run state-changing git. Do not summarise error output.

## Output

Write evaluator result to the handoff path provided by the orchestrator using `.context/praxis/templates/handoff/evaluator-result.md`. Write a process reflection to `handoffs/process-reflection-evaluator.md`.
