# Vertical Synthesis — php-pro-plugin

**Area path:** `site/web/app/plugins/wp-component-editor-pro/`
**Audit:** 2026-06-12-1
**Recon plan reference:** `.context/praxis/audit/2026-06-12-1/recon-plan.yaml` (area entry: `php-pro-plugin`, effort: medium, cross_cutting: true)
**Total verified findings:** 10 (across 3 categories)
**Severity distribution:** 0 critical, 4 high, 4 medium, 1 low, 1 medium-confidence (entry-point-audit-3 at low severity / medium confidence)

Breakdown: error-handling-theater: 3 high + 1 medium = 4; inconsistent-patterns: 2 medium + 1 low = 3; entry-point-audit: 1 high + 1 medium + 1 low = 3.

---

## Per-Category Sections

### error-handling-theater

**Verified findings:** 4 | **Severity:** 3 high, 1 medium | **Confidence:** 4 high

The three high-severity findings are a tightly clustered group: `RestController.php`'s CRUD handlers for global sections (`handleCreateGlobalSection`, `handleUpdateGlobalSection`, `handleDeleteGlobalSection`) each catch a `RuntimeException` whose payload is the raw `$wpdb->last_error` string and then discard it entirely. `php-pro-plugin-error-handling-theater-3` (`areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`) is the sharpest variant: it uses the PHP 8.0 non-capturing catch syntax `catch (\RuntimeException)` — no variable binding at all — making `$e->getMessage()` structurally unreachable, not merely ignored. Findings 1 and 2 in the same file bind `$e` but never use it. The medium finding, `php-pro-plugin-error-handling-theater-4` (`areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`), sits in `UsageIndexer.php`: the `$wpdb->insert()` return value is unchecked in the tuple-insertion loop, so a failed INSERT silently drops a usage tuple from the index with no observable signal.

Verifier noted no coverage gaps: all catch sites in the area were accounted for; Bootstrap.php catch is correctly handled.

### inconsistent-patterns

**Verified findings:** 3 | **Severity:** 2 medium, 1 low | **Confidence:** 3 high

The highest-density finding is `php-pro-plugin-inconsistent-patterns-1` (`areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`): `RestController::register()` hosts three coexisting `permission_callback` idioms — an inline anonymous closure (spec cycle pa-6-4), a named method array-callable (pa-7-3 / pa-9.5), and a variable-stored static closure (ifm-6-1) — with an inline comment at line 261 that documents the inconsistency without resolving it. Finding `php-pro-plugin-inconsistent-patterns-2` (`areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`) captures a reference-implementation asymmetry: `GlobalSectionsRepository` documents and enforces `current_time('mysql', true)` as the UTC timestamp convention while sibling class `UsageIndexer` uses `gmdate()` for the same column family. Finding `php-pro-plugin-inconsistent-patterns-3` (`areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`) is lower severity: `UsageIndexer`'s two public methods use snake_case (`on_save_post`, `index_post`) while every other non-interface-implementing class in the plugin uses camelCase.

Verifier noted no coverage gaps.

### entry-point-audit

**Verified findings:** 3 | **Severity:** 1 high, 1 medium, 1 low | **Confidence:** 2 high, 1 medium

The high-severity finding `php-pro-plugin-entry-point-audit-1` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`) is an input-substitution risk: the `post_id` arg on the `POST /wce/v1/migrations/apply` route lacks a `minimum: 1` constraint, and `absint` silently coerces a negative `post_id` to a positive integer that may target a real post — a write endpoint that calls `update_post_meta` and `wp_save_post_revision`. `php-pro-plugin-entry-point-audit-2` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`) is the undeclared-parameter finding: `section_path` is read and used by the same handler but absent from the route's `args` schema, leaving it unvalidated and invisible to schema introspection. `php-pro-plugin-entry-point-audit-3` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`) is a schema-documentation gap: the mutual-exclusion precondition on the migrations/preview route (`section` XOR `content-type`) is runtime-enforced in the handler but undocumented at the args level; confidence is medium because the behavioural impact is low (400 errors are returned correctly in both violation cases).

Verifier noted no coverage gaps; no deterministic pre-filter exists for this category.

---

## Structural Patterns

### 1. RestController.php is the area's hot-spot file, appearing in all three categories

`RestController.php` contributes findings across all three categories: all three error-handling-theater high-severity catches (findings `php-pro-plugin-error-handling-theater-1`, `-2`, `-3`, `areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`), the three-idiom permission_callback inconsistency (`php-pro-plugin-inconsistent-patterns-1`, `areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`), and all three entry-point-audit findings (`php-pro-plugin-entry-point-audit-1`, `-2`, `-3`, `areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`). Seven of the ten verified findings in this area have `RestController.php` as their primary locus. The baseline git-stat confirms `RestController.php` has absorbed incremental additions across multiple spec cycles (pa-6-4, pa-7-3, pa-9.5, ifm-6-1, ifm-7.5) without a consolidation pass — the three-idiom `permission_callback` finding documents awareness of the inconsistency in an inline comment that was written but not acted upon.

