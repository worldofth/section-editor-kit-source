# Predecessor output — current state ifm-7.5-2 builds on

This file freezes the API surface produced by Phase 5, Phase 6, and Phase 7 on the PHP side. Starting point — read the cited source files at runtime to confirm. Codebase claims here are hypotheses at authoring time per lesson `handoff-runtime-read` (weight 5).

## The three handlers with the descent gap

All three live in `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`. Each has a section-scope branch that reads `$data['sections'] ?? []` at the top level — exactly the MT-4 descent gap. Verbatim slices below.

### `handleMigrationsPreview` (lines 1300-1416)

```php
public function handleMigrationsPreview(\WP_REST_Request $request): \WP_REST_Response|\WP_Error
{
    // ... param parsing ...

    $resources = $this->resolveScopeResources($scopeType, $scopeHandle);
    if ($resources instanceof \WP_Error) { return $resources; }

    $fieldConfigs      = $resources['fieldConfigs'];
    $migrations        = $resources['migrations'];
    $postIds           = $resources['postIds'];
    $scopeTemplatePath = $resources['templatePath']; // '' for content-type scope (ifm-7-2)

    $runner         = new \WCEPro\Migrations\Runner();
    $pendingChanges = [];
    $allFailures    = [];

    foreach ($postIds as $postId) {
        $data = $this->readPostEditorData($postId);
        if ($data === null) { continue; }

        if ($scopeType === 'section') {
            // <<< THE DESCENT GAP STARTS HERE >>>
            $sections = $data['sections'] ?? [];
            if (!is_array($sections)) { continue; }

            foreach ($sections as $sectionEntry) {
                if (!is_array($sectionEntry) || ($sectionEntry['handle'] ?? '') !== $scopeHandle) {
                    continue;
                }
                $values     = is_array($sectionEntry['values'] ?? null) ? $sectionEntry['values'] : [];
                $lostValues = is_array($sectionEntry['lostValues'] ?? null) ? $sectionEntry['lostValues'] : [];
                $sectionInstanceId = (string) ($sectionEntry['id'] ?? '');

                $this->collectPreviewEntriesForPost(
                    $postId, $values, $lostValues, $fieldConfigs, $migrations,
                    $runner, $pendingChanges, $allFailures,
                    $sectionInstanceId, $scopeTemplatePath
                );
            }
            // <<< THE DESCENT GAP ENDS HERE >>>
        } else {
            // Content-type scope branch — uses wrapper-shape discriminator. OK as-is for content-type;
            // this task does not modify the content-type path.
            // ... (omitted for brevity; read the source)
        }
    }

    return new \WP_REST_Response([
        'pending_changes' => $pendingChanges,
        'failures'        => $allFailures,
    ], 200);
}
```

For a real fields-based page-type config where the post-type config nests sections under `tabs → tab → sections`, `$data['sections']` does not exist at the top level — `_wce_data` is wrapped as `{values: {page_tabs: {__kind: 'tabs', content_tab: {content: [{ id, handle, values, lostValues, ... }, ...]}}}, lostValues: {...}}` (or the legacy flat shape). The loop never enters and pending changes are empty.

### `handleMigrationsApply` section-scope branch (lines 1619-1668)

```php
if ($scopeType === 'section') {
    // <<< SAME DESCENT GAP — top-level $data['sections'] read >>>
    $sections = is_array($data['sections'] ?? null) ? $data['sections'] : [];
    $sectionIndex = null;
    foreach ($sections as $i => $entry) {
        if (is_array($entry) && ($entry['handle'] ?? '') === $scopeHandle) {
            $sectionIndex = $i;
            break;
        }
    }

    if ($sectionIndex === null) {
        return new \WP_Error('rest_migrations_post_no_data', sprintf(
            'Post %d has no section entry for handle "%s" in _wce_data.', $postId, $scopeHandle
        ), ['status' => 404]);
    }

    $values     = is_array($sections[$sectionIndex]['values'] ?? null) ? $sections[$sectionIndex]['values'] : [];
    $lostValues = is_array($sections[$sectionIndex]['lostValues'] ?? null) ? $sections[$sectionIndex]['lostValues'] : [];

    // ... value_override handling ...

    $runner = new \WCEPro\Migrations\Runner();
    $result = $runner->migrateAfterReconcile($values, $lostValues, $fieldConfigs, [$rule]);

    // <<< WRITE-BACK IS ALSO TOP-LEVEL — must change in lockstep with descent >>>
    $dataToWrite = $data;
    $dataToWrite['sections'][$sectionIndex]['values']     = $result['values'];
    $dataToWrite['sections'][$sectionIndex]['lostValues'] = $result['lostValues'];

    $writeResult = $this->writePostData($postId, $result, $dataToWrite);
}
```

