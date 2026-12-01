# Generator — ifm-6-1: REST endpoints — preview / apply / apply-all with auth and PHPUnit coverage

You are a generator implementing four new REST API endpoints in the premium WordPress plugin's `wce/v1` namespace, plus the PHPUnit coverage that pins their behaviour. The endpoints expose the mass-migration preview and apply flow that drives Phase 6's admin page (ifm-6-2) and write strategy (ifm-6-3).

This task adapts `templates/generator/general.md` for PHP REST endpoint authoring + PHPUnit. You are NOT writing TypeScript, NOT touching React, NOT modifying the Runner class. The scope boundary at the apply / apply-all handlers is load-bearing: this task wires the handlers to call `Runner::migrateAfterReconcile`, but the actual write integration (wp_save_post_revision + update_post_meta + UsageIndexer::index_post) is ifm-6-3's deliverable.

## Context files (read these first)

1. `generator/predecessor-output.md` — verbatim quotes of the public API surfaces this task depends on: WCEPro\Migrations\Runner, WCE\ConfigLoader, GlobalSectionsRepository::findAffectedPagesByHandle, and the PendingChange[] response shape from spec.md FR-11.
2. `generator/integration-sites.md` — exact code conventions: where to register routes, the canonical permission_callback shape, args validation patterns, PHPUnit test patterns, the WP REST namespace constant, the constructor extension decision for ConfigLoader injection.

Then read the spec context and authoritative source files:

