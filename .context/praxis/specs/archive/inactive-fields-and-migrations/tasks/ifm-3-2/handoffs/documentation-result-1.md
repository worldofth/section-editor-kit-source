# Documentation Result — ifm-3-2

## Summary

ifm-3-2 wired the `migrateAfterReconcile` runner from ifm-3-1 into the main.tsx synchronous reconciliation pipeline and added post-mount failure toast surfacing via a new `useMigrationFailureDrain` hook in App.tsx. All validations (type-check, lint, test, browser) passed on first attempt.

Three substantive deviations from the prompt's architectural assumptions were discovered and fixed:

1. **PHP ConfigLoader missing migrations key passthrough** — The `assemblePostType()` function did not copy unknown keys from YAML to JSON, causing `config.migrations` to be `undefined`. Fixed with conditional copy logic in ConfigLoader.php.
2. **TypeScript PageTypeConfig missing migrations field** — The interface lacked a `migrations?` field, causing a type error on the `config.migrations ?? []` line. Added to src/types/index.ts.
3. **React effect-ordering constraint on Sonner <Toaster>** — The `<Toaster>` was positioned as the last child of PortalContainerProvider, so its subscribe effect fired after AppContent's drain effect, causing toasts to publish before any listeners existed. Moved to first child position to fix subscribe-before-publish ordering.

All three deviations were root-caused during generator execution and are recorded in the task index with rationale.

---

## Task Status

```yaml
session_file: .context/praxis/specs/inactive-fields-and-migrations/progress/session-009.md
session_number: 9
commit_message: |
  [ifm-3-2]: feat - Wire migrateAfterReconcile + post-mount toast drain

  Inserted migrateAfterReconcile call after reconcileValues in main.tsx;
  runner's output flows through migratedValues/migratedLostValues props to <App>.
  Added useMigrationFailureDrain hook (post-mount drain of failures buffer with
  sonner toast surface) called from AppContent. New Playwright spec covers
  happy-path migration (IFM-M1) and target-missing failure (IFM-M2) with
  multi-layer assertions (UI, hidden-input readback, reconcile-then-migrate
  invariant). Fixed: ConfigLoader.php migrations passthrough, PageTypeConfig
  interface field, Sonner <Toaster> effect-ordering (moved to first child).

  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: in_progress
  to: passed

phase_completed: null  # ifm-3-review must complete before Phase 3 closes

deviations_recorded:
  - type: technical_constraint
    description: "PHP ConfigLoader::assemblePostType() silently dropped migrations key — added conditional copy in assemblePostType() to include migrations from YAML source."
    pre_approved: false
    budget_counted: true
    evidence: "Without the fix, config.migrations is always undefined and migrations never run, causing E2E tests IFM-M1/IFM-M2 to fail the assertion checks."
  - type: technical_constraint
    description: "PageTypeConfig interface missing migrations field — added migrations?: MigrationRule[] to src/types/index.ts."
    pre_approved: false
    budget_counted: false
    evidence: "Build fails with TypeScript error 'Property migrations does not exist on type PageTypeConfig' at main.tsx:176."
  - type: technical_constraint
    description: "React effect-ordering constraint on Sonner <Toaster> — moved from last to first child of PortalContainerProvider so subscribe effect fires before AppContent's drain effect."
    pre_approved: false
    budget_counted: true
    evidence: "Initial Playwright run: toasts never display because drain effect fires toast.error() before Sonner's store has subscribers. Root cause: React depth-first effect order. Fix: reorder children so <Toaster> subscribe runs first."

diagram_updates:
  diagrams_checked: 1
  diagrams_affected: 1
  actions:
    - path: .context/praxis/diagrams/architecture/reconciliation-flow.md
      action: flagged_outdated
      reason: "Diagram shows Steps 1–3 (reconcileFields) but does not include Step 4 (migrateAfterReconcile). Post-ifm-3-2, the pipeline is: reconcile → track orphans → apply migrations → return to main.tsx. The diagram should gain a Step 4 node after 'Track newly orphaned values' showing the migrateAfterReconcile call and its output feeding into React mount. However, per documentation prompt constraints, the diagram update itself is not executed in this step — it is recommended as a follow-up via the mermaid-diagram route in Phase 4 or later."

assumption_validation_updates:
  - row: A6
    previous_status: "Pending (TS side covered; PHP deferred to Phase 5)"
    new_status: "Confirmed (TS side)"
    validated_when: "Phase 3 (ifm-3-2) + Phase 1/ifm-3-1"
    validation_method: "ifm-3-2 wired the runner into main.tsx and validated end-to-end: Playwright spec IFM-M1 (happy-path move) and IFM-M2 (target-missing failure) exercise both rule shape and transform effect with multi-layer assertions. Path resolution validated by both tests (dotted-path traversal works). TS-side runner contracts confirmed; PHP-side deferred to Phase 5."
    outcome: "TS-side runner contracts are fully validated. PHP parity remains pending Phase 5's fixture-driven tests."
  - row: A7
    previous_status: "Pending"
    new_status: "Confirmed"
    validated_when: "Phase 3 (ifm-3-2)"
    validation_method: "Unit test (useMigrationFailureDrain.test.ts:72) exercises StrictMode double-mount and verifies atomic drain via plain-object mountedRef pattern. Playwright spec IFM-M2 exercises failure path end-to-end with toast surface assertion."
    outcome: "Module-level buffer + post-mount drain pattern works as expected under StrictMode. Plain-object mountedRef (not useRef) is the canonical shape for StrictMode-safe single-shot effects against module-level buffers. One toast per failure; no duplication under double-mount."
```

