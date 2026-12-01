# Horizontal Synthesis — error-handling-theater

**Category:** error-handling-theater  
**Audit:** 2026-06-12-1  
**Areas in scope (cross_cutting: true):** php-free-plugin, php-pro-plugin  
**Total areas with at least one verified finding:** 2 of 2  
**Areas with zero verified findings:** none

---

## 1. Header

Both PHP plugin areas produced verified findings for `error-handling-theater`, with a combined 10 verified findings (6 in php-free-plugin, 4 in php-pro-plugin) and a severity profile that skews to high and medium. No in-scope area returned zero findings. The category is uniform across both areas: every verified finding involves a catch site that obtains or could obtain structured error context and then discards it before it can surface to an operator or API consumer.

---

## 2. Cross-Area Patterns

### Pattern 1 — RuntimeException / wpdb error strings are caught and silenced at DB-interacting call sites

Both areas show `$wpdb`-backed code paths that construct `RuntimeException` objects with `$wpdb->last_error` payloads and then discard the exception message before it can reach an operator or caller.

In **php-free-plugin**, findings `php-free-plugin-error-handling-theater-5` and `php-free-plugin-error-handling-theater-6` (`verifier-error-handling-theater.md` for php-free-plugin) describe `RestController`'s clipboard endpoints discarding the `$wpdb->last_error`-enriched `RuntimeException` messages the repository carefully constructs.

In **php-pro-plugin**, findings `php-pro-plugin-error-handling-theater-1`, `-2`, and `-3` (`verifier-error-handling-theater.md` for php-pro-plugin) describe `RestController.php`'s global-sections CRUD handlers catching `RuntimeException` with either an unused binding or — in the sharpest variant, finding `-3` — PHP 8.0 non-capturing catch syntax (`catch (\RuntimeException)`) that makes `$e->getMessage()` structurally unreachable, not merely ignored.

The pattern recurs in both areas with a shared correlated characteristic: the discarded exception message was constructed specifically to carry DB-level diagnostic context (`$wpdb->last_error`). In both areas the discard occurs at the REST layer — the final boundary before the error context would either reach an API consumer (pro plugin) or be persisted for operator inspection (free plugin). The correlated characteristic (REST-layer catch site, wpdb-enriched exception, discard before API response) is identical across both areas.

### Pattern 2 — Silent discard on config/data parsing failures, with a reference implementation in the same codebase that does surface the error

Both areas contain a call site where a parse or insert failure is silently swallowed while a sibling implementation of the identical operation correctly surfaces the failure.

In **php-free-plugin**, findings `php-free-plugin-error-handling-theater-1`, `-2`, and `-3` (`verifier-error-handling-theater.md` for php-free-plugin) establish that `ConfigFileManager`'s constructor and both directory-listing methods silently discard `ParseException`, while the vertical synthesis for php-free-plugin explicitly names `ConfigLoader::loadSections()` and `::loadPostTypes()` as the reference implementation that calls `addAdminNotice()` on the same failure class (structural pattern 2 in that area's synthesis).

In **php-pro-plugin**, finding `php-pro-plugin-error-handling-theater-4` (`verifier-error-handling-theater.md` for php-pro-plugin) describes `UsageIndexer.php`'s `$wpdb->insert()` loop that silently drops a usage tuple on INSERT failure with no observable signal, while the area's structural pattern 3 notes that `GlobalSectionsRepository` — the sibling class — enforces a documented UTC timestamp convention and raises observable failures.

The correlated characteristic across both areas: the silent-discard site was authored separately from, and later than, an existing reference implementation that handles the same failure class correctly. In both cases the reference implementation is in the same plugin package. The pattern is consistent in severity (medium to high in both areas) and in structural position (a newer or less-revisited class diverging from a more established one).

### Pattern 3 — Error silencing at the REST response boundary, producing observer-invisible failures for administrator and API consumer alike

Both areas have `RestController` implementations that discard error context at the REST response boundary, making DB-level or config-level failures invisible to the API consumer.

In **php-free-plugin**, finding `php-free-plugin-error-handling-theater-5` (medium, `verifier-error-handling-theater.md` for php-free-plugin) describes the section-render endpoint discarding `\Throwable` context entirely from the machine-to-machine response.

In **php-pro-plugin**, findings `php-pro-plugin-error-handling-theater-1`, `-2`, `-3` (all high, `verifier-error-handling-theater.md` for php-pro-plugin) describe three CRUD endpoints whose catch sites produce no structured error payload in the REST response and, in the non-capturing-catch variant, cannot even access the error string.

The correlated characteristic: both plugins maintain a `RestController.php` as the REST integration layer, and both independently arrive at the same discard pattern for DB-backed exceptions. The severity is higher in php-pro-plugin (three high vs one medium in php-free-plugin) because the pro-plugin catches are on write endpoints (create/update/delete global sections) where a discarded DB error conceals a committed-or-not ambiguity, while the free-plugin instance is on a read endpoint (section render) where the consequence is a degraded but non-mutating response.

---

## 3. Distribution Summary

The `error-handling-theater` category is diffuse across both in-scope areas — neither area is clean, and both carry multiple verified findings. The severity distribution is asymmetric: php-pro-plugin concentrates three of its four findings at high severity (all in `RestController.php`'s write-endpoint catch sites), while php-free-plugin's single high-severity finding is in `ConfigFileManager`'s constructor (a user-visible setup-wizard silencing). Medium-severity findings are present in both areas and represent the bulk of the finding volume. The two recurring structural patterns — wpdb-enriched exceptions discarded at the REST layer, and silent-discard sites coexisting with a reference implementation that correctly surfaces the same failure class — are both present in both areas, making this a codebase-wide signal rather than a local one. The zero-finding characteristic is absent: no in-scope area escaped the category.

---

## 4. Signal for the Overview

The `error-handling-theater` category is a **systemic, codebase-wide signal** manifesting across both PHP plugin areas (php-free-plugin and php-pro-plugin) at combined severity of 3 high and 5 medium findings. The primary cross-area pattern is the REST-layer discard of wpdb-enriched `RuntimeException` context — present in both plugins' `RestController` implementations, with php-pro-plugin carrying three high-severity instances on write endpoints (global-sections CRUD) and php-free-plugin carrying one medium-severity instance on a read endpoint (clipboard) and one high-severity instance on a config-parsing path that silences operator-facing setup failures. The secondary pattern — a silent-discard site coexisting in the same package as a reference implementation that correctly surfaces the same failure class — recurs in both areas and indicates that the error-surfacing gap is structural rather than incidental. The overview should surface this category as warranting a cross-plugin remediation recommendation targeting REST-layer exception handling and the ConfigFileManager / UsageIndexer silent-discard sites specifically.
