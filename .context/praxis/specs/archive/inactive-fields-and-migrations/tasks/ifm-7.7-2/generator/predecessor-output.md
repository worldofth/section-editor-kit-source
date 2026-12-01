# Predecessor Output — ifm-7.5-2 and ifm-6-1

Authoring-time snapshot of what the immediate predecessors produced. The line numbers and identifiers below reflect 2026-05-20 HEAD; re-read each file at runtime before editing per the `handoff-runtime-read` discipline (lesson weight 5).

## ifm-7.5-2 — PHP mass-migration recursive descent (PASS, iteration 1)

Files produced or modified:

- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` — new shared descent helper. Two static methods: `collectSectionInstances(array &$data, array $configFields, string $scopeHandle): array` and `writeSectionInstanceAtPath(array &$data, array $path, array $values, array $lostValues): void`. The walker discriminates on `field.type`: `sections` / `children` iterates instances; `tabs` iterates tab configs; leaf types fall through.
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — section-scope branches in `handleMigrationsPreview`, `handleMigrationsApply`, and `handleMigrationsApplyAll` replaced with descent-driven iteration via `SectionDescent`. The content-type branches were NOT touched in ifm-7.5-2 — they still use top-level `extractValuesAndLostValues($data)`.
- `RestController::resolveScopeResources()` return signature extended to include `loader: ConfigLoader`.

Deviations (verbatim from `tasks/ifm-7.5-2/handoffs/generator-result-1.md`):

> **None outside pre-approved decisions.** The Approach Decision (Option A: shared helper vs Option B: inline walkers) and the `findAffectedPagesByHandle` investigation-and-dismissal are both explicitly pre-approved in the prompt as not counting toward the deviation budget. The existing-test stub update (adding a `post` post-type config) is a necessary consequence of the architectural change rather than a deviation from it: the descent walker requires a post-type config to determine where sections live. Tests that did not supply one were incomplete stubs under the new architecture. This is an in-scope fix per lesson `test-failures-never-out-of-scope` (weight 5).

Evaluator verdict: PASS (iteration 1). 218 tests / 1163 assertions in premium suite. Walker is fully config-driven; parity with TS-side `reconcileFields` confirmed for sections / children / tabs branches.

## ifm-6-1 — REST endpoints preview / apply / apply-all (PASS, iteration 1)

Files produced or modified:

- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — added `use WCE\ConfigLoader`, extended constructor with `?ConfigLoader $configLoader`, registered four routes (`GET /wce/v1/migrations/preview`, `POST /wce/v1/migrations/preview`, `POST /wce/v1/migrations/apply`, `POST /wce/v1/migrations/apply-all`)
- `site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php` — updated `RestController` instantiation to pass `$configLoader`
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — 13-method test class

### REST route signatures

`GET/POST /wce/v1/migrations/preview`:

- Query / body: `section=<handle>` XOR `content-type=<handle>` (mutually exclusive; validated by `validate_callback` against `/^(section|content-type):[a-zA-Z_][a-zA-Z0-9_-]*$/`)
- Response: `{ pending_changes: PendingChange[], failures: [] }` with HTTP 200
- PendingChange shape: `{ proposedShape: 'move' | 'delete', pathFrom: string, pathTo?: string, currentValue: mixed, sectionId?: string, templatePath?: string, proposedValues: object, postId: int, postTitle: string, editUrl: string, sectionPath?: list }`
- `pathTo` is conditionally OMITTED (absent entirely, not null) for delete rules

`POST /wce/v1/migrations/apply`:

- Body: `post_id: int`, `rule: {from: string, to?: string}`, `scope: 'section:handle' | 'content-type:handle'`, `value_override?: mixed`
- Response: `{ preview_only: true, post_id: int, transformed: {values: object, lostValues: object}, failures: [] }`
- Note: at HEAD post-ifm-6-3, the response contract shifted from `preview_only: true` to `applied: true` — verify by reading the current state of `handleMigrationsApply` and `handleMigrationsApplyAll`

All routes use `current_user_can('manage_options')`.

### Content-type scope handling at HEAD (load-bearing for this task)

The content-type branch in `RestController::handleMigrationsPreview` was structured by ifm-6-1 as follows (verify exact lines at runtime — these were captured at 2026-05-20 HEAD):

```php
// Content-type scope: use top-level values+lostValues directly.
// Sentinel-first wrapper detection with legacy structural fallback.
$extracted  = $this->extractValuesAndLostValues($data);
$values     = $extracted['values'];
$lostValues = $extracted['lostValues'];

