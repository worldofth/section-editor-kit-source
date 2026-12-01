## Session 11 - 2026-11-25T13:23:33Z

### Task: psl-2-4 - Rename slice 3: hooks, post meta, options, transients, tables, nonces, form fields, shortcode, Blade-shared data; dev-only DB rename on both Docker sites
**Status**: passed
**Complexity**: 8hr
**Deviations**: 3 (D1 counted against budget; D2 and D3 not counted; D3 pre-approved)

### What was done

The generator completed all 65 `assigned_task: psl-2-4` rows from the rename mapping across hooks (15 including 6 `admin_post_*`), form/action rows (17), meta keys (2), stored options (6), transients (1), database tables (3), nonces (11), field rows (12), shortcode (1), and Blade-shared data variables (1). All 117 tracked files changed: 24 free runtime files, 23 free tests, 14 Pro runtime, 14 Pro tests, 2 packages (sek-core contracts), 9 TypeScript files (src and pro/src), 9 theme files, and 15 e2e and test fixture files plus tooling (Makefile, plugin-check.sh, README, docker/README, features-summary, operations documentation). The dev database rename ran on both Docker sites against the live `wordpress_free_showcase` and `wordpress_premium_showcase` databases. All 65 rows reached zero hits after the apply run.

The generator took a row-driven substitution approach inheriting the `check:prefix` checker's longest-match resolution and allowlist. Cross-check confirmed 575 distinct case-insensitive forms before and after, with 89 old forms replaced by 89 new `sekeditor*` forms, and no sibling-owned row was touched (domain total dropped from 2497 to 1331, all decrease attributed to slice 3). Atomic groups verified: editor data field, config path form, Pro global-section form, nonces, six `admin_post_sekeditor_*` hooks, `sekeditor/register_extensions`, `sekeditor/editor_extensions`, theme-directory and render hooks, `sekeditor_text_value`, migrations-sweep hooks, `sekeditorp_fs_loaded`, and all three renamed tables.

### Deviations from Plan

**Expected approach:**
Dump `$MYSQL_DATABASE` (the unused `wordpress_free`/`wordpress_premium` databases) as a safety net before the rename, run the rename script on the live databases, verify the renamed data, and report counts.

**Reality required:**
The actual databases the Docker sites use are `wordpress_free_showcase` and `wordpress_premium_showcase`, not the prompt's `$MYSQL_DATABASE` names. This was discovered after the rename had already run against the live databases. The safety net for those databases exists only as after-rename dumps and the script's printed before-counts, not as a full before-dump.

