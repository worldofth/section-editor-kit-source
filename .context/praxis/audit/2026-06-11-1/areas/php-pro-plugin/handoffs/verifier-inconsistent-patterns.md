# Verifier Handoff — php-pro-plugin / inconsistent-patterns

**Area:** php-pro-plugin
**Category:** inconsistent-patterns
**Audit run:** 2026-06-11-1
**Verifier input:** finder-inconsistent-patterns.md (2 findings)
**Scope:** `site/web/app/plugins/wp-component-editor-pro/` excluding `dist/` and `vendor/`

---

## Verification summary

| Finding ID | Status | Confidence |
|---|---|---|
| php-pro-plugin-inconsistent-patterns-1 | verified | high |
| php-pro-plugin-inconsistent-patterns-2 | verified | high |

---

## Pre-filter re-run

**permission_callback sites (RestController.php):**
```
rg --line-number 'permission_callback' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
→ line 166: inline anonymous closure (manage_options, rebuild route)
→ lines 207, 226, 241, 385, 407, 426, 483, 506, 520, 566, 588: [$this, 'editPostsPermission'] method reference
→ lines 297, 318, 361: $manageOptionsPermission (stored closure variable)
```
Result matches the finder's deterministic evidence exactly. Three distinct idioms confirmed live.

**UTC timestamp generation sites:**
```
rg --line-number 'current_time' site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php
→ lines 227, 228, 314: current_time('mysql', true)

rg --line-number 'gmdate' site/web/app/plugins/wp-component-editor-pro/includes/UsageIndexer.php
→ line 212: gmdate('Y-m-d H:i:s')
```
Result matches the finder's deterministic evidence exactly. Two idioms confirmed live.

**Broader scan for additional timestamp sites:**
```
rg --line-number 'current_time|gmdate' site/web/app/plugins/wp-component-editor-pro/includes/
→ GlobalSectionsRepository.php: lines 227, 228, 314 — current_time('mysql', true) only
→ UsageIndexer.php: line 212 — gmdate('Y-m-d H:i:s') only
```
No additional timestamp sites found. Finder's coverage of this concern is complete.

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
  verifier_status: verified
  verifier_notes: "Re-ran rg pre-filter; all three permission_callback idioms confirmed live at the cited line numbers. Cited code for inline closure (line 166), stored closure variable (line 263), and method reference (line 207) each matched the live file. Free plugin comparison at line 56 confirmed — four inline closures, no method references. editPostsPermission() method confirmed at line 614."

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
  verifier_status: verified
  verifier_notes: "Re-ran both rg pre-filter commands; results match the finder's cited evidence exactly. GlobalSectionsRepository.php lines 227, 228, and 314 confirmed as current_time('mysql', true). UsageIndexer.php line 212 confirmed as gmdate('Y-m-d H:i:s'). Class-level docblock at line 26 of GlobalSectionsRepository confirmed — it explicitly documents current_time('mysql', true) as the UTC convention. A broader scan of all includes/ files found no additional timestamp sites beyond the two cited classes."
```

---

## Coverage gaps

The pre-filter scan produced no candidates beyond the two findings the finder flagged. The broader scan of `current_time|gmdate` across all `includes/` files confirmed only the two files already cited (GlobalSectionsRepository.php and UsageIndexer.php). No coverage gaps identified.
