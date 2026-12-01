# Documentation Result: ftc-9-1

```yaml
session_file: .context/praxis/specs/field-type-coverage-audit/progress/session-021.md
session_number: 21

commit_message: |
  [ftc-9-1]: test - Author premium spot-check regression-pinning ftc-7-1 dropdown UX fix
  
  Add tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts
  authoring Layer 1 (dropdown surfaces newly-created post without typing) +
  Layer 2 (REST /wp/v2/search readback) assertions. The spec creates a
  deterministic wce_e2e_test post via REST in beforeEach, opens the post-object
  field dropdown on its edit screen WITHOUT typing, and verifies the new post
  appears via both UI and REST surfaces. afterEach REST DELETE removes the
  created post. Regression-net invariant: the spec must fail if ftc-7-1's
  removal of the search.trim().length > 0 length-gate from usePostSearch is
  reverted — verified empirically across 6 iterations with baseline → reverted
  → restored asset-hash transitions. Also extends mu-plugin fixture preconditions
  to expose wce_e2e_test for REST POST and /wp/v2/search queries.
  
  Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 5
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: implementation_approach
    description: "Mu-plugin precondition issues surfaced and resolved during evaluator iterations (iter-4 and iter-5): (1) wce_e2e_test post type registration lacked exclude_from_search flag (added for consistency with other test post types). (2) WordPress 6.9.1 REST /wp/v2/search handler only accepts public post types; created WCE_E2E_Post_Search_Handler subclass to append wce_e2e_test to valid-subtypes list via wp_rest_search_handlers filter. Both changes are latent infrastructure necessary for the spec's REST POST and REST GET calls to succeed. Per user guidance and discovery-first-scope-expansion lesson: 'the change needed to get this to work is always in scope.' Scope expansion was approved in-conversation and treated as in-scope."

diagram_updates: null

audit_summary: null

## Assumption Log Audit

Walked all 7 rows of the Assumption Validation Log in `.context/praxis/specs/field-type-coverage-audit/spec.md`. No Phase 9 evidence supports a status change.

- A1 (SearchCombobox renders loading state when query is in-flight with empty search) — Confirmed in Phase 7 (ftc-7-1); regression-net verifies this assumption holds.
- A2 (No usePostSearch/useUserSearch caller depends on empty-search-disabled behaviour) — Confirmed in Phase 7 (ftc-7-1); the hook fix is safe.
- A3–A7 — Out-of-scope for Phase 9. These assumptions concern loader error surfacing (A3), YAML migration (A4, A7), coverage table (A5), and schema integration (A6) — none of which are regression-tested by this spot-check spec.

No rows updated.

## Regression-Net Invariant Verification Summary

Iter-6 evaluator completed the full Phase 9 regression-net invariant cycle:

| Step | Action | Bundle Hash | Spec Result |
|------|--------|-------------|-------------|
| Baseline | No changes | main-ZP979-eQ.js | PASS (10,814 ms) |
| Revert | Added `enabled && search.trim().length > 0` gate to usePostSearch.ts | main-BVxLFSn8.js (hash changed) | FAIL (timeout at Layer 1 getByRole assertion after 15s) |
| Restore | Reverted to baseline source | main-ZP979-eQ.js (hash returned to baseline) | PASS (10,650 ms) |

Asset-hash transitions (ZP979-eQ → BVxLFSn8 → ZP979-eQ) confirm bundle rebuild integrity per `bundle-rebuild-precondition-for-typescript-regressions` lesson. Spec correctly wired as single-branch regression-net with explicit reachability pre-flight (bundle freshness check before dispatch, no chain-pair needed).

## Iteration Summary

Spec ran 6 generator/evaluator iterations:

1. **Iter-1**: Section-picker selector pattern fixed (`/kitchen-sink-premium/i` → `/kitchen sink premium/i`); soft visibility guard hardened to `expect().toBeVisible({ timeout: 5_000 })`.
2. **Iter-2**: Added `options: { post_type: wce_e2e_test }` to kitchen-sink-premium.yaml fixture's referenced_post field.
3. **Iter-3**: Evaluator identified mu-plugin precondition gap; generator acknowledged.
4. **Iter-4**: Added `exclude_from_search => false` to wce_e2e_test post type registration (consistency fix).
5. **Iter-5**: Created WCE_E2E_Post_Search_Handler subclass to register wce_e2e_test as valid subtype for REST /wp/v2/search (WordPress 6.9.1 limitation work-around).
6. **Iter-6** (PASS): Fixed SearchCombobox input locator (ancestor-scoped via "Referenced Post" label to avoid matching Radix Select trigger from other fields).

All five real issues fixed incrementally across iterations 1–5. Iter-6 passed with full regression-net invariant verification.

## Mechanical Validations

- Type-check: PASS
- Lint: PASS
- Test: PASS (130 test files / 2037 tests, no new regressions)
- Build: PASS
- Browser (Playwright): PASS (2 tests in 10,814 ms, 11× headroom against 120s budget)

## Qualitative Review (Phase 3)

Phase 3 qualitative audit confirmed:
- Multi-layer assertion shape: Layer 1 (empty-search code path, click without .fill()) + Layer 2 (ok() guard before json()) both correct.
- API-fetch rejection shape: All REST calls guarded; afterEach DELETE intentionally unguarded (best-effort cleanup).
- Cross-spec helper divergence: Three REST patterns byte-identical across 3 spot-check specs (no extract threshold met).
- Independent spec discipline: Zero describe.serial hits.
- Cross-source schema parity: wce_e2e_test consistently named across spec (11×), mu-plugin (17×), and fixture (1×).
- Fixture isolation: Spec does not mutate committed fixtures at runtime.

No qualitative issues found.
```

## Summary

**ftc-9-1 passes after 6 iterations** with all mechanical checks green and full regression-net invariant verification complete. The spec authoring captured 5 real infrastructure issues across the generator/evaluator cycle, each addressed incrementally. The final iter-6 result includes the complete Phase 9 regression-net invariant chain (baseline → revert with new hash → restore with baseline hash returned), confirming the spec is correctly wired to detect the reintroduction of the empty-search length-gate if it ever happens.

The spec's multi-layer assertion shape (UI + REST readback) and fixture-isolation discipline (per-test REST POST/DELETE) align with prescribed lessons. The assumption validation log audit found no Phase 9 evidence requiring updates — A1 and A2 are Confirmed from Phase 7 and remain valid; other rows are out-of-scope.

One implementation-approach deviation is recorded: mu-plugin precondition fixes (iter-4 and iter-5) to expose wce_e2e_test post type for REST POST and /wp/v2/search queries. These are latent infrastructure necessary for the spec's REST calls to succeed and were approved in-conversation per the discovery-first-scope-expansion lesson.

Task proceeds to Phase 9 review (ftc-9-review). Current phase advances from 8 to 9.