$this->collectPreviewEntriesForPost(
    $postId,
    $values,
    $lostValues,
    $fieldConfigs,
    $migrations,
    $runner,
    $pendingChanges,
    $allFailures
);
```

The post-enumeration for content-type scope (around line 1222 of RestController.php at HEAD):

```php
// Enumerate affected posts via get_posts for the content type.
$postIds = get_posts([
    'post_type'      => $scopeHandle,
    'post_status'    => 'publish',
    'posts_per_page' => -1,
    'fields'         => 'ids',
]);
```

THE KEY ASYMMETRY: section scope uses `SectionDescent::collectSectionInstances($data, $configFields, $scopeHandle)` which recurses through tabs / sections / children. Content-type scope uses `extractValuesAndLostValues($data)` on the TOP-LEVEL `$data` only — no descent through the content-type's own nested config tree. The runner is then invoked against this top-level shape with dotted paths.

This is the surface area where Bug B may live. The runner's path traversal (`getNestedAtPath` / `getAtPathFromLostValues`) IS path-aware, so a top-level invocation can reach `page_tabs.settings_tab.bg_color`. Whether that resolves correctly depends on whether the `_wce_data` at the named post carries data along that path AND whether the post-enumeration finds the post in the first place.

Deviations (verbatim from `tasks/ifm-6-1/handoffs/generator-result-1.md`):

> **1. `remove_all_actions('rest_api_init')` in test setUp**: The premium Bootstrap registers the real `RestController` at `plugins_loaded → rest_api_init` before test setUp fires. Clearing the action queue and creating a fresh `WP_REST_Server` is the minimal, clean fix for test isolation. This is a test-infrastructure pattern, not a production code change. **2. Thirteen test methods instead of twelve**: The thirteenth test method (`test_preview_delete_rule_omits_path_to`) pins the PendingChange.pathTo omission invariant for delete rules — a load-bearing protocol detail deserving its own test. **3. Private helper methods**: `pathExistsInArray`, `getValueAtPath`, `setValueAtPath`, `removeValueAtPath`, `parseScopeString`, `resolveScopeResources`, `buildPendingChange`, `readPostEditorData`, and `collectPreviewEntriesForPost` are controller-local helpers that mirror path-traversal patterns without exposing Runner internals.

Evaluator verdict: PASS (iteration 1). 13 named test methods all passing. Build green. Free/premium boundary clean.

## Wrapper-shape discriminator and ifm-7.6-3 dual-strategy lookup

ifm-6-1 originally used a "wrapper-shape discriminator (exactly-two-keys: values + lostValues, both arrays)" for `extractValuesAndLostValues`. ifm-7.6-review review-fix (commit 1db906e6) replaced this with a "sentinel-first wrapper detection with legacy structural fallback". Re-read `extractValuesAndLostValues` at runtime to understand the current discriminator.

ifm-7.6-3 introduced dual-strategy lookup helpers in BOTH runners:

- TS: `getAtPathFromLostValues` and `deleteAtPathFromLostValues` in `src/lib/migrations/runner.ts`
- PHP: equivalent helpers in `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`

These check flat-dotted-key (e.g., `"page_tabs.settings_tab.bg_color"` as a verbatim string key in `lostValues`) FIRST for multi-segment paths, then nested traversal as fallback. This was Outcome B of ifm-7.6-3's three-outcome question. Both runners apply it; cross-source parity is pinned by `tests/fixtures/migrations/parity-cases.json`.

## Current user reproduction in working tree

`git diff site/web/app/themes/sage/config/post-types/main.yaml` shows uncommitted changes:

```diff
@@ -28,7 +28,7 @@ fields:
         type: tab
         fields:
           - label: Background Color
-            handle: bg_color
+            handle: bg_color_2
             type: select
             ...
@@ -45,3 +45,6 @@ fields:
                   value: bg-stone-50
                 - label: Blue 50
                   value: bg-blue-50
+migrations:
+  - from: page_tabs.settings_tab.bg_color
+    delete: true
```

This is the user's manual repro for Bug B:

- The post-type config `main` had its `bg_color` field renamed to `bg_color_2`
- A migration rule was added at the content-type level (NOT on a section) that deletes the old `bg_color` value via a 3-segment dotted path
- The user reports: the React app applies this migration cleanly (delete works at edit time); the mass-migration admin reports "no migrations found for main"

DO NOT REVERT this working-tree change — it is the live regression fixture for the agent-browser browser-gate.

## Live posts to test against

The premium docker site at `https://wp-component-editor.dev.tom-hopkins.com/` has posts using the `main` content-type. Discover the container name first (do NOT hardcode):

```bash
cd /data/projects/wp-component-editor/ && make ps SITE=premium
```

Identify the wp-cli-capable container from the output (typically a `*_php_cli` suffix). Then use either form for discovery:

```bash
# Direct docker exec
docker exec <discovered-container-name> wp post list --post_type=main --allow-root
docker exec <discovered-container-name> wp post meta get <ID> _wce_data --allow-root

# Or docker compose exec from the compose directory
cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T php-cli wp post list --post_type=main --allow-root
cd /data/projects/wp-component-editor/docker/premium-site && docker compose exec -T php-cli wp post meta get <ID> _wce_data --allow-root
```

If `post_type=main` returns no results, that itself is diagnostic evidence — try `--post_type=any --meta_key=_wce_data` to find any posts carrying the data.

The `_wce_data` snapshot for posts using the `main` config carries the `page_tabs` shape (tabs → tab → leaf fields under `settings_tab`). The `bg_color` value lives at `_wce_data.values.page_tabs.settings_tab.bg_color` for posts created before the rename, OR at `_wce_data.lostValues.page_tabs.settings_tab.bg_color` if the React editor has already reconciled them.

Verify the live shape at the start of the diagnostic phase.
