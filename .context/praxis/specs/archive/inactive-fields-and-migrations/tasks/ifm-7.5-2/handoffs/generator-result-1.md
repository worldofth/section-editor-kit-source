# Generator Result — ifm-7.5-2: PHP mass-migration recursive descent

## What was implemented

The three PHP mass-migration handlers (`handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`) previously read `$data['sections'] ?? []` at the top level of each post's `_wce_data`. For real fields-based page-type configs like `main.yaml`, sections are nested four levels deep (`page_tabs → content_tab → content[0]`), so the top-level key never exists and all three handlers silently yielded zero results.

The fix introduces a shared PHP descent helper `WCEPro\Migrations\SectionDescent` (Option A per the lesson) that walks the resolved post-type config tree driven by `field.type` at each level — the same shape `reconcileFields` uses on the TS side. At every `sections`/`children` boundary, it checks instance handles and collects matches; at `tabs` boundaries, it recurses into each tab's fields. The walker returns a list of found-section records carrying `values`, `lostValues`, `id`, `templatePath`, and `path` (breadcrumb for write-back).

All three handlers were updated to:
1. Look up the post's post type and load its resolved config via `$loader->getConfigForPostType($postType)`.
2. Call `SectionDescent::collectSectionInstances($data, $configFields, $scopeHandle)` instead of the top-level `$data['sections']` read.
3. For preview: iterate found instances and call `collectPreviewEntriesForPost` with the instance's `id` and `templatePath` directly.
4. For apply/apply-all: iterate found instances, run the runner per-instance, write back at depth via `SectionDescent::writeSectionInstanceAtPath($data, $instance['path'], ...)`.

`resolveScopeResources` was extended to return the `$loader` in its return array so all three handlers can share it for per-post post-type config lookups.

### Decision 1: Shared helper (Option A)

