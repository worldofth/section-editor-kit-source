## Session 6 - 2026-03-09T00:00:00Z RETRY (Attempt 2/3)

### Task: lp-3-1 - Register preview rewrite endpoint and route handler
**Status**: passed
**Complexity**: 2hr
**Previous attempts**: 1
**Last failure**: Direct `header()` calls in render stub methods caused "Cannot modify header information" errors during PHPUnit test execution; rewrite rule assertion checked flushed rules instead of `$wp_rewrite->extra_rules_top`.

### What was different this time
The retry replaced direct `header()` calls with a protected `sendHeader()` seam method that can be overridden in the test subclass, avoiding output during testing. The rewrite rule test was corrected to inspect `$wp_rewrite->extra_rules_top` (where `add_rewrite_rule` with `'top'` priority stores rules) rather than trying to flush and check the merged rules array.

### Root cause analysis
The initial failure stemmed from two issues. First, the stub `renderFullPage()` and `renderFragments()` methods called PHP's `header()` directly, which sends HTTP headers to stdout. PHPUnit captures output but `header()` bypasses the output buffer, causing a fatal error when headers have already been sent. Second, the rewrite rule assertion used `flush_rewrite_rules()` and then checked `$wp_rewrite->rules`, but in the test environment the flushed rules are populated differently. Checking `extra_rules_top` directly is the correct way to verify that `add_rewrite_rule(..., 'top')` was called.

### What was done
Created the `PreviewController` class at `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` (101 lines) in the `WCE` namespace. The controller registers a custom rewrite rule matching `wce-preview/(\d+)/(full|fragments)` and exposes two query vars (`wce_preview_post_id` and `wce_preview_mode`). On `template_redirect`, it checks whether the preview query var is present, authenticates the current user (401 for unauthenticated, 403 if they lack `edit_post` capability), validates the JSON POST body (400 if empty, malformed, or missing the `sections` key), and then dispatches to either `renderFullPage()` or `renderFragments()` based on the mode. Both render methods are stubs that set a `Content-Type: text/html` header and output a placeholder string; actual rendering will be implemented in lp-3-2 and lp-3-3.

Testability is achieved through three protected seam methods: `readInput()` wraps `file_get_contents('php://input')`, `terminate()` wraps `exit`, and `sendHeader()` wraps `header()`. The test file creates a `TestablePreviewController` subclass that overrides all three seams so that tests can supply request bodies, prevent process termination, and avoid header-related errors.

Updated `wp-component-editor.php` to instantiate `PreviewController`, wire its three hooks (`init` for `registerRewriteRule`, `query_vars` filter for `registerQueryVars`, `template_redirect` for `handleTemplateRedirect`), and register a `register_activation_hook` that calls `PreviewController::onActivation()` to flush rewrite rules on plugin activation.

Added `PreviewControllerTest.php` (227 lines) with 10 tests covering query var registration, authentication gating (both 401 and 403 responses), body validation (empty body, missing `sections` key), full-page and fragments rendering dispatch, no-op when the query var is absent, and rewrite rule registration. Also added two assertions to `PluginActivationTest.php` confirming the `PreviewController` class exists and that the `template_redirect` and `query_vars` hooks are registered.

### Decisions Made
The seam-method pattern (`readInput`, `terminate`, `sendHeader`) was chosen over dependency injection or output buffering tricks because it keeps the production code straightforward while making the class fully testable. This is consistent with the existing PHPUnit testing approach in the project.

Checking `$wp_rewrite->extra_rules_top` rather than flushing and inspecting the merged rules array is more reliable in the test environment and directly asserts what `add_rewrite_rule(..., 'top')` actually does.

### Validations
- php-test: PASS (104 tests, 249 assertions)

### Learnings
- Pattern discovered: Protected seam methods are the cleanest way to test WordPress controller code that calls `header()`, `exit()`, or reads from `php://input`. Override them in a test subclass rather than trying to mock global functions.
- Gotcha found: `add_rewrite_rule` with `'top'` priority stores rules in `$wp_rewrite->extra_rules_top`, not the main `$wp_rewrite->rules` array. Tests should check the correct property.
- Integration point: The rewrite rule URL pattern `wce-preview/{post_id}/{mode}` is what the frontend PreviewPanel iframe will target. lp-3-2 will implement the actual rendering behind `renderFullPage()`.

### Next action
- lp-3-2: Implement full-page rendering with substituted section data, replacing the stub in `renderFullPage()`.

---
