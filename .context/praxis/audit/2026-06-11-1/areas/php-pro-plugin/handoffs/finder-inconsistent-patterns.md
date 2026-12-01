# Finder Handoff — php-pro-plugin / inconsistent-patterns

**Area:** php-pro-plugin  
**Category:** inconsistent-patterns  
**Audit run:** 2026-06-11-1  
**Scope:** `site/web/app/plugins/wp-component-editor-pro/` excluding `dist/` and `vendor/`

---

## Pre-filter results

The catalogue pre-filter commands were adapted to the PHP context (no `src/` directory exists in this area; the in-scope directories are `includes/`, `tests/`, and the entry file). Commands were scoped to:
- `includes/` (14 PHP classes)
- `wp-component-editor-pro.php` (entry file)

**Error-handling sites (try/catch):**
```
rg 'try \{' .../includes/ -l
→ Bootstrap.php, RestController.php
```

**permission_callback sites:**
```
rg --line-number 'permission_callback' .../includes/RestController.php
→ line 166: inline anonymous closure (manage_options, rebuild route)
→ lines 207, 226, 241, 385, 407, 426, 483, 506, 520, 566, 588: [$this, 'editPostsPermission'] method reference
→ lines 297, 318, 361: $manageOptionsPermission (stored closure variable)
```

**UTC timestamp generation sites:**
```
rg --line-number 'current_time' .../includes/GlobalSectionsRepository.php
→ lines 227, 228, 314: current_time('mysql', true) for updated_at / created_at

rg --line-number 'gmdate' .../includes/UsageIndexer.php
→ line 212: gmdate('Y-m-d H:i:s') for updated_at
```

The async-flow and naming-convention pre-filters (`\.then(`, `await`, `^export (function|const) (get|fetch|load)`) are TypeScript-specific and produce zero results in this PHP-only area.

---

## Findings

