# Predecessor output briefing — ifm-7.6-1

This briefing freezes the API surface ifm-7.6-1 will assert against. Read these notes, then **re-verify each named entity at runtime** before writing assertions — the `handoff-runtime-read` lesson (weight 5) applies. Line numbers below reflect task-creation-time state and may shift.

## ifm-6-1 — REST endpoints

**Routes registered** (file: `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`, all at namespace `wce/v1`):

- `GET /wce/v1/migrations/preview?section=<handle>` — enumerates affected published posts via `GlobalSectionsRepository::findAffectedPagesByHandle` (post-level index lookup, not section-level descent)
- `GET /wce/v1/migrations/preview?content-type=<handle>` — uses `get_posts(['post_type' => $type, ...])` since the indexer is section-scoped
- `POST /wce/v1/migrations/apply` — accepts `post_id`, `rule` (object with `from` + one of `to`/`delete`), `scope` (e.g., `"section:header-5"` or `"content-type:wce_e2e_test"`), optional `value_override`
- `POST /wce/v1/migrations/apply-all` — accepts `scope`; enumerates all affected posts, runs full migration rule set

**Auth**: all three routes require `current_user_can('manage_options')` + standard REST nonce (`X-WP-Nonce` header, value from `wpApiSettings.nonce` or `wcpMassMigration.nonce` depending on the page context).

**Response shapes**:

- Preview: `{ pending_changes: PendingChange[], failures: MigrationFailure[] }`
- Apply: `{ preview_only: true, post_id, transformed: { values, lostValues }, failures: MigrationFailure[] }` — ifm-6-1 deviation #3 documented that the live handler may be dry-run only via `preview_only: true`. Re-read the handler at runtime to confirm whether ifm-7.5-2 changed this for the content-type branch. If still preview_only, Layer 2 asserts `transformed.values` shape; if writes are live, Layer 2 asserts post meta directly.
- Apply-all: `{ preview_only: true, scope, processed, failed, results: [...] }`

**PendingChange shape** (TypeScript on REST consumer side, mirrored in PHP response): `{ postId: number, postTitle: string, editUrl: string, rule: MigrationRule, currentValue: unknown, proposedShape: 'move'|'delete'|..., pathFrom: string, pathTo?: string, sectionId?: string, templatePath?: string, proposedValues?: object }`. `pathTo` is omitted for delete rules (FR-11 + ifm-6-1 deviation #2 pinned this with `test_preview_delete_rule_omits_path_to`).

**Cross-plugin contract**: single `use WCE\ConfigLoader;` import in the premium `RestController.php`. No other `use WCE\` imports; zero `use WCEPro\` hits anywhere in the free plugin. The contract is direction-pinned: free → premium-imports-free, never the reverse.

## ifm-7.5-2 — PHP recursive section descent

**Files**:

- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` — shared descent helper. Public surface: `collectSectionInstances($data, $configFields, $scopeHandle)` returns `array` of section instances each with keys `id`, `handle`, `templatePath`, `values`, `lostValues`, `path` (breadcrumb for write-back). `writeSectionInstanceAtPath($data, $path, $instance)` mutates `$data` in-place.
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — `handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll` were rewritten for the **section-scope branch** to use `SectionDescent`. The content-type scope branch was NOT changed by ifm-7.5-2 (content-type fields are flat at `$data['values']`; no descent needed). ifm-7.6-1 is the spec coverage for the content-type-scope branch's existing top-level behaviour.

**Scope discriminator**: `parseScopeString($scope)` parses `"section:<handle>"` or `"content-type:<handle>"` into a `{type, handle}` pair. Mutual exclusion is enforced (both-present and neither-present rejected).

## ifm-3-1 / ifm-3-2 — Runner contract

**TS runner**: `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations, sectionPath?: Path): { values, lostValues, failures }` in `src/lib/migrations/runner.ts`. Pure function; no side effects.

**PHP runner**: `WCEPro\Migrations\Runner::migrateAfterReconcile($values, $lostValues, $fieldConfigs, $migrations): array` in `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`. Returns `['values' => ..., 'lostValues' => ..., 'failures' => [...]]`. Byte-identical output to the TS runner, pinned by `tests/fixtures/migrations/parity-cases.json` (16 cases).

**Top-level field migration semantics**: when the migration `{from: 'oldHandle', to: 'newHandle'}` is declared on a content-type config and `_wce_data['values']` has `oldHandle: "x"`, the runner moves it to `_wce_data['values']['newHandle']` and removes `oldHandle`. If `oldHandle` is only in `lostValues`, it's moved from there. Source-missing is a silent no-op (ifm-7.6-4's coverage cell — out of scope here).

## Existing top-level migration in fixtures

`tests/e2e/fixtures/post-types/wce_e2e_test.yaml` already declares two top-level field migrations:

```yaml
migrations:
  - from: ifm_migrate_ok
    to: newHandle
  - from: ifm_migrate_fail
    to: nonexistent_path
```

`newHandle` is declared as a top-level `text` field in the same yaml. **These rules are exercised by `tests/e2e/free/migrations-per-page.spec.ts` (React-reconcile coverage).** ifm-7.6-1 must NOT mutate them; declare new rules with distinct `from` keys if needed to avoid the React-reconcile spec consuming the seeded data unexpectedly.

## Section-scope coverage already in place

`tests/e2e/premium/migrations-recursive-descent.spec.ts` (from ifm-7.5-e2e-1) covers the section-scope mass-migration REST against the `wce_descent_test` post type with `page_tabs → content_tab → content → migrations-descent-section` topology. Test B exercises `GET /wce/v1/migrations/preview?section=migrations-descent-section`. ifm-7.6-1 is the parallel content-type-scope coverage; reuse helpers (`parseHiddenInputWrapper`, the WP-CLI seed pattern, the nonce read helper) where applicable.

## Bundle / Docker / nonce gotchas

- **Bundle rebuild**: `npm run build:premium` must run before any Playwright dispatch (`bundle-rebuild-precondition-for-typescript-regressions`, weight 5). If you add a helper to the spec that depends on a runtime symbol, it dispatches against the compiled bundle, not source.
- **Docker preflight**: the evaluator runs `make up && make isAccessible` before `php-test` and Playwright. The spec must not assume containers are pre-warm.
- **Nonce source**: bare admin pages (mass-migration admin) expose nonce via `wcpMassMigration.nonce` global, NOT `wpApiSettings.nonce` (which the post-edit screen exposes). For REST calls to `/wce/v1/migrations/preview` from a non-editor admin context, `wcpMassMigration.nonce` is the correct source. From the post-edit screen, `wpApiSettings.nonce`. See ifm-6-2 deviation #3.
- **Container name**: the wp-cli-capable container is `wce_${SITE}_php_cli` (NOT `_wp_cli`). Use `wce_premium_php_cli` for premium WP-CLI invocations. See `tests/e2e/premium/migrations-recursive-descent.spec.ts` `const DOCKER_PREMIUM_CLI = 'wce_premium_php_cli'`.
