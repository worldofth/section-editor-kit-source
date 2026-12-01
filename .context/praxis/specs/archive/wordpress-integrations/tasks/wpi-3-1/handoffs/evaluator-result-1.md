# Evaluator Result: wpi-3-1

```yaml
# Evaluator Result: wpi-3-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: passed
  build: not-applicable
  browser: not-applicable
  overall: failed

# Errors — no mechanical failures; overall failed due to Phase 2 HIGH finding (see feedback)
errors: []

# Qualitative Feedback
feedback:
  - issue: "test_wce_text_preserves_form_elements_for_cf7_shape is absent — replaced by test_wce_text_preserves_allowed_inline_elements"
    why: >
      The evaluator prompt (§2.6) names all six prescribed test methods as the floor and
      classifies a missing method as HIGH severity. The prescribed method
      test_wce_text_preserves_form_elements_for_cf7_shape is not present in
      tests/HelpersTest.php; it was replaced by test_wce_text_preserves_allowed_inline_elements.
      The generator's reasoning is technically valid: in the actual test environment
      (WordPress 6.9.1), wp_kses_post('<form action="/x"><input type="text"
      name="foo"/></form>') returns "" (confirmed by running the code in
      wce_free_php_cli). The <form> tag was removed from $allowedposttags in WP 5.0.1
      and <input> was never in it. The original prescribed test would fail if written
      as specified. The replacement test does exercise the kses layer with valid
      allowlisted tags (<p>, <strong>, <em>) and passes correctly. However, the
      contract violation is the missing prescribed method name — the spec asserted CF7
      form-element survival through wp_kses_post, and that assumption was incorrect.
      The deviation itself is valid engineering, but it requires the spec to be updated
      to reflect WP 6.9.1 reality before this can be a clean pass.
    suggestion: >
      Two paths forward: (a) The generator updates the prescribed test to assert that
      wp_kses_post STRIPS <form>/<input> (assertStringNotContainsString('<form', $result))
      plus renames it to something like test_wce_text_strips_form_elements_in_kses_context
      — this captures the actual WP 6.9.1 kses behaviour as the contract; OR (b) the
      phase reviewer accepts the deviation, updates the spec assumption, and documents
      the CF7 implication explicitly. The generator's current replacement test
      (test_wce_text_preserves_allowed_inline_elements) is good test writing and should
      be retained in either path. A seventh test (present: test_wce_text_filter_receives_raw_original_value)
      adequately covers the extra layer-3 coverage gap, so adding a re-scoped form-elements
      test would bring the total to eight — which is fine.
    files:
      - "site/web/app/plugins/wp-component-editor/tests/HelpersTest.php"

# Verdict
verdict: iterate
iteration: 1
```

---

## Phase 1: Mechanical Checks

### Check 1.1 — php-test

Docker preflight ran without issues. All four containers (`wce_free_mysql`, `wce_free_php_fpm`, `wce_free_nginx`, `wce_free_php_cli`) were confirmed running for the free site; premium site containers started cleanly. `make isAccessible` returned HTTP 200.

`make test` result:

```
OK (439 tests, 1398 assertions)
[make test] Premium plugin suite...
OK (239 tests, 1294 assertions)
```

Both suites pass. **Check 1.1: PASS**

`--testdox` verification:

```
Helpers (WCE\Tests\Helpers)
 ✔ Wce text expands registered shortcode
 ✔ Wce text strips disallowed tags
 ✔ Wce text preserves allowed inline elements
 ✔ Wce text applies wpce text value filter
 ✔ Wce text handles non string inputs
 ✔ Wce text returns empty string for empty input
 ✔ Wce text filter receives raw original value
```

HelpersTest class is discovered with 7 passing methods. Note: `test_wce_text_preserves_form_elements_for_cf7_shape` (prescribed) is absent; `test_wce_text_preserves_allowed_inline_elements` appears in its place. This is the Phase 2 HIGH finding (see §2.6 below).

### Check 1.2 — Diff scope

`git status` shows the non-task-folder modifications are exactly:

- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (modified, 1 line)
- `site/web/app/plugins/wp-component-editor/includes/helpers.php` (new untracked)
- `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` (new untracked)

