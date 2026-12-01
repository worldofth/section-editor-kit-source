# Evaluator — wpi-6-5: useRegisteredShortcodes TanStack Query hook

You are an evaluator. type-check + lint + Vitest mechanical checks → qualitative review of hook shape + test discipline. No source modifications.

Working directory: `/data/projects/wp-component-editor/`

## Context

- Task folder: `.context/praxis/specs/wordpress-integrations/tasks/wpi-6-5/`
- Validations array: `[type-check, lint, test]`
- Read `.context/praxis/config/commands.json` for canonical command strings.

Hook + paired Vitest. No PHP, no browser.

## Working Directory

Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Phase 1: Mechanical Checks

### Check 1 — type-check

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
```

### Check 2 — lint

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

### Check 3 — test (Vitest)

```bash
cd /data/projects/wp-component-editor/ && npm run test
```

Vitest runs the entire suite. If any test fails (new or pre-existing), capture verbatim output and continue to next check. Per `test-failures-never-out-of-scope` (weight 5), pre-existing failures are not exempt from the verdict.

If any of Checks 1-3 fails, skip Phase 2 (qualitative) and verdict `iterate` / `fail` at iter 3.

## Phase 2: Browser Testing

Not applicable — `browser` not in validations array. Set status `not-applicable`.

## Phase 3: Qualitative Code Review

### 3a — Hook shape mirrors usePostSearch canonical pattern

Read `src/hooks/useRegisteredShortcodes.ts`. Confirm:

- Uses `useQuery` (NOT `useInfiniteQuery`). The shortcodes endpoint is a finite list.
- Query key is `['wce', 'shortcodes', 'registered']` — the `'wce'` namespace (not `'wp'`) is correct because this is our REST endpoint, not WP-native.
- `apiFetch` call uses `parse: false` (matches usePostSearch's pattern; required for the wp-apifetch-parse-false-rejects err-discriminator pattern).
- Error catch block uses `instanceof Response` to discriminate parse:false rejections from other errors; rethrows with `status` + `code` fields when the body parses as WP_Error-shaped.
- Returns `{ shortcodes, loading, error }` tuple (ergonomic shape, NOT raw `query` exposure).

### 3b — Vitest test coverage

Read `src/hooks/useRegisteredShortcodes.test.ts`. Confirm:

- Uses `vi.hoisted` for the `apiFetch` mock declaration — `rg -F 'vi.hoisted' src/hooks/useRegisteredShortcodes.test.ts` returns at least one match. Without `vi.hoisted`, the `vi.mock` factory references a closed-over const before initialization and throws `ReferenceError` on first run.
- At least 5 `it(...)` blocks — `rg -F "it('" src/hooks/useRegisteredShortcodes.test.ts | wc -l` ≥ 5 (the count may use double-quoted `it("...")` instead; check both shapes).
- Each test uses a `renderHook` + `QueryClientProvider` wrapper with a FRESH `QueryClient` per test (look for `function makeWrapper()` or per-test `new QueryClient(...)`). A shared QueryClient across tests is a finding — cache leakage causes non-deterministic failures.

### 3c — Mock-referential-stability application

The prescribed lesson `mock-referential-stability` applies. Confirm any reusable mock objects (response stubs, error shapes) are declared as module-level constants or inside `vi.hoisted`, not as inline closures per `it` block. A test that constructs `new Response(...)` inline per `it` is acceptable for the response data itself (since each test asserts different response shapes); the discipline applies to MOCK FUNCTIONS (the `mockApiFetch` itself).

### 3d — Production code path vs test wrapper distinction

Confirm the test wrapper does NOT use `createQueryClient()` from `src/lib/queryClient.ts`. The production factory includes retry logic and refetch behaviour that adds friction to error-path tests; the test wrapper should use a minimal QueryClient with `retry: false` and `refetchOnWindowFocus: false`. This is a stylistic-but-load-bearing finding — using the production factory in tests typically produces flaky error-path tests.

### 3e — Scope containment

`git status`. Expected:

- `src/hooks/useRegisteredShortcodes.ts` (new)
- `src/hooks/useRegisteredShortcodes.test.ts` (new)

Any other file modified — especially `src/components/fields/`, `src/components/fields/FieldRenderer.tsx`, `src/types/index.ts`, `vite-plugins/feature-flags.d.ts`, or any PHP file — is a Boundaries violation (those belong to wpi-6-6 or earlier tasks). Flag immediately.

### 3f — No premature consumer

`rg -F 'useRegisteredShortcodes' src/` outside the new hook + test files should return zero matches. If FieldRenderer.tsx or a component imports the hook, this task overstepped into wpi-6-6's scope.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass + no qualitative issues | `pass` |
| Any check fails, iter < 3 | `iterate` |
| Any check fails, iter = 3 | `fail` |
| Qualitative issues only, iter < 3 | `iterate` |
| Qualitative issues only, iter = 3 | `fail` |

No baseline-pass exception.

## Process Reflection

`handoffs/process-reflection-evaluator.md`.

## What You Do NOT Do

- Do NOT modify source code.
- Do NOT run `build:*`, `php-test`, or browser tests.
- Do NOT run git state-changing commands.

## Output Format

Per `.context/praxis/templates/handoff/evaluator-result.md`.
