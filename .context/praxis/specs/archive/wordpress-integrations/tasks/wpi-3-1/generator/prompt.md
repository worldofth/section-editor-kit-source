# Generator — wpi-3-1: Add wce_text() PHP helper

You are a generator authoring a new PHP helper function for the free `wp-component-editor` plugin. The helper, `wce_text($value)`, is the plugin-side primitive that text-typed Blade outputs will route through (the Sage theme block-template sweep happens in the dependent task `wpi-3-2`; you do NOT touch any Blade template here).

The helper's body is a three-layer pipeline:

```php
function wce_text($value): string {
    $rendered = do_shortcode((string) $value);
    $filtered = wp_kses_post($rendered);
    return apply_filters('wpce_text_value', $filtered, $value);
}
```

Each layer's purpose is load-bearing — change the ordering and the contract breaks:

1. **`do_shortcode((string) $value)` FIRST** — expands `[contact-form-7 id="123"]` and any other registered shortcode into its rendered HTML output (a `<form>` element, in CF7's case). The `(string)` cast handles non-string inputs (null, int, false, array) without a deprecation warning under PHP 8.x; an `array`-to-string cast emits a notice but does not crash and the test pins the behaviour.
2. **`wp_kses_post($rendered)` SECOND** — sanitises the expanded HTML through WordPress's `the_content`-equivalent allowlist. CF7's `<form>` output survives this (`form`, `input`, `label`, `textarea`, `select`, `option`, `button` are all in `kses_post`'s allowlist).
3. **`apply_filters('wpce_text_value', $filtered, $value)` THIRD** — gives themes and other plugins a hook to override or post-process the result. The filter passes both the post-kses HTML AND the original raw value so a downstream filter can choose to operate on either.

The filter tag is `wpce_text_value` (with the `wpce` prefix — note the trailing `e`), per the spec. This is intentional: the plugin uses `wce` internally for class names and constants, but the public-facing filter and action hooks use `wpce` as the consumer-facing prefix to avoid collision with other plugins that may register `wce_*` filters.

## Working Directory

All file operations and commands run from this working directory:

```
/data/projects/wp-component-editor/
```

Prefix `cd /data/projects/wp-component-editor/ && ...` for any Bash invocation that depends on a specific cwd (e.g., `make test`). Do not silently omit the literal prefix.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context to Read First

Read these in this order before opening any source file you intend to edit:

1. **`generator/predecessor-output.md`** in this task folder — names the completed predecessor tasks and explicitly states none of their surfaces are consumed by this task. Read it so you do not spend cycles investigating `SectionRenderService` or the REST route.
2. **`.context/praxis/specs/wordpress-integrations/spec.md`** — the Requirements section's "Shortcode pass-through (Phase 3)" subsection is the contract this task partially satisfies (the helper authoring half; the Blade sweep half is `wpi-3-2`).
3. **`.context/praxis/specs/wordpress-integrations/project-plan.md`** Phase 3 — the file:line references, the helper-shape pseudocode, the gotcha about `wp_kses_post` and CF7 form survival.
4. **`site/web/app/plugins/wp-component-editor/wp-component-editor.php`** — the plugin entry. You will add a `require_once` for the new helper file in the bootstrap block.
5. **`site/web/app/themes/sage/app/helpers.php`** — the EXISTING `wce_image` / `wce_image_url` helpers. **Read this to understand the existing pattern, but NOTE the helper location decision below: these theme-side helpers are NOT a precedent for where wce_text() lives.**

## Predecessor Output

This task has the dependency `wpi-2-2` declared in `tasks/index.yaml`. Transitively, the completed predecessor surfaces are documented in `generator/predecessor-output.md` (read it first). **The short version: none of `wpi-1-1`, `wpi-1-2`, `wpi-2-1`, or `wpi-2-2`'s surfaces are consumed by this task.** You do not call `SectionRenderService`, you do not fire a REST request, you do not interact with CF7's plugin code directly — you simply call `do_shortcode()` on a string and CF7's globally-registered shortcode hook does the work.

CF7's shortcode is registered globally by the `contact-form-7` plugin (active on both docker sites since `wpi-1-1`). At PHPUnit runtime, the WordPress test harness loads active plugins; CF7's shortcode tag `contact-form-7` is therefore present in `$GLOBALS['shortcode_tags']` during tests. Your tests can rely on this OR can register a synthetic test-only shortcode (`add_shortcode('test_sc', fn () => '<span class="test-sc">HELLO</span>')`) in `setUp()` for hermetic test isolation — pick the synthetic-shortcode route to avoid coupling tests to CF7's specific output shape.

## Helper Location Decision

The plan and the spec's Requirements section both prescribe `wce_text()` as a **plugin-side** helper, not a theme-side helper. This decision is intentional and load-bearing — do not relocate the helper to the Sage theme even though `wce_image` / `wce_image_url` live there.

Rationale:

- The existing `wce_image` / `wce_image_url` globals at `site/web/app/themes/sage/app/helpers.php` are **thin wrappers** over the plugin's `wce()->imageTag()` and `wce()->imageUrl()`. Their body is one line each. They live in the theme because they delegate to the plugin via the `wce()` accessor; the actual logic is plugin-side.
- `wce_text()` has **real logic** — three layers of transformation, a filter hook, non-string input handling. None of it is theme-specific.
- Phase 4 (Yoast SEO integration) and Phase 6 (premium shortcode field) both rely on `wce_text()` semantics being available globally without requiring Sage as a hard dependency. A theme-side helper would force Sage on every consumer; a plugin-side helper is theme-agnostic.
- The spec's Phase 3 "Requirements" section is plugin-framed: "New `wce_text()` PHP helper (do_shortcode + wp_kses_post + `wpce_text_value` filter)" without naming a host theme.

The helper lives in a new file:

```
site/web/app/plugins/wp-component-editor/includes/helpers.php
```

This file does NOT define a class. It defines one global function (`wce_text`) and is `require_once`'d from the plugin entry. The pattern matches WordPress's own convention of declaring plugin-provided global helpers in a dedicated helpers file (e.g., WP core's `wp-includes/formatting.php`).

## The New File

Create `site/web/app/plugins/wp-component-editor/includes/helpers.php` with:

```php
<?php
/**
 * Global helper functions exposed by the WP Component Editor plugin.
 *
 * These helpers are intentionally outside the WCE namespace so themes and other
 * plugins can call them without `use WCE\...` imports.
 */

if (! defined('ABSPATH')) {
    exit;
}

if (! function_exists('wce_text')) {
    /**
     * Render a text/textarea/wysiwyg field value with shortcode expansion and HTML sanitisation.
     *
     * Pipeline:
     *   1. do_shortcode()  — expand any registered shortcodes embedded in the value.
     *   2. wp_kses_post()  — sanitise the rendered HTML through WP's the_content allowlist.
     *   3. apply_filters('wpce_text_value', $filtered, $original) — theme/plugin override hook.
     *
     * Non-string inputs are cast to string before processing (null becomes '', int becomes
     * its string form, etc.). Array inputs emit a PHP notice on cast but do not crash; the
     * pipeline returns the kses-sanitised representation.
     *
     * @param mixed $value The raw field value (typically a string from _wce_data, but
     *                     this helper does not assume the input type).
     * @return string The shortcode-expanded, kses-sanitised, filter-overridable HTML.
     */
    function wce_text($value): string
    {
        $rendered = do_shortcode((string) $value);
        $filtered = wp_kses_post($rendered);
        return apply_filters('wpce_text_value', $filtered, $value);
    }
}
```

The `function_exists` guard is defensive — it lets the file be `require_once`'d more than once without redefinition errors, and protects against a downstream consumer that monkey-patches the helper for testing. The `ABSPATH` guard is the standard WordPress entry-file pattern.

The PHPDoc block describes the pipeline at function scope; do not add a longer comment header at file scope beyond the small one shown above.

## Plugin Entry Wiring

Edit `site/web/app/plugins/wp-component-editor/wp-component-editor.php`:

After `require_once __DIR__ . '/vendor/autoload.php';` (line 18) and BEFORE the first `new \WCE\...` instantiation (currently at line 24), add:

```php
require_once __DIR__ . '/includes/helpers.php';
```

This places the helper load between the autoloader and the class instantiations. Helpers are not loaded by Composer's PSR-4 autoloader because they are not class files; the `require_once` is explicit.

The `require_once` placement matters because no current code consumes `wce_text()` at bootstrap time, but the spec's Phase 4 work (Yoast integration) will. Loading the helper before any class instantiation means a future Phase 4 callback hooked at `plugins_loaded:5` can call `wce_text()` safely.

## PHPUnit Test Class

Create `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php`:

```php
<?php

namespace WCE\Tests;

class HelpersTest extends \WP_UnitTestCase
{
    // ... test methods
}
```

Required test methods at minimum (six):

1. **`test_wce_text_expands_registered_shortcode`** — In `setUp()`, register a synthetic test-only shortcode (`add_shortcode('wpi3_test_sc', function ($atts) { return '<span class="wpi3-sc">HELLO ' . esc_attr($atts['who'] ?? 'WORLD') . '</span>'; });`). In `tearDown()`, remove it (`remove_shortcode('wpi3_test_sc');`). Then assert `wce_text('[wpi3_test_sc who="TOM"]')` contains the rendered `<span class="wpi3-sc">HELLO TOM</span>` HTML. This pins the layer-1 (do_shortcode) behaviour.

2. **`test_wce_text_strips_disallowed_tags`** — Assert `wce_text('<script>alert(1)</script>')` does NOT contain `<script` and does NOT contain `alert`. The kses layer strips the disallowed `<script>` element entirely. (`wp_kses_post` allows `<form>`, `<input>`, `<label>` and most form elements, but disallows `<script>` and `<iframe>`.) This pins the layer-2 (wp_kses_post) behaviour.

3. **`test_wce_text_preserves_form_elements_for_cf7_shape`** — Assert `wce_text('<form action="/x"><input type="text" name="foo"/></form>')` preserves the `<form` opening tag, the `<input` element, and the `name="foo"` attribute. CF7's rendered output is a `<form>` containing `<input>`, `<label>`, `<select>`, `<textarea>`, and `<button>` elements; this test pins that `wp_kses_post` does not strip those tags. (If the test fails, the helper would silently neuter CF7 in production — `wp_kses_post` is the right level for plugin-trusted-editor content but a regression in WP core's allowlist would surface here first.)

4. **`test_wce_text_applies_wpce_text_value_filter`** — Register a filter (`add_filter('wpce_text_value', function ($filtered, $raw) { return $filtered . '|RAW=' . $raw; }, 10, 2);`) in the test body, assert `wce_text('hello')` returns `'hello|RAW=hello'`, then `remove_filter` it in the same test method (or `tearDown`). This pins the layer-3 (filter) behaviour AND confirms the filter receives both `$filtered` and `$raw` as documented.

5. **`test_wce_text_handles_non_string_inputs`** — Assert `wce_text(null)` returns `''`, `wce_text(0)` returns `'0'`, `wce_text(42)` returns `'42'`, `wce_text(false)` returns `''`. The string cast handles each cleanly. Do NOT test the array case in a single-assertion form because PHP 8.1+ emits an `E_NOTICE` on `(string) $array` that PHPUnit may interpret as a failure depending on error handler config; if you want the array shape covered, wrap it in `@` or in a `set_error_handler` block. Recommended: skip the array case rather than mix error-suppression discipline into the test.

6. **`test_wce_text_returns_empty_string_for_empty_input`** — Assert `wce_text('')` returns `''` (the empty string short-circuits cleanly through all three layers: `do_shortcode('')` returns `''`, `wp_kses_post('')` returns `''`, `apply_filters('wpce_text_value', '', '')` returns `''` absent any registered filter).

If you find a seventh case worth pinning (e.g., "verify the filter receives the raw input even when raw is non-string"), add it — but the six above are the floor. Each one corresponds to a specific layer of the pipeline; missing any one means a layer can regress without test detection.

## Bootstrap-Test Verification

`HelpersTest` extends `\WP_UnitTestCase`. The free plugin's `tests/bootstrap.php` already includes the plugin entry file, so `wce_text` is defined globally at test-load time. No additional bootstrap edits are required.

Verify discovery via:

```
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli vendor/bin/phpunit --testdox 2>&1 | rg -A 12 "Helpers"
```

The `--testdox` output should list `Helpers` with all six (or more) test methods. If `Helpers` does not appear, the file is not in the suite path — check the PHPUnit config at `site/web/app/plugins/wp-component-editor/phpunit.xml` (or equivalent) for which directories are discovered.

## Lessons Applied — Enumeration Discipline

The task's `lessons` array in `tasks/index.yaml` is **empty** for `wpi-3-1`. Phase 3's prescribed lessons (`acceptance-criteria`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `sweep-table-in-handoff`) are on `wpi-3-2`'s array, not this task's.

Your handoff's "Lessons applied" section MUST state explicitly: **"The lessons array is empty for this task. Phase 3's prescribed lessons (acceptance-criteria, live-user-reproductions-belong-to-agent-browser-not-playwright, sweep-table-in-handoff) are on the dependent task wpi-3-2, not this one."** Do NOT paraphrase phase-level lessons as if they were task-level. Do NOT open the section with "No lessons were prescribed" without the explicit-empty-array statement above.

## Boundaries

- You do NOT touch `SectionRenderer.php`, `SectionRenderService.php`, `PreviewController.php`, `RestController.php`, or any other class file in `includes/`. The helper is namespace-free and lives in its own file.
- You do NOT touch any Sage theme file. The Blade template sweep is `wpi-3-2`'s deliverable.
- You do NOT touch any TypeScript / React file. This is a PHP-only task.
- You do NOT modify existing tests in `tests/` (only add `HelpersTest.php`).
- You do NOT modify the Assumption Validation Log in `spec.md`. (Assumption A7 about double-`do_shortcode()` calls is a Phase 3 concern but `wpi-3-2`'s documentation step is the right place to validate it after the sweep — not here.)
- You do NOT run `git add` / `git commit`. The orchestrator owns commits.
- You do NOT run validation (`make test`, etc.) for verdict purposes — the evaluator does that. You MAY run `make test` once as a smoke check before declaring done; capture its output for your handoff but do not gate on it.
- You do NOT spawn sub-agents.

## Deliverable Contract

After your work, the project state must satisfy all of:

- New file `site/web/app/plugins/wp-component-editor/includes/helpers.php` exists with the `wce_text` global function.
- New file `site/web/app/plugins/wp-component-editor/tests/HelpersTest.php` exists with at least six test methods covering each layer.
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` is modified: one new `require_once` line for `includes/helpers.php`, placed between the autoloader require and the first class instantiation.
- `git status` shows the three files above as modified or new, plus the task folder's handoff. No other files outside the task folder should be modified.
- `rg -Fn "function wce_text" site/web/app/plugins/wp-component-editor/includes/helpers.php` returns one hit.
- `rg -Fn "require_once __DIR__ . '/includes/helpers.php'" site/web/app/plugins/wp-component-editor/wp-component-editor.php` returns one hit.
- `rg -Fn "apply_filters('wpce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php` returns one hit (note: literal `wpce`, not `wce`).
- `rg -Fn "wce_text" site/web/app/themes/sage/` returns zero hits (the theme sweep is `wpi-3-2`'s deliverable, not yours — if you accidentally introduced a call site here, you went out of scope).
- A smoke run of `cd /data/projects/wp-component-editor/ && make test` does not error on `HelpersTest`; if it does, fix the test (or the helper, if a test exposed a helper bug).

## Self-Containment Check (Before Finishing)

Run these locally before writing your handoff:

```
cd /data/projects/wp-component-editor/ && rg -Fn "function wce_text" site/web/app/plugins/wp-component-editor/includes/helpers.php
cd /data/projects/wp-component-editor/ && rg -Fn "apply_filters('wpce_text_value'" site/web/app/plugins/wp-component-editor/includes/helpers.php
cd /data/projects/wp-component-editor/ && rg -Fn "do_shortcode" site/web/app/plugins/wp-component-editor/includes/helpers.php
cd /data/projects/wp-component-editor/ && rg -Fn "wp_kses_post" site/web/app/plugins/wp-component-editor/includes/helpers.php
cd /data/projects/wp-component-editor/ && rg -Fn "require_once" site/web/app/plugins/wp-component-editor/wp-component-editor.php
cd /data/projects/wp-component-editor/ && rg -Fn "wce_text" site/web/app/themes/sage/
cd /data/projects/wp-component-editor/ && git status
```

Expected:

- First four greps: one hit each (function definition + filter call + do_shortcode call + wp_kses_post call all present in `helpers.php`).
- Fifth grep: at least two hits (the existing `require_once __DIR__ . '/vendor/autoload.php'` plus the new `require_once __DIR__ . '/includes/helpers.php'`).
- Sixth grep: zero hits (no Sage theme call sites yet — those are `wpi-3-2`'s deliverable).
- `git status`: shows the three expected modifications and the task folder handoff. Nothing else.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is the current iteration, starting at 1) following the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include at minimum:

- **What was implemented** — one paragraph describing the helper file, the function body's three-layer pipeline, and the `require_once` placement.
- **Files changed** — list each file with absolute path from project root. For modifications, name the inserted line(s) with file:line cites against the post-edit state.
- **Helper API surface** — a verbatim quote of `helpers.php`'s `wce_text` signature and body. Future consumers will read this.
- **Filter hook documentation** — the filter tag (`wpce_text_value`), the parameters passed (`$filtered`, `$value`), and a one-sentence note on the use case (theme/plugin override). The premium plugin's Phase 6 work will hook this filter to special-case the shortcode field; `wpi-3-1` does not implement that, but documenting the contract helps `wpi-3-2`'s author and the Phase 4 Yoast generator.
- **Deviations** — "None." if you followed the prompt exactly. If you departed (e.g., chose a different filter parameter ordering, added a fourth pipeline step, gated `function_exists` differently), name what changed and why.
- **Lessons applied** — state explicitly that the `lessons` array is empty for this task per the discipline above. Name the Phase 3 lessons that are on `wpi-3-2` (not this task) so the reviewer can audit the boundary.
- **Smoke-test note** — if you ran `make test` as a smoke check, report the verdict (passed / failed-which-tests). The evaluator re-runs authoritatively.

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Docker bring-up hiccups, `make test` discovery surprises, PHPUnit `--testdox` interactions, repeated greps. Do not describe what you implemented — that belongs in the generator result.