ifm-7-1 iter-3 added this section-scope routing as a deviation fix. It works for the top-level `data.sections` shape — which never exists for real fields-based page-type configs.

### `handleMigrationsApplyAll` section-scope branch (lines 1766-1793)

```php
if ($scopeType === 'section') {
    $sections     = is_array($data['sections'] ?? null) ? $data['sections'] : [];
    $sectionIndex = null;
    foreach ($sections as $i => $entry) {
        if (is_array($entry) && ($entry['handle'] ?? '') === $scopeHandle) {
            $sectionIndex = $i;
            break;
        }
    }

    if ($sectionIndex === null) { continue; }  // Skip posts with no matching section

    $values     = is_array($sections[$sectionIndex]['values'] ?? null) ? $sections[$sectionIndex]['values'] : [];
    $lostValues = is_array($sections[$sectionIndex]['lostValues'] ?? null) ? $sections[$sectionIndex]['lostValues'] : [];

    $result = $runner->migrateAfterReconcile($values, $lostValues, $fieldConfigs, $migrations);

    $dataToWrite = $data;
    $dataToWrite['sections'][$sectionIndex]['values']     = $result['values'];
    $dataToWrite['sections'][$sectionIndex]['lostValues'] = $result['lostValues'];

    $writeResult = $this->writePostData($postId, $result, $dataToWrite);
}
```

ifm-7-review H1 fix added this. Same descent gap as apply-single; mirrored the (broken) shape.

**KEY OBSERVATION**: apply-all writes `$migrations` (all rules for the scope) in one runner call per post; apply-single writes `[$rule]` (single rule). Same per-post location-finding-then-write-back pattern. Your walker must support both single-rule and multi-rule application at depth.

## The runner contract (unchanged)

`WCEPro\Migrations\Runner` lives at `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`. Public API:

```php
public function migrateAfterReconcile(
    array $values,
    array $lostValues,
    array $fieldConfigs,
    array $migrations
): array {
    // returns ['values' => array, 'lostValues' => array, 'failures' => list<array>]
}
```

Algorithm mirrors `src/lib/migrations/runner.ts` byte-for-byte. Pinned by `tests/fixtures/migrations/parity-cases.json` (TS Vitest + PHPUnit `RunnerTest`).

DO NOT modify this class. The walker is the layer above; the runner stays.

## ConfigLoader — resolved post-type config (the descent surface)

`site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`. Relevant methods:

- `getPostTypeConfig($postType)` and `assemblePostType($config)` — produce the resolved post-type config tree that REST handlers consume. As of ifm-3-2 (line 141-143), `migrations` is explicitly propagated at the post-type level:
  ```php
  if (isset($postTypeConfig['migrations']) && is_array($postTypeConfig['migrations'])) {
      $result['migrations'] = $postTypeConfig['migrations'];
  }
  ```
- `resolveField($field)` — recurses into `sections` / `children` / `tabs` to swap string-handle references for full section configs and recurse into nested tabs.
- `resolveHandles($entries)` — swaps string handles for full section configs. Inline objects pass through.

**KEY VERIFICATION at runtime**: confirm `resolveField` / `resolveHandles` PRESERVE the `migrations` key on each resolved section config. The handle-swap reads the YAML section config (which includes its `migrations:` block) and substitutes it for the string — so the migrations should be carried along automatically. But verify with a grep / direct read; the lesson `handoff-runtime-read` weight 5 says don't assume.

