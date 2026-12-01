# Evaluator Result: wpi-6-2

```yaml
# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: failed

# Qualitative Feedback
feedback:
  - issue: "editPostsPermission docblock does not cover the ShortcodeField tag-picker rationale, and its header is now stale."
    why: |
      Check 3b requires that the rationale for using edit_posts (not manage_options) is visible in the
      editPostsPermission method's docblock when a method-reference shape is chosen for permission_callback.
      The existing docblock (lines 603–613) reads:

        "Permission callback for all global-sections routes."
        "Uses edit_posts — any editor/author/administrator can manage global sections."

      This covers the global-sections rationale only. Two problems:

      1. The docblock header "for all global-sections routes" is factually stale — the method is now also
         the permission callback for the shortcodes/registered route, not exclusively for global-sections.

      2. The tag-picker workflow rationale is absent from the docblock. The route's own comment block
         mentions "for consumption by the premium ShortcodeField's tag-picker typeahead", but that is
         co-located with the route registration, not with the permission method. Future readers of
         editPostsPermission cannot determine from the docblock alone why edit_posts (rather than
         manage_options) is the correct capability for the shortcodes endpoint.

      Without this, the audit trail for the capability choice on the new route is incomplete.
    suggestion: |
      Broaden the editPostsPermission docblock to cover all routes that use it. Minimally:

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

      The key addition is naming the ShortcodeField tag-picker workflow so the edit_posts choice on
      the new route is auditable from the permission method's docblock.
    files:
      - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php"

# Verdict
verdict: iterate
iteration: 1
```

## Phase 1 Detail

### Docker Preflight

All three preflight commands passed (idempotent):
- `make up SITE=free` — containers started/already-running, no error
- `make up SITE=premium` — containers started/already-running, no error
- `make isAccessible` — `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`

### Check 1 — make test

Free suite: **445 tests, 1406 assertions, 1 skipped** — OK (skip is pre-existing, unrelated to diff).
Premium suite: **243 tests, 1321 assertions** — OK.

Both suites exited 0.

### Check 1a — --testdox named-test verification

Command used (phpunit lives in the free plugin's `vendor/`):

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

Time: 00:00.036, Memory: 10.00 MB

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

**Finding** — see qualitative feedback above.

The route comment block mentions "ShortcodeField's tag-picker typeahead" but the `editPostsPermission` docblock (lines 603–613) only covers the global-sections rationale and has a stale "for all global-sections routes" header. The tag-picker workflow is not named in the permission method's docblock, leaving an incomplete audit trail for the capability choice on this new route.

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

The `wpi6_test_sc` shortcode registered in `setUp()` is correctly removed in `tearDown()`.

Note: the two extra shortcodes (`wpi6_zzz_last`, `wpi6_aaa_first`) registered inside `test_returns_sorted_shortcodes()` are cleaned up inline at the end of that method. This is adequate for the pass/fail determination since the cleanup runs in the same call frame before any cross-test contamination can occur. This is not a blocking finding — the primary `setUp`/`tearDown` pattern for `wpi6_test_sc` is correct.

**Passed.**

### 3h — Cross-plugin route-pattern collision verification

```
rg -F "register_rest_route(self::NAMESPACE, '/shortcodes" site/web/app/plugins/wp-component-editor/
```

**Zero matches.** No collision.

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

No React source files, no free-plugin files, no build profiles, no `vite-plugins/feature-flags.ts` in the wpi-6-2 working-tree changes.

**Passed.**
