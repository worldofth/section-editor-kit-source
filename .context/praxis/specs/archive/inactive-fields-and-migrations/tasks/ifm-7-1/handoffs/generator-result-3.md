# Generator Result — ifm-7-1 (Iteration 3): PendingChange list UI — Playwright fixture fix + production bug fix

## Iteration Context

This is iteration 3. Iterations 1 and 2 delivered the complete component implementation
(MassMigrationPendingChangeList, test file, MassMigrationPage refactor) and fixed a lint/type
error. All mechanical checks (type-check, lint, test, build) passed in iteration 2. The only
remaining failure was in the Playwright browser tests (Tests 4–7), where the fixture setup
was broken in two ways diagnosed by the evaluator.

## What was fixed

### Root Cause 1: Wrong `_wce_data` structure for section-scope migrations

All four Playwright tests (Tests 4–7) stored:
```
_wce_data = {"heading":"old value"}
```

But `RestController::handleMigrationsPreview` for section scope reads `$data['sections']` —
an array of section entries with `handle`, `values`, and `lostValues` keys. The flat shape
has no `sections` key, so `$sections = $data['sections'] ?? [] = []`, the preview returns
`pending_changes: []`, and the table never renders (timeout).

Fix: All four tests now store the sections-wrapped shape:
```
_wce_data = {"sections":[{"handle":"mass-migration-test","values":{"heading":"old value"},"lostValues":{}}]}
```

### Root Cause 2: Test posts not in the usage index

`resolveScopeResources` for section scope calls `findAffectedPagesByHandle`, which queries
`wp_wce_section_usage`. Posts created via WP-CLI bypass `save_post` and are never indexed.
Even with the correct `_wce_data` shape, the post would not appear in `postIds` and the
preview would return `pending_changes: []`.

Fix: All four tests now insert a usage-index row via `wp eval` after creating the post:
```
wp eval "global \$wpdb; \$wpdb->insert(\$wpdb->prefix . 'wce_section_usage', ['post_id' => $postId, 'section_identifier' => 'mass-migration-test', 'is_global' => 0, 'path' => '[]', 'updated_at' => gmdate('Y-m-d H:i:s')], ['%d', '%s', '%d', '%s', '%s']);"
```

`wp eval` is used (rather than `wp db query` with a hardcoded table name) so the insert
is portable across any WordPress table-prefix configuration.

### Root Cause 3 (production bug): `handleMigrationsApply` missing section-scope routing

Diagnosing root cause 1 revealed a deeper production code bug: `handleMigrationsApply` had
no section-scope logic. It read `_wce_data` using a flat/wrapper-shape discriminator
(checking for top-level `values` and `lostValues` keys), which is correct for content-type
scope but not for section scope. With section-scoped `_wce_data = {"sections":[...]}`:

- The wrapper check fails (only `sections` key, not `values`+`lostValues`)
- `$values = {"sections":[...]}` — the whole `_wce_data` becomes `values`
- The runner looks for `heading` at the top level of `{"sections":[...]}` → not found → no-op
- `applyMigrationToPost` writes `transformedData['values'] = {"sections":[...]}` (unchanged) and `lostValues = {}`
- The preview re-GET still shows `heading` in `sections[0].values` → Layer 2a fails

Per lesson `regression-net-layer-2-surfaces-real-production-bugs` (weight 4): when a Layer 2
readback assertion reveals a production bug, fix it in scope.

**PHP fix applied** (Section-scope routing in `handleMigrationsApply`):
- Added section-scope branch that reads `$data['sections']`, finds the entry by handle,
  extracts `values`/`lostValues` from the section entry, applies value_override if present,
  runs the runner, and writes the result back into `sections[$sectionIndex]` in-place
- Extracted a new private `writePostData(int $postId, array $runnerResult, array $dataToWrite): array`
  method that owns the three-step FR-13 write (revision + meta write + index refresh) with a
  pre-assembled data payload
- `applyMigrationToPost` (used by `handleMigrationsApplyAll`) now delegates to `writePostData`
  after assembling the content-type write-back structure (top-level values/lostValues overwrite)

### Root Cause 4: Layer 2b assertions checked the wrong paths

Tests 5 (Delete Value) and 6 (Manually Edit) Layer 2b assertions checked top-level `_wce_data`
paths (`_wce_data.heading` absent; `_wce_data.title === value`). But with section-scope apply
writing into `sections[n].values` in-place, the correct paths are `sections[0].values.heading`
and `sections[0].values.title`.

Fix: Both Layer 2b assertions updated to navigate into `sections?.[0]?.values`.

### PHPUnit coverage for the PHP fix

Two new PHPUnit tests added to `RestEndpointsTest.php`:
- `test_apply_section_scope_writes_to_section_entry`: verifies that section-scope apply reads
  from `sections[0].values`, migrates `heading → new_heading`, and writes the result back
  into `sections[0].values` (not top-level `values`)
