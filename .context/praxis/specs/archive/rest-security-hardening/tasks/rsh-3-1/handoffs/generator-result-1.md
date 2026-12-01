# Generator Result — rsh-3-1

## What was implemented

Four independent server-side PHP bounds on the `sek/v1` REST surface, each with PHPUnit pins:

1. **`resolve` route `ids[]` max length.** `handleResolveGlobalSections` loops once per id calling `GlobalSectionsRepository::find()` — an unbounded caller-supplied `ids` array previously drove an unbounded number of per-request lookups. The `ids` arg's `validate_callback` now rejects (400) any array longer than 100 entries, after the existing `is_array` check.

2. **`migrations/apply` `value_override` validation.** `value_override` was previously accepted with no `type` or `validate_callback` at all. I read `handleMigrationsApply` to confirm the actual usage: it's an arbitrary caller-supplied replacement value substituted at the migration rule's `from` path via `setValueAtPath($values, $fromPath, $valueOverride)` before `Runner::migrateAfterReconcile` runs. Because `setValueAtPath` accepts `mixed` and the destination field's real shape depends on the config-defined field type (not knowable at the REST-arg-schema layer), I did **not** constrain it to a single scalar type — that would reject a legitimate override for a compound/array-valued field. Instead: a permissive JSON-schema type union (`string`, `boolean`, `integer`, `number`, `array`, `object`, `null`) plus a `validate_callback` that `wp_json_encode()`s the value and rejects (400) anything whose encoded size exceeds a 64 KB (65536-byte) cap. `null` is explicitly allowed and short-circuits to valid, since the handler's own gate (`$valueOverride !== null && isset($rule['from'])`) already treats an explicit `null` override identically to an omitted one — no shape change there.

3. **Clipboard list `LIMIT`.** `ClipboardRepository::list_for_user()` had no `LIMIT`. Added `LIMIT %d` bound to a new `LIST_LIMIT = 100` constant, appended as the last prepare argument after `user_id`.

4. **Global-sections list `LIMIT`.** `GlobalSectionsRepository::list()` had no `LIMIT`. Added `LIMIT %d` bound to a new `LIST_LIMIT = 500` constant. Refactored the two-branch `empty($where_values)` if/else into a single unconditional `$wpdb->prepare($sql, ...$where_values)` call, since `$where_values` now always has at least the LIMIT value appended — this removed a branch rather than adding one, keeping the diff smaller than a naive addition would have.

All four came with PHPUnit tests pinning the bound at, above, and (for the two size-based args) within the cap. `make test` is green for both the free (644 tests) and premium (304 tests) suites.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` — Added two class constants (`RESOLVE_IDS_MAX_LENGTH = 100`, `VALUE_OVERRIDE_MAX_BYTES = 65536`) with rationale docblocks near `NAMESPACE`. Extended the `resolve` route's `ids` `validate_callback` with a length check. Replaced the bare `value_override` arg (`['required' => false]`) with a `type` union + size-bounding `validate_callback`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/ClipboardRepository.php` — Added `LIST_LIMIT = 100` constant with rationale docblock. Appended `LIMIT %d` to `list_for_user()`'s prepared SELECT, `self::LIST_LIMIT` as the final positional prepare argument.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/includes/GlobalSectionsRepository.php` — Added `LIST_LIMIT = 500` constant with rationale docblock. Appended `LIMIT %d` to `list()`'s prepared SELECT, collapsed the `empty($where_values)` if/else into a single prepare call now that `$where_values` always carries the LIMIT value.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/RestControllerTest.php` — Added `test_resolve_rejects_ids_array_above_max_length`, `test_resolve_accepts_ids_array_at_max_length` (bound 1); `test_migrations_apply_rejects_oversized_value_override`, `test_migrations_apply_accepts_value_override_within_size_bound` (bound 2); `test_list_global_sections_is_bounded_by_list_limit` (bound 4, exercised through the REST list route as the task prompt directs).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/ClipboardRepositoryTest.php` — Added `test_list_for_user_is_bounded_by_list_limit` (bound 3), following the file's existing test idiom (`WP_UnitTestCase`, `self::factory()`, direct `$wpdb` seeding already used by `test_list_returns_newest_first`).