If the resolve pipeline drops `migrations` from sections (it shouldn't, but check), that is a precondition fix that must land in this task before the descent walker can work.

## The live `_wce_data` shape

Posts 222 and 224 on the premium docker site. Verbatim snapshot from manual-test-reproduction.md:

```json
{
  "page_tabs": {
    "__kind": "tabs",
    "content_tab": {
      "content": [
        {
          "id": "1eda249c-21bd-4ac5-8487-9b1ecd9da267",
          "handle": "header-5",
          "templatePath": "blocks.header-5",
          "values": {
            "heading": "usage 1",
            "description": "",
            "primary_button_text": "label",
            "primary_button_url": "",
            "secondary_button_text": "label",
            "secondary_button_url": "",
            "background_image": null
          },
          "order": 0
        }
      ]
    },
    "settings_tab": { "bg_color": "" }
  }
}
```

**Important observation**: this shape is NOT the `{values: ..., lostValues: ...}` wrapper shape — there is no top-level `values` / `lostValues` key. The post-type config's `tabs` field stores its value directly under its own handle (`page_tabs`) with the `__kind: 'tabs'` tag. The wrapper-shape discriminator in the existing content-type branches (`count($topLevelKeys) === 2 && 'values' && 'lostValues'`) returns false for this shape, falling back to "treat the whole thing as values, lostValues = []".

**For your walker**: at the top of `_wce_data`, treat it as `values` with an empty `lostValues` (the wrapper-shape discriminator captures the top-level wrapping). Then recurse through the config tree:

- `field.type === 'tabs'` AND value has `__kind === 'tabs'` → for each tab in `field.fields`, recurse into `value[tabConfig.handle]` against `tabConfig.fields`.
- `field.type === 'sections'` AND value is an array → for each section entry, find the matching section config in `field.sections` by handle; recurse with the section instance's `values` / `lostValues` against `sectionConfig.fields`, AND invoke the runner against the section's own migrations if present.
- `field.type === 'children'` AND value is an array → similar to `sections`, per-item handle-match + recurse.
- Primitive types → leaf, no recursion.

This is the same descent shape ifm-7.5-1's TS walker mirrors against `reconcileFields`. The PHP walker mirrors it on the PHP side. Each language gets its own helper per the lesson; parity is on the runner contract, not the walker.

## PendingChange schema (ifm-6-1, extended by ifm-7-2)

A `PendingChange` entry produced by `handleMigrationsPreview` is an associative array with these keys (verbatim from the existing code):

```php
[
    'postId'        => int,           // WordPress post ID
    'postTitle'     => string,        // get_the_title
    'editUrl'       => string,        // get_edit_post_link raw
    'rule'          => ['from' => string, 'to' => string?, 'delete' => bool?],
    'currentValue'  => mixed,         // value at the source path
    'proposedShape' => 'move' | 'delete',
    'pathFrom'      => array<int|string>,
    'pathTo'        => array<int|string>, // omitted for delete rules
    'sectionId'     => string,        // section instance UUID ('' for content-type scope) — ifm-7-2
    'templatePath'  => string,        // Blade template path ('' for content-type scope) — ifm-7-2
    'proposedValues' => array,        // section's values post-migration — ifm-7-2 (preview popup uses this)
]
```

At depth, the walker must thread the section instance's actual `id` (from `_wce_data` at that depth) and `templatePath` (from the same section instance) — not synthesised values. `proposedValues` is the post-migration `values` for THAT section, computed locally at the depth.

## `findAffectedPagesByHandle` — the reuse question

`site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php:430`. Verbatim signature + behaviour summary:

```php
public function findAffectedPagesByHandle(string $handle): array
{
    // SQL: SELECT DISTINCT post_id FROM wp_wce_section_usage
    //      WHERE section_identifier = $handle AND is_global = 0
    // Then get_posts to enrich with title + edit_url.
    // Returns list<array{id: int, title: string, edit_url: string}>
}
```

This method returns the LIST OF AFFECTED POSTS by handle. It does NOT walk the `_wce_data` of any post. It's purely an index lookup. The descent walker your task adds is a per-post operation that runs AFTER `findAffectedPagesByHandle` produces the post list — your walker operates on each post's `_wce_data` tree.

**Conclusion the briefing draws (verify at runtime)**: `findAffectedPagesByHandle` does NOT encode the descent; there is nothing to "lift its shape from" because it doesn't have a descent shape. The lesson's reuse clause was hopeful — the existing usage-index walker is a different concern (post-level lookup, not section-level descent). Your descent walker is genuinely new code on the PHP side. Document this conclusion in your handoff so the reviewer sees the lesson's reuse hint was investigated and dismissed with rationale.

## Cross-task awareness

ifm-7.5-1 (TS edit-time) is the symmetric task. The two walkers mirror the same descent contract on different sides of the boundary. Each is a separate helper (TS / PHP each get their own — parity is on runner, not walker). If you discover something during your walk that would benefit ifm-7.5-1 (unlikely, given ifm-7.5-1 likely lands first; but possible), flag it in the handoff.

## Forbidden patterns (lesson-driven)

- `wp_update_post`, `wp_insert_post` writes — the FR-13 strategy (revision → meta → index refresh) is the ONLY write path (ifm-6-3; lesson `wp-cross-plugin-hook-contract` weight 3). Your walker writes via `writePostData` (the existing private helper); do not introduce a new write path.
- Hardcoded `page_tabs`, `content_tab`, `content` strings in the walker. These are page-type-specific identifiers from `main.yaml`; the walker must recurse driven by `field.type`, not by named paths.
- Re-implementing the runner. The runner contract is fixed.

## Deviation budget

This spec's deviation budget is 3 per 10 tasks (current count 22 across 23 tasks per `tasks/index.yaml.meta.deviation_tracking`). Phase 7.5 adds 6 tasks; expect ~2 budget-counted deviations across the phase. Pre-approved decisions (Approach A vs B; helper-vs-inline; investigation-and-dismissal of findAffectedPagesByHandle reuse) do NOT count. Runtime discoveries (e.g., ConfigLoader propagation gap if any; PHPUnit fixture container-mount adjustments) DO count.
