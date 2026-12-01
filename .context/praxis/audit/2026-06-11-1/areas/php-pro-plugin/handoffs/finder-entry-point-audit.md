# Finder Handoff: entry-point-audit — php-pro-plugin

audit: 2026-06-11-1
area: php-pro-plugin
category: entry-point-audit
finder_agent: claude-sonnet-4-6
date: 2026-06-11

---

## Pre-filter

Catalogue entry declares `none` for the deterministic pre-filter. Entry points were enumerated manually using the scope list from `## What it looks for`: REST route handlers, activation hooks, WordPress action/filter hook registration surfaces, and the dependency-guard contract with the free plugin.

Entry points enumerated in this area:

- `wp-component-editor-pro.php` — `register_activation_hook` (×2), `plugins_loaded` priority-10 (Bootstrap boot), `plugins_loaded` priority-20 (version-compat fallback), `script_loader_tag` filters (×5)
- `Bootstrap::register()` — wires all premium hooks to WordPress actions
- `Bootstrap::onRegister(ExtensionRegistry)` — cross-plugin registry surface (wpce/register_extensions)
- `RestController::register()` — registers 15 REST routes under wce/v1
- REST handler methods: `handleRebuild`, `handleListGlobalSections`, `handleGetGlobalSection`, `handleCreateGlobalSection`, `handleUpdateGlobalSection`, `handleDeleteGlobalSection`, `handleResolveGlobalSections`, `handleGetGlobalSectionUsage`, `handleGetSectionsRanked`, `handleGetContentTypesRanked`, `handleGetSectionUsage`, `handleGetRegisteredShortcodes`, `handleMigrationsPreview`, `handleMigrationsApply`, `handleMigrationsApplyAll`
- `UsageTable::install()` / `GlobalSectionsTable::install()` — activation hook callbacks
- `AdminPages::registerMenu()` / render callbacks / enqueue callbacks
- `UsageIndexer::on_save_post()` / `index_post()`

---

## Findings

```yaml
findings:

  - finding_id: php-pro-plugin-entry-point-audit-1
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "320-324"
    category: entry-point-audit
    severity: high
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        # Route registration (line 320-324):
        'post_id' => [
            'required'          => true,
            'type'              => 'integer',
            'sanitize_callback' => 'absint',
        ],

        # Handler body (line 1854):
        $postId = (int) $request->get_param('post_id');

        # Contrast: rebuild route's batch_size arg has minimum + maximum (line 185-189):
        'batch_size' => [
            'required'          => false,
            'type'              => 'integer',
            'default'           => 25,
            'minimum'           => 1,
            'maximum'           => 200,
            'sanitize_callback' => 'absint',
        ],
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1852-1880 (handleMigrationsApply body)"
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1872-1879 (readPostEditorData null path returns 404)"
        - "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php — no test for post_id <= 0"
    what: "The `post_id` arg on POST /wce/v1/migrations/apply has no `minimum: 1` constraint, and `absint` silently coerces negative values to positive ones."
    why: "A `post_id: 0` passes REST arg validation, calls `get_post_meta(0, '_wce_data', true)`, and returns a 404 — incidentally safe but the boundary contract does not enforce the positive-integer precondition. More critically, `post_id: -5` is coerced by `absint` to `5`, silently targeting a real post (ID 5) when the caller intended no post or an invalid ID — this is an input substitution risk on a write endpoint that calls `update_post_meta` and `wp_save_post_revision`."
    suggested_direction: "Add `'minimum' => 1` to the `post_id` arg declaration, mirroring the pattern already used for `batch_size` and `offset` on the rebuild route."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: php-pro-plugin-entry-point-audit-2
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "319-354"
    category: entry-point-audit
    severity: medium
    confidence: high
    evidence:
      deterministic: []
      cited_code: |
        # Route args declaration (line 319-354) — section_path is ABSENT:
        'args' => [
            'post_id'        => [ ... ],
            'rule'           => [ ... ],
            'scope'          => [ ... ],
            'value_override' => [ 'required' => false ],
            # section_path is NOT declared here
        ],

        # Handler reads section_path (line 1857-1858):
        $sectionPath  = $request->get_param('section_path');
        $targetPath   = is_array($sectionPath) ? array_values($sectionPath) : null;
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1838-1848 (handler docblock mentions section_path)"
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1919-1939 (section_path used for instance filtering)"
        - "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php — no test for section_path type validation"
    what: "The `section_path` parameter is read and used by `handleMigrationsApply` but is not declared in the route's `args` schema, leaving it unvalidated and undocumented at the REST boundary."
    why: "Without an `args` declaration, WordPress REST does not validate the type or sanitize `section_path`; a caller passing a non-array (e.g., a string or an integer) receives `null` from `is_array()` check — this is incidentally safe because `null` falls through to the all-instances path — but an array with non-scalar elements (e.g., nested objects) flows directly into `array_values()` and then into path comparison logic at `pathsEqual()` with no guard. The parameter also does not appear in the schema introspection (OPTIONS), making it invisible to API consumers."
    suggested_direction: "Add `section_path` to the route's `args` with `'required' => false, 'type' => 'array'` and a `validate_callback` asserting each element is a string or integer, mirroring how `ids` is declared on the resolve route."
    tags: [fix]
    verifier_status:
    verifier_notes:

  - finding_id: php-pro-plugin-entry-point-audit-3
    file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
    line: "293-312"
    category: entry-point-audit
    severity: low
    confidence: medium
    evidence:
      deterministic: []
      cited_code: |
        # Route args for /migrations/preview (line 298-312):
        'args' => [
            'section' => [
                'required'          => false,
                'type'              => 'string',
                'sanitize_callback' => 'sanitize_text_field',
                'validate_callback' => $validateHandle,
            ],
            'content-type' => [
                'required'          => false,
                'type'              => 'string',
                'sanitize_callback' => 'sanitize_text_field',
                'validate_callback' => $validateHandle,
            ],
        ],

        # Handler enforces mutual-exclusion in body (line 1565-1579):
        if ($hasSectionParam && $hasContentTypeParam) {
            return new \WP_Error('rest_migrations_ambiguous_scope', ...400);
        }
        if (!$hasSectionParam && !$hasContentTypeParam) {
            return new \WP_Error('rest_migrations_missing_scope', ...400);
        }
      references:
        - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:1539-1555 (handler docblock — says 'either... or...' but not 'exactly one')"
        - "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php — no test for both-provided or neither-provided path"
    what: "The precondition 'exactly one of section or content-type must be provided' on GET /wce/v1/migrations/preview is enforced in the handler body but not declared at the REST args schema level."
    why: "Both params are declared `required: false`, which correctly reflects that neither is individually required; however, the cross-param constraint (exactly one) is invisible to schema introspection and not tested. The handler does return a 400 WP_Error for both violation cases, so there is no crash or silent misbehaviour — but the schema contract is incomplete for external callers relying on the OPTIONS response to understand valid invocations."
    suggested_direction: "Add an inline comment to the args declaration noting the mutual-exclusion precondition, and add a test covering the both-provided and neither-provided 400 paths."
    tags: [fix]
    verifier_status:
    verifier_notes:
```

