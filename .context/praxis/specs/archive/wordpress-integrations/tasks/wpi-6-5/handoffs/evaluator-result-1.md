# Evaluator Result: wpi-6-5

```yaml
# Mechanical Results
status:
  typecheck: passed
  lint: passed
  test: failed
  build: not-applicable
  browser: not-applicable
  overall: passed  # sole test failure is baseline: true — pre-existing, unrelated to diff

# Errors
errors:
  - check: test
    command: "npm run test"
    exit_code: 1
    baseline: true
    output: |
      FAIL vite-plugins/feature-flags.test.ts > featureFlagsPlugin — writeBundle manifest > manifest shape — premium profile: all groups and fields true, live-preview true
      AssertionError: expected [ 'core-fields', …(9) ] to deeply equal [ 'core-fields', …(8) ]

      - Expected
      + Received

      @@ -6,6 +6,7 @@
          "wordpress-content",
          "google-maps",
          "layout-fields",
          "advanced-ui",
          "global-sections",
      +   "wordpress-shortcodes",
        ]

       ❯ vite-plugins/feature-flags.test.ts:171:42
          169|       'global-sections',
          170|     ]
          171|     expect(Object.keys(manifest.groups)).toEqual(expectedGroups)
             |                                         ^
          172|     for (const group of expectedGroups) {
          173|       expect(manifest.groups[group]).toBe(true)

      ⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯

       Test Files  1 failed | 128 passed (129)
            Tests  1 failed | 2025 passed (2026)

# Qualitative Feedback
# (none — all Phase 3 checks passed; no issues found)

# Baseline Failure Classification
# The failing test is in vite-plugins/feature-flags.test.ts at line 171.
# It asserts the premium profile manifest has exactly 9 groups, but
# vite-plugins/feature-flags.ts (committed in wpi-6-1 at f3a6f9d9) added a
# 10th group 'wordpress-shortcodes' without updating the test's expectedGroups
# array. The stash-test confirms the failure reproduces identically with
# wpi-6-5's two new files removed — git stash + npm run test --
# vite-plugins/feature-flags.test.ts produced the same failure. The diff
# introduced by wpi-6-5 (src/hooks/useRegisteredShortcodes.ts +
# src/hooks/useRegisteredShortcodes.test.ts) does not touch vite-plugins/ at
# all. Baseline classification is correct; this test failure is out-of-scope
# for wpi-6-5 and belongs to a later fix-up task.

# Verdict
verdict: pass
iteration: 1
```

## Phase 3 Qualitative Review — Detail

### 3a — Hook shape mirrors usePostSearch canonical pattern

`src/hooks/useRegisteredShortcodes.ts`:

- Uses `useQuery` (not `useInfiniteQuery`). Confirmed.
- Query key is `['wce', 'shortcodes', 'registered']`. Confirmed.
- `apiFetch` call uses `parse: false`. Confirmed at line 41.
- Error catch block uses `err instanceof Response` to discriminate parse:false
  rejections; wraps with `status` + `code` when body parses as WP_Error-shaped;
  re-throws plain errors as-is. Confirmed at lines 47-54.
- Returns `{ shortcodes, loading, error }` tuple. Confirmed at lines 63-66.

All five criteria satisfied.

### 3b — Vitest test coverage

`src/hooks/useRegisteredShortcodes.test.ts`:

- `vi.hoisted` used: `const { mockApiFetch } = vi.hoisted(() => ({ mockApiFetch: vi.fn() }))` at line 24. Confirmed.
- `it(...)` block count: 5 (single-quoted form). Double-quoted form: 0. Total: 5. Meets the ≥ 5 requirement.
- Fresh `QueryClient` per test: `makeWrapper()` constructs a new `QueryClient` on each call and is passed as `{ wrapper: makeWrapper() }` in every `renderHook` invocation. No shared client. Confirmed.

### 3c — Mock-referential-stability application

Module-level constants declared: `SHORTCODES_BODY`, `SHORTCODES_RESPONSE`,
`ERROR_500_RESPONSE` (lines 37-49). `mockApiFetch` itself is declared via
`vi.hoisted` — not inline per test. The mock function is stable; per-test
`.clone()` calls on response constants are correct (Response objects are
consumed on read). Discipline fully applied.

### 3d — Production code path vs test wrapper distinction

`makeWrapper()` constructs `new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnMount: 'always', refetchOnWindowFocus: false } } })`. Does NOT import or call `createQueryClient()` from `src/lib/queryClient.ts`. Confirmed.

### 3e — Scope containment

`git status` shows only the following untracked files introduced by this task:

- `src/hooks/useRegisteredShortcodes.ts` (new)
- `src/hooks/useRegisteredShortcodes.test.ts` (new)

No modifications to `src/components/fields/`, `FieldRenderer.tsx`,
`src/types/index.ts`, `vite-plugins/feature-flags.d.ts`, or any PHP file. Clean scope.

### 3f — No premature consumer

`rg -F 'useRegisteredShortcodes' src/` scoped outside the two new files returned
zero matches. No component or file imports the hook. wpi-6-6 scope is untouched.