## Cap values chosen (with rationale)

| Bound | Cap | Rationale |
|---|---|---|
| `resolve` `ids[]` max length | **100** | Task prompt specifies this value directly (from the project plan's rsh-3-1 section): generous headroom above any realistic editor-side reconciliation batch (resolving the ids referenced by one post's `_sek_data`) while still bounding an abuse payload that would otherwise drive an unbounded loop of `GlobalSectionsRepository::find()` calls. |
| `value_override` serialized size | **65536 bytes (64 KB)** | Middle of the task's suggested 64 KB–100 KB ballpark. A legitimate override is a single field's replacement value (scalar, small object, or small array depending on the destination field type) — 64 KB is generous headroom for any real field value while still bounding an attempt to smuggle an oversized payload into `_sek_data` via the migrations/apply write path. |
| Clipboard `list_for_user()` `LIMIT` | **100** | `add_for_user()`'s FIFO eviction already keeps a well-behaved user at ≤ `MAX_ENTRIES_PER_USER` (50) rows. The `LIMIT` is defense-in-depth against that invariant being bypassed (a race between concurrent inserts, direct DB manipulation, or a future eviction-logic change) rather than a bound expected to bind under normal operation — 100 is 2x the FIFO cap, generous slack while still bounding a runaway result set. |
| Global-sections `list()` `LIMIT` | **500** | Global sections are site-wide (not per-user) but finite in practice — the catalogue of reusable sections is authored by admins, not driven by unbounded caller input. 500 is a generous ceiling for a real install's catalogue while still bounding the result set if the table were ever driven far beyond realistic size. |

## `value_override` constraint shape + handler usage

`handleMigrationsApply` (RestController.php, method starting ~line 1912 at HEAD) reads `value_override` via `$request->get_param('value_override')`. When non-null and `$rule['from']` is set, it calls `$this->setValueAtPath($values, $fromPath, $valueOverride)` to substitute the override at the migration rule's source path before `Runner::migrateAfterReconcile()` runs — this happens on both the section-scope and content-type-scope code paths (two call sites inside the same handler, same substitution pattern). `setValueAtPath()`'s signature (`private function setValueAtPath(array $record, array $path, mixed $value): array`) confirms `$value` is genuinely `mixed` — it's assigned directly as a leaf value in the values array with no type coercion, so a destination field of array/object type (e.g. a repeater or compound field) could legitimately receive an array-shaped override. This ruled out a scalar-only `type` constraint. The schema declares `'type' => ['string', 'boolean', 'integer', 'number', 'array', 'object', 'null']` (WordPress core supports JSON-schema type-union arrays via `rest_handle_multi_type_schema()` — confirmed by reading `/data/projects/wordpress/web/wp/wp-includes/rest-api.php` at HEAD) and the `validate_callback` enforces only the serialized-size bound, not shape.

One WP-core mechanic worth flagging for the reviewer: `WP_REST_Request::sanitize_params()` auto-defaults `sanitize_callback` to `rest_parse_request_arg` whenever `type` is set and no explicit `sanitize_callback` is given (`class-wp-rest-request.php` line ~841). This means `value_override` now also passes through WP's own type-union validate+sanitize pass in addition to my custom `validate_callback` — this is not a new pattern I introduced; the pre-existing `rule` and `section_path` args in the same file already rely on this same auto-default (they set `type` with a custom `validate_callback` and no `sanitize_callback` either). `has_valid_params()` (custom `validate_callback`s) runs **before** `sanitize_params()` in `WP_REST_Server::dispatch()`, so my size-bound check always sees the raw, unsanitized value.

## Single-table-reference confirmation (mysql-temporary-table-reopen non-regression)

Both modified SELECTs reference their table exactly once:
- `ClipboardRepository::list_for_user()` — single `SELECT … FROM {$table} WHERE user_id = %d ORDER BY … LIMIT %d`, no JOIN, no subquery, no UNION.
- `GlobalSectionsRepository::list()` — single `SELECT … FROM {$table} {$where_sql} ORDER BY … LIMIT %d`, no JOIN, no subquery, no UNION.

