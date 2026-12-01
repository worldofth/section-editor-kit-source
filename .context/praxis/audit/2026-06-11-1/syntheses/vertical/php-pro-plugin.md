# Vertical Synthesis — php-pro-plugin

**Area path:** `site/web/app/plugins/wp-component-editor-pro/` (excluding `dist/` and `vendor/`)
**Audit date:** 2026-06-11
**Audit run:** 2026-06-11-1
**Recon plan reference:** `audit/2026-06-11-1/recon-plan.yaml` § `php-pro-plugin`
**Total verified findings:** 10
**Severity distribution:** 1 high, 4 medium, 5 low

---

## Per-Category Sections

### error-handling-theater

**Verified findings:** 3 | **Severity:** 0 critical, 0 high, 2 medium, 1 low (effective distribution: finding 1 = medium, finding 2 = low, finding 3 = low/uncertain)
**Confident-verified:** 2 | **Uncertain:** 1

The most notable finding is `php-pro-plugin-error-handling-theater-1` (`areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`): `$wpdb->get_results()` failures in `handleGetSectionsRanked` (RestController.php lines 1077–1086) are silently coerced to empty arrays, causing the handler to return HTTP 200 with `sections: []` — a state indistinguishable from a legitimately empty usage table. `$wpdb->last_error` is never checked, making DB failures invisible in production.

Finding `php-pro-plugin-error-handling-theater-2` (`areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`) identifies the same structural pattern across four enqueue methods in AdminPages.php: `json_decode(file_get_contents($manifestPath), true)` with no guard on the `file_get_contents` return value. A permissions error silently suppresses all four premium admin React bundles with no log entry or admin notice.

Finding `php-pro-plugin-error-handling-theater-3` (`areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`) is a duplicate-instance citation of the same pattern as finding 2 (uncertain confidence due to minor metadata imprecision on line numbers and ordering).

**Verifier-noted coverage gap:** `AssetLoader.php` line 16 contains the identical `json_decode(file_get_contents(...))` pattern but was excluded by the finder on the grounds that a constructor context makes admin-notice emission inappropriate. The verifier flagged this as an unlogged silent-failure surface structurally equivalent to findings 2–3, outside the formal finding set.

---

### inconsistent-patterns

**Verified findings:** 2 | **Severity:** 0 critical, 0 high, 0 medium, 2 low
**Confident-verified:** 2 | **Uncertain:** 0

Finding `php-pro-plugin-inconsistent-patterns-1` (`areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`) documents three coexisting `permission_callback` idioms within a single `RestController::register()` method: an inline anonymous closure (rebuild route, line 166), a stored closure variable `$manageOptionsPermission` (migrations routes, lines 297/318/361), and a method-reference array `[$this, 'editPostsPermission']` (all other routes). The three idioms are functionally equivalent but were introduced across different spec cycles (pa-6-4, ifm-6-1, pa-7-3), leaving no canonical pattern for future contributors to follow.

Finding `php-pro-plugin-inconsistent-patterns-2` (`areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`) identifies two different UTC timestamp idioms across sibling database-writing classes: `current_time('mysql', true)` in GlobalSectionsRepository.php (three sites, lines 227/228/314) versus `gmdate('Y-m-d H:i:s')` in UsageIndexer.php (line 212). The GlobalSectionsRepository class-level docblock explicitly documents `current_time('mysql', true)` as the UTC convention, making the UsageIndexer variant a codified divergence.

**Coverage gaps:** None noted by the verifier.

---

### boundary-contract-drift

**Verified findings:** 2 | **Severity:** 0 critical, 0 high, 2 medium, 0 low
**Confident-verified:** 2 | **Uncertain:** 0

Finding `php-pro-plugin-boundary-contract-drift-1` (`areas/php-pro-plugin/handoffs/verifier-boundary-contract-drift.md`) is the most structurally significant finding in this category: PHP `Runner::migrateAfterReconcile` has a four-parameter signature with no `$sectionPath` argument, causing all failure records emitted by the PHP runner to hardcode `'sectionPath' => []`. The TS mirror (`runner.ts:217–228`) accepts a fifth `sectionPath: Path = []` parameter and threads caller-supplied context into `appendFailure`. The drift means PHP and TS failure records for the same logical input are non-equivalent — violating the cross-source-schema-parity lesson (weight 5). This finding also has a `lesson-candidate` tag.

