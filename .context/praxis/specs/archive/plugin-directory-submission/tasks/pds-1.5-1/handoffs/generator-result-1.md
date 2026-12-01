# Generator result 1: pds-1.5-1 (prefix the free plugin's bootstrap globals)

## What was implemented

The 17 unprefixed file-scope service variables in `section-editor-kit.php` are gone. Every service instantiation and every hook registration that consumed one now lives inside a single `sek_bootstrap(): void`, defined in the same file and called once at file scope right after its definition. The services are ordinary locals there, and the existing closures keep their `use ($metaBox)` / `use ($metaBox, $assetLoader)` captures unchanged. Hooks, priorities, callbacks and registration order are unchanged (the body is the old file-scope code moved verbatim, in the same order, with one added line).

`sek()` no longer uses `global`. It returns `$GLOBALS['sek_section_renderer']`, an explicit slot that `sek_bootstrap()` sets right after the renderer is constructed (mirroring `$GLOBALS['sek_extension_registry']`). Signature and name are unchanged. This repairs `sek()` under wp-cli and under the PHPUnit bootstrap, both of which include the plugin from function scope. The "A global is acceptable here" comment in the `plugins_loaded` priority-5 callback now describes the new slot.

At file scope only the following remain: header, ABSPATH guard, `require_once` lines, `define(...)` constants, `sek()`, `sek_extension_registry()`, `register_activation_hook(__FILE__, ...)`, the `sek_bootstrap()` definition and its call. `sek_text()` / `sek_docs_url()` live in `includes/helpers.php` and were not touched.

### Before / after shape

Before (file scope): `$configLoader = new ...; ... $docsHelpTabs = new ...;` (17 lines); `function sek() { global $sectionRenderer; return $sectionRenderer; }`; `sek_extension_registry()`; ~20 `add_action`/`add_filter` calls using those variables; `register_activation_hook`; the `plugins_loaded` (5) registry callback; the `plugins_loaded` metaBox callback; `add_meta_boxes`, `edit_form_after_title`, `admin_enqueue_scripts` closures; the `script_loader_tag` filter.

After:
```php
function sek(): \SEK\SectionRenderer { return $GLOBALS['sek_section_renderer']; }
function sek_extension_registry(): \SEK\ExtensionRegistryImpl { ...unchanged... }
register_activation_hook(__FILE__, [\SEK\PreviewController::class, 'onActivation']);

function sek_bootstrap(): void {
    $configLoader = new \SEK\ConfigLoader(...);   // ... 17 locals, same constructor inputs
    $GLOBALS['sek_section_renderer'] = $sectionRenderer;
    add_action('init', [$postMeta, 'register']);  // ... all hook registrations, same order
}
sek_bootstrap();
```

## Step 1: reader inventory (name to readers found to action)

Sweep command from the prompt run verbatim; positive control `global $sectionRenderer` at `section-editor-kit.php:52` was listed. Code readers outside the bootstrap: only `sek()`. Output also showed false positives for `configLoader` (`$globalConfig = $configLoader->...` in PRO `Bootstrap.php`, `AdminPages.php`, and PRO tests: local variables named `$global*`, not readers).

| Name | Readers found | Action |
|---|---|---|
| `$configLoader` | `commands.json` `wp-eval-bootstrap-globals` recipe (problem + notes line); PRO local-variable false positives (not readers) | recipe rewritten; false positives left |
| `$postMeta` | none via global/GLOBALS; bare prose in `includes/PostMeta.php` docblock ("Do NOT reach for a bootstrap global inside save()") | reworded to "bootstrap-created service" |
| `$metaBox` | `tests/AdminChromeEnqueueTest.php:18` docblock ("global $metaBox is constructed once...") | rewritten: MetaBox is a local of `sek_bootstrap()` |
| `$assetLoader` | none | none |
| `$sectionRenderer` | `sek()` (`global $sectionRenderer`) | `sek()` now reads `$GLOBALS['sek_section_renderer']` |
| `$sectionRenderService`, `$previewController`, `$configFileManager`, `$demoImporter`, `$adminPages`, `$demoContentHandler`, `$demoShortcodes`, `$settings`, `$configFormHandler`, `$clipboardRepository`, `$restController`, `$docsHelpTabs` | none | none |

Extra checks: PRO has no `global`/`$GLOBALS` access to any free bootstrap name (only `$wpdb`, `$menu`, `$submenu`, `$wp_rest_server`, etc.), and calls no `sek()`. Theme callers of `sek()` (sage, starterkit, starterkit-classic) are unaffected (function name/signature unchanged). The comment "sek() (the plugin global)" in `starterkit-classic/inc/helpers.php` refers to a function and stays accurate.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php`: new `sek_bootstrap()`, `sek()` reads the explicit slot, comment updated, all file-scope services/hooks moved inside.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/BootstrapTest.php`: new; two tests (`sek()` returns `\SEK\SectionRenderer` under function-scope load; same instance on repeated calls).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/AdminChromeEnqueueTest.php`: docblock reader fixed.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/PostMeta.php`: docblock wording only.
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json`: `wp-eval-bootstrap-globals` `problem`, `fix`, and `notes.wp-eval-bootstrap-globals` rewritten; `prefer-eval-file` and `no-argv` untouched; `python3 -m json.tool` passes; git diff is 6 lines (formatting preserved).
- `.pot`: not changed (no msgid or `#:` movement; `make check-pot` green with an empty diff).