---

## Entries NOT flagged (Do NOT flag reasoning)

- **Bootstrap::onRegister** — the method docblock documents the call order (fired via wpce/register_extensions action from the free plugin at priority 5). Direct test calls in BootstrapTest.php use a mock registry intentionally. This is a documented inter-plugin contract, not an undocumented precondition.
- **register_activation_hook callbacks** (`UsageTable::install`, `GlobalSectionsTable::install`) — `dbDelta` is idempotent; both are pure table-install routines with no meaningful input to validate. The `require_once ABSPATH . 'wp-admin/includes/upgrade.php'` guard is WordPress-standard. No finding.
- **plugins_loaded priority-20 `$_GET['activate']` access** — `isset + unset` on `$_GET['activate']` matches the canonical WordPress "suppress activated notice" pattern. No user input flows to any dangerous operation. No finding.
- **AdminPages render callbacks** — all four render methods (`renderUsagePage`, `renderMassMigrationPage`, `renderGlobalSectionsListPage`, `renderGlobalSectionsEditPage`) open with `current_user_can('manage_options')` + `wp_die()` guard. GET params read inside (`$_GET['id']`, `$_GET['action']`, `$_GET['notice']`) are all sanitized via `sanitize_text_field + wp_unslash` before use. Covered by AdminPagesTest. No finding.
- **UsageIndexer::on_save_post** — boundary is `save_post` hook; contract (skip autosaves/revisions, then delegate) is documented and tested in UsageIndexerTest. No finding.
- **All other REST handlers** — `handleRebuild`, `handleListGlobalSections`, `handleGetGlobalSection`, `handleCreateGlobalSection`, `handleUpdateGlobalSection`, `handleDeleteGlobalSection`, `handleResolveGlobalSections`, `handleGetGlobalSectionUsage`, `handleGetSectionsRanked`, `handleGetContentTypesRanked`, `handleGetSectionUsage`, `handleGetRegisteredShortcodes` — all have appropriate `sanitize_callback` / `validate_callback` on required params, explicit `type` declarations, and 404/400/500 error paths at the boundary. Covered by RestControllerTest end-to-end.
- **AssetLoader::enqueue** — not a trust boundary; called from admin_enqueue_scripts hook wired by Bootstrap. Internal to the premium plugin's asset management.

---

## Out-of-scope observations

- The `handleMigrationsApplyAll` handler at lines 2046-2168 constructs a `Runner` per-call and iterates all affected posts without pagination. For large post sets this could cause PHP timeout. This is not an entry-point contract gap (no input validation concern) but belongs to a future error-handling-theater or performance audit finding.
- The `GlobalSectionsRepository::renderGlobalSectionsListPage` instantiates a new `GlobalSectionsRepository()` directly at line 218 of AdminPages.php rather than receiving an injected instance. This is an inconsistent-patterns candidate (the Bootstrap wires a shared `$globalSectionsRepository` but the list page re-instantiates). Out of scope for entry-point-audit.
