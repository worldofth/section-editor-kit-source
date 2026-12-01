# Predecessor Output Briefing — ifm-6-1

This file is the load-bearing predecessor handoff for ifm-6-1's generator. It quotes the public API and contracts of the completed predecessor tasks **verbatim**. The generator MUST treat these quotes as the source of truth for what already exists and MUST NOT re-derive these contracts from the plan's prose.

Run-time verification: when in doubt, read the actual source files cited below — they are authoritative over this briefing if the briefing has drifted.

---

## ifm-5-2 — `WCEPro\Migrations\Runner` PHP class (immediate predecessor)

**Location**: `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`

**Class declaration** (verbatim from source):

```php
<?php

declare(strict_types=1);

namespace WCEPro\Migrations;

use WCE\Migrations\Path;

final class Runner
{
    public const REASON_TARGET_MISSING  = 'target-missing';
    public const REASON_TARGET_IS_ARRAY = 'target-is-array';
    public const REASON_SOURCE_MISSING  = 'source-missing';

    private const ARRAY_FIELD_TYPES = ['repeater', 'sections', 'children'];

    /**
     * @param array<string, mixed> $values
     * @param array<string, mixed> $lostValues
     * @param array<int, array<string, mixed>> $fieldConfigs
     * @param array<int, array<string, mixed>> $migrations
     * @return array{values: array<string, mixed>, lostValues: array<string, mixed>, failures: list<array<string, mixed>>}
     */
    public function migrateAfterReconcile(
        array $values,
        array $lostValues,
        array $fieldConfigs,
        array $migrations
    ): array
```

**Single public method**. All four helpers (`pathExists`, `getAtPath`, `setAtPath`, `deleteAtPath`, plus their nested variants and `resolveFieldConfig`, `isPlainObject`) are private.

**Returns** an associative array with exactly three keys:

```php
[
    'values'     => array<string, mixed>,      // transformed values
    'lostValues' => array<string, mixed>,      // transformed lostValues
    'failures'   => list<array<string, mixed>>, // each failure: ['sectionPath' => [], 'rule' => $rule, 'reason' => REASON_*]
]
```

**Failure record shape** (per entry in `failures`):

```php
[
    'sectionPath' => [],                 // currently always empty list (top-level only)
    'rule'        => $rule,              // the rule that failed (same array shape as input)
    'reason'      => 'target-missing' | 'target-is-array' | 'source-missing',
]
```

**Contract invariants** (load-bearing for endpoint authoring):

- Inputs are NEVER mutated. The runner takes copies at entry and returns new arrays. The endpoint may freely call `migrateAfterReconcile` against post meta arrays without worrying about side effects on the originals.
- Source lookup order: `lostValues` first, then `values`. A path missing from BOTH is a no-op (NOT a failure — `REASON_SOURCE_MISSING` is reserved but never emitted today).
- Move rule (`'to'` key present): validates destination field config; emits `REASON_TARGET_MISSING` if destination cannot be resolved, `REASON_TARGET_IS_ARRAY` if destination's `type` is one of `['repeater', 'sections', 'children']`.
- Delete rule (`'delete'` key present): removes source unconditionally; no destination check.
- The runner has NO WordPress dependencies. It is a pure-PHP transform over plain associative arrays. The endpoint code calling it must NOT pass WordPress objects (`WP_Post`, etc.) — pass plain decoded JSON arrays.

**Usage pattern from the endpoint**:

```php
$runner = new \WCEPro\Migrations\Runner();
$result = $runner->migrateAfterReconcile(
    $values,        // from json_decode(get_post_meta($postId, '_wce_data', true), true)['values'] ?? []
    $lostValues,    // analogous: ['lostValues'] ?? []
    $fieldConfigs,  // from ConfigLoader — see "ConfigLoader migration access" below
    $migrations     // from ConfigLoader — see "ConfigLoader migration access" below
);
// $result['values'], $result['lostValues'], $result['failures']
```

---

## ifm-1-4 — `WCE\ConfigLoader` + `WCE\ConfigTransformer` migration round-trip

**Location**: `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`

ConfigLoader is in the **free plugin** (`WCE\ConfigLoader`). The premium plugin imports it via PSR-4 autoload. The free→premium-imports-free dependency direction is the established pattern (assumption A4, confirmed in Phase 5).

**Public methods relevant to migration access**:

```php
public function getSection(string $handle): ?array
// Returns: the raw section config including any 'migrations' key.
// Use $config['migrations'] ?? [] to read the migration rules.

public function getConfigForPostType(string $postType): ?array
// Returns: the *assembled* post-type config from assemblePostType().
// At line 141-143 in ConfigLoader.php, assemblePostType() explicitly copies
// 'migrations' onto the resolved config:
//
//   if (isset($postTypeConfig['migrations']) && is_array($postTypeConfig['migrations'])) {
//       $result['migrations'] = $postTypeConfig['migrations'];
//   }
//
// Use $config['migrations'] ?? [] to read the migration rules.

public function getPostTypeConfig(string $postType): ?array
// Returns: the *raw* (un-assembled) post-type config. Includes 'migrations' too.

public function getGlobalContentTypeConfig(): ?array
// Returns: the assembled global content type config (global.yaml), or null
// when global.yaml is absent. Includes 'migrations' if present.
```

**Field-configs shape**: For a section, pass `$section['fields']`. For a content type, pass `$config['fields']` (from the assembled config). These are the `array<int, array<string, mixed>>` shape Runner expects — each entry has at minimum a `handle` and a `type` key.

**Conflict validation** (already wired): `ConfigLoader::validateMigrationsConflicts()` runs at load time and throws `\RuntimeException` on duplicate destination paths. By the time a REST handler reads from ConfigLoader, conflicts have already been rejected — the handler does not need to re-validate conflicts.

---

## GlobalSectionsRepository::findAffectedPagesByHandle

**Location**: `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php`

Already-existing method ifm-6-1's section-scoped preview endpoint MUST reuse. Do NOT author a new query.

**Method signature** (verbatim):

```php
/**
 * @return list<array{id: int, title: string, edit_url: string}>
 *         Empty array when the handle has no usage rows (or no published posts).
 */
public function findAffectedPagesByHandle(string $handle): array
```

**Internal mechanics** (for awareness, not re-implementation):
- Queries `{$wpdb->prefix}wce_section_usage` table with `WHERE section_identifier = %s AND is_global = 0`.
- Returns published-only posts via `get_posts(['post__in' => ..., 'post_type' => 'any', 'post_status' => 'publish'])`.
- Empty array on no usage rows or no published posts.

**Content-type fallback** (per spec FR-11): for content-type scope, `findAffectedPagesByHandle` does NOT apply (the indexer is section-scoped). The endpoint uses `get_posts(['post_type' => $contentTypeHandle, 'post_status' => 'publish', 'posts_per_page' => -1, 'fields' => 'ids'])` to enumerate affected posts.

---

## `PendingChange[]` response shape (from spec.md FR-11 + Data Models)

**Spec quote** (verbatim from `spec.md` Data Models section):

```typescript
type PendingChange = {
  postId: number
  postTitle: string
  editUrl: string
  rule: MigrationRule
  currentValue: unknown       // the source value about to be transformed
  proposedShape: 'move' | 'delete'
  pathFrom: string
  pathTo?: string             // omitted when proposedShape === 'delete'
}
```

PHP/JSON encoding rules:
- `postId` must be `int` (NOT a string; `(int) $post->ID`).
- `editUrl` must be `string` and pass `(string) get_edit_post_link($post->ID, 'raw')`.
- `currentValue` is `mixed` — pass through whatever Runner's source-resolved value is. JSON-encode honours the value's native shape; a `null` is `null`, a number is a number, etc.
- `proposedShape` is one of the two literal strings exactly: `'move'` or `'delete'`.
- `pathFrom` is the rule's `from` key verbatim (the dotted-path string, NOT the resolved Path array).
- `pathTo` MUST be omitted from the JSON output when the rule is a delete rule. Use `array_filter` or build the response array conditionally — do NOT emit `pathTo: null`.

---

## Endpoint Contracts — the four REST routes this task adds

All four routes are added to the existing `wce/v1` REST namespace (NOT a new namespace). All four are gated on `current_user_can('manage_options')` — admin-only. The existing rebuild endpoint at `RestController.php:140-168` is the canonical permission_callback pattern.

**1. `GET /wce/v1/migrations/preview`** (section scope)

```
Args:
  section (string, required, sanitize_text_field, validate handle pattern)

Behaviour:
  - Resolve the section config via $configLoader->getSection($section).
  - Read $config['migrations'] ?? [] and $config['fields'] ?? [].
  - Call $repo->findAffectedPagesByHandle($section) to enumerate affected posts.
  - For each affected post:
      - Read post meta: $raw = get_post_meta($postId, '_wce_data', true);
      - Decode: $data = json_decode($raw, true) ?? [];
      - Extract the section's stored shape — values + lostValues for that section.
      - Run Runner::migrateAfterReconcile against the section data.
      - For each rule that produced a transform (and each that produced a failure),
        construct a PendingChange entry with postId / postTitle / editUrl / rule /
        currentValue / proposedShape / pathFrom / pathTo.
  - Return: { pending_changes: PendingChange[], failures: FailureRecord[] }

Auth callback: current_user_can('manage_options')
Sanitization: $section via sanitize_text_field; validate via handle pattern
```