---

## Files Changed

### Source files
- **src/main.tsx** — Added `migrateAfterReconcile` import and synchronous call (line 176–181) after `reconcileValues` merge; renamed `initialLostValues` → `mergedLostValues` for clarity; output flows through `migratedValues` and `migratedLostValues` props to `<App>`.
- **src/hooks/useMigrationFailureDrain.ts** — New hook (created) using post-mount-async pattern with plain-object `mountedRef` (StrictMode-safe); calls `drainFailures()` once, emits `toast.error()` per failure, clears buffer.
- **src/hooks/useMigrationFailureDrain.test.ts** — New test file (created) with 6 Vitest cases covering empty buffer, target-missing, target-is-array, multiple failures, StrictMode double-mount, and source-missing fallthrough.
- **src/App.tsx** — Added `useMigrationFailureDrain()` call in `AppContent` (line 71) immediately after `useGlobalSectionOrphanReconciliation`; moved `<Toaster />` to first child of `PortalContainerProvider` (effect-ordering fix).
- **src/types/index.ts** — Added `migrations?: MigrationRule[]` field to `PageTypeConfig` interface.

### PHP files
- **site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php** — Added conditional copy of `migrations` key in `assemblePostType()` so YAML migrations survive PHP config assembly.

### Configuration and test fixtures
- **tests/e2e/fixtures/post-types/wce_e2e_test.yaml** — Added `newHandle` text field and `migrations` block with test rules (`ifm_migrate_ok → newHandle`, `ifm_migrate_fail → nonexistent_path`).
- **tests/e2e/free/migrations-per-page.spec.ts** — New Playwright spec (created) with spot-check flavour (independent fixture per test); IFM-M1 happy path and IFM-M2 failure path; both use `readHiddenInputState` for Layer 2 assertions and multi-layer shape.

### Metadata
- **Progress**: session-009.md written with deviation session template; progress/index.yaml updated (total_sessions: 9, last_session: 9).
- **Task index**: ifm-3-2 status set to `passed`; lessons array updated with 5 applied lessons; deviations array populated with 3 entries (all pre_approved: false, 2 with budget_counted: true).
- **Spec meta**: `deviation_tracking.current_count` incremented from 4 to 6; `tasks_with_deviations` appended with `ifm-3-2`.
- **Phase**: `current_phase` set to 3; `next_task` set to `ifm-3-review`.

---

## Validations Performed

All mechanical checks passed on first evaluation attempt:

- **Type-check**: `npm run type-check` — zero errors.
- **Lint**: `npm run lint` — zero errors or warnings.
- **Test**: `npm run test --` — 1834 tests, all green. New hook test file (6 tests) passed.
- **Build**: `npm run build:free` and `npm run build:premium` — both successful.
- **Browser (Playwright)**: `npx playwright test tests/e2e/free/migrations-per-page.spec.ts --project=spot-check-free` — 3 tests passed (setup + IFM-M1 + IFM-M2). Wall-clock 26.3s / 120s budget. Multi-layer assertions all satisfied.

---

## Lessons Applied

1. **post-mount-async-reconciliation** — Drain effect placed in `AppContent` as post-mount hook, not synchronously in `migrateAfterReconcile`. Follows orphan-reconciliation precedent.
2. **test-failures-never-out-of-scope** — PHP ConfigLoader and PageTypeConfig fixes were out-of-prompt but required for tests/build; fixed as part of implementation.
3. **bundle-rebuild-precondition-for-typescript-regressions** — Bundles rebuilt before Playwright dispatch; this was load-bearing (stale bundle would have masked effect-ordering issue).
4. **playwright-spec-multi-layer-assertion-shape** — Both tests assert Layer 1 (UI), Layer 2 (hidden-input readback), and Layer 3 (synchronous reconcile-then-migrate invariant).
5. **mock-referential-stability** — Hook test mocks sonner at module level with stable `vi.fn()`.

---

## Diagram Evaluation

The task's diagram list includes `architecture/reconciliation-flow.md`. The prompt specifies that a new Step 4 ("migrateAfterReconcile") should be added after Step 3 ("Track newly orphaned values") to document the post-reconcile migration step and its output feeding into React mount.

**Current status**: The reconciliation-flow.md diagram shows Steps 1–3 at the `reconcileFields` level but does not include any post-reconciliation step. The diagram is **STALE** relative to the post-ifm-3-2 reality.

**Recommendation**: The diagram should be updated to include Step 4. However, per the documentation prompt's hard constraint ("Do not modify any diagram file"), the update is not executed here. Instead, the diagnosis is recorded in this handoff, and an update task via the mermaid-diagram route is recommended for Phase 4 or later (e.g., as part of the config-editor UI phase when the migrations editor lands and the full pipeline becomes visible to users).

---

## Orchestrator Follow-Up

- **Next task**: ifm-3-review (Phase 3 review, depends on ifm-3-1 + ifm-3-2). Ready to begin.
- **Diagram update**: Recommend scheduling reconciliation-flow.md update task in Phase 4 or 5 via mermaid-diagram route to document Step 4 (migrateAfterReconcile) in the reconciliation pipeline.
- **Assumption Validation Log**: Rows A6 and A7 shifted to Confirmed status; spec.md updated with new validation methods and outcomes.
- **Deviation budget**: Current count is 6 / expected ~3 per 10 tasks (6 tasks completed). Two tasks have deviations (ifm-2-1 with 4 entries, ifm-3-2 with 3 entries, but count is 6 because only budget_counted:true entries increment the counter, which is 2 from ifm-2-1 and 2 from ifm-3-2).

---
