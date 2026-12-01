# Generator result — ifm-7.6-5

## What was implemented

### Outcome: A — PHP already matches TS-side

`SectionDescent::collectSectionInstances` silently skips orphaned section instances.
The guard is at `SectionDescent.php` lines 157-159:
```php
if ($sectionConfig === null) {
    continue;
}
```

This is byte-symmetric with the TS-side pattern in `migrateSections.ts`:
```typescript
if (!matchingConfig) return sectionInstance
```

No production-code fix was required. The deliverables are regression-coverage pins.

### PHPUnit tests (SectionDescentTest.php) — 3 new methods

1. `test_collect_section_instances_silently_skips_orphaned_instances`
   - Config: `sections` field with only `migrations-descent-section`
   - Data: two instances — `migrations-descent-section` (configured) + `legacy-banner-removed` (orphan)
   - Asserts: exactly 1 result returned; the configured instance; no crash

2. `test_collect_section_instances_with_all_orphans_returns_empty_array`
   - All stored instances are orphans (no config entry for any handle)
   - Asserts: empty array returned; no crash

3. `test_collect_section_instances_skips_orphans_inside_tabs_wrapper`
   - Tabs-shape: `page_tabs → content_tab → content[]`
   - Two instances in the array: configured + orphan
   - Asserts: 1 result (orphan silently skipped at descent depth)

### PHPUnit tests (RestEndpointsTest.php) — 2 new methods

1. `test_preview_section_scope_excludes_orphan_instances_from_pending_changes`
   - Stub config: hero section with heading → new_heading move rule; NO legacy-banner-removed
   - Post seed: two section instances (hero + legacy-banner-removed orphan)
   - Usage index: row for hero only
   - Asserts: HTTP 200; 1 pending change (hero); orphan sectionId absent; failures empty

2. `test_preview_section_scope_with_stale_index_and_all_orphans_returns_empty_pending_changes`
   - Stale index scenario: usage index row for hero, but post has only orphan instances
   - Asserts: HTTP 200; pending_changes empty; failures empty (no crash on stale index + orphan)

### Playwright assertion (mass-migration-admin.spec.ts) — new describe block

`test.describe('Orphan section instance robustness (ifm-7.6-5)', ...)`:

- Seeds a post via WP-CLI with two section instances under the `sections` field:
  - `mass-migration-test` (configured, has `heading` field → migration pending change)
  - `legacy-banner-removed` (orphan, no section yaml for this handle)
- Layer 1 (REST): GET `/wce/v1/migrations/preview?section=mass-migration-test` returns HTTP 200
- Layer 2 (REST readback): response body confirms:
  - `failures` is empty
  - At least one pending change exists for the configured instance
  - Orphan sectionId (`'orphan-instance-id'`) is absent from all pending_changes entries
- Teardown in try/finally (post deletion + usage-index row deletion)

### Optional TS assertion — not added (already covered)

`migrateSections.test.ts` already contains an explicit "Unmatched section instance"
`describe` block at lines 349-365: `'passes through a section instance with no matching
config unchanged'`. The TS contract is already pinned. No new test added per
integration-sites.md directive.

## Files changed

- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/SectionDescentTest.php`
  — 3 new test methods (orphan-robustness coverage)
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php`
  — 2 new test methods (REST preview orphan-exclusion coverage)
- `tests/e2e/premium/mass-migration-admin.spec.ts`
  — New `test.describe('Orphan section instance robustness (ifm-7.6-5)', ...)` block

No production PHP files changed (Outcome A — no fix required).
No TypeScript source files changed.
No fixture YAML files changed.

## Deviations

### Outcome categorisation: A

PHP already matches TS-side. The `if ($sectionConfig === null) { continue; }` guard
is present and unconditional in `SectionDescent::collectSectionInstances`. No crash
scenario (Outcome B) and no malformed pending-change enumeration (Outcome C) observed.

### Runtime data-shape finding (non-deviation, clarification)

The `RestController` passes the **full raw decoded `_wce_data` object** to
`collectSectionInstances` (not the `.values` sub-object). For tabs-based posts, the
raw data has the tabs field handle at the top level (e.g. `page_tabs`), not under a
`values` key. The PHPUnit tabs-shape test was structured accordingly (confirmed via
RestEndpointsDescentTest.php which shows the identical data shape).

### TS test corpus

The existing 9-case corpus in `migrateSections.test.ts` already includes the orphan
case under the "Unmatched section instance" `describe` block. The prompt's 9-count
matches the Vitest output (`9 tests`). No extension needed.

## Lessons applied

- `wp-cross-plugin-hook-contract` (weight 3): stub ConfigLoader pattern reused from
  existing `RestEndpointsTest.php` — free→premium import direction preserved; no yaml
  filesystem dependency.
- `playwright-spec-multi-layer-assertion-shape` (weight 4): Layer 1 (HTTP 200) and
  Layer 2 (orphan sectionId absent from response body) both unconditional in the
  Playwright test.
- `host-vs-container-path-discipline` (weight 3): no container paths added; PHPUnit
  uses in-memory stubs; Playwright uses `docker exec` WP-CLI (established pattern).
- `handoff-runtime-read` (weight 5): verified SectionDescent.php guard location,
  RestController data-passing convention, and existing TS orphan-coverage at runtime
  before drafting any tests.

## Validation results

| Gate | Result |
|------|--------|
| type-check | PASS (tsc -b --noEmit — clean) |
| lint | PASS (eslint . — clean) |
| test (Vitest) | PASS (9/9, includes existing orphan-skip case) |
| php-test (free suite) | PASS (406 tests, 1323 assertions) |
| php-test (premium suite) | PASS (235 tests, 1260 assertions — includes 5 new tests) |
| browser | Playwright spec authored; live execution: premium docker + bundle rebuild required |
| build | No TS/bundle changes; PHP-only additions do not require bundle rebuild |
