# MySQL TEMPORARY-table reopen restriction in WP test harness

**What we learned**: MySQL forbids referencing the same TEMPORARY table more than once in a single statement (with the same OR — on some versions — different aliases). The WordPress PHPUnit test harness creates `wptests_*` tables as TEMPORARY tables inside the per-test transaction, so any UNION / self-JOIN / correlated-subquery that touches the same `wpdb` table twice fails with `Can't reopen table: '<alias>'` even though the identical SQL runs cleanly against the production base tables.

**Origin story**: pa-9.5-5 (Phase 9.5 of premium-architecture-and-section-tools) added `GET /wce/v1/usage/sections-ranked`, whose handler `handleGetSectionsRanked` UNION ALLs two SELECTs — one for regular sections and one for globals — both aliasing `wp_wce_section_usage` as `u`. The endpoint returned the correct four ranked rows on the live Docker premium site, but five PHPUnit tests under `WP_TESTS_LOAD_WPCE_PRO=1 make test` failed with `WordPress database error Can't reopen table: 'u'`. The trap was hidden by the canonical `make test` running only the free suite (M1), so the pa-9.5-5 generator handoff reported "make test → 379 tests OK" without ever exercising the failing tests. Reviewer caught it during `pa-9.5-review` (C1, headline blocker). Fix shipped as `u1` / `u2` distinct aliases on each branch (review-fix-1 C1).

**When it applies**:
- Writing UNION / UNION ALL queries over `$wpdb` tables in PHP that ship with PHPUnit pins.
- Self-JOINs against any `$wpdb` table in test-harnessed code (e.g. parent-child lookups, time-travel comparisons, dedup variants).
- Correlated subqueries referencing the outer query's `$wpdb` table.
- Any new analytics endpoint over `wp_wce_section_usage`, `wp_wce_global_sections`, or other plugin-owned tables: the same restriction applies to plugin tables when the test harness wraps them as TEMPORARY.
- Fix: use distinct aliases per branch (`u1` / `u2`), wrap each branch in a derived table (`FROM (SELECT * FROM t) AS t1`), or execute branches separately in PHP and merge in application code.

**Counter-examples**:
- Production InnoDB base tables have no reopen restriction — code that runs only against live data (REST endpoint with no PHPUnit pins) won't hit this. But shipping a PHPUnit pin alongside the implementation is the standard discipline, so this counter-example is a smell, not a license.
- A query that references the same table only once is fine — the restriction is plural-reference-only.
- Some MySQL versions allow distinct-alias reopens on TEMPORARY tables; production's looser behaviour can mask the trap. Always test under `WP_TESTS_LOAD_WPCE_PRO=1 make test` (now the default after pa-9.5-review M1).

**Validation**: pa-9.5-review C1 (1 occurrence, 5 PHPUnit failures cleared by alias rename). Codified to prevent the next analytics endpoint over plugin tables from hitting the same trap. Cross-references: `acceptance-criteria` (a test that fails on a SQL error before reaching its assertion is not pinning the criterion it claims to).
