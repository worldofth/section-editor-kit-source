# Generator Result — bsh-2-1: Mirror addAdminNotice into ConfigFileManager (H3)

## What Was Implemented

### New private method: `addAdminNotice`

Added `private function addAdminNotice(string $message): void` to `ConfigFileManager`.
Mirrors `ConfigLoader::addAdminNotice()` verbatim: registers a closure on the `admin_notices`
action that echoes a `<div class="notice notice-error"><p>` + `esc_html($message)` + `</p></div>`.

### Three surfaced swallow sites

1. **Constructor** — `catch (ParseException $e)` in `__construct()` (around line 37).
   Previously: `return;` silently. Fix: calls `$this->addAdminNotice('WP Component Editor: Failed
   to parse "' . basename($wceYmlPath) . '": ' . $e->getMessage())` **before** the existing
   `return;`. Variable used: `$wceYmlPath`.

2. **`listSections()`** — `catch (ParseException $e)` in the `foreach ($iterator as $file)` loop
   (around line 112). Previously: `continue;` silently. Fix: calls `$this->addAdminNotice('WP
   Component Editor: Failed to parse section config "' . basename($absolutePath) . '": ' .
   $e->getMessage())` **before** the existing `continue;`. Variable used: `$absolutePath`.

3. **`listPostTypes()`** — `catch (ParseException $e)` in the `foreach ($files as $absolutePath)`
   loop (around line 160). Previously: `continue;` silently. Fix: calls `$this->addAdminNotice('WP
   Component Editor: Failed to parse post-type config "' . basename($absolutePath) . '": ' .
   $e->getMessage())` **before** the existing `continue;`. Variable used: `$absolutePath`.

All three notices are `basename`-scoped and `esc_html`'d via the new `addAdminNotice` method.
No return shapes or graceful-degradation behaviour were changed.

---

## Files Changed

| File | Change |
|---|---|
| `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` | Added `private function addAdminNotice(string $message): void` (mirrored from ConfigLoader); added notice call before `return` in constructor; added notice call before `continue` in `listSections()`; added notice call before `continue` in `listPostTypes()` |
| `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php` | Added three regression tests: `test_malformed_wce_yml_triggers_admin_notice`, `test_malformed_section_yaml_triggers_admin_notice`, `test_malformed_post_type_yaml_triggers_admin_notice` |

---

## Sweep Table

| Candidate Site | Method | Actual Location Found | Decision | Reason |
|---|---|---|---|---|
| Constructor `catch (ParseException $e)` | `__construct()` | Line 37 of `ConfigFileManager.php` | **fix** | Silent `return;` with no notice — the three-swallow finding's first site |
| `listSections()` `catch (ParseException $e)` | `listSections()` | Line 112 of `ConfigFileManager.php` | **fix** | Silent `continue;` with no notice — the three-swallow finding's second site |
| `listPostTypes()` `catch (ParseException $e)` | `listPostTypes()` | Line 160 of `ConfigFileManager.php` | **fix** | Silent `continue;` with no notice — the three-swallow finding's third site |
| `readFile()` `catch (ParseException $e)` | `readFile()` | Line 194 of `ConfigFileManager.php` | **already-surfaced** | Re-throws as `\RuntimeException('Failed to parse YAML file: …')` — caller sees the error |
| `duplicateFile()` `catch (ParseException $e)` | `duplicateFile()` | Line 265 of `ConfigFileManager.php` | **already-surfaced** | Re-throws as `\RuntimeException('Failed to parse source YAML file: …')` — caller sees the error |

Total `catch (ParseException` sites in file: 5. Three fixed, two already-surfaced. No fourth
swallow site was found.

---

## Deviations

None. The mirror was applied verbatim from `ConfigLoader::addAdminNotice()`. Message wording
follows the reference implementation's per-scope nouns:

- Constructor: `Failed to parse "…"` (the `.wce.yml` bootstrap file — no "section" or
  "post-type" qualifier, since this is the top-level config)
- `listSections()`: `Failed to parse section config "…"` (mirrors `ConfigLoader::loadSections`)
- `listPostTypes()`: `Failed to parse post-type config "…"` (mirrors `ConfigLoader::loadPostTypes`)

---

## Tests Added

All three tests land in
`site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php` (the **free** suite).

### `test_malformed_wce_yml_triggers_admin_notice`
- Writes `"key: value\n  bad indent: broken\n\ttab: mixed"` into the isolated throwaway theme
  dir's `.wce.yml` (overwriting the valid fixture written by `setUp`).
- Captures the `has_action('admin_notices')` count before construction, constructs
  `ConfigFileManager`, asserts the count increased.
- Captures `ob_start(); do_action('admin_notices'); ob_get_clean()` output and asserts it
  contains `.wce.yml` (the basename) and does NOT contain `$this->themeDir` (the absolute path).

### `test_malformed_section_yaml_triggers_admin_notice`
- Writes the malformed YAML into `sections/bad-section.yaml` in the isolated dir alongside
  the existing valid sections (hero, cta, simple) created by `setUp`.
- Constructs `ConfigFileManager`, captures `has_action` before calling `listSections()`.
- Asserts notice count increased; asserts `bad-section.yaml` is not in returned paths;
  asserts the three valid sections still return (count = 3).
- Captures notice output: `bad-section.yaml` present, `$this->themeDir` absent.

### `test_malformed_post_type_yaml_triggers_admin_notice`
- Writes the malformed YAML into `post-types/bad-type.yaml` in the isolated dir alongside
  the existing valid post-types (page, post) created by `setUp`.
- Constructs `ConfigFileManager`, captures `has_action` before calling `listPostTypes()`.
- Asserts notice count increased; asserts `bad-type.yaml` is not in returned paths;
  asserts the two valid post-types still return (count = 2).
- Captures notice output: `bad-type.yaml` present, `$this->themeDir` absent.

**has_action delta pattern:** each test captures the count before the operation that
triggers the notice, then asserts `> before` — avoiding any absolute-count assumption
and isolating the per-test registration even when prior tests have accumulated notice
registrations in the `WP_UnitTestCase` session.

---

## Lessons Applied

- **`handoff-runtime-read` (weight 5)**: Re-located all five `catch (ParseException` sites by
  method name and statement rather than relying on the ground-truth line numbers. Actual
  locations recorded in the Sweep Table above.

- **`fixture-isolation-for-round-trip-tests` (weight 5)**: All three malformed-YAML fixtures
  are written into the existing isolated throwaway theme dir under `sys_get_temp_dir()` created
  by the existing `setUp`. No committed shipped config is touched.

- **`premium-suite-default-test` (weight 2)**: Tests land in the free suite
  (`ConfigFileManagerTest.php`). Note: the canonical validation gate must run both the free and
  premium PHPUnit suites so the free suite is not skipped. No red state was observed at HEAD
  prior to this change (the generator did not run gates).

- **`test-failures-never-out-of-scope` (weight 5)**: The generator did not run test gates.
  No pre-existing failures were observed in source inspection. The evaluator will confirm green
  state; if any red is found it must be fixed before the task passes.
