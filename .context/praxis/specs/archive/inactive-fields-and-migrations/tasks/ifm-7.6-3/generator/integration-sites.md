# Integration sites — ifm-7.6-3

## Files this task touches

**Parity fixture**:
- `tests/fixtures/migrations/parity-cases.json` — host path, canonical source. Append new cases at end of `cases[]`.
- The PHP-side mount path `/var/www/tests-fixtures/migrations/parity-cases.json` should auto-update via the docker bind mount. Verify with `docker exec wce_premium_php_cli cat /var/www/tests-fixtures/migrations/parity-cases.json | head -5` after your edit (the `_meta` block should match host).

**Test consumers**:
- `src/lib/migrations/runner.test.ts` — Vitest consumer. Re-verify the loop structure at runtime; if it doesn't auto-discover new cases, extend.
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` — PHPUnit consumer via `@dataProvider`. Auto-discovers via the provider — verify with `--testdox` after running.

**Possible runtime-fix sites (only if outcome B or C)**:
- `src/lib/migrations/runner.ts` — TS path-traversal helpers (`getNestedAtPath`, `setNestedAtPath`, `deleteNestedAtPath`, `resolveFieldConfig`)
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — PHP equivalents (`pathExists`, `getAtPath`, `setAtPath`, `removeAtPath`)

**Playwright spec(s)** — choose ONE of:
- **Single consolidated premium spec**: `tests/e2e/premium/migrations-content-type-tabs.spec.ts` — exercises mass-migration REST against a tabs-shaped post type fixture; can layer the React-reconcile assertion in a `test.describe('via React reconcile', ...)` block alongside `test.describe('via mass-migration REST', ...)` if the free site is reachable
- **Two specs**: `tests/e2e/free/migrations-content-type-tabs.spec.ts` (React reconcile) + `tests/e2e/premium/migrations-content-type-tabs.spec.ts` (mass-migration) — cleaner separation; more files

Document choice + rationale in handoff.

**Fixture additions**:
- `tests/e2e/fixtures/post-types/wce_e2e_test_tabs.yaml` (new) — a fresh post type with `tabs` field at the top level. Avoid mutating `wce_e2e_test.yaml` (consumed by 3+ specs) or `wce_descent_test.yaml` (consumed by `migrations-recursive-descent.spec.ts`).
- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — register the new post type (additive). Canonical shape with `exclude_from_search: false` for `get_posts()` discovery (per ifm-7.5-e2e-1 deviation):

  ```php
  register_post_type('wce_e2e_test_tabs', [
      'label'                => 'WCE E2E Test (Tabs)',
      'public'               => false,
      'exclude_from_search'  => false,
      'show_ui'              => true,
      'show_in_menu'         => false,
      'show_in_rest'         => true,
      'supports'             => ['title', 'editor', 'custom-fields'],
  ]);
  ```

## Files NOT to touch

- The 16 existing cases in `parity-cases.json` — load-bearing regression coverage. Add new cases at end of array; do not modify existing.
- `src/lib/migrations/migrateSections.ts` — section-descent walker; not involved in content-type-level traversal
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` — same
- Other Playwright specs — adjacent references only; do not modify

## Helpers to reuse

- `parseHiddenInputWrapper(raw)` — inline-copy from `tests/e2e/premium/migrations-recursive-descent.spec.ts:55-75`
- Seed-and-cleanup pattern from `tests/e2e/free/migrations-per-page.spec.ts`
- Layer 1 + Layer 2 assertion pattern from `tests/e2e/premium/migrations-recursive-descent.spec.ts`

## Bundle / Docker preconditions

- Bundle rebuild required between any `.ts`/`.tsx` source edit and Playwright dispatch (lesson weight 5)
- Docker preflight (`make up && make isAccessible`) runs before `php-test` and Playwright (evaluator handles this)
- If outcome B or C surfaces a runner fix, the build runs as part of the fix-and-rebuild cycle

## Cross-source byte-identical-copy obligation

The canonical parity fixture is at the host path `tests/fixtures/migrations/parity-cases.json`. The PHP runner reads from the container bind mount `/var/www/tests-fixtures/migrations/parity-cases.json`. The Docker bind mount should propagate edits automatically — but verify after your edit with:

```bash
docker exec wce_premium_php_cli cat /var/www/tests-fixtures/migrations/parity-cases.json | sha256sum
sha256sum tests/fixtures/migrations/parity-cases.json
```

The two checksums must match. If they don't, the bind mount is stale or wrong — the PHPUnit test will run against the old fixture and produce a misleading result.

Reference: ifm-5-2 deviation #1 documented an early divergence where the fixture was duplicated rather than mounted; that was resolved by adding the bind mount. Re-verify the mount is still in place via the checksum check.
