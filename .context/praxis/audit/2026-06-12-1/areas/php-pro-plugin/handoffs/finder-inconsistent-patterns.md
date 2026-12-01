# Finder Findings: php-pro-plugin / inconsistent-patterns

**Audit:** 2026-06-12-1  
**Area:** php-pro-plugin  
**Area path:** `site/web/app/plugins/wp-component-editor-pro/` (excluding `dist/`)  
**Category:** inconsistent-patterns  
**Agent:** finder (Phase 3)  
**Working-tree-at-start:** clean (no source changes since prior audit 2026-06-11-1; confirmed by recon-plan.yaml baseline-signal observation)  
**LSP note:** PHP-only area — LSP server not invoked; all evidence gathered via rg and direct file reads per the catalogue entry's tooling note.

---

## Summary

3 findings (2 medium, 1 low). All three were surfaced by the prior audit (2026-06-11-1); fresh evidence re-establishes each from first principles rather than copying forward. An additional naming-convention finding (Finding 3) was missed by the prior pass.

| ID | File(s) | Severity | Confidence | One-line summary |
|----|---------|----------|------------|-----------------|
| php-pro-plugin-inconsistent-patterns-1 | RestController.php | medium | high | Three distinct `permission_callback` idioms coexist in a single `register()` method from three spec cycles |
| php-pro-plugin-inconsistent-patterns-2 | GlobalSectionsRepository.php / UsageIndexer.php | medium | high | UTC timestamp convention uses `current_time('mysql', true)` in one class and `gmdate('Y-m-d H:i:s')` in the sibling class |
| php-pro-plugin-inconsistent-patterns-3 | UsageIndexer.php vs. all other includes/ classes | low | high | `UsageIndexer` public API uses `snake_case` method names while every other non-interface class in the plugin uses `camelCase` |

---

## Pre-filter Results

The catalogue's deterministic pre-filter commands reference `src/` (TypeScript project root). This area is PHP-only; commands were adapted to the area path per the LSP note.

**Error-handling / try-catch sites:**
```
rg -n 'try \{' site/web/app/plugins/wp-component-editor-pro/includes/ --glob '*.php'

RestController.php:753, 825, 877
Bootstrap.php:76
```

**Permission-callback pattern sites:**
```
rg -n 'permission_callback' site/web/app/plugins/wp-component-editor-pro/includes/ --glob '*.php'

RestController.php lines: 166, 207, 226, 241, 297, 318, 361, 385, 407, 426, 483, 506, 520, 566, 588
```
Three distinct idioms visible: inline `function(...)` closure (line 166), variable-stored `static function(...)` closure (`$manageOptionsPermission`, lines 297/318/361), and `[$this, 'method']` array callable (lines 207, 226, 241, etc.).

**Date/time convention sites:**
```
rg -n 'current_time|gmdate|date\(' site/web/app/plugins/wp-component-editor-pro/includes/ --glob '*.php'

GlobalSectionsRepository.php: 26, 176, 227, 228, 314   (current_time)
UsageIndexer.php: 212                                    (gmdate)
```

**Naming-convention sites (method casing):**
```
rg -n 'public function' site/web/app/plugins/wp-component-editor-pro/includes/ --glob '*.php'

UsageIndexer.php: on_save_post (line 124), index_post (line 149)  → snake_case
All other non-interface classes: camelCase throughout
```

---

## Findings