- `.context/praxis/specs/inactive-fields-and-migrations/spec.md` — particularly FR-10, FR-11 (REST endpoint contracts), FR-13 (write strategy — ifm-6-3's territory), and the "PendingChange" data model.
- `.context/praxis/specs/inactive-fields-and-migrations/project-plan.md` — Phase 6 section, particularly the ifm-6-1 task block.
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — the file you are extending; the existing rebuild and ranked-sections endpoints are the canonical pattern.
- `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php` — existing PHPUnit pattern for REST endpoint testing.
- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` — the runner you consume.

If the briefing in `generator/predecessor-output.md` says X but the source file says Y, the source file wins. Re-read the file at any point — the runtime read is authoritative.

## Working directory

All Bash commands MUST be prefixed with:

```
cd /data/projects/wp-component-editor/ && <command>
```

Each Bash invocation starts in the default directory; the `cd` prefix is required for EVERY command, not just the first.

## Predecessor output

ifm-5-2 produced `WCEPro\Migrations\Runner` — a single public method `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations): array{values, lostValues, failures}`. The class has no WordPress dependencies. The runner does NOT write; it only transforms. The predecessor's deviations included a fixture-duplication pattern for Docker container path access (the `__DIR__` + realpath() discipline) and a `pathExists` helper split — neither affects this task's authoring directly.

ifm-1-4 produced `ConfigLoader` migrations support — `assemblePostType()` copies the `migrations` key onto the resolved config (ConfigLoader.php line ~141-143). Read migration rules via `$config['migrations'] ?? []`. Conflict validation (`validateMigrationsConflicts()`) runs at load time; by the time a handler reads ConfigLoader, conflicts are already rejected.

Read the current state of `RestController.php`, `ConfigLoader.php`, and `Runner.php` before making changes — do not assume the predecessor-output briefing is byte-identical to current source. Cite `file:line` references in your generator-result handoff for the exact lines you read and modified.

## Deliverable

### 1. RestController.php — register four new routes

Add to the `register()` method (after the existing routes, before the global-sections gate). All four routes use the existing `self::NAMESPACE` constant (`wce/v1`).

**Route 1 — `GET /wce/v1/migrations/preview`** (handles both section AND content-type scope via mutually-exclusive args)

```php
register_rest_route(self::NAMESPACE, '/migrations/preview', [
    'methods'             => \WP_REST_Server::READABLE,
    'callback'            => [$this, 'handleMigrationsPreview'],
    'permission_callback' => function (\WP_REST_Request $_request): bool {
        // ⚠ MUST be manage_options — migrations write to post meta and bypass save_post.
        return current_user_can('manage_options');
    },
    'args' => [
        'section'      => ['required' => false, 'type' => 'string', 'sanitize_callback' => 'sanitize_text_field', 'validate_callback' => ...handle-pattern...],
        'content-type' => ['required' => false, 'type' => 'string', 'sanitize_callback' => 'sanitize_text_field', 'validate_callback' => ...handle-pattern...],
    ],
]);
```

The handler validates that exactly one of `section` / `content-type` is present; if both or neither, return `WP_Error` with `status: 400`.

**Route 2 — `POST /wce/v1/migrations/apply`**

```php
register_rest_route(self::NAMESPACE, '/migrations/apply', [
    'methods'             => \WP_REST_Server::CREATABLE,
    'callback'            => [$this, 'handleMigrationsApply'],
    'permission_callback' => /* manage_options */,
    'args' => [
        'post_id'        => ['required' => true, 'type' => 'integer', 'sanitize_callback' => 'absint'],
        'rule'           => ['required' => true, 'type' => 'object', 'validate_callback' => /* validate { from, to } or { from, delete: true } */],
        'scope'          => ['required' => true, 'type' => 'string', 'validate_callback' => /* match /^(section|content-type):[a-zA-Z_][a-zA-Z0-9_-]*$/ */],
        'value_override' => ['required' => false],
    ],
]);
```

**Route 3 — `POST /wce/v1/migrations/apply-all`**

```php
register_rest_route(self::NAMESPACE, '/migrations/apply-all', [
    'methods'             => \WP_REST_Server::CREATABLE,
    'callback'            => [$this, 'handleMigrationsApplyAll'],
    'permission_callback' => /* manage_options */,
    'args' => [
        'scope' => /* same pattern as apply */,
    ],
]);
```

### 2. RestController.php — four handler methods

**`handleMigrationsPreview(\WP_REST_Request $request): \WP_REST_Response|\WP_Error`**

- Resolve scope: read `section` vs `content-type` arg; reject if both/neither.
- For section scope: load `$configLoader->getSection($section)`; reject 404 if null; enumerate affected posts via `$this->globalSections->findAffectedPagesByHandle($section)`.
- For content-type scope: load `$configLoader->getConfigForPostType($contentType)`; reject 404 if null; enumerate via `get_posts(['post_type' => $contentType, 'post_status' => 'publish', 'posts_per_page' => -1, 'fields' => 'ids'])`.
- For each affected post:
  - Read `_wce_data` meta; skip if empty/malformed.
  - For section scope: locate the section's stored shape inside the decoded data and extract values + lostValues for that section. For content-type scope: use the top-level values + lostValues directly.
  - Iterate the migration rules. For each rule whose source exists, build a `PendingChange` entry with the response shape from `predecessor-output.md`.
  - Capture failures separately (where `Runner` would emit `target-missing` / `target-is-array`).
- Return `{ pending_changes: [...], failures: [...] }`.

**`handleMigrationsApply(\WP_REST_Request $request): \WP_REST_Response|\WP_Error`**

- Resolve scope, decode post meta, invoke `Runner::migrateAfterReconcile()` with the single rule.
- If `value_override` is present, substitute the source value before calling Runner OR write directly to the destination after Runner (the cleaner shape — but document the choice in the handoff).
- SCOPE BOUNDARY: do NOT call `update_post_meta`. Return `{ preview_only: true, post_id, transformed: { values, lostValues }, failures }`.

**`handleMigrationsApplyAll(\WP_REST_Request $request): \WP_REST_Response|\WP_Error`**

- Resolve scope. Enumerate affected posts. For each post: decode meta, invoke Runner with the full migration rule list.
- SCOPE BOUNDARY: do NOT write. Return `{ scope, processed: int, failed: int, results: [{ post_id, applied, transformed, failures }] }`.

### 3. Constructor extension (optional but preferred)

Extend `RestController::__construct` with `?\WCE\ConfigLoader $configLoader = null` as a fourth parameter. Update the call site in the premium Bootstrap. Search for `new RestController` to find it. The ConfigLoader instance is already available in the premium Bootstrap (it is the same instance used elsewhere). If extending the constructor introduces friction, instantiate ConfigLoader inside each handler from the theme dir — but document the choice in the handoff.

### 4. PHPUnit test class

**File**: `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`

```php
<?php

declare(strict_types=1);

namespace WCEPro\Tests\Migrations;

use WP_UnitTestCase;
use WP_REST_Request;

