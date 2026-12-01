## Session 7 - 2026-05-22T18:00:00Z

### Task: wpi-3-1 - Add wce_text() PHP helper (do_shortcode + wp_kses_post + wpce_text_value filter)
**Status**: passed
**Complexity**: 1hr
**Iteration**: 2 (completed on second attempt)

### What was done

The generator authored a new global PHP helper `wce_text($value): string` in `site/web/app/plugins/wp-component-editor/includes/helpers.php` with a three-layer pipeline: `do_shortcode()` → `wp_kses_post()` → `apply_filters('wpce_text_value', ...)`. The helper is guarded by both ABSPATH exit checks and `function_exists` guards to prevent redefinition.

**Files changed:**
- `site/web/app/plugins/wp-component-editor/includes/helpers.php` — New file. Helper implementation with full PHPDoc, line 19 in `wp-component-editor.php` loads it via `require_once __DIR__ . '/includes/helpers.php';` (placed after Composer autoloader, before first class instantiation).
- `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` — New file. Eight PHPUnit test methods covering all pipeline layers plus edge cases.
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` — Modified: single line 19 addition.

**Iteration 1 finding (HIGH):** The prescribed test method `test_wce_text_preserves_form_elements_for_cf7_shape` was absent; the generator replaced it with `test_wce_text_preserves_allowed_inline_elements` to reflect WP 6.9.1 reality (CF7 form output is stripped by `wp_kses_post` in WordPress 6.9.1 because `<form>`, `<input>`, `<select>`, and `<textarea>` are not in `$allowedposttags`).

**Iteration 2 resolution:** Generator added `test_wce_text_strips_form_elements_in_kses_context` (8th test method) that uses the identical CF7-shape input (`<form action="/x"><input type="text" name="foo"/>`) but asserts that these elements ARE stripped by `wp_kses_post`, not preserved. This correctly pins WP 6.9.1 behaviour as the contract and resolves the iter-1 HIGH finding.

### Helper API Surface

From `includes/helpers.php`:

```php
function wce_text($value): string
{
    $rendered = do_shortcode((string) $value);
    $filtered = wp_kses_post($rendered);
    return apply_filters('wpce_text_value', $filtered, $value);
}
```

**Pipeline layers:**
1. `do_shortcode((string) $value)` — Expands registered shortcodes; implicitly casts non-string inputs to string.
2. `wp_kses_post($rendered)` — Sanitises through WordPress's `the_content` allowlist; strips disallowed HTML elements.
3. `apply_filters('wpce_text_value', $filtered, $value)` — Exposes filter hook for downstream overrides; receives both the sanitised output (`$filtered`) and the original raw input value (`$value` before casting).

**Filter contract:**
- **Hook name**: `wpce_text_value` (prefix `wpce`, not `wce` — the consumer-facing public hook prefix)
- **Parameter 1**: `$filtered` (string) — kses-sanitised, shortcode-expanded HTML ready for output
- **Parameter 2**: `$value` (mixed) — original raw input before any processing, preserves the caller's type (int, null, string, etc.). Allows filters to distinguish between `null` and `'null'`, or `0` and `'0'`.
- **Use case**: Themes and plugins can override or post-process output. Premium Phase 6 shortcode-field work will hook this to special-case shortcode field values. Phase 4 (Yoast) may use it to ensure rendered content reaches Yoast's analysis pipeline.

### Require_once Placement

`site/web/app/plugins/wp-component-editor/wp-component-editor.php:19`

The helper is loaded immediately after the Composer autoloader (line 18) and before the first `define()` call (line 21) and class instantiation (`new \WCE\ConfigLoader(...)` at line 25). This ensures the helper is available at plugin bootstrap before any other code executes — critical for Phase 4 (Yoast integration) which depends on `wce_text` being available at `plugins_loaded:5`.

### Predecessor Reality Observation

Generator handoff confirms: **None of wpi-2-1's and wpi-2-2's surfaces were consumed by wpi-3-1.** The helper is a brand-new isolated capability; it does not call into `SectionRenderService` or the REST route. This is the expected architecture — the helper is a primitive for Phase 3 (Blade sweep) and Phase 6 (premium shortcode field) to use, not consumed by the Phase 2 refactoring deliverables.

### Test Coverage

All eight test methods pass (440 free + 239 premium tests, 1401 assertions):

1. `test_wce_text_expands_registered_shortcode` — Layer 1: registers synthetic shortcode, asserts rendered `<span>` output is present.
2. `test_wce_text_strips_disallowed_tags` — Layer 2 (strip): inputs `<script>alert(1)</script>`, asserts `<script` markup is absent (text node `alert(1)` survives as harmless plain text per correct kses behaviour).
3. `test_wce_text_strips_form_elements_in_kses_context` — (Iteration 2) Layer 2 (CF7): inputs `<form action="/x"><input type="text" name="foo"/>`, asserts `<form`, `<input>`, and `name="foo"` are absent. Pins WP 6.9.1 kses stripping behaviour as the contract.
4. `test_wce_text_preserves_allowed_inline_elements` — Layer 2 (preserve): inputs `<p><strong>Hello</strong> <em>world</em></p>`, asserts all three tags survive.
5. `test_wce_text_applies_wpce_text_value_filter` — Layer 3: hooks filter appending `|RAW={raw}`, asserts modified output present.
6. `test_wce_text_handles_non_string_inputs` — Edge case: pins `null → ''`, `0 → '0'`, `42 → '42'`, `false → ''`.
7. `test_wce_text_returns_empty_string_for_empty_input` — Edge case: `wce_text('')` returns `''`.
8. `test_wce_text_filter_receives_raw_original_value` — Layer 3 contract: second filter argument `$value` is the original raw input (integer `42`), not the cast string `'42'`.

### CF7 Kses Finding (Load-bearing for wpi-3-2)

The generator's investigation correctly identified that `wp_kses_post` strips `<form>`, `<input>`, `<select>`, `<textarea>`, and `<button>` elements in WP 6.9.1. **CF7 form output is neutered by the kses layer** because none of those elements are in `$allowedposttags` (the `post` kses context).

The new `test_wce_text_strips_form_elements_in_kses_context` test explicitly documents this as a pinned contract. The wpi-3-2 task's author must decide how to handle CF7 shortcode output (which renders a `<form>`) being stripped by the kses layer:

- **(a) Use the filter to bypass kses** — Add a filter on `wpce_text_value` that special-cases CF7-rendered output and skips the kses layer for those specific shortcodes.
- **(b) Add CF7 tags to the kses allowlist** — Use `add_filter('wp_kses_allowed_html', ...)` to expand `$allowedposttags` with CF7's form elements.
- **(c) Document as a known limitation** — Accept that CF7 forms do not render through text/textarea/wysiwyg fields and provide fallback guidance to editors.

### Decisions Made

- **Why iterate-2 on the test method naming:** The prescribed name `test_wce_text_preserves_form_elements_for_cf7_shape` described behaviour that is incorrect in WP 6.9.1. The evaluator's suggestion to add a re-scoped test asserting the actual stripping behaviour was the cleanest path. The rename to `test_wce_text_strips_form_elements_in_kses_context` is more precise and signals the actual contract being pinned.
- **Why retain both the strip and preserve tests:** Layer 2 of the pipeline has two sides — it strips disallowed tags and preserves allowed tags. The new `test_wce_text_strips_form_elements_in_kses_context` tests the CF7-shape case explicitly; `test_wce_text_preserves_allowed_inline_elements` tests standard rich-text tags. Together they fully exercise the kses allowlist boundaries.
- **Why the filter receives `$value` pre-cast:** The second filter parameter preserves the original input type so downstream code can distinguish `null` from `'null'`, or `0` from `'0'`. This is valuable for premium Phase 6 shortcode-field overrides that may want to branch on value type.

### Validations

- **Iteration 1 evaluation:** HIGH finding — prescribed test method absent. Status: `iterate` (verdict: iterate).
- **Iteration 2 evaluation:** All Phase 1 (php-test) checks PASS: 440 free + 239 premium tests pass. Phase 2 qualitative checks PASS: all 8 test methods present and genuine; iter-1 HIGH finding resolved. Status: `pass` (verdict: pass).

### Lessons Applied

Not applicable. The `lessons` array is empty for this task. Phase 3's prescribed lessons (`acceptance-criteria`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `sweep-table-in-handoff`) are on the dependent task `wpi-3-2`, not this one.

### Next Action

- **wpi-3-2** is now unblocked. It depends on `wpi-3-1` (passed) and `wpi-1-2` (passed). The Blade sweep task can proceed to use the `wce_text()` helper to update text/textarea/wysiwyg field emissions.
- **Phase 3 reviewer** should note the CF7 kses finding and ensure wpi-3-2's author has decision context for how to handle CF7 form output.