```yaml
- finding_id: php-pro-plugin-inconsistent-patterns-1
  file: site/web/app/plugins/wp-component-editor-pro/includes/RestController.php
  line: "161-597"
  category: inconsistent-patterns
  severity: medium
  confidence: high
  evidence:
    deterministic:
      - tool: rg
        command: "rg -n 'permission_callback' site/web/app/plugins/wp-component-editor-pro/includes/RestController.php"
        result: |
          166: 'permission_callback' => function (\WP_REST_Request $_request): bool { … }
          207: 'permission_callback' => [$this, 'editPostsPermission'],
          297: 'permission_callback' => $manageOptionsPermission,
          (and 12 further lines using [$this, 'editPostsPermission'] or $manageOptionsPermission)
    cited_code: |
      // Idiom A — inline anonymous closure (rebuild endpoint, line 166, spec cycle pa-6-4):
      'permission_callback' => function (\WP_REST_Request $_request): bool {
          return current_user_can('manage_options');
      },

      // Idiom B — named class method via array callable (usage/global-sections endpoints, line 207, spec cycle pa-7-3 / pa-9.5):
      'permission_callback' => [$this, 'editPostsPermission'],

      // Idiom C — local variable holding a static closure (migrations endpoints, line 297, spec cycle ifm-6-1):
      $manageOptionsPermission = static function (\WP_REST_Request $_request): bool {
          return current_user_can('manage_options');
      };
      'permission_callback' => $manageOptionsPermission,
    references:
      - "RestController.php:614 — editPostsPermission() defined as named public method"
      - "RestController.php:261 — comment reads 'Shared manage_options permission callback (inline closure for consistency with the rebuild endpoint pattern at line ~143)' — the inline comment documents awareness of the inconsistency without resolving it"
  what: "Three distinct permission_callback idioms coexist in RestController::register(): an inline anonymous closure (rebuild, pa-6-4), a named method reference (global-sections / usage, pa-7-3 / pa-9.5), and a variable-stored static closure (migrations, ifm-6-1)."
  why: "Future contributors cannot infer which idiom is canonical; the inline comment at line 261 documents the inconsistency but defers resolution, leaving the divergence to accumulate with each new spec cycle."
  suggested_direction: "Pick one idiom for manage_options routes (either named method or variable-stored closure) and one for edit_posts routes; the named-method shape (editPostsPermission) already exists and is the most testable form."
  tags: [fix]
  verifier_status:
  verifier_notes:

- finding_id: php-pro-plugin-inconsistent-patterns-2
  file: "site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php and site/web/app/plugins/wp-component-editor-pro/includes/UsageIndexer.php"
  line: null
  category: inconsistent-patterns
  severity: medium
  confidence: high
  evidence:
    deterministic:
      - tool: rg
        command: "rg -n 'current_time|gmdate' site/web/app/plugins/wp-component-editor-pro/includes/ --glob '*.php'"
        result: |
          GlobalSectionsRepository.php:26  (class docblock): current_time('mysql', true) — described as the UTC convention
          GlobalSectionsRepository.php:227: 'created_at' => current_time('mysql', true),
          GlobalSectionsRepository.php:228: 'updated_at' => current_time('mysql', true),
          GlobalSectionsRepository.php:314: $set_data['updated_at'] = current_time('mysql', true);
          UsageIndexer.php:212: 'updated_at' => gmdate('Y-m-d H:i:s'),
    cited_code: |
      // GlobalSectionsRepository.php — class docblock (lines 24–28):
      // Timestamps: created_at and updated_at are stored as UTC DATETIME values via
      // current_time('mysql', true). The 'true' second argument is critical — it
      // returns UTC rather than site-local time, which is required for cross-timezone
      // consistency.

      // GlobalSectionsRepository.php:227-228 (create()):
      'created_at'   => current_time('mysql', true),
      'updated_at'   => current_time('mysql', true),

      // UsageIndexer.php:212 (insertRows() private loop):
      'updated_at'   => gmdate('Y-m-d H:i:s'),
    references:
      - "GlobalSectionsRepository.php:26 — docblock documents current_time('mysql', true) as the project's UTC-timestamp convention"
      - "UsageIndexer.php:212 — gmdate() achieves the same UTC result but diverges from the documented convention"
  what: "GlobalSectionsRepository documents and uses current_time('mysql', true) as the UTC timestamp convention for both tables; sibling class UsageIndexer uses gmdate('Y-m-d H:i:s') for the same updated_at column in wp_wce_section_usage."
  why: "Both functions produce UTC DATETIME strings, so there is no data-loss risk, but the divergence means a future contributor adding a new timestamp column cannot infer which function is canonical — and both tables' updated_at values are formatted by different paths with no comment explaining the asymmetry."
  suggested_direction: "Align UsageIndexer to the documented convention (current_time('mysql', true)) so the two classes that write to the same schema family use the same idiom."
  tags: [fix]
  verifier_status:
  verifier_notes:

- finding_id: php-pro-plugin-inconsistent-patterns-3
  file: site/web/app/plugins/wp-component-editor-pro/includes/UsageIndexer.php
  line: "124-149"
  category: inconsistent-patterns
  severity: low
  confidence: high
  evidence:
    deterministic:
      - tool: rg
        command: "rg -n 'public function' site/web/app/plugins/wp-component-editor-pro/includes/ --glob '*.php'"
        result: |
          UsageIndexer.php:124: public function on_save_post(int $post_id, \WP_Post $_post): void
          UsageIndexer.php:149: public function index_post(int $post_id): void
          Bootstrap.php:31:    public function register(): void
          Bootstrap.php:167:   public function onRegister(ExtensionRegistry $registry): void
          RestController.php:161: public function register(): void
          RestController.php:614: public function editPostsPermission(...)
          RestController.php:636: public function handleRebuild(...)
          AdminPages.php:47:   public function registerMenu(): void
          AdminPages.php:150:  public function renderUsagePage(): void
          AssetLoader.php:20:  public function enqueue(): void
          AssetLoader.php:108: public function getPreviewScriptUrl(): ?string
    cited_code: |
      // UsageIndexer.php — snake_case public API:
      public function on_save_post(int $post_id, \WP_Post $_post): void { … }
      public function index_post(int $post_id): void { … }

      // Bootstrap.php — camelCase public API (same plugin, same namespace):
      public function onRegister(ExtensionRegistry $registry): void { … }

      // RestController.php — camelCase public API:
      public function handleRebuild(\WP_REST_Request $request): … { … }
      public function editPostsPermission(\WP_REST_Request $_request): bool { … }
    references:
      - "UsageTableContract.php:22 get_name(), UsageTableContract.php:31 get_handle() — snake_case here is contract-dictated (WPCE\\Core\\Contracts\\Table interface); NOT the same pattern"
      - "GlobalSectionsTableContract.php:22, :31 — same contract-dictated snake_case; excluded as a 'Do NOT flag' case (implementing a third-party interface convention)"
      - "UsageIndexer.php:133 — on_save_post() calls $this->index_post() — both public methods follow snake_case, forming an intra-class consistent pair"
  what: "UsageIndexer's two public methods (on_save_post, index_post) use snake_case while every other non-interface-implementing class in the plugin (Bootstrap, RestController, AdminPages, AssetLoader) uses camelCase for all public methods."
  why: "The snake_case naming was likely carried over from WordPress hook callback conventions (which is fine for private/hook-only callbacks), but because index_post is also called directly by the REST rebuild endpoint, it is part of the public API — a future contributor cannot infer whether the plugin's naming convention is camelCase or snake_case from the method names alone."
  suggested_direction: "Rename on_save_post / index_post to onSavePost / indexPost to match the camelCase convention used across all other public methods in the plugin's WCEPro namespace."
  tags: [fix]
  verifier_status:
  verifier_notes:
```

---

## Out-of-scope Observations

- **wpce-core Contracts interface snake_case**: `WPCE\Core\Contracts\Table` declares `get_name()` and `get_handle()` in snake_case (packages/wpce-core/src/Contracts/Table.php). The plugin's `UsageTableContract` and `GlobalSectionsTableContract` implement these snake_case methods but this is contract-dictated — both the interface and its implementations use snake_case consistently and no divergence exists within the interface-implementation chain. Not a finding; noted here because the snake_case methods appear in the pre-filter output and could superficially resemble a divergence.

- **Inline comment documents known inconsistency without resolving it**: RestController.php line 261 reads "Shared manage_options permission callback (inline closure for consistency with the rebuild endpoint pattern at line ~143)". The comment acknowledges the idiom at line ~143 (Idiom A) but the `$manageOptionsPermission` variable (Idiom C) was introduced later in ifm-6-1 for a different motivation (shared across three migration routes). This is captured in Finding 1; the comment itself is noted here as a signal that the inconsistency was observed by the author but left unresolved — not a separate finding.

---

## Git Status Confirmation

Source files are read-only. Only the two named deliverable files (`finder-inconsistent-patterns.md`, `process-reflection-finder-inconsistent-patterns.md`) have been created in this audit session. No source file was modified.
