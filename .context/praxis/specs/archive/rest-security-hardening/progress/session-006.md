# Progress Session 006 — rsh-3-1: Array/list bounds

**Task**: rsh-3-1 (Phase 3)  
**Status**: Passed  
**Session Type**: Standard  
**Timestamp**: 2026-09-25

## Summary

The generator completed four independent server-side PHP bounds on the `sek/v1` REST surface, each with PHPUnit pins. All four bounds were implemented and tested: `resolve` route `ids[]` max length (100 entries), `migrations/apply` `value_override` validation (65536-byte serialized size cap), clipboard list `LIMIT` (100 rows), and global-sections list `LIMIT` (500 rows). The evaluator validated both PHPUnit suites green (free: 644 tests, premium: 304 tests, all six new tests passing by name), confirmed single-table-reference discipline on both modified `SELECT` statements (no UNION/self-JOIN/correlated-subquery regressions), and verified prepared-statement discipline throughout. Documentation step records the outcome and audits the Assumption Validation Log.

## Implementation Audit

### Four Bounds — Cap Values and Rationale

| Bound | Implementation | Cap | Rationale |
|---|---|---|---|
| 1 — `resolve` `ids[]` max length | `handleResolveGlobalSections` loops once per id calling `GlobalSectionsRepository::find()` — an unbounded caller-supplied `ids` array drove unbounded per-request lookups. Added `validate_callback` rejecting arrays over 100 entries. | **100** | Task prompt specifies this value. Generous headroom above any realistic editor-side reconciliation batch while bounding an abuse payload that would drive an unbounded loop of `GlobalSectionsRepository::find()` calls. |
| 2 — `value_override` serialized size | `value_override` previously had no `type` or `validate_callback`. Arbitrary caller-supplied replacement value substituted at migration rule's `from` path via `setValueAtPath(...)` before `Runner::migrateAfterReconcile()`. Added permissive JSON-schema type union (`string`, `boolean`, `integer`, `number`, `array`, `object`, `null`) plus `validate_callback` enforcing 64 KB (65536-byte) `wp_json_encode()`-size cap. | **65536 bytes (64 KB)** | Middle of task's suggested 64–100 KB ballpark. Legitimate override is single field's replacement value (scalar, small object, or small array depending on destination field type) — 64 KB is generous headroom for any real field while bounding attempt to smuggle oversized payload into `_sek_data` via migrations write path. |
| 3 — Clipboard `list_for_user()` `LIMIT` | `ClipboardRepository::list_for_user()` had no `LIMIT`. Added `LIMIT %d` bound to new `LIST_LIMIT = 100` constant, appended as final prepare argument after `user_id`. | **100** | `add_for_user()` FIFO eviction keeps well-behaved user at ≤ 50 rows. `LIMIT` is defense-in-depth against invariant bypass (race between concurrent inserts, direct DB manipulation, or future eviction-logic change). 100 is 2x the FIFO cap — generous slack while bounding runaway result set. |
| 4 — Global-sections `list()` `LIMIT` | `GlobalSectionsRepository::list()` had no `LIMIT`. Added `LIMIT %d` bound to new `LIST_LIMIT = 500` constant. Refactored two-branch `empty($where_values)` if/else into single unconditional `$wpdb->prepare(...)` call, since `$where_values` now always carries at least the LIMIT value appended. | **500** | Global sections are site-wide (not per-user) but finite in practice — catalogue of reusable sections authored by admins, not driven by unbounded caller input. 500 is generous ceiling for real install's catalogue while bounding result set if table ever driven far beyond realistic size. |

### Per-File Changes (In-repo, git-tracked)

**RestController.php (Pro)**: Added two class constants (`RESOLVE_IDS_MAX_LENGTH = 100`, `VALUE_OVERRIDE_MAX_BYTES = 65536`) with rationale docblocks near `NAMESPACE`. Extended `resolve` route's `ids` `validate_callback` with length check rejecting (400) arrays over 100 entries. Replaced bare `value_override` arg with `type` union plus size-bounding `validate_callback`. Both REST-arg bounds enforced via `validate_callback` BEFORE `sanitize_params()` per core's `has_valid_params()` → `sanitize_params()` dispatch order.

**ClipboardRepository.php (Free)**: Added `LIST_LIMIT = 100` constant with rationale docblock. Appended `LIMIT %d` to `list_for_user()`'s prepared SELECT, `self::LIST_LIMIT` as final positional prepare argument.

**GlobalSectionsRepository.php (Pro)**: Added `LIST_LIMIT = 500` constant with rationale docblock. Appended `LIMIT %d` to `list()`'s prepared SELECT. Collapsed `empty($where_values)` if/else into single `prepare()` call now that `$where_values` always carries at least LIMIT value — removal of a branch rather than addition, keeping diff smaller than naive addition.

**RestControllerTest.php (Pro)**: Added six tests pinning all four bounds: `test_resolve_rejects_ids_array_above_max_length` (101 ids → 400), `test_resolve_accepts_ids_array_at_max_length` (100 ids → 200, count 100), `test_migrations_apply_rejects_oversized_value_override` (70000-byte string → 400), `test_migrations_apply_accepts_value_override_within_size_bound` (small string → status never 400 arg-validation error), `test_list_global_sections_is_bounded_by_list_limit` (501 seeded rows via REST list route → 500 returned).