Neither was restructured into a UNION, self-JOIN, correlated subquery, or COUNT(*)-plus-data-query pattern. No total-count-alongside-bounded-rows requirement was introduced by this task, so no companion count query was added.

## Test contract

| Bound | Test(s) | File |
|---|---|---|
| 1 — `ids[]` max length | `test_resolve_rejects_ids_array_above_max_length` (101 ids → 400), `test_resolve_accepts_ids_array_at_max_length` (100 ids → 200, count 100) | `RestControllerTest.php` |
| 2 — `value_override` size bound | `test_migrations_apply_rejects_oversized_value_override` (70000-byte string → 400), `test_migrations_apply_accepts_value_override_within_size_bound` (small string → status is never the arg-validation 400) | `RestControllerTest.php` |
| 3 — clipboard `LIMIT` | `test_list_for_user_is_bounded_by_list_limit` (101 seeded rows → 100 returned, newest-first honoured) | `ClipboardRepositoryTest.php` |
| 4 — global-sections `LIMIT` | `test_list_global_sections_is_bounded_by_list_limit` (501 seeded rows via the REST list route → 500 returned) | `RestControllerTest.php` |

**`--testdox` discovery confirmed** for all six new tests:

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

Full-suite `make test` run afterward: free plugin 644 tests / 3269 assertions, OK (1 pre-existing skip, unrelated to this task); premium plugin 304 tests / 1589 assertions, OK. No failures, no baseline-red pass-through.

### Note on the bound-2 "accepted" test's assertion shape

`test_migrations_apply_accepts_value_override_within_size_bound` asserts `assertNotEquals(400, ...)` rather than `assertEquals(200, ...)`. This is deliberate, not a weaker substitute: `RestControllerTest.php`'s `setUp()` constructs the `RestController` without a `ConfigLoader` (4th constructor arg omitted → null), so `handleMigrationsApply`'s `resolveScopeResources()` falls back to `new ConfigLoader(get_template_directory())` against the WP test environment's active theme, which has no `.sek.yml` — `getSection('hero')` deterministically returns `null`, and the handler returns a 404 (`rest_migrations_section_not_found`), never a 200, regardless of `value_override`. The test's job is only to prove `value_override` itself was not the rejection cause (arg validation passed and dispatch reached the handler); asserting `!== 400` isolates exactly that, decoupled from the unrelated scope-resolution 404. This mirrors the full-plumbing happy-path coverage for `value_override` that already exists in `tests/Migrations/RestEndpointsTest.php::test_apply_section_scope_value_override_writes_to_section_entry` (pre-existing, unmodified by this task), which does exercise a real 200 via that file's `ConfigLoader` stub.

## Deviations

None. Implemented all four bounds and their tests per the task prompt, including the requested "at cap" companion for bound 1 and the "valid value_override" companion for bound 2.

## Lessons applied

- **`handoff-runtime-read` (weight 5):** Re-read `RestController.php`, `ClipboardRepository.php`, and `GlobalSectionsRepository.php` at runtime rather than trusting the task prompt's advisory line numbers — all four edit sites had, in fact, drifted from the prompt's ~line-number citations (e.g., `value_override` was at line 385 as cited, but `resolve`'s `ids` arg was at line 543 not 543–556 exactly as described — close but I confirmed by structural marker, not number). Did not need to read the rsh-2-2 handoff directly since the task prompt's boundary description (sanitizer helpers untouched, only route-arg schemas and two list SELECTs) was independently confirmed by reading the live file — the sanitizer call sites (`sanitizeGlobalSectionData`, `sanitizeDataToWrite`) are nowhere near the four edit regions.
- **`mysql-temporary-table-reopen` (weight 2):** Confirmed both modified SELECTs (clipboard, global-sections) reference their table exactly once before and after the edit — no UNION/self-JOIN/correlated-subquery was introduced. Explicitly checked this was still true after collapsing the `GlobalSectionsRepository::list()` if/else branch.
- **`premium-suite-default-test` (weight 2):** Ran unqualified `make test`, which runs both free and premium suites unconditionally (`WP_TESTS_LOAD_SEK_PRO=1` baked into the Makefile) — did not rely on a free-only or premium-only partial run.

## Process reflection

See `handoffs/process-reflection-generator.md`.
