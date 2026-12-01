# Integration sites — ifm-7.6-1

## Files this task touches

**Playwright spec** — choose ONE of:

- **Extend existing**: `tests/e2e/premium/mass-migration-admin.spec.ts` — add a new `test.describe('content-type scope', ...)` block. This is the canonical location; mass-migration-admin is where mass-migration assertions live by convention.
- **New spec file**: `tests/e2e/premium/mass-migration-content-type-scope.spec.ts` — only if the existing spec is unwieldy (1074 lines at task-creation time) and the new assertions would be cleaner in isolation. Either choice is acceptable; explain rationale in the handoff.

**Playwright fixture** — `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`. Augment with a new rule if needed. Do NOT remove or modify the existing two rules (`ifm_migrate_ok → newHandle`, `ifm_migrate_fail → nonexistent_path`) — they're load-bearing for `tests/e2e/free/migrations-per-page.spec.ts`. If you augment, the additive shape is:

```yaml
migrations:
  - from: ifm_migrate_ok
    to: newHandle
  # existing — DO NOT REMOVE
  - from: ifm_migrate_fail
    to: nonexistent_path
  # existing — DO NOT REMOVE
  - from: ifm_mass_migrate_ok
    to: newHandle
  # added by ifm-7.6-1 — task-scoped key
```

If you need a separate destination field for the mass-migration test (to keep React-reconcile and mass-migration assertions independent), add a top-level `newMassHandle` text field next to `newHandle` and target it from the new rule. The fixture is shared so the touch-discipline is "additive only".

**PHPUnit class** — `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`. Add one (or two) test methods covering content-type scope preview + apply for top-level fields:

- `test_preview_content_type_scope_enumerates_top_level_field_migration` — preview-side assertion
- `test_apply_content_type_scope_persists_top_level_field_migration` (optional, only if the apply handler is live-write) — apply-side assertion

The test class already uses `remove_all_actions('rest_api_init')` + fresh `WP_REST_Server` setup per ifm-6-1 deviation #1. Mirror that pattern.

**mu-plugin** — `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. The `wce_e2e_test` post type is ALREADY registered there. No mu-plugin changes needed for ifm-7.6-1 unless you discover the registration is missing a flag like `exclude_from_search: false` that you need (ifm-7.5-e2e-1 had to add that for `wce_descent_test`).

## Files NOT to touch

- `src/lib/migrations/*` — runner code is frozen; ifm-7.6-1 is test-only unless you find a production bug
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — same
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` — section-scope only; not relevant here
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — only touch if a runtime bug is discovered; if so, the fix is in scope (per `test-failures-never-out-of-scope`, weight 5) AND the assertion stays
- `tests/e2e/free/migrations-per-page.spec.ts` — do NOT modify; mass-migration spec lives in `tests/e2e/premium/`
- `tests/e2e/premium/migrations-recursive-descent.spec.ts` — adjacent reference; reuse helpers but do not modify

## Helpers to reuse (canonical sources)

- `parseHiddenInputWrapper(raw)` — copy verbatim from `tests/e2e/premium/migrations-recursive-descent.spec.ts:55-75`. Canonical Layer 2 helper for wrapper-shape discrimination.
- WP-CLI seed-and-cleanup pattern — see `tests/e2e/free/migrations-per-page.spec.ts` `seedTestPost()` / `afterEach` pattern.
- Nonce read — for the bare admin page context, use `wcpMassMigration.nonce`; for the post-edit screen context, use `wpApiSettings.nonce`. The mass-migration page is bare admin → use `wcpMassMigration.nonce`.

Choose inline-copy over a shared helper module per integration-sites.md decision (b) from ifm-7.5-e2e-1 — cross-spec refactor is out of scope for this task.

## Bundle rebuild precondition

The evaluator's Phase 2 pre-dispatch checks include bundle freshness verification. If you edit any `.ts`/`.tsx` source in `src/` (you should not need to, but if a bug forces it), run `npm run build:premium` before declaring the generator step complete. Stale dist is indistinguishable from broken source in browser tests.

## Cross-task hand-off note

ifm-7.6-2 (next task in this phase) will add the parallel coverage for section-level fields via React reconcile (the symmetric bottom-left cell of the matrix). Both tasks extend the same fixture file. ifm-7.6-1's additive-only discipline keeps the fixture stable for ifm-7.6-2's read.