**ClipboardRepositoryTest.php (Free)**: Added `test_list_for_user_is_bounded_by_list_limit` (101 seeded rows → 100 returned, newest-first honoured).

### Validation Outcome

**PHPUnit suites**: Both passed unconditionally. Free plugin suite: **644 tests / 3269 assertions** (1 pre-existing skip, unrelated). Premium plugin suite: **304 tests / 1589 assertions**. All six new tests discovered and passing via `--testdox` (three RestControllerTest, one ClipboardRepositoryTest):

```
Rest Controller (SEKPro\Tests\RestController)
 ✔ List global sections is bounded by list limit
 ✔ Resolve rejects ids array above max length
 ✔ Resolve accepts ids array at max length
 ✔ Migrations apply rejects oversized value override
 ✔ Migrations apply accepts value override within size bound

Clipboard Repository (SEK\Tests\ClipboardRepository)
 ✔ List for user is bounded by list limit
```

Zero new failures, zero baseline-red pass-through. The "accepts_value_override_within_size_bound" test uses `assertNotEquals(400, ...)` rather than `assertEquals(200, ...)` by design: `RestControllerTest::setUp()` constructs `RestController` without a `ConfigLoader`, so scope resolution 404s regardless of `value_override` arg validity — the test isolates the arg-validation pass only. Full-plumbing happy-path coverage for `value_override` already exists in pre-existing `tests/Migrations/RestEndpointsTest.php::test_apply_section_scope_value_override_writes_to_section_entry` (unmodified by this task).

### Database Query Discipline

Both modified `SELECT` statements reference their table exactly once before and after the edit — no UNION, self-JOIN, correlated subquery, or same-statement `COUNT(*)`-plus-data pattern was introduced. Confirms `mysql-temporary-table-reopen` non-regression:

- `ClipboardRepository::list_for_user()`: `SELECT … FROM {$table} WHERE user_id = %d ORDER BY created_at DESC, id DESC LIMIT %d` — single table reference, no JOIN.
- `GlobalSectionsRepository::list()`: `SELECT … FROM {$table} {$where_sql} ORDER BY updated_at DESC, unique_id DESC LIMIT %d` — single table reference, no JOIN.

Prepared-statement discipline: All four bounds keep request-derived values inside `$wpdb->prepare(...)` (the two `LIMIT`s) or inside `validate_callback`s that never touch SQL (the two REST-arg bounds). No interpolation of caller input into SQL anywhere in the diff.

## Assumption Validation Log Audit

Reviewed the Assumption Validation Log in `spec.md`. This task is server-side input-bounding only and does not itself validate any pending AVL row requiring production-surface evidence. However, the task re-confirms **A5 (no React/TypeScript changes are required — hardening is entirely server-side)** through the absence of any `.ts` or `.tsx` file in the diff:

```
git diff --name-only
 .../tasks/rsh-3-1/handoffs/index.yaml
 .../includes/GlobalSectionsRepository.php
 .../includes/RestController.php
 .../tests/RestControllerTest.php
 .../includes/ClipboardRepository.php
 .../tests/ClipboardRepositoryTest.php
```

All changes confined to PHP files in free and pro plugins and handoff folder index. Zero `.ts`/`.tsx` entries. **A5 re-confirmed** by rsh-3-1 (the phase's first task, exclusively server-side) — no update needed to spec.md row (A5 remains `Confirmed` from Phase 1; re-confirmation narrated in this session is for audit trail visibility).

**No Assumption Validation Log rows were changed** — rsh-3-1 is server-side input-bounding; A3 (save-time-only for v1), A6 (Blade traversal exposure), and other pending rows are scoped to other phases and tasks.

## Lessons Applied

**`handoff-runtime-read` (weight 5)**: Re-read `RestController.php`, `ClipboardRepository.php`, and `GlobalSectionsRepository.php` at runtime rather than trusting the task prompt's advisory line numbers. All four edit sites had drifted: `value_override` arg was at line 385 as cited (accurate), but route arg registrations and list-query code lived at different structural markers than prompt citations. Did not need rsh-2-2 handoff because task prompt's boundary description (sanitizer helpers untouched, only route-arg schemas and two list SELECTs) was independently confirmed by reading the live files — the sanitizer call sites (`sanitizeGlobalSectionData`, `sanitizeDataToWrite`) are nowhere near the four edit regions.

**`mysql-temporary-table-reopen` (weight 2)**: Confirmed both modified `SELECT` statements (clipboard, global-sections) reference their table exactly once before and after the edit — no UNION, self-JOIN, or correlated subquery introduced. Explicitly verified this remained true after collapsing the `GlobalSectionsRepository::list()` if/else branch.

**`premium-suite-default-test` (weight 2)**: Ran unqualified `make test`, which runs both free and premium suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` baked into the Makefile) — did not rely on a free-only or premium-only partial run.

## Coordination Notes

None. This task produces no cross-file drifts left deferred. The task boundary is clean; rsh-3-2 (content-type pagination) and rsh-3-review depend only on rsh-3-1's passing status, and it passed.

## Next Steps

rsh-3-2 (paginate migrations/preview content-type + apply-all) now becomes eligible (depends on rsh-3-1 which passed). The Phase 3 sequence continues: rsh-3-1 → rsh-3-2 → rsh-3-review.