Option A was chosen. The lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5) prescribes "factor the descent once." With three callsites (preview, apply, apply-all) each previously having a symmetric descent gap, inlining three near-identical walkers (Option B) would triple the drift surface. `SectionDescent` is a small standalone class in `WCEPro\Migrations\` — the same namespace as `Runner` — which reads as a coherent companion.

### `findAffectedPagesByHandle` investigation result

Verified at runtime (lesson `handoff-runtime-read`, weight 5). `GlobalSectionsRepository::findAffectedPagesByHandle` (line 430) executes a single `SELECT DISTINCT post_id FROM wp_wce_section_usage WHERE section_identifier = %s AND is_global = 0` SQL query, then calls `get_posts` to enrich with titles/URLs. It does NOT walk `_wce_data` at all — it is a post-level index lookup, not a section-level descent. The lesson's reuse hint ("if the existing usage-index walker encodes this descent, lift its shape") was investigated and dismissed: there is no descent shape to lift. The walker in `SectionDescent` is genuinely new code on the PHP side.

### ConfigLoader migrations-key propagation

Verified at runtime. `ConfigLoader::loadSections` (line 375) stores `$this->sections[$handle] = $parsed` — the full parsed YAML array, which includes the `migrations:` key. `resolveHandles` calls `getSection($handle)` which returns this stored array unmodified, then passes it through `resolveSectionFields` which only recurses into the `fields` sub-array. All other top-level keys on the section config — including `migrations` — pass through without being dropped. No precondition fix was needed.

Grep evidence: rg `'migrations'` against ConfigLoader.php shows the key only appears in `assemblePostType` (post-type-level propagation) and `validateMigrationsConflicts` (validation). No code path strips `migrations` from the section-level config.

### Decision 3 / Test corpus

New test class `RestEndpointsDescentTest` (9 test methods) covers all required descent shapes. Test corpus:

1. `test_preview_section_direct_under_top_level_sections_field` — top-level `sections`-type field, the simplest shape.
2. `test_preview_section_nested_inside_tabs_tab_sections` — tabs → tab → sections, the live reproduction shape.
3. `test_preview_section_nested_inside_children` — `children`-type field.
4. `test_preview_section_with_no_migrations_yields_zero_pending_changes` — empty migrations, runner not invoked.
5. `test_preview_section_failure_surfaced_in_failures_array` — target-missing failure surfaced in the response.
6. `test_preview_multiple_instances_same_depth_each_independent` — two instances at same depth, each independent.
7. `test_apply_section_nested_in_tabs_writes_back_at_depth` — apply writes at descent location, not top-level.
8. `test_apply_all_section_nested_in_tabs_writes_back_at_depth` — apply-all symmetric assertion.
9. `test_preview_live_fixture_tabs_shape_header_5_returns_both_pending_changes` — the canonical live-fixture integration test matching the exact `main.yaml`/`header-5.yaml` shape.

### Decision 4: parity-cases.json boundary

`parity-cases.json` was NOT extended. It pins the runner contract (input → output, byte-identical TS/PHP). The new tests pin the walker contract (config-tree + `_wce_data` → section instances found at correct depth). These are distinct concerns at different layers; mixing them would conflate the runner-contract fixture with the callsite-shape fixture.

### Existing test updates

The three handlers' new descent path requires a post-type config to walk. Existing section-scope tests used `_wce_data = {sections: [{handle: 'hero', ...}]}` but the stub post-type config had no entry for the `post` type. Added a `post` post-type config entry to the default `setUp` stub and to the two custom-stub test methods (`test_preview_extension_carries_section_id_template_path_proposed_values_for_move_rule` and `test_preview_extension_carries_proposed_values_for_delete_rule`). The `post` config has a top-level `sections`-type field with handle `sections`, which maps exactly to `$data['sections']` — the existing test data layout. All 209 existing tests continue to pass.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` — New shared descent helper. `collectSectionInstances` walks the resolved post-type config tree and returns found section instances with their descent paths. `writeSectionInstanceAtPath` writes migrated values back at the discovered path. Driven by `field.type` discriminator; no hardcoded paths.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — Three section-scope branches in `handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll` replaced with `SectionDescent`-based descent. `resolveScopeResources` extended to return `loader` in its result array.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsDescentTest.php` — New test class covering all seven descent-shape cases plus the live-fixture integration test.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — Updated `setUp` stub and two custom-stub test methods to include a `post` post-type config entry that maps `_wce_data['sections']` via a top-level `sections`-type field.

## Deviations

**None outside pre-approved decisions.** The Approach Decision (Option A vs Option B) and the `findAffectedPagesByHandle` investigation-and-dismissal are both explicitly pre-approved in the prompt as not counting toward the deviation budget.

The existing-test stub update (adding a `post` post-type config) is a necessary consequence of the architectural change rather than a deviation from it: the descent walker requires a post-type config to determine where sections live. Tests that did not supply one were incomplete stubs under the new architecture. This is an in-scope fix per lesson `test-failures-never-out-of-scope` (weight 5).

## Coordination notes

The TS-side symmetric fix (ifm-7.5-1) is a dependency of this task. ifm-7.5-2's PHP walker is independent of the TS walker implementation — parity is on the runner contract, not the walker shape. No cross-file edits were needed.

## Lessons applied

- **`section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5)**: Applied directly — SectionDescent walks the config tree driven by `field.type` at each level, mirroring the `reconcileFields` shape. No hardcoded paths. Reuse-vs-duplicate discipline investigated (findAffectedPagesByHandle has no descent shape to reuse; new helper is justified).

- **`cross-source-schema-parity` (weight 5)**: Runner contract preserved unchanged. parity-cases.json untouched. Walker is PHP-only; parity boundary is the runner.

- **`wp-cross-plugin-hook-contract` (weight 3)**: No new cross-plugin hook contract changes. `writePostData` (FR-13 three-step strategy) is the only write path; no `wp_update_post` introduced.

- **`host-vs-container-path-discipline` (weight 3)**: New test class uses no fixture files — all test data is constructed inline via PHP arrays. No `__DIR__`-relative paths needed, no container-mount questions arise.

- **`handoff-runtime-read` (weight 5)**: Verified `findAffectedPagesByHandle` body at runtime (confirmed SQL-only, no descent). Verified ConfigLoader migrations propagation by reading `loadSections` and `resolveHandles` (confirmed key preserved). Verified all three handler bodies at runtime before writing edits.

- **`test-failures-never-out-of-scope` (weight 5)**: When the new descent architecture surfaced that existing section-scope tests had incomplete stubs (no `post` post-type config), the stubs were fixed as part of this task rather than left as red tests.

- **`agent-git-discipline` (weight 3)**: No `git commit` executed. Orchestrator owns commits.
