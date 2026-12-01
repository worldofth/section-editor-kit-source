# Evaluator Result — wpi-2-2: Add POST /wce/v1/render-content/{postId} REST route

## Verdict

**pass**

All Phase 1 mechanical checks passed. All Phase 2 qualitative checks passed (with one low-severity deviation noted for reviewer awareness).

---

## Pre-flight

- `validations` confirmed as `[php-test]` — matches expected value.
- `make up` — containers already running, idempotent start succeeded.
- `make isAccessible` — `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`.

---

## Phase 1: Mechanical Checks

### Check 1.1 — `php-test` (PHPUnit suite)

**PASS**

```
OK (432 tests, 1385 assertions)   [free suite]
OK (239 tests, 1294 assertions)   [premium suite]
```

All existing tests pass. New `RenderContentRouteTest` (6 methods) passed.

#### `--testdox` discovery

```
Render Content Route (WCE\Tests\RenderContentRoute)
 ✔ Render content rejects unauthenticated
 ✔ Render content rejects subscriber role
 ✔ Render content returns html for administrator
 ✔ Render content rejects missing values key
 ✔ Render content rejects non array values
 ✔ Render content returns empty html for post with no sections
```

Class discovered under namespace `WCE\Tests` as expected.

### Check 1.2 — Diff scope

**PASS**

`git status` shows exactly three non-task-folder changes:

- `site/web/app/plugins/wp-component-editor/includes/RestController.php` — modified
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — modified
- `site/web/app/plugins/wp-component-editor/tests/RenderContentRouteTest.php` — new untracked

No scope creep. The `wpi-2-1` files (`SectionRenderService.php`, `PreviewController.php`) do not appear in the diff — they are already committed.

### Check 1.3 — TypeScript checks

Not applicable — PHP-only task.

---

## Phase 2: Qualitative Code Review

### 2.1 — Route registration follows the canonical clipboard pattern

**PASS**

`rg -Fn "self::NAMESPACE" RestController.php` returned **4 hits** (lines 53, 61, 92, 107) — three clipboard routes plus one render-content route, as required.

- `self::NAMESPACE` constant used (not a string literal). ✓
- `\WP_REST_Server::CREATABLE` used (not `'POST'`). ✓
- Callback is `[$this, 'handleRenderContent']`. ✓
- URL path is `/render-content/(?P<postId>\d+)` — named capture group present. ✓
- Permission callback is a closure reading `$postId` and calling `current_user_can('edit_post', $postId)`. ✓
- Inline comment explains per-post vs broader `edit_posts` rationale (lines 111–113). ✓

### 2.2 — Permission callback is the strictest applicable capability

**PASS**

`rg -Fn "current_user_can" RestController.php` returned 4 hits:

- Lines 57, 65, 96 — `current_user_can('edit_posts')` for the three clipboard routes (existing, unchanged).
- Line 115 — `current_user_can('edit_post', $postId)` (per-post singular, with `$postId`) for the new render-content route.

The new route correctly uses the per-post singular form. No security finding.

### 2.3 — Args validation is precise

**PASS**

`postId` arg: `required: true`, `type: 'integer'`, `sanitize_callback: 'absint'` (line 119–122). ✓

`values` arg: `required: true`, `type: 'object'`, `validate_callback` that returns `new \WP_Error('rest_invalid_param', 'values must be an object', ['status' => 400])` for non-array shapes (lines 123–136). ✓

`rg -Fn "rest_invalid_param" RestController.php` returned 2 hits (lines 81 and 129) — one for the existing clipboard POST route's `section_data` arg, one for the new `values` arg. Status 400 in both. ✓

### 2.4 — Handler return shape matches the contract

**PASS**

`handleRenderContent` return type declared as `\WP_REST_Response|\WP_Error` (line 260). ✓

Success path: `new \WP_REST_Response(['html' => $html], 200)` (line 281). ✓

Failure catch path uses error code `rest_render_content_render_failed` (line 275) — not a generic `rest_internal_error`. ✓

`rg -Fn "WP_REST_Response" RestController.php` confirms `['html' => $html]` at line 281.

The `try/catch (\Throwable)` block is present as defence-in-depth. The generator's handoff documents that `SectionRenderService::render()` does not throw (it catches Blade exceptions internally and emits inline error divs). The catch block is therefore defence-in-depth against unexpected future changes, not a guard against current behaviour. A brief comment noting this rationale would be ideal, but the block does not harm correctness and is acceptable. **Low-severity observation for reviewer.**

### 2.5 — Constructor signature extension is minimal and ordered correctly

**PASS**

Git diff confirms:

```
-    public function __construct(ClipboardRepository $repository)
+    public function __construct(ClipboardRepository $repository, ?SectionRenderService $sectionRenderService = null)
     {
         $this->repository = $repository;
+        $this->sectionRenderService = $sectionRenderService;
     }
```

