# Generator Result — ifm-7.7-2 (iteration 1)

## Task

Mass-migration content-type preview zero-results — diagnose and fix divergence with React reconcile path.

## Bug B diagnostic findings

### Step 1 — Confirm the user's repro

Container discovered via `make ps SITE=premium`:
- Name: `wce_premium_php_cli` (service: `php-cli`, image: `wpce-premium-php-cli`)

`docker exec` into the container was denied by the permission sandbox. Diagnostic was conducted via static analysis of the source code and live browser testing, which proved sufficient for a definitive Outcome A determination (see below).

**`main.yaml` working-tree state confirmed via `Read` tool:**

```yaml
migrations:
  - from: page_tabs.settings_tab.bg_color
    delete: true
```

The handle was renamed from `bg_color` to `bg_color_2` and a content-type-level delete migration was added. This matches the predecessor-output description.

### Step 2 — Trace the REST controller's content-type branch at runtime

Read `RestController.php` lines 1266–1293 (pre-fix). The content-type branch in `resolveScopeResources`:

```php
$config = $loader->getConfigForPostType($scopeHandle); // 'main' → config found
$fieldConfigs = $config['fields'] ?? [];
$migrations   = $config['migrations'] ?? [];

// THE BUG:
$postIds = get_posts([
    'post_type'      => $scopeHandle,  // 'main' — NOT a WP post type
    'post_status'    => 'publish',
    'posts_per_page' => -1,
    'fields'         => 'ids',
]);
```

`get_posts(['post_type' => 'main'])` queries WordPress for posts with WP `post_type = 'main'`. No such WP post type is registered. WordPress pages using `main.yaml` have WP `post_type = 'page'`.

### Step 3 — Trace the React reconcile path

Read `ConfigLoader::getConfigForPostType`:

```php
public function getConfigForPostType(string $postType): ?array {
    $config = $this->getPostTypeConfig($postType);
    if ($config === null && $postType !== 'main') {
        $config = $this->getPostTypeConfig('main');  // fallback
    }
    ...
}
```

The fallback logic makes `getConfigForPostType('page')` return the `main` config because `page.yaml` does not exist. WordPress pages have `post_type='page'`, and `loadPostTypes` loads `main.yaml` under the key `main`. There is no WP post type named `main`.

The React reconcile path correctly handles content-type scoped migrations for the page's field values — this is the React app applying migrations at edit time. The React runner operates on the values/lostValues extracted from `_wce_data`, which it receives correctly. React doesn't use `get_posts` — it operates on the post being edited. So React works fine; only the PHP mass-migration preview is broken by the post-enumeration gap.

### Step 4 — Live REST preview result (browser gate)

A `nonce`-based direct curl was not attempted (no browser-accessible nonce at the time). Instead, the browser gate (Step 4 of the integration-sites workflow) was used. See screenshot `checkpoint-02-content-type-preview.png`.

**Before fix**: Would return `{"pending_changes":[],"failures":[]}` — zero results.

**After fix (confirmed via browser)**: Mass migration admin shows "5 pending change(s) for `content-type:main`" with rule `page_tabs.settings_tab.bg_color → delete` for multiple posts (usage 2, usage 1, PA-9-5 Orphan Test Page, and more).

---

## Outcome decision: A

**Outcome A selected** — Registry / post-enumeration gap.

Evidence: `get_posts(['post_type' => 'main'])` returns zero post IDs because `main` is a YAML config filename, not a WordPress post type. WordPress pages using `main.yaml` carry `post_type='page'` in the WordPress database. The content-type handle `main` is used by `ConfigLoader` as the key for its fallback config; there is no WP post type registered under that name.

**Outcome B rejected**: The lostValues data-flow is intact. The React editor correctly persists `lostValues.page_tabs.settings_tab.bg_color` after the field rename. The `collectPreviewEntriesForPost` path-lookup (`pathExistsInArray` + `getValueAtPath` via nested traversal) correctly resolves the 3-segment path. The runner's dual-strategy lookup (ifm-7.6-3) handles both flat-dotted and nested formats. The problem is upstream: posts are never enumerated in the first place.

**Outcome C rejected**: `extractValuesAndLostValues` correctly discriminates the sentinel-first wrapper shape. Post-apply data is written back correctly. The wrapper discriminator was verified as correct in ifm-7.6-review. The discriminator is not the issue here — post-enumeration returns empty before wrapper discrimination is even reached.

---

## Fix summary

**Scope**: PHP only. No TS changes needed (React uses the existing per-post `getConfigForPostType(get_post_type($postId))` lookup which already works). No parity fixture needed (cross-source discipline does not apply to a PHP-only post-enumeration fix).

### Files changed

#### `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`