## Regression test: HEAD fails, fix passes

Command (premium php-cli, free plugin dir): `vendor/bin/phpunit --filter BootstrapTest tests/BootstrapTest.php`. HEAD bootstrap was written over the file with `git show HEAD:...section-editor-kit.php >`, then my version was restored from a scratchpad copy (no stash/checkout; restored file verified: one `function sek_bootstrap` line).

HEAD bootstrap output:
```
EE   2 / 2 (100%)
There were 2 errors:
1) SEK\Tests\BootstrapTest::test_sek_returns_section_renderer_when_plugin_loaded_from_function_scope
TypeError: sek(): Return value must be of type SEK\SectionRenderer, null returned
/var/www/html/web/app/plugins/section-editor-kit/section-editor-kit.php:53
2) SEK\Tests\BootstrapTest::test_sek_returns_the_same_instance_on_repeated_calls
TypeError: sek(): Return value must be of type SEK\SectionRenderer, null returned
ERRORS!  Tests: 2, Assertions: 0, Errors: 2.
```
Fixed bootstrap output:
```
..   2 / 2 (100%)
OK (2 tests, 2 assertions)
```
Existing hook-registration tests (`AdminChromeEnqueueTest`, `DocsHelpTabsTest`, `AdminPagesTest`, and the rest) pass as part of the full free suite below.

## Verification (verbatim)

Docker preflight: `make up SITE=free && make up SITE=premium && make isAccessible` gave all containers Running and `OK: https://sek.dev.tom-hopkins.com returned HTTP 200`.

`make test` (exit 0; log kept at the scratchpad `make-test.log`):
```
[make test] Running free-plugin suite...
OK, but incomplete, skipped, or risky tests!
Tests: 676, Assertions: 3317, Skipped: 1.
[make test] Running premium-plugin suite...
OK (317 tests, 1659 assertions)
```
The one skip is pre-existing and by design: `AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current` ("WPSEO_VERSION is 20.0 (<24.6) from a prior test; cannot redefine ... within the same PHP process"). It is not related to this task. Free count is 674 prior tests + 2 new.

`rg -n 'Deprecated|Notice|Warning' <log>` returns only the 10 `PHP Notice: Function wp_is_block_theme was called incorrectly ... functions.php on line 6131` lines (5 per suite) printed during the test-lib install subprocess. These are core, pre-existing, and not attributable to plugin code; no other Deprecated/Notice/Warning lines.

`make check-pot`:
```
[make check-pot] section-editor-kit: languages/section-editor-kit.pot is up to date.
[make check-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot is up to date.
```
`.pot` sweep (`git diff -U0 -- ...pot | rg -P ...; echo "pot-sweep-done"`) prints only `pot-sweep-done` (the file has no diff at all).

Old-form sweep:
```
$ rg -n -e '^\$[a-zA-Z]+ = new \\SEK\\' -e 'global \$sectionRenderer' .../section-editor-kit.php; echo "sweep-done"
sweep-done
$ rg -n 'function sek_bootstrap' .../section-editor-kit.php
71:function sek_bootstrap(): void {
```

wp-cli probe (`wp eval 'echo get_class(sek()), PHP_EOL; echo get_class(sek_extension_registry()), PHP_EOL;'`):
```
== free      SEK\SectionRenderer / SEK\ExtensionRegistryImpl
== premium   SEK\SectionRenderer / SEK\ExtensionRegistryImpl
```
(The prompt's original probe printed the TypeError on premium before the change.)

## Deviations

None. Minor in-scope items, not deviations: the `PostMeta.php` docblock wording ("bootstrap global" to "bootstrap-created service") was updated as a prose mention of the removed globals, per the Step 1 prose-mention sweep. The new `BootstrapTest.php` has two tests; the `.pot` needed no regeneration.

## Coordination notes

None. PRO was only read to confirm it reads no free globals (it does not) and was not modified. Theme-facing function names are unchanged. The prefix-length and `sek_` question remains routed to the wp.org review per the human decision.

## Lessons applied

- `handoff-runtime-read`: no predecessor handoff was load-bearing, but the live-state discipline was applied: all line numbers in the prompt were treated as hypotheses; the bootstrap file, `commands.json`, `tests/bootstrap.php` and the Step 1 sweep were read from the live tree and the inventory records what was actually found (for example, the extra `PostMeta.php` prose mention not listed in the prompt).
- `test-failures-never-out-of-scope`: ran the full `make test` (both suites) and `make check-pot` to green; the negative case was proven on HEAD before relying on the fix; the single skipped test was investigated and shown to be a deliberate pre-existing skip rather than waved through; core `wp_is_block_theme` notices were listed explicitly as non-plugin.
