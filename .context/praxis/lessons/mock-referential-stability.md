# Mock Hook Return Values Must Be Referentially Stable

**What we learned**: When mocking React hooks that return object references (e.g., `useMap`, `useMapsLibrary`), the mock must return a stable reference — a module-level constant, not an inline object literal. If the mock returns a new object on every call (e.g., `() => ({ panTo: mockPanTo })`), and the component uses that value in dependency arrays of `useEffect` or `useCallback`, React's referential equality checks trigger infinite re-render loops. Combined with fake timers, this causes tests to hang indefinitely.

**Origin story**: First observed during compound-fields spec (2026-02-24) with `useMapsLibrary` mocks for AddressField and LocationField. Fully manifested during wordpress-fields wf-6.1-5 (session 45, 2026-02-28) when the `useMap` mock returned `() => ({ panTo: mockPanTo })` inline. Tests hung, blocking validation for several attempts until the root cause was identified. Fix: `const mockMapInstance = { panTo: mockPanTo }` at module level, then `useMap: () => mockMapInstance`.

**When it applies**:
- Any test mocking a React hook that returns an object or array
- Especially when the component uses the hook's return value in effect/callback dependency arrays
- Amplified when using `vi.useFakeTimers` which lets infinite loops run unchecked

**Counter-examples**:
- Hooks returning primitive values (strings, numbers, booleans) — these are compared by value, not reference
- Mocks used in components that don't put the return value in dependency arrays

**Validation**: 2 validations - compound-fields Places API mock architecture, wordpress-fields LocationField useMap hang.
