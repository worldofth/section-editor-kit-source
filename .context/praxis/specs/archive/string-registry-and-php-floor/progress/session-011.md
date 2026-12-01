# Session 011: srf-4-1 Documentation — Free Strings scaffold + AdminPages chrome clusters

**Task**: srf-4-1  
**Phase**: 4 (Strings reshape — free)  
**Status**: passed  
**Date**: 2026-09-23  

## Task Summary

srf-4-1 completed the first vertical slice of the free plugin's `SEK\Strings` registry reshape, converting the 8 AdminPages chrome clusters (49 methods, 8 of them `sprintf(__())` closures) from one-`public static function`-per-string to per-domain keyed array methods behind the shared `ArrayRegistry` strict getter. Every call site (63 in `AdminPages.php`, 3 in `ConfigFormHandler.php`, 1 in `Settings.php`, 4 in `DemoContentHandler.php`, plus 10 in tests) moved to `Strings::get('roleKey')` / `Strings::get('roleKey', $arg)` with role-based renaming recorded in a new conventions ledger. The other 59 methods remain static methods for srf-4-2/srf-4-3. The `.pot` was regenerated with 108 location-line relocations (msgid set unchanged); both suites passed.

## Generator & Evaluator Results

**Generator report**: Implementation complete per the prescribed approach. All 49 migrated methods removed outright (no shim or dual path). 8 group array methods added. `entries()` established with `array_merge()` extensibility for srf-4-2/srf-4-3. Sweep table confirms zero post-change hits for any of the 49 old method names repo-wide (4 pro-plugin same-named-but-unrelated-class hits correctly excluded).

**Evaluator report**: All checks passed. 603 free tests / 1917 assertions; 281 pro tests / 1382 assertions. Free `.pot` msgid set intact (zero-diff, 108 location-line relocations only); pro `.pot` byte-identical. No issues found across all seven review dimensions.

## Lessons Applied

- **`refactors-replace`**: All 49 migrated methods were removed outright; no dual path, no shim, no commented-out method. The class is a hybrid only because the other 59 methods belong to out-of-scope groups (srf-4-2/srf-4-3's), not because this slice kept a fallback. Evidence: generator handoff "All 49 migrated methods were removed entirely — no shim, no dual path"; evaluator confirmation "all 49 methods named in the sweep table are gone as public static function methods".

- **`handoff-runtime-read`**: Before writing any code, the generator read the live `ArrayRegistry.php` and `DocsLinks.php` (not the task prompt's paraphrase) to confirm the exact `entries()` contract and shape, and read the live `Strings.php`/`AdminPages.php`/`AdminPagesTest.php`/`ConfigFormHandler.php`/`Settings.php`/`DemoContentHandler.php` in full rather than trusting prompt advisory line numbers. Evidence: generator handoff "Before writing any code I read the live `ArrayRegistry.php` and `DocsLinks.php` (not the task prompt's paraphrase of them) to confirm the exact `entries()` contract and shape".

- **`enumerate-then-reconcile-for-completeness-contracts`**: The sweep was built by first enumerating the 49 old method names independently from the live `Strings.php` banner groups (cross-checked against the live file's banner comments), then running a repo-wide `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` distinct-token sweep independent of any inventory, and reconciling every one of the 49 names to a zero-hit row plus investigating the 4 non-zero surprise hits (confirmed as the pro plugin's unrelated same-named class). Evidence: generator handoff reconciliation method and sweep table; evaluator confirmation "Read the live Strings.php in full... Cross-checked `AdminPages.php`'s full diff... Ran `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` independently. Zero hits for any of the 49 migrated method names anywhere in the repo".

- **`sweep-table-in-handoff`**: The 49-row sweep table is the structural, scan-auditable completeness artefact. Evidence: generator handoff Sweep Table (49 rows — every migrated method, reconciliation method, and post-sweep verification); evaluator confirmation "Per-method completeness sweep — Ran `rg -nP 'Strings::(?!get\b)\w+\(' -g '*.php'` independently. Zero hits for any of the 49 migrated method names anywhere in the repo. Remaining hits are exclusively (a) the 59 un-migrated free-plugin static methods and (b) the pro plugin's own, separate `SEKPro\Strings` class methods".

- **`test-failures-never-out-of-scope`**: `make test` (both suites) was run to completion and is green (603 free tests / 1917 assertions, 1 pre-existing skip; 281 pro tests / 1382 assertions; 0 failures/errors). The free `.pot` msgid-set check and pro `.pot` byte-identity check were both run to completion and pass. Evidence: evaluator verification section "make test: free suite 603 tests, 1917 assertions, 1 skipped (pre-existing, unrelated to this task), 0 failures/errors. Premium suite: 281 tests, 1382 assertions, 0 failures/errors"; `.pot` msgid-set integrity check showing zero-diff on msgid set.

## Assumption Validation Log Audit

Per the prompt's Step 3a, I audited the spec's Assumption Validation Log (A1–A6). The task's prescribed set is A1, A4, A5, and A6 (reinforced by the preserved `.pot` msgid set, but no new rows close). 

**A4 ("Per-domain grouping resolves all role-name collisions")** — gains **partial evidence** (first slice, 49 keys). The evaluator confirmed "Keys read as flat roles (`saveButton`, `permissionDeniedForAction`, `configSetupHeading`), not group-prefixed or literal-echoing. Ran `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" Strings.php | sort | uniq -d` — empty output, confirming no duplicate keys across the merged `entries()` map." This validates the role-naming convention for this slice's 49 keys; the full 108-key confirmation lands at srf-4-review. Leaving `Current Status: Pending` (per partial-evidence disposition).

**A5 ("Targeted render coverage (message family) is proportionate")** — gains **partial evidence** via folded capability/security coverage. The generator added targeted tests: `test_render_sections_page_dies_without_manage_options_capability` now asserts the `permissionDeniedForPageAccess` message text via the getter; three new tests exercise `handleAction()`'s inner checks with message-text assertions; `test_handle_create_config_rejects_missing_nonce`/`rejects_unprivileged_user` gained `expectExceptionMessage()` assertions. This demonstrates the permission/security message family is now testable through `Strings::get(...)`. Full proportionate coverage confirmation lands at srf-6-1. Leaving `Current Status: Pending`.

**A1 and A6** — reinforced (not advanced). The byte-identical `.pot` diff (free 108 locations relocated, msgid/msgid_plural set unchanged; pro untouched) confirms A1 (extraction safety) and A6 (make-pot integrity) hold. No new row status changes.

Updating spec.md rows for A4 and A5 with partial-evidence cells now.

## Coordination Notes

No coordination notes. This task's dependencies (srf-3-review) are complete, and successors (srf-4-2, srf-4-3) can read this task's handoff for the 49-key sweep table, rename ledger, and `entries()` extensibility guidance.

## Summary

srf-4-1 completed as planned with no deviations. The 49-method AdminPages slice is now keyed-array entries behind the strict getter; all call sites rewritten; both test suites green; `.pot` msgid set preserved; role-key naming convention applied and verified collision-free for this slice. Next task: srf-4-2 (Config/error-prefix family).
