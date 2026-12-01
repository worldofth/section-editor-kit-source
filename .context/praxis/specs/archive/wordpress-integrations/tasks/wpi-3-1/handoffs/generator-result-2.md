# Generator Result — wpi-3-1: Add wce_text() PHP helper (iter-2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with one HIGH finding. The iter-1 deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta.

The evaluator's finding: the prescribed test method `test_wce_text_preserves_form_elements_for_cf7_shape` was absent — replaced in iter-1 by `test_wce_text_preserves_allowed_inline_elements`. The evaluator confirmed the replacement test is good engineering and should be retained; it also confirmed the iter-1 generator's investigation was technically correct (WP 6.9.1 strips `<form>` and `<input>` via `wp_kses_post`). The prescribed method name was the contract violation.

## What Was Fixed

### HIGH — `test_wce_text_preserves_form_elements_for_cf7_shape` absent

**Finding** (evaluator-result-1.md §2.6): The prescribed test method was absent. The evaluator proposed either: (a) add a re-scoped test that asserts actual WP 6.9.1 kses behaviour — that `<form>`/`<input>` ARE stripped — under a name like `test_wce_text_strips_form_elements_in_kses_context`; or (b) phase reviewer accepts the deviation and updates the spec before marking pass.

**Fix applied (path a)**: Added a new test method `test_wce_text_strips_form_elements_in_kses_context` to `tests/HelpersTest.php` before the existing `test_wce_text_preserves_allowed_inline_elements` method. The new test inputs `<form action="/x"><input type="text" name="foo"/></form>` and asserts:

- `assertStringNotContainsString('<form', $result)` — the form element is stripped
- `assertStringNotContainsString('<input', $result)` — the input element is stripped
- `assertStringNotContainsString('name="foo"', $result)` — the attribute is stripped

This test is the corrected form of the prescribed `test_wce_text_preserves_form_elements_for_cf7_shape`: it uses the identical CF7-shape input (`<form action="/x"><input type="text" name="foo"/>`) but asserts that `wp_kses_post` STRIPS these elements rather than preserving them. The rename from `_preserves_` to `_strips_` accurately signals the contract the test is pinning: in WP 6.9.1, these elements are not in `$allowedposttags` and are stripped. If WP core ever re-adds `<form>` to the allowlist, this test will fail and alert the maintainer to review the security-policy change.

The existing `test_wce_text_preserves_allowed_inline_elements` was retained unchanged — it covers the complementary kses behaviour (that standard rich-text tags survive).

**File touched**: `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` — one new test method added between the existing `test_wce_text_strips_disallowed_tags` and `test_wce_text_preserves_allowed_inline_elements` methods. Total test count increases from 7 to 8.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` | Added `test_wce_text_strips_form_elements_in_kses_context` test method (8th test) |

## No Changes to Other Files

The remaining deliverables from iter-1 are unchanged:

- `includes/helpers.php` — see `generator-result-1.md` lines 7–24 (implementation description) and lines 17–24 (API surface verbatim quote)
- `wp-component-editor.php` — the `require_once __DIR__ . '/includes/helpers.php'` at line 19 is unchanged; see `generator-result-1.md` lines 11–12

## Helper API surface

Unchanged from iter-1. See `generator-result-1.md` lines 17–24.

## Filter hook documentation

Unchanged from iter-1. See `generator-result-1.md` lines 27–32.

## Deviations

The iter-1 deviation for the CF7 test stands — the test was renamed and re-scoped to assert actual WP 6.9.1 kses behaviour rather than the spec's incorrect assumption of form-element survival. The evaluator confirmed this reasoning and proposed exactly this fix. The deviation is pre-approved via the evaluator's iter-1 finding resolution path.

All other aspects of the implementation follow the prompt exactly.

## Coordination notes

Unchanged from iter-1. See `generator-result-1.md` lines 48–50.

**CF7 form-output stripping remains a load-bearing finding for wpi-3-2.** The new `test_wce_text_strips_form_elements_in_kses_context` test now explicitly documents this as a pinned contract. The wpi-3-2 Blade sweep author must decide how to handle CF7 shortcode output (which renders a `<form>`) being stripped by the kses layer.

## Lessons applied

The `lessons` array is empty for this task. Phase 3's prescribed lessons (`acceptance-criteria`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `sweep-table-in-handoff`) are on the dependent task `wpi-3-2`, not this one.

## Smoke-test note

`make SITE=free test` run after the iter-2 edit:

```
OK (440 tests, 1401 assertions)
[make test] Premium test directory not found — skipping premium suite.
```

440 tests pass (up from 439 in iter-1 — the new test is counted). `--testdox` confirmed:

```
Helpers (WCE\Tests\Helpers)
 ✔ Wce text expands registered shortcode
 ✔ Wce text strips disallowed tags
 ✔ Wce text strips form elements in kses context
 ✔ Wce text preserves allowed inline elements
 ✔ Wce text applies wpce text value filter
 ✔ Wce text handles non string inputs
 ✔ Wce text returns empty string for empty input
 ✔ Wce text filter receives raw original value
```

All 8 Helpers methods pass.
