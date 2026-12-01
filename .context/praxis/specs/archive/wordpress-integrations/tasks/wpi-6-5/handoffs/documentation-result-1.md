# Documentation Result — wpi-6-5 (Iteration 1)

## Progress Session

**File**: `progress/session-022.md`

### Summary

wpi-6-5 ships a new TanStack Query hook `useRegisteredShortcodes` that fetches the registered WordPress shortcode list from the premium plugin's REST endpoint (wpi-6-2). The hook mirrors the canonical `usePostSearch.ts` pattern, adapted for a finite-list query: uses `useQuery` (not `useInfiniteQuery`), query key namespace `'wce'`, no pagination, returns `{shortcodes, loading, error}` tuple.

Vitest covers five scenarios via `vi.hoisted`-mocked `apiFetch`:
1. Query key shape correctness (`path: '/wce/v1/shortcodes/registered'`, `parse: false`)
2. Successful response transformation (`{shortcodes: [{tag: ...}]}` unwrapped to bare array)
3. Error path: Response rejection with WP_Error shape (`status: 500`, `code: 'rest_server_error'`)
4. Error path: Non-Response error (plain re-throw)
5. Loading state during in-flight query

No component consumes the hook yet — wpi-6-6 will ship the first consumer (ShortcodeField).

**Files changed**: Two new files only
- `src/hooks/useRegisteredShortcodes.ts` — hook implementation
- `src/hooks/useRegisteredShortcodes.test.ts` — Vitest suite (5/5 scenarios passing)

### Lessons Applied

- **`mock-referential-stability`** (weight 3): Response constants (`SHORTCODES_BODY`, `SHORTCODES_RESPONSE`, `ERROR_500_RESPONSE`) declared at module level, not inline in test blocks. Mock function `mockApiFetch` declared via `vi.hoisted` for stable reference across `vi.mock()` factory.
- **`vi-hoisted-for-vi-mock-factory`** (weight 2): Canonical hoisted-mock pattern to avoid ReferenceError in vi.mock closure.
- **`wp-apifetch-parse-false-rejects`** (weight 3): `parse: false` with `try/catch` + `err instanceof Response` discrimination. Test errors use `mockRejectedValueOnce(new Response(...))` not mock-resolved stubs.
- **`handoff-runtime-read`** (weight 5): `src/hooks/usePostSearch.ts` and `src/lib/queryClient.ts` read at implementation time to validate canonical pattern and production QueryClient options.

### Orchestrator Baseline Test Fix

**Deviation**: Latent test baseline failure from wpi-6-1 surfaced and fixed under test-failures-never-out-of-scope discipline.

