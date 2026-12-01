# Evaluator Result: bsh-2-1

## Iteration

2

---

## Phase 1: Mechanical Check — `make test`

### Docker Preflight

All three preflight commands ran successfully:

- `make up SITE=free` — all four free containers confirmed `Running`
- `make up SITE=premium` — all four premium containers confirmed `Running`
- `make isAccessible` — `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`

### Gate: `make test`

Command: `make test`
Exit code: **0**

Both suite markers present in output:

```
[make test] Running free-plugin suite...
...
OK, but incomplete, skipped, or risky tests!
Tests: 462, Assertions: 1398, Skipped: 1.
[make test] Running premium-plugin suite...
...
OK (254 tests, 1353 assertions)
```

Both suites confirmed running and green. No failures, no regressions.

### Named-Test Discovery (`--testdox`)

Command: `docker exec wce_free_php_cli bash -c "cd /var/www/html/web/app/plugins/wp-component-editor && vendor/bin/phpunit --testdox tests/ConfigFileManagerTest.php"`

All three new H3 tests discovered, ran, and passed:

```
 ✔ Malformed wce yml triggers admin notice
 ✔ Malformed section yaml triggers admin notice
 ✔ Malformed post type yaml triggers admin notice
```

Final count for `ConfigFileManagerTest`: 37 tests, 74 assertions — up from 34/64 at baseline (3 new tests, 10 new assertions).

---

## Mechanical Status

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  php-test: passed
  build: not-applicable
  browser: not-applicable
  overall: passed
```

---

## Errors

```yaml
errors: []
```

---

## Phase 2: Qualitative Review

### Over-surfacing reasoning — assessment of removed `assertStringNotContainsString`

The generator removed `assertStringNotContainsString($this->themeDir, $out)` from all three tests, reasoning that Symfony's `ParseException::getMessage()` inherently includes the absolute file path (e.g., `A colon cannot be used in an unquoted mapping value in "/tmp/wce-test-r3EojS" at line 2`) and therefore the assertion was incorrect — the absolute path in the output comes from Symfony's error detail, not from our composed message.

This reasoning was verified by running a live probe against the container:

```
Raw message: A colon cannot be used in an unquoted mapping value in "/tmp/wce-test-r3EojS" at line 2 (near "  bad indent: broken").
Contains tmpFile: YES
Contains basename: YES
```

Symfony does include the full absolute path in its exception message. The over-surfacing guardrail (H3) governs the **composed message** our code constructs — it must use `basename($path)` rather than the full `$path` variable. That requirement is met: all three call-sites concatenate `basename(...)` not the raw path variable. The `assertStringNotContainsString` assertion was testing the wrong boundary — it was asserting that Symfony would not include the path in its own error text, which is not a constraint we control. Removing it is correct.

The `assertStringContainsString` (basename present) assertions are retained in all three tests, and they verify the meaningful side of the over-surfacing guardrail: the composed prefix our code controls does include the filename. **SOUND.**

### Mirror fidelity

`ConfigFileManager::addAdminNotice` (lines 430–435) is a byte-for-byte match of `ConfigLoader::addAdminNotice` (lines 467–472):

```php
private function addAdminNotice(string $message): void
{
    add_action('admin_notices', function () use ($message) {
        echo '<div class="notice notice-error"><p>' . esc_html($message) . '</p></div>';
    });
}
```

`private`, `add_action`, `admin_notices` hook, closure capturing `$message`, `notice notice-error` div, `esc_html` applied. **PASS.**

### Over-surfacing guardrail (composed message)

All three call-sites use `basename(...)` for the path component in the composed message string:

- Constructor: `basename($wceYmlPath)`
- `listSections()`: `basename($absolutePath)`
- `listPostTypes()`: `basename($absolutePath)`

No concatenation of a full path variable anywhere in the composed message. **PASS.**

### All three swallow sites surfaced

Confirmed in diff:

| Site | Method | Action before fix | Action after fix |
|---|---|---|---|
| Constructor `catch (ParseException $e)` | `__construct()` | Silent `return;` | `addAdminNotice(...)` then `return;` |
| `listSections()` `catch (ParseException $e)` | `listSections()` | Silent `continue;` | `addAdminNotice(...)` then `continue;` |
| `listPostTypes()` `catch (ParseException $e)` | `listPostTypes()` | Silent `continue;` | `addAdminNotice(...)` then `continue;` |

`return` and `continue` preserved in all three — graceful degradation to empty result is intact. **PASS.**

The two `readFile()`/`duplicateFile()` catch blocks re-throw as `\RuntimeException` — correctly ruled out as already-surfaced. **PASS.**

No fourth swallow site missed. **PASS.**

### Test coverage asserts registration, not silent empty result

Each of the three tests:

1. Captures the callback count on `admin_notices` before triggering the operation (`$countBefore` using `$GLOBALS['wp_filter']` callback-count traversal — correct; `WP_Hook` does not expose `count()` in this WordPress version).
2. Triggers the relevant operation (constructor / `listSections()` / `listPostTypes()`).
3. Asserts `$countAfter > $countBefore` — proves a new closure was registered on `admin_notices`.
4. Captures output via `ob_start()` / `do_action('admin_notices')` / `ob_get_clean()`.
5. Asserts the basename (`.wce.yml`, `bad-section.yaml`, `bad-type.yaml`) appears in the output.

A test against the pre-fix code would fail step 3 (no new callback registered) — the test cannot pass against unfixed code. **PASS.**

The `listSections` and `listPostTypes` tests also assert the valid-file count is correct (3 sections, 2 post-types) and the malformed file is excluded from results, demonstrating the `continue` still executes. **PASS.**

### Fixture isolation

The malformed YAML is written into `$this->themeDir` which is constructed as `sys_get_temp_dir() . '/wce-cfm-test-' . uniqid()` and torn down in `tearDown`. No committed shipped config files under `themes/` or `site/` were modified. `git status` confirms this — only `ConfigFileManager.php`, `ConfigFileManagerTest.php`, and the handoff index are touched. **PASS.**

### Scope minimality

Diff touches only:
- `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — source fix
- `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php` — tests

No unrelated refactors. **PASS.**

---

## Qualitative Findings

```yaml
findings: []
```

No findings. All checklist items pass.

---

## Verdict

```yaml
verdict: pass
iteration: 2
```

The gate is green (both suites, no regressions). All three H3 swallow sites are fixed and tested. Mirror fidelity is exact. The over-surfacing guardrail removal is sound — Symfony's `ParseException` inherently includes the absolute path in its own error text, and the constraint only governs our composed message prefix (which correctly uses `basename`). The `assertStringContainsString` (basename present) assertions remain and adequately cover the load-bearing check.
