## Session 19 - 2026-05-25T00:00:00Z

### Task: wpi-6-2 - Premium plugin — add GET /wce/v1/shortcodes/registered REST route
**Status**: passed
**Complexity**: 2hr
**Iteration**: 2 (one failure → iterate on evaluator-result-1 finding, resolved in iteration 2)

### What was done

The generator implemented a new REST endpoint `GET /wce/v1/shortcodes/registered` in the premium plugin's RestController. The endpoint reads WordPress's canonical `$GLOBALS['shortcode_tags']` global, sorts the keys alphabetically for deterministic ordering, and returns them as `{ "shortcodes": [{ "tag": string }, ...] }`. The endpoint is registered unconditionally (not gated on `$this->globalConfig`) using the existing `editPostsPermission` method reference, which applies the `edit_posts` capability gate — the same floor as the global-sections routes.

The route registration was placed before the `if ($this->globalConfig === null) { return; }` gate at line 399, alongside other unconditional routes (sections-ranked, content-types-ranked, sections/*/usage, migrations). This ensures the endpoint is always available regardless of whether `global.yaml` is present. The handler method was placed in a new `// Shortcodes handlers (wpi-6-2)` section, after `handleGetSectionUsage` and before the Migrations handlers block, grouped by route family.

A new PHPUnit test class `ShortcodesRegisteredRouteTest` covers all four required test scenarios using the canonical Bootstrap setUp reset pattern to isolate from the real controller registered at `plugins_loaded`: 401 unauthenticated rejection, 403 insufficient-role rejection (subscriber), 200 happy-path response with correct shape, and ascending-sort discipline.

**Iteration 1 → Iteration 2 fix**: The evaluator's Check 3b finding flagged that the `editPostsPermission` docblock (lines 603–613) did not cover the ShortcodeField tag-picker rationale and its header was stale once the method also served the shortcodes/registered route. In iteration 2, the generator broadened the docblock to cover all three route families (global-sections, shortcodes, usage) and explicitly named the ShortcodeField tag-picker typeahead workflow (wpi-6-2) as the rationale for using `edit_posts` rather than `manage_options`. The audit trail for the capability choice on the new route is now complete and auditable from the permission method's docblock alone.

**Files changed in this session**:
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — modified (route registration, handler method, and updated docblock); now 63 lines added, 6 lines removed
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/ShortcodesRegisteredRouteTest.php` — new test class with four test methods

### What was deliberately deferred to later Phase 6 tasks

Cross-plugin field-type discovery infrastructure (wpi-6-3), wce_text() render-time fix paired with shortcode.yaml field-type config (wpi-6-4), the useRegisteredShortcodes TanStack Query hook (wpi-6-5), the ShortcodeField React component (wpi-6-6), and the CF7 browser test (wpi-6-7) follow in sequence. This task is the REST surface only — the foundation for downstream field-type and component work.

### Validations

- Type-check: not-applicable (PHP, no TypeScript changes)
- Lint: not-applicable (premium-suite default test discipline)
- Tests: passed (Free suite: 445 tests, 1406 assertions, 1 skipped — pre-existing skip. Premium suite: 243 tests, 1321 assertions. Both suites exited 0)
- Build: not-applicable
- --testdox named-test verification (iteration 2 results):
  ```
  Shortcodes Registered Route (WCEPro\Tests\ShortcodeRegisteredRoute)
   ✔ Rejects unauthenticated
   ✔ Rejects subscriber role
   ✔ Returns registered shortcodes for editor
   ✔ Returns sorted shortcodes
  
  Time: 00:00.035, Memory: 10.00 MB
  OK (4 tests, 27 assertions)
  ```

### Lessons Applied

**`wp-cross-plugin-hook-contract` (weight 3, prescribed)**

Applied via the cross-plugin route-pattern collision pre-flight sweep. Both free and premium plugins share the `wce/v1` namespace. The sweep `rg -F "register_rest_route(self::NAMESPACE, '/shortcodes" site/web/app/plugins/wp-component-editor/` returned zero matches, confirming no free-plugin registration owns `/shortcodes/*`. This grep step is the load-bearing application of the discipline — running it before writing the route registration prevents WP_REST_Server's last-registration-wins behaviour from silently overriding the handler. The sweep result is recorded in generator-result-1.md Notes section per the audit trail expectation.

**`premium-suite-default-test` (weight 2, universal)**

Applied by placing the new test class directly under `tests/` (the PSR-4 path `WCEPro\Tests` → `tests/`) without any env-var gate or `@group` annotation. The class is `final class ShortcodesRegisteredRouteTest extends \WP_UnitTestCase` with namespace `WCEPro\Tests`, matching all other premium test files. Discovery via `vendor/bin/phpunit --testdox tests/ShortcodesRegisteredRouteTest.php` (run inside `wce_premium_php_cli`) confirms the four test methods are present; no opt-in is required.

**`handoff-runtime-read` (weight 5, universal)**

Applied by the generator reading `RestController.php` in targeted sections rather than loading the entire 2330-line file: first offset 1–80 (constructor + namespace), then offset 155–580 (register() method), then offset 1118–1165 (handler family context for placement). Handler method count and location were confirmed via `rg -n "public function handle"` rather than full-file read. This kept context-window usage proportional to what was actually needed.

### Next action

The cross-plugin field-type discovery infrastructure task (wpi-6-3) is the next pending task in phase 6 with empty dependencies array. It is the load-bearing prerequisite for wpi-6-4's shortcode.yaml field-type config.