**2. `GET /wce/v1/migrations/preview`** (content-type scope)

Same shape as above but uses the `content-type` query parameter and `get_posts(['post_type' => $contentType, ...])` for enumeration. The endpoint discriminates on the presence of `section` vs `content-type` argument. Reject if both are absent OR both are present (return WP_Error with status 400).

**3. `POST /wce/v1/migrations/apply`**

```
Args (JSON body):
  post_id (int, required)
  rule (object, required, shape: { from: string, to?: string, delete?: true })
  value_override (mixed, optional) — overrides the rule's transform with a manual value
  scope (string, required) — either 'section:<handle>' or 'content-type:<handle>'

Behaviour:
  - Auth gate (manage_options).
  - Resolve scope handle to fieldConfigs + migrations.
  - Read post's _wce_data, locate the rule's source value.
  - Call Runner::migrateAfterReconcile with [$rule] (single rule).
  - SCOPE BOUNDARY: this task returns the transformed shape in the response.
    The actual write — wp_save_post_revision + update_post_meta + UsageIndexer::index_post —
    is ifm-6-3's deliverable. Until ifm-6-3 lands, the handler may dry-run and return
    the proposed shape under a 'preview_only: true' flag, OR ifm-6-3 will land in
    sequence after this task and replace the dry-run with the write integration.
  - Return: { post_id: int, applied: bool, transformed: { values, lostValues }, failures: [] }

Auth callback: current_user_can('manage_options')
```

**4. `POST /wce/v1/migrations/apply-all`**

```
Args (JSON body):
  scope (string, required) — either 'section:<handle>' or 'content-type:<handle>'

Behaviour:
  - Auth gate.
  - Resolve scope to fieldConfigs + migrations + affected_pages list.
  - For each affected post: same loop as apply, but for ALL applicable rules.
  - SCOPE BOUNDARY: same as apply — write is ifm-6-3's deliverable.
  - Return: { scope: string, processed: int, failed: int, results: [{ post_id, applied, failures }] }

Auth callback: current_user_can('manage_options')
```

---

## ifm-3-1 — TS migration runner (parity reference)

**Location**: `src/lib/migrations/runner.ts`

The PHP `Runner::migrateAfterReconcile` is structurally identical to the TS `migrateAfterReconcile` exported function. Both consume the shared `tests/fixtures/migrations/parity-cases.json` fixture; cross-source parity is pinned by 15 fixture cases. ifm-6-1's endpoints are server-side and the cross-source contract does NOT apply to the endpoint code itself — it applies only to the Runner. The endpoint freely composes responses without parity constraints.

---

## ifm-5-2 deviations (verbatim — load-bearing for downstream tasks)

Quoted from `tasks/ifm-5-2/handoffs/generator-result-2.md` Deviations section:

> "None. This iteration made a single, narrowly scoped addition to address the evaluator's Medium finding. No fixture files, no Runner.php, no TS files, no infrastructure were touched."

From ifm-5-2's earlier iteration deviations (relevant for path discipline):

- Fixture duplication for container mount topology — the canonical fixture is at `tests/fixtures/migrations/parity-cases.json` (repo root); a copy lives at `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json` for Docker container access. Both are byte-identical at commit time. ifm-6-1 does NOT need to touch this fixture — the Runner already reads it correctly via `__DIR__` + realpath().
- `pathExists` helper split from `getAtPath` (PHP-side adaptation, two-state return) — internal Runner detail; the endpoint does not interact with it.

---

## Read these files at generator runtime

The briefing above is condensed; the source files are authoritative when in doubt:

- `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php` (lines 1-65 for the class/constants signature, lines 87-160 for the public method)
- `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` (lines 49-72 for the section + post-type accessors, line 141-143 for migrations passthrough)
- `site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php` (lines 430-468 for `findAffectedPagesByHandle`)
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (lines 138-185 for the rebuild + ranked precedent endpoints; the canonical args/permission_callback shape)
- `site/web/app/plugins/wp-component-editor-pro/tests/RestControllerTest.php` (the existing PHPUnit pattern for REST endpoint testing)

Do not assume the briefing's quotes are byte-identical to the current files. If anything looks ambiguous, re-read the source.