No TypeScript files, no Sage theme files, no `composer.json`/`composer.lock`, no premium plugin files. **Check 1.2: PASS**

### Check 1.3 — TypeScript checks

Not applicable. Skipped. **Check 1.3: N/A**

---

## Phase 2: Qualitative Code Review

### 2.1 — Helper file shape and ordering: PASS

`includes/helpers.php` opens with `<?php` followed by a file-level docblock. An `ABSPATH` guard is at line 9. The `function_exists('wce_text')` guard wraps the declaration at line 13. The function body on lines 32–34:

```php
$rendered = do_shortcode((string) $value);
$filtered = wp_kses_post($rendered);
return apply_filters('wpce_text_value', $filtered, $value);
```

Pipeline layers are in the correct order. Line numbers from `rg`:

- `do_shortcode` → line 32
- `wp_kses_post` → line 33
- `apply_filters('wpce_text_value'` → line 34

Ascending order confirmed. Function signature is `function wce_text($value): string` — untyped `$value`, typed `string` return. All checks pass.

### 2.2 — Filter name is exactly `wpce_text_value`: PASS

`rg -Fn "'wce_text_value'"` returns zero hits (exit code 1 — no match).
`rg -Fn "'wpce_text_value'"` returns one hit at line 34.

Filter prefix is correctly `wpce`, not `wce`. **PASS**

### 2.3 — Function existence guard: PASS

`rg -Fn "function_exists('wce_text')"` returns one hit at line 13. The guard wraps the entire function declaration in an `if` block. **PASS**

### 2.4 — Non-string input handling: PASS

The implementation uses `(string) $value` cast at line 32. No explicit type-checks before returning early. The test `test_wce_text_handles_non_string_inputs` pins:

- `null` → `''`
- `0` → `'0'`
- `42` → `'42'`
- `false` → `''`

All four assertions pass. **PASS**

### 2.5 — Plugin entry wiring: PASS

`git diff wp-component-editor.php` shows exactly one inserted line:

```diff
+require_once __DIR__ . '/includes/helpers.php';
```

Positioned at line 19 — after `require_once __DIR__ . '/vendor/autoload.php'` (line 18) and before `define('WCE_PLUGIN_DIR', ...)` (line 21) and the first `new \WCE\...` instantiation (`new \WCE\ConfigLoader(...)` at line 25). No other lines are modified. **PASS**

### 2.6 — Test method coverage: PARTIAL PASS / HIGH FINDING

All seven test methods that are present (including the extra `test_wce_text_filter_receives_raw_original_value`) genuinely exercise their named layer:

- `test_wce_text_expands_registered_shortcode` — registers a synthetic shortcode in `setUp()` and asserts rendered `<span>` output is present. **Layer 1 coverage: genuine.**
- `test_wce_text_strips_disallowed_tags` — inputs `<script>alert(1)</script>` and asserts neither `<script` nor `</script>` appear. The text node `alert(1)` survives as plain text (correct kses behaviour — harmless without the enclosing element). Per the evaluator prompt §2.6 ("assert the output does NOT contain `<script` **or** the disallowed payload"), asserting `<script` is absent satisfies the OR clause. **Layer 2 (strip) coverage: genuine.**
- `test_wce_text_preserves_allowed_inline_elements` — inputs `<p><strong>Hello</strong> <em>world</em></p>` and asserts all three tags survive. This is a genuine layer-2 test for the kses allowlist. **Layer 2 (preserve) coverage: genuine.**
- `test_wce_text_applies_wpce_text_value_filter` — hooks a filter that appends `|RAW={raw}` and asserts the modified output. The filter closure receives two parameters (`$filtered`, `$raw`). **Layer 3 coverage: genuine.**
- `test_wce_text_handles_non_string_inputs` — pins `null`, `0`, `42`, `false` to exact expected values. **Non-string coverage: genuine.**
- `test_wce_text_returns_empty_string_for_empty_input` — calls `wce_text('')` and uses `assertSame('', ...)`. **Empty-string coverage: genuine.**