class RestEndpointsTest extends WP_UnitTestCase
{
    // setUp creates an admin user, fixture posts with _wce_data, and a stub theme dir
    // for ConfigLoader to read from (or mocks the resolution path).
    // Each endpoint has:
    //   - happy-path test
    //   - unauthenticated rejection test
    //   - insufficient-role rejection test (editor)
    // Plus discriminator tests for preview (both args / neither arg).
}
```

Reference the existing `RestControllerTest.php` for setUp + auth patterns. The fixture-post creation uses `$this->factory->post->create([...])`. Mock theme dir / ConfigLoader if needed; ifm-6-1's auth and shape tests do NOT require a real theme — the fixture can stub `getSection` / `getConfigForPostType` returns via a test-only ConfigLoader subclass OR by setting up `.wce.yml` plus YAML fixture files under a tests/fixtures subdirectory resolved via `__DIR__` + `realpath()`.

Minimum 12 test methods (listed in `integration-sites.md`). All must show in `--testdox` output with legible names.

## Boundaries — what you do NOT do

- DO NOT modify `Runner.php`. It is complete and tested.
- DO NOT call `update_post_meta`, `wp_save_post_revision`, `wp_update_post`, or any other write function in the apply / apply-all handlers. The write strategy is ifm-6-3's deliverable. Run `rg -F 'update_post_meta|wp_save_post_revision|wp_update_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` after your edits and confirm zero hits in your diff.
- DO NOT add a new REST namespace. Use the existing `wce/v1`.
- DO NOT modify the free plugin's source. Only the premium plugin. If you need to read free-plugin config, use `use WCE\ConfigLoader` — the free→premium-imports-free dependency direction.
- DO NOT modify the test bootstrap or Makefile. The premium suite is the default test target post-pa-9.5-review.
- DO NOT add `getenv` gates on test methods. Premium suite tests run unconditionally.
- DO NOT commit. The orchestrator owns git operations.

## Lessons to apply

Three lessons are prescribed in `tasks/index.yaml` for this task:

1. **`wp-cross-plugin-hook-contract`** (weight 3) — Free→premium imports only. The premium plugin imports `WCE\ConfigLoader` and `WCE\Migrations\Path`; the free plugin must import zero `WCEPro\…` symbols. Re-read the lesson file for the priority hierarchy + version-compat guard sub-disciplines, even if this task doesn't extend the registration surface.

2. **`premium-suite-default-test`** (weight 2) — `make test` runs both suites by default. New `RestEndpointsTest` cases must be discovered without per-class gating. Verify via `--testdox` after the build.

3. **`host-vs-container-path-discipline`** (weight 3) — Any fixture file or YAML the test loads must resolve container-canonically. Use `__DIR__` + `realpath()` (ifm-5-2 pattern).

Universal lessons (`test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `agent-git-discipline`) load automatically. Apply them.

## Validation

After your changes, run:

```bash
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make test
cd /data/projects/wp-component-editor/ && npm run build
```

Capture the output verbatim. Both `make test` and `npm run build` must pass. The premium suite must include the new `RestEndpointsTest` discoveries — verify via `--testdox`:

```bash
cd /data/projects/wp-component-editor/ && docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --testdox ../wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php"
```

Expected: 12+ test methods listed by name, ALL passing.

## Output

### 1. Handoff: `handoffs/generator-result.md`

Use the template at `.context/praxis/templates/handoff/generator-result.md`. Include:

- **Summary**: one paragraph on what was added.
- **Files Changed**: complete list with paths.
- **Implementation Details**: handler logic per route, the constructor decision (extend vs inline ConfigLoader), the value_override handling strategy.
- **Validation Results**: verbatim output of `make test`, `npm run build`, and the `--testdox` discovery check.
- **Deviations**: explicitly enumerate anything that departed from the plan or this prompt. Quote the deviation text — do not paraphrase. Each deviation must have: description, pre_approved (true/false), budget_counted (true/false), rationale.
- **`file:line` citations** for each modification.

### 2. Process reflection: `handoffs/process-reflection-generator.md`

Use the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Capture friction points, lessons that bit, prompt clarity gaps.

## Forbidden patterns audit (run before submitting)

```bash
cd /data/projects/wp-component-editor/ && rg -F 'update_post_meta' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -F 'wp_save_post_revision' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -F 'wp_update_post' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
cd /data/projects/wp-component-editor/ && rg -F 'use WCEPro' site/web/app/plugins/wp-component-editor/
```

The first three MUST return zero hits in `RestController.php` (write paths are ifm-6-3's territory). The fourth MUST return zero hits (free plugin must not import premium symbols).