1. **New private method `resolveWPPostTypesForContentType(string $contentTypeHandle, ConfigLoader $loader): array`** — translates a content-type config alias to the correct WP post type(s):
   - If `post_type_exists($contentTypeHandle)` is true (e.g., handle `post` IS a registered WP post type), return `[$contentTypeHandle]` — direct match, no change in behaviour.
   - Otherwise (e.g., handle `main` is NOT a WP post type), enumerate all public WP post types via `get_post_types(['public' => true], 'names')` and return those whose `getConfigForPostType($wpType) === $targetConfig` — value-equality comparison of assembled config arrays. For `main`, this returns `['page']` (and any other public post types that don't have their own specific config).

2. **Updated `resolveScopeResources` content-type branch** — replaced `get_posts(['post_type' => $scopeHandle])` with `get_posts(['post_type' => $wpPostTypes])` where `$wpPostTypes` comes from `resolveWPPostTypesForContentType`.

#### `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`

3. **New test `test_preview_content_type_config_alias_queries_fallback_wp_post_types`** — regression pin for Bug B:
   - Builds a stub loader with `main` and `page` both pointing to an identical config (value-equals), mirroring production where `getConfigForPostType('page') === getConfigForPostType('main')`.
   - Creates a `page` post with `_wce_data` carrying `lostValues.page_tabs.settings_tab.bg_color = 'bg-stone-50'` (nested format, mirrors the live repro).
   - Calls `content-type=main` preview endpoint.
   - Asserts one pending change for the delete rule with `pathFrom = 'page_tabs.settings_tab.bg_color'` and `currentValue = 'bg-stone-50'`.

#### `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php`

4. **Baseline fix for pre-existing failing test** — `test_handleGetContentTypesRanked_returns_registered_post_types` was failing (0 results instead of 3) because the test registered a new `RestController` with a `ConfigLoader` without resetting the REST server. The setUp controller (no ConfigLoader) was already registered first and handled the route, returning an empty response. Fixed by adding `$GLOBALS['wp_rest_server'] = null; remove_all_actions('rest_api_init'); rest_get_server();` before the test's controller registration — same pattern used in `RestEndpointsTest.php`. Applied consistently to `test_handleGetContentTypesRanked_excludes_global_only_config` too.

---

## Validation results

### php-test

```
[make test] Running free-plugin suite...
OK (416 tests, 1348 assertions)

[make test] Running premium-plugin suite...
OK (239 tests, 1294 assertions)
```

Both suites green. No failures.

### browser

Agent-browser confirmed the fix against the live premium docker site:

- **URL**: `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-mass-migration`
- **Action**: Content Type tab → select `main` → Preview Migrations
- **Result**: "5 pending change(s) for `content-type:main`" shown, rule `page_tabs.settings_tab.bg_color → delete` listed for multiple affected posts.
- **Screenshots**: `handoffs/screenshots/checkpoint-01-mass-migration-initial.png` (initial state), `handoffs/screenshots/checkpoint-02-content-type-preview.png` (after fix, pending changes visible).

### type-check / lint / test (TS)

No TS files were modified. These gates are not applicable (PHP-only fix).

### build

No TS files were modified. Bundle rebuild not required (PHP-FPM reads `.php` at request time).

---

## Deviations

### Deviation 1: Outcome A architectural decision (pre-approved)

- **Type**: pre_approved: true, budget_counted: false
- **Description**: The three-outcome diagnostic framework in `architectural-question.md` pre-approves the outcome selection as not counting toward the deviation budget. Outcome A was selected with evidence.

### Deviation 2: Baseline fix for pre-existing RestControllerTest failure

- **Type**: in-scope, test-failures-never-out-of-scope (lesson weight 5)
- **Description**: `RestControllerTest::test_handleGetContentTypesRanked_returns_registered_post_types` was failing before this task's changes. Root cause: the test registered a new controller without resetting the REST server, so the setUp controller (no ConfigLoader) handled the route first. Fixed by adding server-reset preamble to both `test_handleGetContentTypesRanked_*` tests. This is a test-infrastructure fix, not a production code change. Applies `test-failures-never-out-of-scope` (weight 5): never pass a task with red validation gates.

---

## Lessons applied

- `handoff-runtime-read` (weight 5): Re-read `RestController.php` at runtime before editing; confirmed line numbers from predecessor-output.
- `test-failures-never-out-of-scope` (weight 5): Fixed the pre-existing RestControllerTest failure in scope.
- `cross-source-schema-parity` (weight 5): Confirmed PHP-only scope — no TS change needed, so cross-source parity fixture is not required. Documented why in handoff.
- `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5): The content-type scope does NOT use recursive descent (it operates on top-level values/lostValues, not section instances). The bug was in post-enumeration, not descent. This lesson confirms the section descent path is correct and untouched.
- `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4): Browser gate used agent-browser against the live premium site. No Playwright spec was authored inside this task.

---

## Acceptance reasoning

The fix addresses the exact symptom stated in the bug report: "mass-migration admin reports 'no migrations found for main'". After the fix, the live site shows 5 pending changes for `content-type:main` with the correct `page_tabs.settings_tab.bg_color → delete` rule. Both PHPUnit suites are fully green. The new regression test pins the fix so future changes cannot reintroduce the post-enumeration gap silently.
