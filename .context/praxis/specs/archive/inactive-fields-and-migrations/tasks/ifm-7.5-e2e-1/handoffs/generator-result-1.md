# Generator Result: ifm-7.5-e2e-1

## Status

All 5 validation gates pass. Handoff is clean.

## Deliverables

### New files

- `tests/e2e/premium/migrations-recursive-descent.spec.ts` — Playwright regression spec (2 tests)
- `tests/e2e/fixtures/sections/migrations-descent-section.yaml` — Section fixture with rename + delete migrations
- `tests/e2e/fixtures/post-types/wce_descent_test.yaml` — Post type fixture (tabs → tab → sections topology)

### Modified files

- `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — Added `wce_descent_test` post type registration with `exclude_from_search: false`

## Spec Coverage

### Test A — Edit-time TS descent (asserts ifm-7.5-1)

Verifies `migrateFieldsLevel` in `src/lib/migrations/migrateSections.ts` walks the tabs → tab → sections descent path.

- Layer 1 (UI): Header field shows "test value A" (migrated from old_heading), Body shows "control value" (untouched), no "Inactive Fields" panel
- Layer 2 (hidden-input readback): `page_tabs.content_tab.content[0].values` has `header = "test value A"`, `old_heading` absent, `deprecated_field` absent, `lostValues` clean

### Test B — Mass-migration PHP descent (asserts ifm-7.5-2)

Verifies `SectionDescent::collectSectionInstances` in `RestController.php` descends the post-type config tree for section instances nested under a tabs wrapper.

- Layer 1 (UI): `.wp-list-table` is visible after "Preview Migrations" click; seeded post row is present
- Layer 2 (REST readback): `GET /wce/v1/migrations/preview?section=migrations-descent-section` returns `pending_changes` array with entries for postBId; rename entry (`pathFrom=old_heading`, `pathTo=header`, `currentValue="test value B"`, `proposedShape="move"`), delete entry (`pathFrom=deprecated_field`, no `pathTo`, `proposedShape="delete"`), correct `sectionId` and `templatePath`

## Fixture Topology

```
wce_descent_test (post type)
  └── page_tabs (tabs)
        └── content_tab (tab)
              └── content (sections)
                    └── migrations-descent-section (section)
                          migrations:
                            - from: old_heading → to: header   (rename)
                            - from: deprecated_field delete: true (delete)
```

This is the MT-4 class: section instance nested under a `tabs` wrapper.

## Key Bug Found During Implementation

**Root cause of Test B failure**: `wce_descent_test` was registered with `public: false` (correct — no front-end exposure) but WordPress implicitly sets `exclude_from_search: true` for `public: false` post types. `GlobalSectionsRepository::findAffectedPagesByHandle` uses `get_posts(['post_type' => 'any'])`, and WordPress's `'any'` only queries post types where `exclude_from_search: false`. Adding explicit `'exclude_from_search' => false` to the mu-plugin registration fixes this while keeping the post type off the public front end.

## Validation Gate Results

| Gate | Result |
|------|--------|
| `npx tsc --noEmit` | PASS (no output) |
| `npm run lint` | PASS (no output) |
| `npm run test` | PASS — 1957 tests, 123 files |
| `npm run build:premium` | PASS — 4 chunks |
| Playwright `spot-check-premium` | PASS — 2/2 tests |