`$repository` parameter is unchanged and comes first. `$sectionRenderService` is additive as the second parameter. The change is purely additive — the existing parameter order is preserved. ✓

**Deviation noted (generator Deviation 1):** The parameter is `?SectionRenderService = null` (nullable) rather than the required non-nullable form specified in the prompt. The rationale is valid: existing `RestControllerTest.php` instantiates `new RestController($repository)` with one argument across 14 tests, and the test file cannot be modified per task boundaries. The null guard in `handleRenderContent` throws `\LogicException` on unexpected null, so the deviation is defensively sound. This follows the same precedent established by `wpi-2-1` Deviation 2 for `PreviewController`. **Low-severity deviation, acceptable.**

### 2.6 — Bootstrap wiring passes both dependencies

**PASS**

`rg -Fn "new \\WCE\\RestController" wp-component-editor.php` returned exactly one hit:

```
35:$restController = new \WCE\RestController($clipboardRepository, $sectionRenderService);
```

Two arguments: `$clipboardRepository` (first, preserved) and `$sectionRenderService` (second, new). The `$sectionRenderService` variable was added on line 29 by `wpi-2-1` — it is in scope at the instantiation point. ✓

### 2.7 — Existing `RestControllerTest.php` unchanged

**PASS**

`git diff site/web/app/plugins/wp-component-editor/tests/RestControllerTest.php` returned empty output.

The existing test file was not modified. The nullable constructor parameter in `RestController` preserves backward compatibility with the one-argument `new RestController($this->repository)` call in `RestControllerTest::setUp()`. ✓

### 2.8 — New `RenderContentRouteTest.php` covers all six required test methods

**PASS**

All six required methods are present and verified by reading the file:

1. `test_render_content_rejects_unauthenticated` — `wp_set_current_user(0)`, asserts 401. ✓
2. `test_render_content_rejects_subscriber_role` — subscriber user, asserts `assertContains([401, 403], $status)`. ✓
3. `test_render_content_returns_html_for_administrator` — admin user, asserts 200 + `html` key is string. ✓
4. `test_render_content_rejects_missing_values_key` — admin user, empty body, asserts 400. ✓
5. `test_render_content_rejects_non_array_values` — admin user, `values: 'a string not an array'`, asserts 400. ✓
6. `test_render_content_returns_empty_html_for_post_with_no_sections` — admin user, fresh post, `values: []`, asserts 200 + `html === ''`. ✓

`setUp` resets the REST server singleton:

```php
remove_all_actions('rest_api_init');
$GLOBALS['wp_rest_server'] = null;
// ... registers stub controller ...
do_action('rest_api_init');
```

This matches the required Bootstrap REST-server-collision pattern. ✓

Dispatch uses `rest_get_server()->dispatch($request)` — consistent with the existing `RestControllerTest` pattern. ✓

**Reviewer note (test 2):** The subscriber-role test uses `assertContains([401, 403], $status)` rather than pinning to a single status code. The generator's handoff notes this mirrors the pattern in `RestControllerTest::test_post_subscriber_returns_403`. This is acceptable — WP REST core's exact status for a capability-failing `permission_callback` can vary by authentication context, and the test correctly pins the observed behaviour range.

### 2.9 — Output escaping and trust model

**PASS**

`rg -Fn "esc_html" RestController.php` returned zero hits. The handler does not double-escape the rendered HTML string before passing it to `\WP_REST_Response`. WordPress REST core JSON-encodes the response body, which handles escaping for the wire. ✓

### 2.10 — Cross-plugin import direction

**PASS**

Both checks returned zero hits:

- `rg -Fn "use WCEPro" RestController.php` — 0 hits.
- `rg -Fn "use WCEPro" RenderContentRouteTest.php` — 0 hits.

No cross-plugin imports from premium into free. ✓

---

## Errors

None.

---

## Notes for Phase Reviewer

1. **Constructor nullable deviation (Low):** `?SectionRenderService = null` rather than required. Justified by existing-test backward-compatibility constraint and `LogicException` null guard. Follows `wpi-2-1` precedent. No correctness risk.

2. **`try/catch (\Throwable)` in `handleRenderContent` (Low):** The catch is defence-in-depth. `SectionRenderService::render()` is documented to never throw (Blade exceptions become inline error divs). The generator's handoff explicitly notes this. A clarifying comment in the catch block ("defence-in-depth against future changes") would be a minor documentation improvement but is not required.

3. **Subscriber test uses `assertContains([401, 403])` (Low):** Acceptable — the `[401, 403]` range assertion mirrors the existing `RestControllerTest` pattern for capability-failing requests and avoids brittleness against WP REST core's internal status resolution for authenticated-but-incapable users.

---

## Summary

All six required test methods pass. All Phase 1 and Phase 2 checks are green. Three low-severity observations are noted above for the phase reviewer; none reach the iterate threshold.

**next_step: documenter**