Finding `php-pro-plugin-boundary-contract-drift-2` (`areas/php-pro-plugin/handoffs/verifier-boundary-contract-drift.md`) documents the wire-shape underdeclaration consequence of the above: RestController.php's preview endpoint enriches failure records with `postId`, `postTitle`, and `editUrl` (array_merge at lines 1743–1748) before returning them to the client, but the TS `PreviewFailure` interface at `MassMigrationPage.tsx:83–91` declares only three fields (`sectionPath`, `rule`, `reason`). The three enrichment fields are silently ignored by the current consumer.

**Verifier-noted coverage gap:** Apply and apply-all failure enrichment paths (RestController.php lines 1968–1973) add only `sectionPath` (not `postId`/`postTitle`/`editUrl`), making them closer to the declared `PreviewFailure` type — but this was not independently verified by the verifier and is flagged as a minor unconfirmed surface.

---

### entry-point-audit

**Verified findings:** 3 | **Severity:** 0 critical, 1 high, 1 medium, 1 low
**Confident-verified:** 2 | **Uncertain:** 1 (confidence medium)

Finding `php-pro-plugin-entry-point-audit-1` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`) is the highest-severity item in this category and in the overall area: the `post_id` arg on `POST /wce/v1/migrations/apply` lacks a `minimum: 1` constraint. `absint` silently coerces `post_id: -5` to `5`, targeting a real post when the caller intended an invalid ID. This is an input substitution risk on a write endpoint that calls `update_post_meta` and `wp_save_post_revision`. The sibling `batch_size` arg on the rebuild route explicitly declares `minimum: 1` and `maximum: 200`, making the omission pattern visible by contrast.

Finding `php-pro-plugin-entry-point-audit-2` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`) documents that `section_path` is read and used by `handleMigrationsApply` (lines 1857–1858 and 1919–1939) but is absent from the route's `args` schema, leaving the parameter unvalidated, unsanitized, and invisible to OPTIONS schema introspection.

Finding `php-pro-plugin-entry-point-audit-3` (`areas/php-pro-plugin/handoffs/verifier-entry-point-audit.md`) identifies an undeclared cross-parameter mutual-exclusion constraint on `GET /wce/v1/migrations/preview`: the handler enforces "exactly one of `section` or `content-type`" but the schema declares both `required: false` with no cross-param note. The handler does return correct 400 WP_Error responses for both violation cases (both provided, neither provided), so there is no runtime failure — the gap is schema incompleteness and missing test coverage.

**Coverage gaps:** None noted by the verifier; the finder's exclusion rationale for all other entry points was comprehensive and documented.

---

## Structural Patterns

### 1. RestController.php is the area's hot spot across three categories

`RestController.php` appears in verified findings for `error-handling-theater` (finding `php-pro-plugin-error-handling-theater-1`, `areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md`), `inconsistent-patterns` (finding `php-pro-plugin-inconsistent-patterns-1`, `areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`), `boundary-contract-drift` (finding `php-pro-plugin-boundary-contract-drift-2`, `areas/php-pro-plugin/handoffs/verifier-boundary-contract-drift.md`), and `entry-point-audit` (findings `php-pro-plugin-entry-point-audit-1`, `-2`, `-3`, same verifier file). The file is the integration seam for all pro-plugin capabilities and accumulated distinct issues on each dimension: silent DB failure in the usage handler, three coexisting permission-callback idioms, a wire-shape/TS-type mismatch, and two arg-schema gaps on the migrations write endpoint. This concentration makes RestController.php the primary maintenance-debt location in the area.

### 2. Silent failure is the dominant error-handling shape, spanning two files

The recurring pattern across `error-handling-theater` findings is not an error that crashes — it is an error that silently succeeds with wrong data. `php-pro-plugin-error-handling-theater-1` returns HTTP 200 with an empty result set when the database query fails; `php-pro-plugin-error-handling-theater-2` silently suppresses all four premium admin React bundles when the manifest file is unreadable. Both patterns share the same structural mechanism: a falsy return value is coerced to a non-error state with no log entry. The unverified `AssetLoader.php` constructor coverage gap noted by the verifier adds a third file exhibiting the same shape.

