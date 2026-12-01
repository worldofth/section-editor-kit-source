# Generator Result — ifm-7.6-1 (Iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with one finding: the migration destination collision in `wce_e2e_test.yaml` (two rules targeting `newHandle` causes `ConfigLoader::validateMigrationsConflicts` to throw a `RuntimeException`, crashing WordPress on every request when `WCE_E2E_FIXTURES=1` is set). `generator-result-1.md` documents the full iter-1 deliverable; this handoff documents only the delta.

## What Was Fixed

### F1 — Migration destination conflict: `ifm_mass_migrate_ok → newHandle` collides with `ifm_migrate_ok → newHandle`

**Finding**: `ConfigLoader::validateMigrationsConflicts` (lines 435–443 of `ConfigLoader.php`) throws a `RuntimeException` when two migration rules in the same config share the same `to:` destination. The iter-1 rule `ifm_mass_migrate_ok → newHandle` collided with the pre-existing `ifm_migrate_ok → newHandle`, causing HTTP 500 on the free site for the duration of `globalSetup`'s 30-second accessibility window and preventing Playwright from running.

**Fix in `wce_e2e_test.yaml`**:
- Added a new top-level `text` field declaration: `handle: massNewHandle`, `label: Mass Migrated Field`, `description: Target field for mass-migration REST tests (ifm-7.6-1)`.
- Changed the new migration rule's destination: `to: newHandle` → `to: massNewHandle`. The source key `ifm_mass_migrate_ok` is unchanged (it was correct).
- The pre-existing rules (`ifm_migrate_ok → newHandle`, `ifm_migrate_fail → nonexistent_path`) are preserved untouched.

**Fix in `mass-migration-content-type-scope.spec.ts`**:
- `RULE_TO` constant: `'newHandle'` → `'massNewHandle'`.
- Updated all inline comments that named `newHandle` as the destination key to name `massNewHandle` instead (file header, rule constant block, test Layer 2 comment).
- No assertions logic changed — the assertions are already keyed through `RULE_TO`, so the constant change propagates all Layer 1 (`rule.to`, `pathTo`) and Layer 2 (destination-key-present, destination-key-value) assertions automatically.

**PHPUnit tests**: no change needed. The PHPUnit tests in `RestEndpointsTest.php` use an in-memory stub config for the `page` post type with `heading → new_heading` — they do not reference `wce_e2e_test.yaml` or `newHandle` / `massNewHandle` at all.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/tests/e2e/fixtures/post-types/wce_e2e_test.yaml` | Added `massNewHandle` field declaration; changed new rule `to:` from `newHandle` to `massNewHandle` |
| `/data/projects/wp-component-editor/tests/e2e/premium/mass-migration-content-type-scope.spec.ts` | Updated `RULE_TO` constant and all referencing comments to `massNewHandle` |

## No Changes to Other Files

The remaining files in `generator-result-1.md` lines 28–29 are unchanged from iter-1:
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RestEndpointsTest.php` — the two new PHPUnit test methods added in iter-1 are intact and unmodified.

## Deviations

None in iter-2 beyond the destination-rename that fixes the collision. The rest of the iter-1 deliverable is unchanged — see `generator-result-1.md` lines 33–37 for the apply-handler-is-not-preview-only deviation, which remains accurate.

## Coordination notes

The `massNewHandle` destination field added to `wce_e2e_test.yaml` is additive. ifm-7.6-2 (which also extends `wce_e2e_test.yaml` for section-level field coverage) will see the updated fixture with four fields (`content`, `newHandle`, `massNewHandle`, and whatever ifm-7.6-2 adds) and three migration rules; neither the new field nor the new rule conflicts with ifm-7.6-2's work.

## Lessons applied

Carry-forward unchanged — see `generator-result-1.md` lines 44–49 for the three prescribed lessons (`playwright-spec-multi-layer-assertion-shape`, `wp-cross-plugin-hook-contract`, `bundle-rebuild-precondition-for-typescript-regressions`) and how they influenced decisions in iter-1. No new lessons were prescribed for iter-2; the fix in this iteration was mechanical (rename a constant and a YAML destination key).
