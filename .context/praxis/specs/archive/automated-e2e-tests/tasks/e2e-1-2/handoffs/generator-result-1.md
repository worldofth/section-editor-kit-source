# Generator Result: e2e-1-2 — `wpce/theme_directory` Filter on Free Plugin Entry

## What was implemented

Two lines in the free plugin entry file were updated to wrap the existing `get_template_directory()` arguments with `apply_filters('wpce/theme_directory', get_template_directory())`. This introduces a public WordPress filter that allows the theme directory used by `\WCE\ConfigLoader` and `\WCE\ConfigFileManager` to be overridden at runtime — the hook Phase 3's `e2e-3-1` mu-plugin will use to redirect `.wce.yml` discovery at the test fixture tree. No constructor signatures were changed; no other files were touched.

The default value of `get_template_directory()` is preserved verbatim as the second argument to `apply_filters`, satisfying acceptance criterion A3: when no callback is registered for `wpce/theme_directory`, `apply_filters` returns the default unchanged, so the production runtime is unaffected.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/wp-component-editor.php` — Lines 24 and 30 updated.

  Line 24 now reads:
  ```php
  $configLoader = new \WCE\ConfigLoader(apply_filters('wpce/theme_directory', get_template_directory()));
  ```

  Line 30 now reads:
  ```php
  $configFileManager = new \WCE\ConfigFileManager(apply_filters('wpce/theme_directory', get_template_directory()));
  ```

## Deviations

None. The change set is exactly as specified: two lines in one file, both wrapping `get_template_directory()` with `apply_filters('wpce/theme_directory', get_template_directory())`.

## Lessons applied

**`cross-source-schema-parity`**: `wp-component-editor.php` is the canonical source for the filter name `wpce/theme_directory`. Before writing, a canonical-source-parity grep was run:

```
rg -F 'wpce/theme_directory' .context/praxis/specs/automated-e2e-tests/
```

All matches in `spec.md` and `project-plan.md` use the underscore form `wpce/theme_directory` — no hyphenated variant (`wpce/theme-directory`) was found anywhere in the spec tree. The filter call written to the canonical source is `apply_filters('wpce/theme_directory', get_template_directory())` — the spec's spelling matches exactly. This parity matters because Phase 3's `e2e-3-1` mu-plugin will register `add_filter('wpce/theme_directory', ...)` against the same name; a hyphen-vs-underscore drift between the publish site and the override site would silently break fixture isolation with no PHP error raised.

**`premium-suite-default-test`**: No action was taken for this lesson beyond confirming the stated invariant. Per the lesson detail and the task prompt, `make test` runs both the free and premium PHPUnit suites unconditionally (post pa-9.5-review M1). The canonical `php-test` command in `.context/praxis/config/commands.json` is `"make test"` with no `WP_TESTS_LOAD_WPCE_PRO=1` flag needed. Adding such a flag would be misleading to future readers; it was not added.