### 3. Spec-cycle-layered authoring produced idiom proliferation in two dimensions

The `inconsistent-patterns` findings collectively document a project where multiple spec cycles added to shared files without normalising to an existing idiom. `php-pro-plugin-inconsistent-patterns-1` (`areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`) traces the three `permission_callback` idioms to three distinct spec cycles (pa-6-4, ifm-6-1, pa-7-3); `php-pro-plugin-inconsistent-patterns-2` (`areas/php-pro-plugin/handoffs/verifier-inconsistent-patterns.md`) shows that two sibling database-writing classes authored across different cycles chose different UTC timestamp idioms despite one class explicitly documenting the convention. The common cause is additive authoring without a normalisation pass across the accumulated surface.

### 4. The PHP/TS contract boundary has both a schema gap and a wire-shape gap

`php-pro-plugin-boundary-contract-drift-1` and `-2` (`areas/php-pro-plugin/handoffs/verifier-boundary-contract-drift.md`) are structurally connected: the PHP runner cannot thread `sectionPath` context into failure records (missing parameter), so RestController compensates by post-hoc enrichment via `array_merge` at the API layer. This enrichment then adds fields (`postId`, `postTitle`, `editUrl`) that the TS consumer type does not declare. The pattern is a cascading contract gap: the first drift (missing `$sectionPath` parameter in PHP Runner) created downstream pressure that led to a workaround (array_merge enrichment) that itself produced a second drift (underdeclared wire shape). The cross-source-schema-parity lesson (weight 5) is the relevant contract anchor for both findings.

---

## Area-Level Narrative

The php-pro-plugin area presents 10 verified findings across all four planned categories, with a severity profile of 1 high, 4 medium, and 5 low — indicating real structural issues without any critical-severity items. The dominant pattern is additive authoring without normalisation: across `inconsistent-patterns` and `entry-point-audit`, each major spec cycle added routes, handlers, and database-writing classes in a style that diverged from the idiom established by earlier cycles, leaving three coexisting permission-callback styles in a single method, two timestamp idioms in sibling classes, and arg-schema gaps in the most recently authored migrations endpoints. The second dominant pattern is silent failure: `error-handling-theater` findings in `RestController.php` and `AdminPages.php` show that errors from `$wpdb->get_results()` and `file_get_contents()` are converted to non-error states rather than surfaced, making the premium UI's failure modes invisible to operators. The boundary-contract-drift findings add a third concern that is qualitatively different from the other two: the PHP `Runner::migrateAfterReconcile` missing its `sectionPath` parameter is an active contract violation against the weight-5 cross-source-schema-parity lesson and has already produced a downstream workaround (RestController's array_merge enrichment) that itself created an underdeclared wire shape in the TS consumer. RestController.php is the file-level hot spot, appearing in verified findings for all four categories; it is the integration point where the area's maintenance debt is most concentrated.

---

## Out-of-Scope Observations

The following observations arose during synthesis reading but are not verified findings and cannot enter the synthesis as such.

1. **AssetLoader.php constructor pattern**: The verifier's coverage gap note (`areas/php-pro-plugin/handoffs/verifier-error-handling-theater.md` § Coverage Gaps) identifies `AssetLoader.php:16` as containing the same `json_decode(file_get_contents(...))` unguarded pattern as findings 2–3 but excluded from the formal finding set. The argument that a constructor context makes admin-notice emission inappropriate is reasonable, but the unlogged silent-failure risk is structurally present. This surface is unverified and requires a targeted finder pass to resolve.

2. **Apply and apply-all failure enrichment paths**: The verifier's coverage gap note (`areas/php-pro-plugin/handoffs/verifier-boundary-contract-drift.md` § Coverage Gaps) flags RestController.php lines 1968–1973 (apply/apply-all failure paths) as adding only `sectionPath` (not the full enrichment set) — making them closer to the declared `PreviewFailure` type than the preview path. This is not verified and is surfaced here for completeness.