```yaml
- finding_id: "php-pro-plugin-inconsistent-patterns-1"
  file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
  line: "166-191"
  category: "inconsistent-patterns"
  severity: low
  confidence: high
  evidence:
    deterministic:
      - tool: rg
        command: "rg --line-number 'permission_callback' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php"
        result: |
          166: 'permission_callback' => function (\WP_REST_Request $_request): bool {
          207: 'permission_callback' => [$this, 'editPostsPermission'],
          226: 'permission_callback' => [$this, 'editPostsPermission'],
          241: 'permission_callback' => [$this, 'editPostsPermission'],
          297: 'permission_callback' => $manageOptionsPermission,
          318: 'permission_callback' => $manageOptionsPermission,
          361: 'permission_callback' => $manageOptionsPermission,
          385: 'permission_callback' => [$this, 'editPostsPermission'],
          407: 'permission_callback' => [$this, 'editPostsPermission'],
          ...
    cited_code: |
      // Line 163-191 — /usage/rebuild (manage_options, inline closure):
      register_rest_route(self::NAMESPACE, '/usage/rebuild', [
          'methods'             => \WP_REST_Server::CREATABLE,
          'callback'            => [$this, 'handleRebuild'],
          'permission_callback' => function (\WP_REST_Request $_request): bool {
              // ⚠ MUST be manage_options — NOT edit_posts.
              return current_user_can('manage_options');
          },
          ...
      ]);

      // Line 263-267 — migrations group (manage_options, stored closure variable):
      $manageOptionsPermission = static function (\WP_REST_Request $_request): bool {
          // ⚠ MUST be manage_options — migrations write to post meta...
          return current_user_can('manage_options');
      };

      // Line 294-298 — /migrations/preview (uses stored closure):
      register_rest_route(self::NAMESPACE, '/migrations/preview', [
          ...
          'permission_callback' => $manageOptionsPermission,
          ...
      ]);

      // Line 204-208 — /usage/sections-ranked (edit_posts, method reference):
      register_rest_route(self::NAMESPACE, '/usage/sections-ranked', [
          ...
          'permission_callback' => [$this, 'editPostsPermission'],
          ...
      ]);
    references:
      - "site/web/app/plugins/wp-component-editor/includes/RestController.php:56 — free plugin uses exclusively inline closures for all permission_callback registrations"
      - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:614 — editPostsPermission() is a named public method"
  what: "Three different permission_callback idioms coexist in RestController::register() for equivalent route-registration contexts: an inline anonymous closure (rebuild route, line 166), a stored closure variable $manageOptionsPermission (three migrations routes, lines 297/318/361), and a method-reference array [$this, 'editPostsPermission'] (all other routes)."
  why: "Future contributors registering new routes cannot infer the canonical idiom from the existing code: the rebuild route was authored at pa-6-4 using an inline closure, the migrations routes at ifm-6-1 introduced a stored closure (abstracting the shared manage_options callback), and the global-sections routes at pa-7-3 use a method reference. The three styles are functionally equivalent but visually inconsistent within a single method."
  suggested_direction: "Normalise the manage_options routes to share the same idiom — either the stored-closure pattern already used by migrations or the method-reference pattern used by edit_posts routes — so all permission callbacks within register() follow one style."
  tags: [fix]
  verifier_status:
  verifier_notes:

- finding_id: "php-pro-plugin-inconsistent-patterns-2"
  file: site/web/app/plugins/wp-component-editor-pro/includes/UsageIndexer.php
  line: 212
  category: "inconsistent-patterns"
  severity: low
  confidence: high
  evidence:
    deterministic:
      - tool: rg
        command: "rg --line-number 'current_time' site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php"
        result: |
          227: 'created_at'   => current_time('mysql', true),
          228: 'updated_at'   => current_time('mysql', true),
          314: $set_data['updated_at'] = current_time('mysql', true);
      - tool: rg
        command: "rg --line-number 'gmdate' site/web/app/plugins/wp-component-editor-pro/includes/UsageIndexer.php"
        result: |
          212: 'updated_at' => gmdate('Y-m-d H:i:s'),
    cited_code: |
      // GlobalSectionsRepository.php line 227-228 — uses current_time('mysql', true):
      $wpdb->insert($table, [
          ...
          'created_at'   => current_time('mysql', true),
          'updated_at'   => current_time('mysql', true),
      ], ...);

      // UsageIndexer.php line 209-213 — uses gmdate():
      $wpdb->insert($table, [
          'post_id'            => (int) $post_id,
          'section_identifier' => (string) $tuple['section_identifier'],
          'is_global'          => (int) $tuple['is_global'],
          'path'               => wp_json_encode($tuple['path']),
          'updated_at'         => gmdate('Y-m-d H:i:s'),
      ], ...);
    references:
      - "site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php:26 — docblock states current_time('mysql', true) is the UTC convention"
      - "site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php:314 — update() also uses current_time('mysql', true)"
  what: "UTC timestamp generation uses current_time('mysql', true) in GlobalSectionsRepository (wce_global_sections table) but gmdate('Y-m-d H:i:s') in UsageIndexer (wce_section_usage table) — two different PHP idioms for the same operation of producing a UTC DATETIME string."
  why: "Both produce the same UTC DATETIME value in practice, but the divergence creates a maintenance signal question: the GlobalSectionsRepository docblock explicitly documents current_time('mysql', true) as the UTC-safe pattern; the UsageIndexer's gmdate() variant is semantically equivalent but is not the idiom that the class-level documentation or the sibling class codified."
  suggested_direction: "Align UsageIndexer's updated_at insertion to use current_time('mysql', true) to match the documented convention in GlobalSectionsRepository and eliminate the maintenance question."
  tags: [fix]
  verifier_status:
  verifier_notes:
```

---

## Out-of-scope observations

- **Sibling free plugin comparison**: The free plugin's `RestController.php` uses exclusively inline anonymous closures for all four `permission_callback` registrations. The pro plugin's divergence from that convention (three idioms in one file) is the real finding; the free plugin's style is one valid reference point, not a mandate.
- **`AdminPages::enqueueRebuildScript` vs. manifest-reading enqueues**: `enqueueRebuildScript` (line 439) passes `WCE_PRO_VERSION` as the version argument, while the manifest-reading enqueue methods pass `null` for ESM script handles. This is NOT a finding for inconsistent-patterns — the difference is intentional and structurally motivated (non-ESM admin scripts use a version string; ESM bundles must use `null` to avoid `?ver=` query strings that break module identity). The code comments at each call site make this explicit.
- **`GlobalSectionsTable::install()` vs `UsageTable::install()`**: The two table classes share the same structural pattern (static `install()` method, `dbDelta`, class-level docblock, IMPORTANT caveat). `GlobalSectionsTable` adds an explicit legacy-column-drop migration step; `UsageTable` does not. This divergence is intentional — `GlobalSectionsTable` accumulated a `section_handle` column that was later removed. Not a finding.
- **`validate_callback` closures in register()**: Some route args use `function()` closures, others use `static function()`. This is intra-file variation within a single method and is excluded by the Do NOT flag rule (intra-file inconsistency).
