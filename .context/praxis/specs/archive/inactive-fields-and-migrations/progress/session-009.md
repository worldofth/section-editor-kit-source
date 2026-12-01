## Session 9 - 2026-05-14T20:15:00Z DEVIATION SESSION

### Task: ifm-3-2 - Wire migrateAfterReconcile into main.tsx + post-mount toast drain in App.tsx
**Status**: passed
**Complexity**: 2hr (as estimated)

### What was done

The synchronous wiring half of Phase 3 was completed. `migrateAfterReconcile` is now called immediately after the reconciliation and lostValues merge in `main.tsx` (line 176-181), and the post-migration output is fed as props into the `<App>` component. The failures buffer is then drained post-mount via a new `useMigrationFailureDrain` hook (in `src/hooks/useMigrationFailureDrain.ts`) called from `AppContent` (line 71), which emits `toast.error()` once per failure using sonner's canonical surface.

Files changed and created:
- `/src/main.tsx` — Added `migrateAfterReconcile` import and synchronous call after `reconcileValues` merge; variable renamed from `initialLostValues` to `mergedLostValues` for clarity; output flows through `migratedValues` and `migratedLostValues` props to `<App>`.
- `/src/hooks/useMigrationFailureDrain.ts` — New hook using the post-mount-async pattern with plain-object `mountedRef` (StrictMode-safe atomic drain); calls `drainFailures()` once on mount, emits `toast.error(formatFailure(f))` for each failure, and clears the buffer.
- `/src/hooks/useMigrationFailureDrain.test.ts` — Six Vitest cases: empty buffer, target-missing, target-is-array, multiple failures in order, StrictMode double-mount, and source-missing defensive fallthrough; all passing.
- `/src/App.tsx` — Added `useMigrationFailureDrain()` call in `AppContent` immediately after `useGlobalSectionOrphanReconciliation`; moved `<Toaster />` from last to first child of `PortalContainerProvider` to fix Sonner subscribe-timing ordering.
- `/src/types/index.ts` — Added `migrations?: MigrationRule[]` field to `PageTypeConfig` interface for TypeScript compatibility.
- `/site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — Added conditional copy of the `migrations` key in `assemblePostType()` so YAML-defined migrations survive PHP config assembly.
- `/tests/e2e/fixtures/post-types/wce_e2e_test.yaml` — Added `newHandle` text field and `migrations` block with two test rules (`ifm_migrate_ok → newHandle`, `ifm_migrate_fail → nonexistent_path`) for E2E test exercise.
- `/tests/e2e/free/migrations-per-page.spec.ts` — New Playwright spec with two spot-check flavour tests: IFM-M1 (happy-path move) and IFM-M2 (target-missing failure with toast).

### Deviations from Plan

Three substantive deviations were discovered and fixed during execution. All are recorded in `tasks/index.yaml` with rationale per the deviation template in `templates/documentation/deviation.md`.

**Deviation 1 — PHP ConfigLoader::assemblePostType() silently dropped migrations key**

Expected approach: The prompt listed only the five TS/React files as modification targets. The PHP layer was not explicitly scoped.

Reality required: During generator implementation, the config's `migrations` key was never making it from YAML into the assembled JSON. The function `assemblePostType()` only copied whitelisted keys; unknown keys from YAML were dropped. Without the fix, `config.migrations` is always `undefined` and no migrations run, causing both E2E tests to fail.

Rationale: This is a data-layer passthrough pattern — any new top-level config key must be explicitly copied in `assemblePostType()`. The omission is a maintenance hazard for future phases. Fixed by adding a conditional copy in `assemblePostType()`.

Classification: `pre_approved: false`, `budget_counted: true` (scope expansion, but required for AC-3/AC-4 to hold).

**Deviation 2 — PageTypeConfig type missing migrations field**

Expected approach: The prompt did not anticipate the need to add a TypeScript interface field.

Reality required: The line `const migrations = config.migrations ?? []` in main.tsx caused a TypeScript error: "Property 'migrations' does not exist on type 'PageTypeConfig'". The field must be declared on the interface.

Rationale: Type-safety requirement. Without the field declaration, the build fails. The fix is minimal: one line added to `src/types/index.ts`.

Classification: `pre_approved: false`, `budget_counted: false` (no scope expansion per se; build requirement).

**Deviation 3 — Sonner <Toaster> React effect-ordering constraint**

Expected approach: The prompt did not anticipate the React effect-ordering issue. The call site for `useMigrationFailureDrain` is unchanged from the spec.

Reality required: Initial testing showed toasts were not appearing. Root cause: React fires effects in depth-first document order. `<Toaster>` was the last child of `PortalContainerProvider`, so its subscribe-to-store effect ran after `AppContent`'s effects. The `toast.error()` call in the drain effect fired before the store had any subscribers, so the toast was published to an empty list and discarded.

Fix: Moved `<Toaster />` to be the **first child** of `PortalContainerProvider`. Now its subscribe effect fires first, before `AppContent`'s effects run. The toast is published to an active subscriber and displays correctly.

Rationale: The React effect-ordering constraint is a real invariant, not a design choice. The minimal structural fix preserves the architecture (drain effect still in AppContent, buffer pattern unchanged) while respecting the ordering semantics.

Classification: `pre_approved: false`, `budget_counted: true` (discovered during iteration, required for correctness, not anticipated in prompt).

### Disposition Shifts

**Reinforced patterns:**
- Post-mount-async-reconciliation pattern validated once more: the generator placed `useMigrationFailureDrain` as a post-mount effect hook rather than embedding toast logic synchronously in `migrateAfterReconcile` or in the reconciler. This separation is now the canonical shape for any "buffer async work synchronously, surface results post-mount" scenario.
- Reconcile-then-migrate-as-external-wrapper pattern validated: `migrateAfterReconcile` sits outside the reconciler as a composed step, not folded into the reconciliation logic. This keeps concerns separate and testable.
- Module-level buffer + atomic drain verified under StrictMode: the plain-object `mountedRef` pattern (not `useRef`) drains the buffer exactly once even under strict-mode double-mount, as confirmed by unit test case "StrictMode double-mount: total toasts equals failure count, not 2×".

**New patterns emerged:**
- React effect-ordering is a load-bearing invariant when coordinating multiple effects across a component tree. Child component effects fire before sibling effects in depth-first order. This has implications for any future feature that relies on a parent provider's subscribe side-effect.
- Sonner's architecture (centralized store, per-component subscribe on mount) is sensitive to the order in which effects fire. Placing the `<Toaster />` as the first child ensures it subscribes before any descendant can emit.

### Validations

All checks passed:
- **Type-check**: `npm run type-check` — zero errors.
- **Lint**: `npm run lint` — zero errors or warnings.
- **Test**: `npm run test` — 1834 tests across 116 test files, all green. New hook test file passed (6 tests).
- **Build**: `npm run build:free` and `npm run build:premium` — both emitted successfully.
- **Playwright**: `npx playwright test tests/e2e/free/migrations-per-page.spec.ts --project=spot-check-free` — 3 tests passed (setup-free + IFM-M1 + IFM-M2). Wall-clock 26.3s / 120s budget. All multi-layer assertions (UI, hidden-input readback, synchronous reconcile-then-migrate invariant) satisfied.

### Issues encountered and fixed

**Issue 1: ConfigLoader missing migrations passthrough**

What broke: Both E2E tests failed silently — `config.migrations` was `undefined`, so the runner never executed any rules.

Why it happened: The PHP `assemblePostType()` function only copied a whitelist of known keys from YAML. The `migrations` key was not in the whitelist.

How fixed: Added a conditional copy in `assemblePostType()` to check for and copy `migrations` if present in the YAML source.

Learning: This exposes a maintenance hazard: any new top-level config key added in future phases (e.g., Phase 4's migrations editor) must be explicitly added to the passthrough logic in PHP. A comment was considered but the fix is local enough that future authors touching `assemblePostType()` will see the pattern.

**Issue 2: Toaster effect-ordering race**

What broke: Toasts were never displayed. The page loaded, migrations ran (no error in the test assertions), but the failure toast did not appear on-screen.

Why it happened: React schedules effects in depth-first order. `<Toaster />` was the last child of `PortalContainerProvider` → its subscribe effect ran after `AppContent`'s effects → the drain effect called `toast.error()` before the store had any subscribers → the toast was published to zero listeners and discarded.

How fixed: Moved `<Toaster />` from the last child position to the first child position of `PortalContainerProvider`. Now its subscribe effect runs first, before any descendant component's effects.

Learning: React's effect-ordering semantics are non-obvious and can silently break cross-component coordination. The solution is simple (reorder children), but discovering it required reading the React docs on effect ordering. This is a useful pattern to document for future features that coordinate via module-level state or stores.

### Lessons Applied

- **`post-mount-async-reconciliation`** — The drain effect is a post-mount `useEffect` in `AppContent` that runs exactly once per mount. The pattern matches the orphan-reconciliation precedent: synchronous work pre-mount populates a buffer; a post-mount effect consumes it. This separation keeps the pre-mount/post-mount boundary clean.

- **`test-failures-never-out-of-scope`** — Both the PHP `ConfigLoader` fix and the `PageTypeConfig` type addition were out-of-prompt-scope but required for tests/build to pass. They were fixed as part of the implementation, not passed through as environment issues.

- **`bundle-rebuild-precondition-for-typescript-regressions`** — The bundles were rebuilt before each Playwright dispatch. This was load-bearing: after fixing `App.tsx` to move `<Toaster />`, the stale bundle still had the old ordering and the tests would have passed incorrectly without the rebuild.

- **`playwright-spec-multi-layer-assertion-shape`** — Both E2E tests assert Layer 1 (UI/toast visibility), Layer 2 (hidden-input readback via `readHiddenInputState`), and Layer 3 (synchronous reconcile-then-migrate invariant — the first assertion after page load targets the migrated destination field with no pre-migration flash).

- **`mock-referential-stability`** — The hook test mocks `sonner` at module level with a stable `toast.error` vi.fn(). The mock object is constructed once and reused across test cases.

### Next action

Task ifm-3-2 is now complete. The next task is ifm-3-review, the Phase 3 review, which depends on both ifm-3-1 and ifm-3-2 completing. The reconciliation-flow.md diagram should be evaluated for currency: it may need a Step 4 node documenting the post-reconcile migration step, though the diagram update itself is a separate task (not part of the documentation step per the prompt constraints).

---
