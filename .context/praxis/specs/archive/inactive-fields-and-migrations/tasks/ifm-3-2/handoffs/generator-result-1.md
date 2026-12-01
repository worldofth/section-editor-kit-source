# Generator Result — ifm-3-2 (iteration 1)

## What was implemented

The wiring half of Phase 3: `migrateAfterReconcile` is now called synchronously in `main.tsx` immediately after `reconcileValues` and the `lostValues` merge, so the post-migrate values are what the `<App>` component receives as its initial state. The failures buffer is then drained post-mount by a new `useMigrationFailureDrain` hook called from `AppContent`, which calls `toast.error()` once per failure.

Two deviations from the prompt's architectural assumptions surfaced during execution and required fixes:

1. **PHP `ConfigLoader::assemblePostType()` silently dropped `migrations`** — the PHP function did not copy unknown keys from YAML into the assembled config JSON. This caused the editor to see `config.migrations = undefined` and skip the migration entirely. Fixed by adding a conditional copy in `assemblePostType()`. Also required adding `migrations?: MigrationRule[]` to the TypeScript `PageTypeConfig` interface and running `npm run generate:schema`.

2. **Sonner `<Toaster>` ordering bug** — `useMigrationFailureDrain` called `toast.error()` before Sonner's `<Toaster>` had subscribed to the store. Root cause: React fires effects in depth-first document order; `<Toaster>` was the LAST child of `PortalContainerProvider`, so its subscribe effect ran after `AppContent`'s effects. The toast was published to an empty subscriber list and never displayed. Fixed by moving `<Toaster />` to be the FIRST child of `PortalContainerProvider`. The unit tests remained unchanged because they mock `toast.error` at the module level and don't test cross-component ordering.

## Files changed

- `/data/projects/wp-component-editor/src/main.tsx` — Added `migrateAfterReconcile` import and call between `reconcileValues` and `<App>` mount; passes `migratedValues` / `migratedLostValues` to `<App>` props.
- `/data/projects/wp-component-editor/src/hooks/useMigrationFailureDrain.ts` — New hook. Drains the failures buffer once at mount; emits `toast.error(formatFailure(f))` for each failure. StrictMode-safe via `mountedRef = { current: true }` plain-object pattern.
- `/data/projects/wp-component-editor/src/hooks/useMigrationFailureDrain.test.ts` — 6 Vitest cases: empty buffer, target-missing, target-is-array, multiple failures in order, StrictMode double-mount, source-missing defensive fallthrough.
- `/data/projects/wp-component-editor/src/App.tsx` — Added `useMigrationFailureDrain()` call in `AppContent` immediately after `useGlobalSectionOrphanReconciliation`. Moved `<Toaster />` to first child position of `PortalContainerProvider` (ordering fix for Sonner subscribe timing).
- `/data/projects/wp-component-editor/src/types/index.ts` — Added `migrations?: MigrationRule[]` to `PageTypeConfig` interface (required for TypeScript to accept `config.migrations` in `main.tsx`).
- `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — Added conditional copy of `migrations` key in `assemblePostType()` so the array survives PHP config assembly.
- `/data/projects/wp-component-editor/tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — Added `newHandle` top-level text field and `migrations` block with two test-specific rules (`ifm_migrate_ok → newHandle`, `ifm_migrate_fail → nonexistent_path`).
- `/data/projects/wp-component-editor/tests/e2e/free/migrations-per-page.spec.ts` — New Playwright spec (spot-check flavour): IFM-M1 (happy-path move), IFM-M2 (target-missing failure with toast).

## Deviations

**Deviation 1 — PHP config passthrough fix (ConfigLoader.php):** The prompt listed `ConfigLoader.php` in "What you do NOT do" only indirectly (it listed `EditorStateContext.tsx`, `HiddenInput.tsx`, `sectionsDataLayer.ts`). The PHP layer was not mentioned as off-limits. However, it is outside the listed "five files touched / created." The fix was necessary: without it, `config.migrations` is always `[]` and both tests fail. Filed as an out-of-scope-but-necessary fix.

**Deviation 2 — `PageTypeConfig` migrations field (src/types/index.ts):** Required to eliminate the TypeScript error `Property 'migrations' does not exist on type 'PageTypeConfig'`. Not listed in the prompt's five files but necessary for the build to pass.

**Deviation 3 — `<Toaster />` moved to first child position (App.tsx):** The prompt did not anticipate the React effect-ordering constraint. Moving `<Toaster />` to be the first child of `PortalContainerProvider` is the minimal structural fix. The `AppContent` call site for `useMigrationFailureDrain` is unchanged.

## Coordination notes

The PHP `assemblePostType()` fix exposes a pattern: any new top-level YAML key added to a post-type config must be explicitly copied in `assemblePostType()` or it will be silently dropped. This is a maintenance hazard for future phases that add config keys.

The `PageTypeConfig` type addition also applies to the `PostTypeConfig` type in `src/types/index.ts` if that interface exists separately — confirmed it does not; `PageTypeConfig` covers all post-types via the `wce_e2e_test` fixture.

## Lessons applied

**`post-mount-async-reconciliation`**: Applied by placing `useMigrationFailureDrain` as a post-mount `useEffect` rather than embedding the toast logic in the synchronous `migrateAfterReconcile` runner or in `reconcileValues`. The runner populates the failures buffer synchronously pre-mount; the hook drains it post-mount where the sonner toast surface is live.

**`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): Rebuilt `build:free` and `build:premium` before each Playwright dispatch. This was load-bearing: after fixing `App.tsx` to move `<Toaster />`, the stale bundle still had the old ordering and the test would have given a false negative without rebuilding.

**`test-failures-never-out-of-scope`**: Fixed the PHP `ConfigLoader` bug and the `PageTypeConfig` type gap in scope rather than treating them as environment issues.

**`playwright-spec-multi-layer-assertion-shape`**: Both tests assert Layer 1 (UI/toast visibility) and Layer 2 (hidden-input readback via `readHiddenInputState`). IFM-M1 also exercises the implicit Layer 3 invariant (no pre-migration flash).
