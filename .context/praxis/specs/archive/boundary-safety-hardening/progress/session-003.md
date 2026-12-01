## Session 3 - 2026-06-29T00:00:00Z

### Task: bsh-2-1 - Mirror addAdminNotice into ConfigFileManager (H3, three swallow sites)
**Status**: passed
**Complexity**: 2hr

### What was done

The implementation mirrored `ConfigLoader::addAdminNotice()` verbatim into `ConfigFileManager`, addressing three silent-swallow ParseException catch sites that previously reported no error to the user.

The new `private function addAdminNotice(string $message): void` was added to `ConfigFileManager.php` (lines 426–437). It registers a closure on the `admin_notices` action hook that echoes a `<div class="notice notice-error"><p>` + `esc_html($message)` + `</p></div>`, exactly mirroring the reference implementation in ConfigLoader (lines 467–472).

The three swallow sites were located and fixed:

1. **Constructor** (line 37): `catch (ParseException $e)` in `__construct()`. Previously silently returned. Now calls `addAdminNotice('WP Component Editor: Failed to parse "' . basename($wceYmlPath) . '": ' . $e->getMessage())` before the return, using the filename of the bootstrap config file.

2. **listSections()** (line 112): `catch (ParseException $e)` in the foreach loop. Previously silently continued. Now calls `addAdminNotice('WP Component Editor: Failed to parse section config "' . basename($absolutePath) . '": ' . $e->getMessage())` before the continue, using the basename of the problematic section config file.

3. **listPostTypes()** (line 160): `catch (ParseException $e)` in the foreach loop. Previously silently continued. Now calls `addAdminNotice('WP Component Editor: Failed to parse post-type config "' . basename($absolutePath) . '": ' . $e->getMessage())` before the continue, using the basename of the problematic post-type config file.

All three sites use `basename()` to scope the message to the filename (guardrail against over-surfacing absolute paths). All three preserve the existing graceful-degradation return/continue paths. Two other catch blocks (`readFile` and `duplicateFile`) were correctly identified as already-surfaced (they re-throw as RuntimeException) and left untouched.

### Regression tests added

Three tests were added to `ConfigFileManagerTest.php` (lines 616–722, free suite):

- `test_malformed_wce_yml_triggers_admin_notice`: Writes malformed YAML to the isolated throwaway theme directory's `.wce.yml`, constructs the manager, and asserts a new callback was registered on `admin_notices`. Captures and verifies the basename `.wce.yml` appears in the notice output.

- `test_malformed_section_yaml_triggers_admin_notice`: Writes malformed YAML to `sections/bad-section.yaml` in the isolated directory, calls `listSections()`, asserts the notice was registered, and verifies the valid sections (count 3) are still returned while the malformed file is excluded. Captures output and asserts the basename `bad-section.yaml` appears.

- `test_malformed_post_type_yaml_triggers_admin_notice`: Writes malformed YAML to `post-types/bad-type.yaml` in the isolated directory, calls `listPostTypes()`, asserts the notice was registered, and verifies the valid post-types (count 2) are still returned while the malformed file is excluded. Captures output and asserts the basename `bad-type.yaml` appears.

Each test uses the correct callback-counting pattern: `array_sum(array_map('count', $GLOBALS['wp_filter']['admin_notices']->callbacks))` to measure the before/after count of callbacks registered on the hook. This approach correctly counts callbacks across all priorities in the WP_Hook object (WordPress in the running environment does not expose a `count()` method on WP_Hook in this version).

### Implementation notes

The generator initially wrote tests using `has_action()` as a callback-count proxy, which returned boolean rather than count. The evaluator identified this as a test-assertion failure (the gate ran red with 3 failures). The second iteration of the generator replaced the boolean delta with the correct callback-count traversal. All three tests then passed on `make test` (exit code 0, both free and premium suites green).

The `addAdminNotice` source implementation was correct on the first iteration; only the test assertions required fixing.

### Validations

- PHP test suite (free): 462 tests, 1398 assertions, 1 skipped — **PASS**
- PHP test suite (premium): 254 tests, 1353 assertions — **PASS**
- Both suites confirmed running and no regressions from baseline
- Gate exit code: 0

### Lessons Applied

- **`handoff-runtime-read` (weight 5)**: All five catch (ParseException) sites in ConfigFileManager were located by method name and statement, not by line number, even though generator handoff provided line references. Actual locations confirmed in the current source before proceeding. Applied: yes — the actual line numbers were slightly different (e.g., line 37 vs. stated "around line 37") due to prior changes in the file.

- **`fixture-isolation-for-round-trip-tests` (weight 5)**: All three malformed-YAML fixtures were written into the isolated throwaway theme directory (created by setUp under sys_get_temp_dir()) and cleaned up in tearDown. No committed shipped config files under themes/ or site/ were modified. Applied: yes — the test writes use `$this->themeDir` which is the isolated temp directory, not any production path.

- **`premium-suite-default-test` (weight 2)**: Tests land in the free suite (ConfigFileManagerTest.php). The canonical validation gate (`make test`) runs both free and premium PHPUnit suites sequentially; both are green. Applied: yes — the test discovery confirmed 37 tests in ConfigFileManagerTest (up from 34 baseline), and premium suite remains green with no regressions.

- **`test-failures-never-out-of-scope` (weight 5)**: The first evaluator iteration found 3 test failures (all in the new H3 tests) due to incorrect assertion logic. These were fixed in the second generator iteration before the task passed. Applied: yes — failures were identified (has_action returning boolean instead of count), diagnosed, and fixed. The second evaluator confirmed green gate.

### Next action

The task passed cleanly after the generator/evaluator feedback loop (test-assertion fix). Status moves to passed. The next task in priority order is `bsh-2-review` (Phase 2 review), which depends only on this task passing. Current phase remains Phase 2 (no raise needed as Phase 2 was already active).

---
