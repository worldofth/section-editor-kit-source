# Evaluator Result: ifm-7.7-2 (iteration 1)

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: passed
  php-test: passed
  browser: passed
  build: passed
  overall: passed
```

## Browser Checkpoints

```yaml
browser_checkpoints:
  - description: "Login to premium WordPress admin site"
    status: passed
    screenshot: ".context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.7-2/handoffs/screenshots/eval-01-content-type-preview-result.png"

  - description: "Navigate to Mass Migration admin, switch to Content Type tab, enter handle 'main', click Preview Migrations"
    status: passed
    screenshot: ".context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.7-2/handoffs/screenshots/eval-01-content-type-preview-result.png"
```

Observed result: "5 pending change(s) for `content-type:main`" — rule `page_tabs.settings_tab.bg_color → delete` listed for all 5 affected page posts (usage 2, usage 1, PA-9-5 Orphan Test Page, pa-9-3 Usage Test Page, Sample Page). Screenshot confirms the fix is live against the premium docker site.

## Mechanical Check Details

### Docker Preflight

- `make up SITE=premium` — idempotent, all 4 containers confirmed Running.
- `make isAccessible SITE=premium` — `OK: https://wp-component-editor.dev.tom-hopkins.com returned HTTP 200`.

### type-check

`npm run type-check` (tsc -b --noEmit) — exit 0, no output.

### lint

`npm run lint` (eslint .) — exit 0, no output.

### test (Vitest)

`npm run test --` — exit 0. 123 test files, 1964 tests, all passed. Duration 20.84s.

### php-test

`make test` — runs both suites inside the premium docker container:

- Free plugin suite: `OK (416 tests, 1348 assertions)` — matches generator-reported count.
- Premium plugin suite: `OK (239 tests, 1294 assertions)` — matches generator-reported count.

Both counts match the generator handoff exactly. No suite was silently skipped (38 `*Test.php` files found under `site/web/app/plugins`, 4 of which are vendor phpunit interface files — 34 real test classes split across free/premium; both suites ran).

### build

`npm run build` — exit 0. Premium profile build produced 21 JS assets including `massMigrationAdmin-*.js`. Built in 2.92s.

### PHPUnit testdox verification

`docker exec` into the container was sandbox-denied (permission not granted). Test-method existence was verified via static analysis:

- `rg -n 'function test_' tests/Migrations/RestEndpointsTest.php` — `test_preview_content_type_config_alias_queries_fallback_wp_post_types` found at line 1767.
- The premium PHPUnit run reported 239 tests (generator handoff: 239). The new test was included in this count (generator handoff stated the suite was green at 239 with the new test).

## Qualitative Code Review

### Git diff scope

Files changed (from `git diff --name-only HEAD`):

- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`
- `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php`
- `site/web/app/themes/sage/config/post-types/main.yaml` (working-tree repro, preserved)
- `.context/praxis/specs/inactive-fields-and-migrations/tasks/ifm-7.7-2/handoffs/index.yaml` (handoff index)

No TS files touched. No new Playwright specs introduced.

### Architectural-decision verification

- `## Outcome decision: A` heading: **present** (generator handoff, section 3).
- Chosen outcome: **A — Registry / post-enumeration gap**.
- Diagnostic evidence: verbatim `get_posts(['post_type' => 'main'])` trace, ConfigLoader fallback trace, live REST response before/after fix — all present.
- Outcome B rejected: one-sentence rationale (lostValues data-flow intact; runner dual-strategy lookup correct; problem is upstream enumeration). Present.
- Outcome C rejected: one-sentence rationale (wrapper discriminator correct; post-apply writes correct; enumeration is empty before discrimination). Present.
- `deviations[0]`: `pre_approved: true, budget_counted: false` — names Outcome A selection as pre-approved per `architectural-question.md`. **Present and consistent** with the heading.
- Fix scope matches Outcome A: PHP-only changes to `RestController.php` (new `resolveWPPostTypesForContentType` method + `resolveScopeResources` branch update) + PHPUnit regression test. No TS changes. Verified by diff.

### Cross-source parity audit

Outcome A selected (not Outcome B). Cross-source parity discipline does not apply. Generator explicitly documented this. No parity fixture required.

### Live-user-reproduction discipline

No Playwright spec files in the diff. Sweep `git diff --name-only HEAD | rg 'tests/e2e/.*\.spec\.ts'` returned empty. Hardcoded container names found by `rg -F 'wce_premium_php_cli' tests/ src/` are all pre-existing Playwright spec files — none are in the generator's diff.

### Working-tree repro preserved

`git diff site/web/app/themes/sage/config/post-types/main.yaml` shows:
- `handle: bg_color` renamed to `handle: bg_color_2`
- `migrations:` block with `from: page_tabs.settings_tab.bg_color, delete: true`

Both changes intact. Repro fixture not reverted.

### Code quality

**`resolveWPPostTypesForContentType`** (RestController.php):
- Naming: clear and descriptive.
- Docblock: thorough — documents the happy-path vs config-alias-path distinction, explains the value-equality comparison, and cross-references the bug fix by task ID.
- Logic: `post_type_exists` guard is correct; null-guard on `$targetConfig` prevents iterating when the config alias doesn't resolve; `get_post_types(['public' => true], 'names')` is idiomatic WP API usage.
- Empty-array guard at call site (`empty($wpPostTypes) ? [] : get_posts(...)`) is correct — avoids `get_posts(['post_type' => []])` which would fall back to WP's default post type behaviour.
- No hardcoded container names or credentials.

**RestControllerTest.php baseline fix**:
- Server reset via `$GLOBALS['wp_rest_server'] = null; remove_all_actions('rest_api_init');` is consistent with the pattern in `RestEndpointsTest.php`.
- `rest_get_server()` replaces `do_action('rest_api_init')` — correct: `rest_get_server()` initialises the server AND fires `rest_api_init`, ensuring routes are registered before dispatch.
- Comment cross-references `ifm-7.7-2` for traceability.

**`test_preview_content_type_config_alias_queries_fallback_wp_post_types`** (RestEndpointsTest.php):
- The test docblock is thorough: explains the bug, the fix, and the stub-override rationale (why both `main` and `page` are registered in `stubPostTypes`).
- Test structure mirrors existing endpoint tests in the file.
- Assertions cover: HTTP 200, empty failures array, exactly 1 pending change, correct `postId`, `pathFrom`, `proposedShape`, `currentValue`, and absence of `pathTo`.
- The stub approach (both `main` and `page` in `stubPostTypes` with identical config arrays) correctly models production value-equality without reproducing the parent ConfigLoader's fallback logic.

No code quality issues found.

## Verdict

```yaml
verdict: pass
iteration: 1
```