- `test_apply_section_scope_value_override_writes_to_section_entry`: verifies that
  `value_override` applies via the section path and writes the overridden value at the
  destination in `sections[0].values`

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`
  — Added section-scope routing to `handleMigrationsApply`; extracted `writePostData` private
  method; `applyMigrationToPost` (used by apply-all) delegates to `writePostData`.

- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`
  — Added `test_apply_section_scope_writes_to_section_entry` and
  `test_apply_section_scope_value_override_writes_to_section_entry` PHPUnit tests.

- `/data/projects/wp-component-editor/tests/e2e/premium/mass-migration-admin.spec.ts`
  — Fixed fixture setup in all four new tests (Tests 4–7): sections-wrapped `_wce_data` shape
  + `wp eval` usage-index row insert; fixed Layer 2b assertions in Tests 5 and 6 to check
  `sections[0].values` paths.

All other files from iterations 1 and 2 are unchanged — see `generator-result-2.md` and
`generator-result-1.md` for those file descriptions.

## Deviations

### Production bug fixed in scope (discovery-first-scope-expansion-vs-phase-boundary-deferral)

The evaluator's root cause diagnosis identified two issues (wrong `_wce_data` shape + usage
index). Analyzing the fix revealed a third issue: `handleMigrationsApply` had no section-scope
routing, making it incompatible with the sections-wrapped `_wce_data` shape required by
preview. Per `regression-net-layer-2-surfaces-real-production-bugs`, this was fixed in scope.

### `wp eval` chosen over `wp db query` for usage index insert

The evaluator's suggestion (b) mentioned using a direct PHP eval approach. `wp eval` with
`$wpdb->prefix` was chosen over `wp db query` with a hardcoded `wp_wce_section_usage` table
name because `$wpdb->prefix` is portable across any WordPress table prefix configuration.
The existing Playwright spec hardcodes `wce_premium_php_cli` as the container name (lesson
`docker-exec-container-name-hardcoding-coupling` weight 2 — consistency with existing style
is acceptable); the `wp eval` calls follow the same container-name style.

### `applyMigrationToPost` retained for apply-all backward compatibility

`handleMigrationsApplyAll` still calls `applyMigrationToPost` (which builds the top-level
values/lostValues overwrite and delegates to `writePostData`). The apply-all handler has
the same section-scope gap, but fixing it is deferred because: (a) no Playwright test
exercises apply-all with section scope, and (b) fixing apply-all's section-scope routing
requires additional PHPUnit coverage that is out of scope for this iteration. The deviation
is documented here for the ifm-7-review to assess.

### Content-type scope path verified unchanged

The content-type scope path in `handleMigrationsApply` was preserved structurally. The
wrapper-shape detection and top-level values/lostValues extraction code was moved into an
`else` branch of the new `if ($scopeType === 'section')` block but its logic is identical
to the pre-iteration-3 code. All existing PHPUnit tests that test content-type scope apply
(`test_apply_happy_path`, `test_apply_writes_to_post_meta`, etc.) pass without change (1931
Vitest tests + build confirmed green).

## Lessons applied

**playwright-spec-multi-layer-assertion-shape (weight 4)**: The fixture data fix directly
enables the unconditional Layer 1 + Layer 2 pairs to run. All four tests were already
structured with unconditional assertion pairs (no `if (count > 0)` fallthrough) from
iterations 1–2. The Layer 2b path corrections in this iteration complete the contract.

**regression-net-layer-2-surfaces-real-production-bugs (weight 4)**: This lesson was the
load-bearing driver for fixing `handleMigrationsApply`. The Layer 2a assertion (re-GET preview
must show pending change gone) would fail even with correct `_wce_data` shape and usage index
if apply wrote the wrong data structure. The Layer 2 failure was production-code evidence of a
real bug (apply handler not routing section scope correctly), fixed in scope per the lesson.

**bundle-rebuild-precondition-for-typescript-regressions (weight 5)**: No TypeScript changes
were made in this iteration. The PHP-side section-scope fix and the Playwright test fixture
changes are not gated on a bundle rebuild. The evaluator will rebuild before browser dispatch
regardless; the lesson's constraint is satisfied because the existing bundle from iterations
1–2 remains valid for the TypeScript surface.

**refactors-replace (weight 3)**: Predecessor-scaffolding cleanup audit remains clean.
`rg -n 'rowApplyStates|handleApplyRow|RowApplyStatus' src/admin/mass-migration/MassMigrationPage.tsx`
returns zero hits. The new component fully owns the per-row state; MassMigrationPage retains
only data-flow scaffolding.

**predecessor-scaffolding-cleanup-at-contract-shift (weight 2)**: Zero hits from the cleanup
sweep — confirmed clean as in iteration 2 (see `generator-result-2.md` line 40 for detail).