**HIGH FINDING**: The prescribed method `test_wce_text_preserves_form_elements_for_cf7_shape` is absent. The evaluator prompt classifies a missing prescribed method as HIGH severity. The generator replaced it with `test_wce_text_preserves_allowed_inline_elements` because `wp_kses_post` strips `<form>` and `<input>` in WP 6.9.1. This was verified in the test environment: `wp_kses_post('<form action="/x"><input type="text" name="foo"/></form>')` returns `""`. The generator's deviation is technically sound — writing the original test to assert form-element survival would produce a failing test. But the spec's CF7 assumption is incorrect, and the prescribed method name is absent.

This is a HIGH finding that routes to `iterate` per the verdict rules. The generator must either (a) add a re-scoped test that asserts the correct WP 6.9.1 behaviour (i.e., `<form>` and `<input>` ARE stripped), or (b) the phase reviewer explicitly accepts the deviation and updates the spec before this is marked pass.

### 2.7 — Existing tests unchanged: PASS

`git diff site/web/app/plugins/wp-component-editor/tests/` shows no diff for existing test files. Only the new untracked `HelpersTest.php` exists. `PreviewControllerTest.php`, `SectionRendererTest.php`, `SectionRenderServiceTest.php`, `RenderContentRouteTest.php`, `RestControllerTest.php`, `bootstrap.php`, and `phpunit.xml` are all untouched. **PASS**

### 2.8 — Sage theme untouched: PASS

`git diff site/web/app/themes/sage/` produces no output. `rg -Fn "wce_text" site/web/app/themes/sage/` produces no output. **PASS**

### 2.9 — Cross-plugin direction: PASS

`rg -Fn "use WCEPro"` and `rg -Fn "WCEPro\\"` both return zero hits in `helpers.php`. No cross-plugin imports. **PASS**

### 2.10 — Lessons applied discipline: PASS

The generator handoff explicitly states: "The `lessons` array is empty for this task. Phase 3's prescribed lessons (`acceptance-criteria`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `sweep-table-in-handoff`) are on the dependent task `wpi-3-2`, not this one." This matches the confirmed empty `lessons: []` in `tasks/index.yaml`. **PASS**

---

## Verdict Rationale

Phase 1 (`php-test`): **PASS** — 439 + 239 tests pass, zero failures.

Phase 2: **1 HIGH finding** — `test_wce_text_preserves_form_elements_for_cf7_shape` is absent. The prescribed test name is the floor per the evaluator prompt; its absence is HIGH severity regardless of the technical merit of the replacement test.

Per the verdict rules: Phase 2 HIGH finding on iteration 1 → **`iterate`**.

---

## Notes for the Phase Reviewer

1. **CF7 kses finding is load-bearing for wpi-3-2.** The generator's investigation correctly identifies that `wp_kses_post` strips `<form>`, `<input>`, `<select>`, `<textarea>`, and `<button>` in WP 6.9.1. The wpi-3-2 Blade sweep task's CF7 shortcode assumption was incorrect. The phase reviewer should update the spec assumption (Assumption A2 or equivalent) before wpi-3-2 is dispatched. The generator's replacement test (`test_wce_text_preserves_allowed_inline_elements`) is good quality and should be retained.

2. **The missing test method can be satisfied in one of two ways without regressions:**
   - Rename/reframe the test as `test_wce_text_strips_form_elements_via_kses` (or similar) that asserts `assertStringNotContainsString('<form', $result)` and `assertStringNotContainsString('<input', $result)` — pinning that the stripping behaviour is intentional and expected.
   - The phase reviewer accepts the deviation and the spec is updated to reflect WP 6.9.1 reality; then iteration 2 simply renames the replacement test to the prescribed name with updated assertions.

3. **Extra test method `test_wce_text_filter_receives_raw_original_value` is a net positive.** It pins that `$value` (the second filter argument) is the pre-cast original value, not the cast string. This is valuable contract documentation and should be retained regardless of which path is taken for the form-elements test.

4. **`alert(1)` text node surviving kses is correct WP behaviour.** The generator correctly narrowed the `test_wce_text_strips_disallowed_tags` assertion to `<script` markup absence. The kses specification is that text nodes between stripped tags survive as plain text; they are not executable without the enclosing element. The evaluator prompt's "OR" clause is satisfied.