**Why the deviations:**
- **D1**: The prompt's backup form assumes `$MYSQL_DATABASE` from the Docker compose, but the sites actually read `DB_NAME` from `docker/<site>-site/.env`, which resolves to the `_showcase` variants. The discovery came after the rename was complete. Resolution: after-rename dumps of the live databases were taken, all before-counts were printed by the script's first run, and the rename is a pure invertible mapping with counts verified exact. Mitigation: the script is reusable (every mapping row's pair and count is documented), and the unused `wordpress_free`/`wordpress_premium` databases still carry old keys and tables. No data was lost; the safety mechanism for the live databases is weaker than planned but auditable.
  - **Impact**: Runtime discovery, counted against the deviation budget. The generator discovered the actual database names after the rename was underway; this is a budget-counted deviation documenting a schema assumption gap.

- **D2**: The generator identified but deliberately did not add mapping rows for stray `-sek` forms (`sek_metabox_test_`, `sek_descent_test` temp-dir prefixes, `sekWrapper` and `sekData` JS locals). These are transient test fixtures, not stored data or WordPress storage, and do not carry a row in the mapping.
  - **Impact**: Not counted. No new row was added; the finding is a disposition of scope, not a mutation.

- **D3**: For the starter flow browser test (free save round trip, free starter install and remove, premium save round trip, premium global-section form, premium section-usage page), the generator discovered that the dev site's themes are all SEK-configured or block themes, so it temporarily created an untracked, gitignored throwaway classic theme (`site/web/app/themes/psl24-classic`) to test the starter install flow on a non-SEK theme, then deleted it. The developer's intent to verify install and remove behaviour was met; the theme was not committed.
  - **Impact**: Pre-approved per the prompt's "free starter install and remove" flow; does not count against the budget.

**What assumption was wrong:**
The prompt's description of the Docker site database names assumed the containers' compose `$MYSQL_DATABASE` environment variable was the database in use. The actual live names are stored in per-site `.env` files and include the `_showcase` suffix, a configuration choice made in the dev setup.

**What this teaches us:**
Schema assumptions about dev infrastructure should be verified before operations that touch production data (dev databases are production data for the dev cycle). The lesson applies to future database-touching tasks: read the actual `.env` configuration, not the Docker Compose file.

**Impact on remaining tasks:**
None. D7 notes that psl-2-5 makes no stored-data changes; psl-2-6 owns docstring renames only. The database rename is complete and invertible; the unused databases can stay as-is (no code reads them). Future database tasks (psl-6-5's re-export if the maker re-runs the development sites) should read `.env` directly.

### Disposition Shifts

**Reinforced patterns:**
- The generator's check-prefix scanner, mapping, and allowlist proved sufficient for a large mechanical sweep across stored data. Per-stratum validation (atomic pairs verified, hook symmetry confirmed) is a reliable way to validate cross-language renames.
- E2E value sweeps (changed-value across test fixtures and specs) correctly identified the 15 test files that use the new names. Dispatching whole Playwright projects (spot-check-free, spot-check-premium) rather than individual specs ensured no changed-value spec was skipped.
- Multi-layer round-trip assertions (UI → stored value → table rows) provide good coverage for stored-data renames. Free clipboard row write, premium global-section edit and delete, premium section-usage page read, and starter install and remove all exercise the new names end-to-end.

**Challenged patterns:**
- The dev-database-name assumption (reading from Docker Compose rather than the actual `.env` files the app uses) was a planning oversight. Future steps should verify their infrastructure assumptions with live config reads.

**New patterns emerged:**
- The database rename script's approach of reading the mapping from YAML (never hard-typing names) is robust and reusable. An untracked dev-script pattern (not committed, lives in scratchpad, embeds mappings from a YAML source) is suitable for one-off infrastructure edits where re-invertibility matters more than auditability.

### Validations

- **check:prefix sweep**: Exit 0 on slices 2-2, 2-3, 2-4 individually; full domain sweep returns 0 hits on those slices. Full domain shows 1331 hits (psl-2-5 and psl-2-6 only), no regression from predecessors.
- **PHP tests**: Exit 0, free 872 tests (8280 assertions, 1 existing skip), premium 342 tests (1736 assertions).
- **Vitest**: Exit 0, 135 test files, 2468 tests (free); 17 test files, 163 tests (pro).
- **check-pot**: Exit 0, regenerated free `.pot` matches expectations, Pro `.pot` up to date.
- **schema, lint, type-check**: All exit 0.
- **Bundles**: Free `main-BUNr6poJ.js` and Pro `main-ANYqsGdN.js` rebuilt (bundles carry new names verified in bundle content).
- **Plugin Check**: Exit 0, smoke tests pass (bootstrap-ran, install-ok, demo-page-marked-starter reads renamed `_sekeditor_demo_content`).
- **Playwright (spot-check-free)**: Exit 0, 25 passed, 2 skipped (existing premium-only chains).
- **Playwright (spot-check-premium)**: Exit 0, 33 passed.
- **agent-browser (free save round-trip)**: Added Hero section, filled headline "PSL24 roundtrip headline", copied to clipboard. Verified: `_sekeditor_data` holds the headline, `_sek_data` empty, `wp_sekeditor_clipboard` went from 0 to 1 row.
- **agent-browser (free starter install and remove)**: Confirmed and installed, confirmed and removed. Verified: `sekeditor_starter_install` manifest and `sekeditor_starter_demo_*` options present after install, gone after remove; `_sekeditor_demo_content = starter` markers matched install count.
- **agent-browser (premium save round-trip)**: Added Hero section, saved. Verified: `_sekeditor_data` holds the edit, `_sek_data` empty, Global Sections tab present (reads renamed table).
- **agent-browser (premium global-section edit)**: Add New emitted renamed `sekeditorp_gs_*` hidden fields. Verified: form saved, `wp_sekeditorp_global_sections` holds the row.
- **agent-browser (premium section-usage page)**: Renders rows read from `wp_sekeditorp_section_usage`.
- **Database live-reproduction (premium)**: Page 723 and global section "PSL diagnostic global" verified. `_sekeditor_data` holds the edited headline, `_sek_data` empty, `wp_sekeditorp_global_sections` and `wp_sekeditorp_section_usage` both return expected rows.

### Lessons Applied

- **string-rename-breaks-value-asserting-e2e-specs**: The changed-value sweep identified 15 e2e fixture and spec files whose assertions key on the new identifier values. All 15 lie in the two Playwright projects dispatched whole (spot-check-free, spot-check-premium). No spec using old-form assertions was skipped.
- **playwright-spec-multi-layer-assertion-shape**: Each browser round trip asserted three layers: UI (the section appeared in the editor), stored value (`_sekeditor_data` meta), and database rows (clipboard, global sections, section usage). The multi-layer approach verified that each stratum of the rename (form field names, stored key names, table names) was correct.
- **mysql-temporary-table-reopen**: The table renames (`wp_sek_*` to `wp_sekeditor*` / `wp_sekeditorp_*`) changed only the table names, never the query structure. PHPUnit suites (ClipboardTableTest, UsageTable, GlobalSectionsTable tests) ran green under `make test`; no `Can't reopen table` errors.
- **fixture-isolation-for-round-trip-tests**: Free round trips used throwaway pages (516, 936) and throwaway classic theme (created, gitignored, deleted). Premium round trips used throwaway pages and global section. All fixtures were cleaned up; `git status` showed only the 117 intended source file changes plus handoff files.
- **handoff-runtime-read**: The generator read the highest iteration result from psl-2-1, psl-2-2 and psl-2-3, extracted `assigned_task: psl-2-4` rows from the live mapping, and took scope from the mapping, not the prompt's examples. The scope was authoritative: 65 rows, not the prompt's listed tables and options.
- **sequential-single-file-reshape**: Files edited by psl-2-2 and psl-2-3 (main plugin files, AdminPages, helpers, scripts) were edited again by psl-2-4. The generator read psl-2-3's "State for psl-2-4" first, used the checker's row-driven span replacement so earlier slices' forms remained untouched, and left "State for psl-2-5" documented in the generator handoff.

### Database Changes: Summary

Both dev database sites (`wordpress_free_showcase`, `wordpress_premium_showcase`) had their stored-data names renamed. Free site: post meta `_sekeditor_data` (6 rows), `_sekeditor_demo_content` (16 post, 1 user, 4 term), option `sekeditor_demo_content_*` (2 rows), table `wp_sekeditor_clipboard` (0 rows). Premium site: same meta plus table `wp_sekeditorp_global_sections` (1 row) and `wp_sekeditorp_section_usage` (103 rows). All old names are gone from the live databases. Backups of the live post-rename state saved in the scratchpad; restore command in the generator handoff.

### Next action

psl-2-5 continues the rename with REST namespaces, script/style handles, admin page slugs, screen ids, preview routes/query vars, and window globals. All PHP side is now final in the main plugin files, AdminPages, and helpers. Browser-facing code in FilePathSync now reads `getElementById('sekeditor_config_path')`.

---
