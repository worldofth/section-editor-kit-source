# userEvent + navigator.clipboard polyfill collision

**What we learned**: `@testing-library/user-event`'s `setup()` installs its own `navigator.clipboard` polyfill via `Object.defineProperty(window.navigator, 'clipboard', ...)` *during* `userEvent.setup()` — that is, between any module-level or `beforeEach`-level clipboard mock and the test body. If a test installs `Object.defineProperty(navigator, 'clipboard', { value: { writeText: mockFn } })` once at module load (or in `beforeEach`), `userEvent.setup()` silently overwrites it before the test body runs, and the component under test sees user-event's polyfill rather than the mock. Assertions like `expect(mockClipboardWrite).toHaveBeenCalledWith(...)` then fail with zero calls, and the failure mode (clipboard assertions never fire) looks like a component bug rather than a mock-setup bug.

**Origin story**: ifm-2-1 iter-1 (May 2026). The `InactiveFieldsPanel` component copies an inactive-field value to the clipboard on Copy-button click and fires a sonner toast on success/failure. The unit test mocked `navigator.clipboard.writeText` via `Object.defineProperty` at module level following `mock-referential-stability` (weight 2). Four debug iterations and console.log tracing identified the collision: each test body called `const user = userEvent.setup()`, which ran a side effect installing its own `navigator.clipboard` polyfill. The module-level mock was overwritten before `user.click()` triggered the component's `handleCopy`, so the component called user-event's no-op polyfill and the mock's `writeText` was never invoked.

Resolution: hoist `const mockClipboardWrite = vi.fn()` to module level (still referentially stable), but extract a small `applyClipboardMock()` helper that re-runs `Object.defineProperty(navigator, 'clipboard', { value: { writeText: mockClipboardWrite }, configurable: true, writable: true })`. Call `applyClipboardMock()` *after* `userEvent.setup()` in every test body that exercises the clipboard path. The mock's `vi.fn()` reference stays stable across re-applications (the function identity doesn't change, only the `navigator.clipboard` assignment), so `mock-referential-stability` is preserved.

```ts
const mockClipboardWrite = vi.fn()
function applyClipboardMock() {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: mockClipboardWrite },
    configurable: true,
    writable: true,
  })
}

it('clipboard test', async () => {
  const user = userEvent.setup()
  mockClipboardWrite.mockResolvedValue(undefined)
  applyClipboardMock() // ← must be AFTER userEvent.setup()
  // ... rest of test
})
```

See `src/components/InactiveFieldsPanel.test.tsx` for the canonical application.

**When it applies**:
- Any vitest/jest test that uses `@testing-library/user-event`'s `setup()` AND exercises code that reads `navigator.clipboard`.
- Specifically affects components calling `navigator.clipboard.writeText` / `readText` from event handlers triggered by `user.click()`, `user.type()`, etc.

**Counter-examples**:
- Tests that call `fireEvent.click(...)` directly (no `userEvent.setup()`) are unaffected — `fireEvent` does not install the polyfill.
- Components that read `navigator.clipboard` from non-user-driven code paths (mount effects, `useEffect` on a non-user trigger) — the polyfill is installed at `setup()` time, so reads after `setup()` see the polyfill regardless of who triggers them.
- Tests where the assertion target is *user-event's polyfill behaviour itself* (e.g., asserting `await page.evaluate(() => navigator.clipboard.readText())` returns the value user-event placed there). These are intentional uses of the polyfill, not collisions.

**Cross-link**: `mock-referential-stability` (weight 2) — this lesson does NOT contradict referential stability. The `vi.fn()` reference is still module-level and stable; only the `navigator.clipboard` property assignment is re-applied per test. The two lessons compose: keep the mock function identity stable AND re-establish the navigator property after user-event's setup() overwrite.

**Validation**: 1 application — ifm-2-1 iter-1 → iter-1-final. The fix is mechanical once the collision is recognised; the diagnosis cost (~4 debug iterations + console.log tracing) is what motivates codifying it as a separate lesson rather than as a sub-bullet of `mock-referential-stability`.
