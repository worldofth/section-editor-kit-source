## What was implemented

A single new PHP file was authored: `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. This is the test-only mu-plugin that powers fixture isolation for the automated E2E suite.

The file follows the shape of `bedrock-disallow-indexing.php` exactly: WordPress plugin header docblock, no namespace, `if (...) { return; }` env-gate at file top before any side effects, constants defined after the gate, and `add_action`/`add_filter` calls ordered per the prompt spec.

The `getenv()` call (not `$_ENV`) is used for the env-gate, following the gotcha noted in the project plan for Docker PHP-FPM reliability. The `WCE_E2E_FIXTURES_DIR` constant computes `dirname(__FILE__) . '/../fixtures'` without `realpath()`, per the spec directive that the consumers should handle non-existence rather than having the mu-plugin fail loudly at load time. The path resolves correctly from both the source location (`tests/e2e/mu-plugin/`) and the copy-mounted location (`site/web/app/mu-plugins/`) because both have the same `../fixtures` ancestry structure once e2e-3-2 and e2e-3-3 land.

The `wp_loaded` hook for `addLocation()` follows the gotcha in the project plan: Sage's `ThemeServiceProvider` boots before `wp_loaded`, so Acorn's view bindings are already registered by the time the hook fires — `wp_loaded` is the safe re-entry point.

## Files changed

- `/data/projects/wp-component-editor/tests/e2e/mu-plugin/wce-e2e-fixtures.php` — New test-only mu-plugin; env-gated on `WCE_E2E_FIXTURES=1`, registers `wce_e2e_test` post type, overrides `wpce/theme_directory` filter, and injects Blade view paths via `addLocation()` on `wp_loaded`.

## Deviations

None. The file follows every directive in the prompt verbatim: env-gate via `getenv()`, constant defined after gate, `add_action('init', ...)` for post type, `add_filter('wpce/theme_directory', ...)` for filter override, `add_action('wp_loaded', ...)` for view-finder injection, no namespace, no Composer autoload dependency, no REST endpoints, no capability checks.

## Lessons applied

**`fixture-isolation-for-round-trip-tests`** (prescribed): The entire mu-plugin exists to encode this lesson operationally. The fixture infrastructure it enables — a dedicated test-fixtures directory at `tests/e2e/fixtures/`, isolated from the shipping theme — is the direct application of the lesson's third strategy (dedicated test-fixtures directory). The lesson states that committed shipped fixtures must never be used as round-trip save test beds; this mu-plugin redirects the `wpce/theme_directory` filter so that the E2E suite's save operations hit `tests/e2e/fixtures/` rather than `site/web/app/themes/sage/`, which would constitute exactly the corruption scenario the lesson describes.

## Acceptance Reasoning

**Acceptance criterion A4**: "The test-only mu-plugin gated on `WCE_E2E_FIXTURES=1` loads inert in production environments."

The env-gate is the second statement in the file (immediately after the `<?php` opening tag and plugin header docblock), and is an unconditional early `return;`:

```php
if (getenv('WCE_E2E_FIXTURES') !== '1') {
    return;
}
```

Every side effect in the file — the `define()` of `WCE_E2E_FIXTURES_DIR`, the `add_action('init', ...)`, the `add_filter('wpce/theme_directory', ...)`, and the `add_action('wp_loaded', ...)` — comes on lines 13–29, all strictly after the gate at lines 9–11. There is no PHP code between the closing `*/` of the docblock (line 7) and the env-gate check (line 9) that could execute as a side effect.

Consequence: in any environment where `WCE_E2E_FIXTURES` is absent or set to any value other than the string `"1"`, `getenv()` returns `false` (or the non-"1" string), the condition evaluates to `true`, and PHP executes `return;` — exiting the file scope before any define, hook, filter, or post-type registration fires. The WordPress runtime proceeds exactly as if the file did not exist.

The PHPUnit suite (`make test`) runs without `WCE_E2E_FIXTURES` set. When e2e-3-3 copy-mounts this file into `site/web/app/mu-plugins/`, the existing 543 PHP tests will exercise the inert path implicitly on every `make test` invocation, providing continuous automatic verification of A4 at zero additional test-authoring cost.