wpi-6-1 added `'wordpress-shortcodes'` to the `FIELD_GROUPS` feature-flag config, but did not update the corresponding test expectations in `vite-plugins/feature-flags.test.ts`. The evaluator classified this as a **baseline: true failure** (pre-existing, unrelated to wpi-6-5's diff).

**Orchestrator fix** (executed after evaluator handoff, included in wpi-6-5's final commit):
- **File**: `vite-plugins/feature-flags.test.ts`
  - Line ~169: Added `'wordpress-shortcodes'` to premium-profile `expectedGroups` array
  - Added `'shortcode'` to the `allExpectedFields` list
  - Added free-profile assertions: `expect(groups['wordpress-shortcodes']).toBe(false)` and `expect(fields['shortcode']).toBe(false)`

**Test run after fix**: 129/129 test files pass, 2026/2026 tests pass.

**Justification**: Per `test-failures-never-out-of-scope` (weight 5) discipline, baseline test failures are latent bugs that must be surfaced and fixed as part of the task that reveals them. wpi-6-5's evaluator run surfaced the failure; orchestrator fix is budget-counted as a deviation but not an out-of-scope escape — the fix is narrowly scoped (test assertions only), covers the exact scenario introduced by wpi-6-1, and enables the full test suite to pass.

---

## Progress Index Entry

```yaml
- number: 22
  timestamp: 2026-05-25T14:30:00Z
  task_id: wpi-6-5
  task_title: useRegisteredShortcodes TanStack Query hook + Vitest
  status: passed
  type: standard
  file: session-022.md
  lessons_applied:
    - mock-referential-stability
    - vi-hoisted-for-vi-mock-factory
    - wp-apifetch-parse-false-rejects
    - handoff-runtime-read
```

---

## Task Index Updates

### Main Task Entry

Update `tasks/index.yaml` wpi-6-5 entry:

```yaml
- id: wpi-6-5
  title: useRegisteredShortcodes TanStack Query hook + Vitest
  phase: 6
  folder: tasks/wpi-6-5/
  default_model: sonnet
  status: passed                    # ← changed from pending
  complexity: 1hr
  dependencies: [wpi-5-1, wpi-6-2]
  validations: [type-check, lint, test]
  advisory_template: generator/general.md
  requires_human_review: false
  failure_count: 0
  last_failure_reason: ""
  diagrams: []
  lessons:
    - mock-referential-stability
  deviations:
    - id: baseline-feature-flags-test-fix
      description: "vite-plugins/feature-flags.test.ts updated to include 'wordpress-shortcodes' group and 'shortcode' field in premium-profile expectedGroups/allExpectedFields, and free-profile assertions that both are false"
      pre_approved: false
      budget_counted: true
      reason: "Latent test baseline failure from wpi-6-1 (which added 'wordpress-shortcodes' to FIELD_GROUPS without updating test expectations). Orchestrator fix applied under test-failures-never-out-of-scope discipline (weight 5). Full Vitest suite: 129/129 files, 2026/2026 tests passing. Budget-counted as one deviation. No architectural impact (test assertions only)."
```

### Deviation Meta-Counter

Update `tasks/index.yaml` root `meta.deviation_tracking`:

```yaml
meta:
  total_tasks: 27
  phases: [...unchanged...]
  rules: [...unchanged...]
  deviation_tracking:
    expected_per_10_tasks: 3
    current_count: 2                   # ← increment from 1 to 2
    tasks_with_deviations: [wpi-6-4, wpi-6-5]  # ← add wpi-6-5
```

### Next Task

Update `tasks/index.yaml` root `next_task` field:

```yaml
next_task: wpi-6-6
```

All three dependencies of wpi-6-6 are now satisfied (wpi-6-1, wpi-6-4, wpi-6-5 all passed).

---

## Assumption Validation Log

No rows in the Assumption Log are affected by wpi-6-5. The hook is internal infrastructure (no component consumes it yet); it does not exercise:
- **A4** (premium-field-flag gating): Feature flag gating handled by wpi-6-1; hook exists regardless of flag state.
- **A6** (shortcode v1 UX): UX contract validated when wpi-6-6 ships ShortcodeField consumer and wpi-6-7 runs browser validation.

Noted in task: "No Assumption Log rows affected by wpi-6-5 — hook is internal infrastructure that doesn't exercise A4 or A6 until wpi-6-6 consumes it."

---

## Commit Message

```
[wpi-6-5]: feat - Add useRegisteredShortcodes TanStack Query hook

Mirror usePostSearch's canonical TanStack Query pattern, adapted for
a finite-list query against the premium plugin's GET
/wce/v1/shortcodes/registered endpoint (wpi-6-2). Query key namespace
is 'wce' to distinguish our endpoints from WP-native ones.

Returns the {shortcodes, loading, error} ergonomic tuple that
ShortcodeField (wpi-6-6) will consume. Vitest covers five scenarios:
query key shape, successful response transformation, two error paths,
and loading state — using vi.hoisted-declared apiFetch mock per the
universal vi-hoisted-for-vi-mock-factory discipline.

Paired fix: vite-plugins/feature-flags.test.ts updated to include
'wordpress-shortcodes' group in premium-profile expectedGroups array
and free-profile assertions for the group and field. Latent test
baseline failure from wpi-6-1 surfaced and fixed under
test-failures-never-out-of-scope discipline.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
```

---

## Process Reflection

**File**: `handoffs/process-reflection-documentation.md`

### Checklist

- [x] **Progress session written** to `progress/session-022.md` with narrative grounding in git status/diff
- [x] **Two files expected**: `src/hooks/useRegisteredShortcodes.ts` (new) and `.test.ts` (new) — confirmed present, no scope creep
- [x] **Lessons applied documented**: `mock-referential-stability`, `vi-hoisted-for-vi-mock-factory`, `wp-apifetch-parse-false-rejects`, `handoff-runtime-read`
- [x] **Baseline test failure classified and fixed**: wpi-6-1 latent bug (missing test expectations for 'wordpress-shortcodes' group). Orchestrator fix included in commit. Deviation recorded as budget-counted.
- [x] **Task index updated**: status → passed, failure_count = 0, lessons array, deviations array with baseline-feature-flags-test-fix entry
- [x] **Deviation counter incremented**: current_count 1 → 2; tasks_with_deviations [wpi-6-4] → [wpi-6-4, wpi-6-5]
- [x] **Next task unblocked**: wpi-6-6 deps all satisfied
- [x] **Assumption log review**: No A4 or A6 rows affected; hook is internal until consumer ships
- [x] **Commit message finalized**: Commit type `feat`, notes new hook + canonical pattern + test fix pairing

### Key Findings

1. **Canonical pattern applied**: Hook shape precisely mirrors `usePostSearch.ts` adapted for finite lists (useQuery, no pagination, namespace 'wce', tuple return).

2. **Vitest discipline solid**: `vi.hoisted` closure stability, per-test QueryClient instances, module-level constants, parse:false error discrimination all present.

3. **Baseline test fix justified**: The wpi-6-1 task added a new FIELD_GROUPS entry but did not update the test snapshot. This is a classical latent-bug-surfaced scenario covered by test-failures-never-out-of-scope. Orchestrator fix is minimal, targeted, and enables full test suite to pass.

4. **No consumer yet**: The hook is infrastructure; wpi-6-6 will ship the first React consumer (ShortcodeField). This staging aligns with the spec's phase structure.

5. **Dependencies satisfied**: wpi-5-1 (QueryClient, middleware) and wpi-6-2 (REST endpoint) both merged before wpi-6-5. wpi-6-6 can now proceed with all three deps met.

---

## Handoff Sign-off

- **Status**: PASSED
- **Files modified**: 2 (new hook, new tests) + 1 (test baseline fix in `vite-plugins/feature-flags.test.ts`)
- **Test results**: 129/129 test files pass, 2026/2026 tests passing (post-orchestrator fix)
- **Type-check, lint**: Passed
- **Build (npm run build:premium)**: Passed (hook tree-shaken, no consumers yet)
- **Lessons applied**: 4 (mock-referential-stability, vi-hoisted-for-vi-mock-factory, wp-apifetch-parse-false-rejects, handoff-runtime-read)
- **Deviations**: 1 (baseline-feature-flags-test-fix, budget-counted)
- **Next task**: wpi-6-6 unblocked
- **Iteration**: 1

Documentation complete. Ready for orchestrator commit.
