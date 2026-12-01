# Evaluator Result: wpi-6-2

```yaml
# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: passed

# Verdict
verdict: pass
iteration: 2
```

## Phase 1 Detail

### Docker Preflight

All three preflight commands passed (idempotent):
- `make up SITE=free` — containers already running, no error
- `make up SITE=premium` — containers already running, no error
- `make isAccessible` — `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`

### Check 1 — make test

Free suite: **445 tests, 1406 assertions, 1 skipped** — OK (skip is pre-existing, unrelated to diff).
Premium suite: **243 tests, 1321 assertions** — OK.

Both suites exited 0.

### Check 1a — --testdox named-test verification

Command used:

```
docker exec wce_premium_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && \
  WP_TESTS_LOAD_WPCE_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php --testdox \
  ../wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php"
```

Output:

```
Shortcodes Registered Route (WCEPro\Tests\ShortcodesRegisteredRoute)
 ✔ Rejects unauthenticated
 ✔ Rejects subscriber role
 ✔ Returns registered shortcodes for editor
 ✔ Returns sorted shortcodes

Time: 00:00.035, Memory: 10.00 MB

OK (4 tests, 27 assertions)
```

All four required method purposes confirmed:
- Unauth 401 → `Rejects unauthenticated`
- Insufficient-role 403 → `Rejects subscriber role`
- Happy-path 200 → `Returns registered shortcodes for editor`
- Sort discipline → `Returns sorted shortcodes`

## Phase 2 Detail

Not applicable — `browser` not in validations array.

## Phase 3 Detail

### 3a — Route registration shape

Confirmed:
- Uses `self::NAMESPACE` (not the string literal `'wce/v1'`).
- `methods` uses `\WP_REST_Server::READABLE` (not the string `'GET'`).
- `callback` is `[$this, 'handleGetRegisteredShortcodes']` (method reference, not a closure).
- `permission_callback` is `[$this, 'editPostsPermission']` (method reference). Not `'__return_true'` or constant `true`.
- Preceded by a comment block matching the existing convention (route purpose, gate condition, audit-trail reference `(wpi-6-2)`).

**Passed.**

### 3b — Permission callback rationale

The iter-1 finding (stale header + missing tag-picker rationale) is resolved. The updated docblock at lines 603–613 now reads:

```php
/**
 * Permission callback for edit_posts-gated routes (global-sections, shortcodes, usage).
 *
 * Uses edit_posts — any editor/author/administrator can read registered shortcodes (for the
 * ShortcodeField tag-picker typeahead, wpi-6-2), manage global sections, and query usage data.
 * This is intentionally different from the rebuild and migrations routes, which use
 * manage_options (administrators only) because those operations write to post meta at scale.
 *
 * @param \WP_REST_Request $_request  Incoming REST request (unused; capability is user-level).
 * @return bool  True when the current user has the 'edit_posts' capability.
 */
```

The header now covers all three edit_posts-gated route families (global-sections, shortcodes, usage). The ShortcodeField tag-picker typeahead rationale (wpi-6-2) is named in the docblock. The manage_options contrast note is generalised to "rebuild and migrations routes". The audit trail for the capability choice on the new route is complete and auditable from the permission method alone.

**Passed.**

### 3c — Handler implementation

Confirmed:
- Return type `\WP_REST_Response` only (no `|\WP_Error` union).
- Reads from `$GLOBALS['shortcode_tags'] ?? []` (defensive against missing global).
- Calls `sort($tags)` on the keys **before** `array_map`.
- Returns `new \WP_REST_Response(['shortcodes' => $shortcodes], 200)` with explicit 200 status.

**Passed.**

### 3d — Response shape correctness

Handler produces `['shortcodes' => array_map(static fn(string $tag): array => ['tag' => $tag], $tags)]`.
This matches the spec shape `{"shortcodes": [{"tag": string}, ...]}` exactly.
Happy-path test asserts `assertArrayHasKey('shortcodes', $body)` and `assertArrayHasKey('tag', $entry)`.

**Passed.**

### 3e — Test class auth-rejection coverage

`rg -F 'wp_set_current_user(0)' ...` — two matches: once in `test_rejects_unauthenticated()` and once in `tearDown()`.

The 403 probe uses `['role' => 'subscriber']`. Subscriber lacks `edit_posts`. Correct — using an editor for the 403 probe would return 200, not 403.

**Passed.**

### 3f — Bootstrap setUp reset

`rg -F 'remove_all_actions' ...` — one match in `setUp()`.
Both lines of the two-line reset are present:
- `remove_all_actions('rest_api_init');`
- `$GLOBALS['wp_rest_server'] = null;`

**Passed.**

### 3g — Test fixture lifecycle discipline

`add_shortcode` — three matches (one in `setUp()`, two in `test_returns_sorted_shortcodes()`).
`remove_shortcode` — three matches (one in `tearDown()` for the setUp shortcode; two inline in `test_returns_sorted_shortcodes()` before the method returns).

The `wpi6_test_sc` shortcode registered in `setUp()` is correctly removed in `tearDown()`. The extra two shortcodes (`wpi6_zzz_last`, `wpi6_aaa_first`) registered inside `test_returns_sorted_shortcodes()` are cleaned up inline at method end — adequate since cleanup runs in the same call frame before cross-test contamination can occur.

**Passed.**

### 3h — Cross-plugin route-pattern collision verification

```
rg -F "register_rest_route(self::NAMESPACE, '/shortcodes" site/web/app/plugins/wp-component-editor/
```

**Zero matches.** No collision with the free plugin.

**Passed.**

### 3i — Constructor signature preserved

Constructor at lines 70–80 has exactly 4 parameters in original order:
1. `UsageIndexer $indexer`
2. `GlobalSectionsRepository $globalSections`
3. `?array $globalConfig = null`
4. `?ConfigLoader $configLoader = null`

No 5th parameter added.

**Passed.**

### 3j — Scope containment

`git status` shows only:
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (modified)
- `site/web/app/plugins/wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php` (new untracked)
- `.context/praxis/...` files (task/progress metadata — expected)

No React source files, no free-plugin files, no build profiles, no `vite-plugins/feature-flags.ts` in scope.

**Passed.**