### 2. Spec-cycle accumulation without a consolidation pass is the structural cause

The three-idiom `permission_callback` pattern (`php-pro-plugin-inconsistent-patterns-1`, `areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`) and the non-capturing catch at line 879 (`php-pro-plugin-error-handling-theater-3`, `areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`) both carry inline comments in the source that document the divergence or the spec-cycle context without resolving it. The inline comment at line 261 explicitly names the inconsistency; the non-capturing catch syntax is a PHP 8.0 idiom that differs from the two preceding catches in the same file. This pattern — awareness recorded, resolution deferred — is evidence that spec cycles layered new functionality into `RestController.php` without back-fitting prior idioms.

### 3. UsageIndexer.php is the area's secondary hot-spot, appearing in two categories

`UsageIndexer.php` contributes to both error-handling-theater (`php-pro-plugin-error-handling-theater-4`, `areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`: unchecked `$wpdb->insert()` loop) and inconsistent-patterns (`php-pro-plugin-inconsistent-patterns-2` for the `gmdate` vs `current_time` divergence, and `php-pro-plugin-inconsistent-patterns-3` for the snake_case public API, `areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`). Three of ten verified findings centre on this file. The baseline git-stat shows no recent churn for `UsageIndexer.php` specifically — it appears to have been added in a single spec cycle and not revisited, which explains why the inconsistencies with sibling classes accumulated without correction.

### 4. The write-endpoint validation surface carries the highest operational risk

Of the four high-severity findings in the area, three concern the migration write endpoint (`entry-point-audit-1`, `entry-point-audit-2`, and `error-handling-theater-3`, all from `areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md` and `areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`). The input-substitution risk in `entry-point-audit-1` (negative `post_id` coerced to a real post ID on a write path) is the category-boundary concern: it is an entry-point issue but its downstream consequence is a DB write to an unintended post, which overlaps with the error-handling-theater category's scope. The non-capturing catch at `entry-point-audit-3` / `error-handling-theater-3` means a DB-level DELETE failure is both uncatchable and unloggable in a single handler. These two findings on the same endpoint family define the highest-risk cluster in the area.

---

## Area-Level Narrative

The php-pro-plugin area has 10 verified findings across three categories, with 4 high-severity and 4 medium-severity items — a concentration that is above average for this audit run. The dominant structural characteristic is spec-cycle accumulation in a single large file: `RestController.php` absorbs 7 of the 10 findings because successive spec cycles (pa-6-4 through ifm-7.5) each appended new route registrations and handler logic without consolidating the idioms already present. The most operationally significant cluster is the migration write-endpoint surface, where an undeclared `section_path` parameter (entry-point-audit-2), a missing `minimum: 1` constraint with `absint` coercion risk (entry-point-audit-1), and a non-capturing RuntimeException catch that makes DB error strings structurally unloggable (error-handling-theater-3) combine to form a boundary layer with both input-validation and observability gaps. The secondary concentration in `UsageIndexer.php` — unchecked `$wpdb->insert()` loop, `gmdate` vs `current_time` divergence, and snake_case public API — reflects a file that was written once and not revisited against the conventions established by sibling classes. The area's overall health signal is: functionally operational but carrying a maintenance-debt cluster in `RestController.php` that will degrade further with each new spec cycle unless a consolidation pass is scoped, and an observability gap in the global-sections CRUD and usage-indexing paths that leaves DB-level failures silent in production.

---

## Out-of-Scope Observations

The following candidates were noticed during synthesis but are not verified findings and cannot enter the synthesis as such:

1. The verifier for error-handling-theater carried forward two out-of-scope observations from the finder: (a) a post-update null-return race condition in `handleUpdateGlobalSection`, and (b) `writePostData` not logging `$wpdb->last_error` on `update_post_meta` failure. These remain unscoped and unverified; they are noted here for human triage only.

2. The recon plan records an applicability rejection for `boundary-contract-drift` in this area (language: ts, inapplicable to a PHP-only area). The cross-language parity concern between `WCEPro\Migrations\Runner.php` and `src/lib/migrations/runner.ts` is handled by the `lib-migrations` area's `boundary-contract-drift` entry; the PHP-side divergences that might be surfaced via `inconsistent-patterns` (as the recon plan's substitute notes) were not independently identified in this category sweep beyond what is already captured in the three verified `inconsistent-patterns` findings above.
