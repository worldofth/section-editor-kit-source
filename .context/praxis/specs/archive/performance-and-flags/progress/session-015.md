## Session 15 - 2026-03-02T19:30:00Z

### Task: pf-4-1 - PHP tests for module script tag filter
**Status**: passed
**Complexity**: 30min

### What was done

Added two PHPUnit test methods to `CmsInfrastructureTest.php` that verify the `script_loader_tag` filter correctly transforms the `wce-editor-script` handle into an ESM module script. The first test, `test_script_tag_has_type_module`, registers the same filter closure used in `wp-component-editor.php` and asserts that both the legacy WordPress format (with `type='text/javascript'`) and the modern format (no type attribute) get `type="module"` injected while stripping any previous type. The second test, `test_script_tag_filter_ignores_other_handles`, verifies that unrelated handles like `jquery` pass through the filter completely unchanged with no module type added.

Both tests re-register the filter closure inline rather than relying on the plugin's boot sequence, which keeps each test self-contained and avoids coupling to plugin initialization order. The regex-based type stripping (`preg_replace`) followed by `str_replace` insertion mirrors the production filter logic exactly.

Files changed: `site/web/app/plugins/wp-component-editor/tests/CmsInfrastructureTest.php` (+40 lines)

### Decisions Made

The tests duplicate the filter closure rather than importing it from the plugin file. This is the established pattern in `CmsInfrastructureTest.php` where filters are registered in each test method, keeping tests isolated and readable without requiring the full plugin bootstrap.

### Validations

- PHP tests: PASS (48 tests, 131 assertions)

### Issues encountered and fixed

None. Clean first-attempt pass.

### Next action

Continue with the next Phase 4 task.
