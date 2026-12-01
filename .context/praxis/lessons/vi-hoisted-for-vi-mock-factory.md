# `vi.hoisted` for `vi.mock` Factory References

**What we learned**: Vitest's `vi.mock(path, factory)` is hoisted by the test transform to the top of the file, ABOVE every `import` and every `const`. A factory that references a module-level `const mockFn = vi.fn()` will throw `ReferenceError: Cannot access 'mockFn' before initialization` on the first run, because the factory executes during the hoisted call — before the `const` is evaluated. The canonical fix is to declare the mock reference inside `vi.hoisted(() => ({ mockFn: vi.fn() }))` and then destructure from the returned object. `vi.hoisted` runs in the hoisted phase too, so its return value is available to the factory.

```ts
// WRONG — ReferenceError on first run
const mockApiFetch = vi.fn()
vi.mock('@wordpress/api-fetch', () => ({ default: mockApiFetch }))

// CORRECT — vi.hoisted is co-located with the factory in the hoisted phase
const { mockApiFetch } = vi.hoisted(() => ({ mockApiFetch: vi.fn() }))
vi.mock('@wordpress/api-fetch', () => ({ default: mockApiFetch }))
```

**Origin story**: Independently rediscovered by the wpi-5-2 generator (4 test files: `usePostSearch.test.ts`, `useTermSearch.test.ts`, `PostObjectField.test.tsx`, `TaxonomyField.test.tsx`) and the wpi-5-3 generator (5 test files: `useUserSearch.test.ts`, `useMenuList.test.ts`, `UserField.test.tsx`, `MenuField.test.tsx`, `LinkField.test.tsx`) while writing TanStack Query hook tests for the wordpress-integrations spec. The wpi-5-2 generator's process-reflection explicitly recommended codifying the pattern to prevent the next React + TanStack Query task from hitting it.

**When it applies**:
- Any Vitest test file that uses `vi.mock(path, factory)` AND the factory needs to reference a `vi.fn()` (typical when the test needs to call `mockResolvedValueOnce` / `mockRejectedValueOnce` between assertions).
- Most common with `@wordpress/api-fetch` mocks, but also with any other module-mocked dependency whose return value the test wants to control per-case.
- Combines with `mock-referential-stability` (weight 3): hooks that return objects need module-level *return-value* constants for referential stability, AND need `vi.hoisted` for the *mock fn* itself when the mock factory needs to reach the fn. The two disciplines are complementary, not conflicting.

**Counter-examples**:
- `vi.mock(path)` without a factory (auto-mock) — no reference needed, no problem.
- `vi.mock(path, () => ({ default: { someStaticValue: 42 } }))` with no `vi.fn()` reference — factory needs no module-level reference, no problem.
- `vi.spyOn(...)` — runs inline at the call site, not hoisted.

**Validation**: 2 validations — wpi-5-2 (4 test files, 2026-05-22), wpi-5-3 (5 test files, 2026-05-22). Pattern applied identically across both tasks via the predecessor-output handoff.
