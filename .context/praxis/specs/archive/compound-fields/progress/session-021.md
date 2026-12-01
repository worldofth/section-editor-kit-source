## Session 21 - 2026-02-24T19:30:00Z

### Task: bugfix - Fix mountedRef StrictMode bug in AddressField and LocationField
**Status**: passed
**Complexity**: 15min

### What was done

Fixed a bug where the address autocomplete dropdown in both AddressField and LocationField would show a permanent "Searching..." spinner despite the Google Places API returning valid results. The network tab showed successful responses with suggestion data, but suggestions never rendered on screen.

**Root cause**: React StrictMode double-mount breaks the `mountedRef` guard pattern. In development, StrictMode mounts the component, runs the cleanup effect (`mountedRef.current = false`), then remounts. But `useRef(true)` only sets the initial value on the first render — the remount reuses the same ref object with its value still `false` from the first cleanup. Every async callback (`fetchSuggestions`, `handleSelect`, `doReverseGeocode`) that checked `if (!mountedRef.current) return` would bail out immediately after the API response arrived, and `setIsSearching(false)` in the `finally` block was skipped, leaving the spinner stuck permanently.

**Fix**: Added `mountedRef.current = true` at the start of the cleanup effect body in both `AddressField.tsx` and `LocationField.tsx`. This ensures the ref is reset to `true` on the StrictMode remount before any async work runs.

### Files changed
- `src/components/fields/AddressField.tsx` — added `mountedRef.current = true` in useEffect body
- `src/components/fields/LocationField.tsx` — same fix

### Origin
The `mountedRef` guard was introduced in commit c453490 as the M4 review fix from the phases-4-5 code review, which recommended guarding against state updates from async operations resolving after unmount. The fix was correct in principle but didn't account for StrictMode's double-mount behavior in development.

### Validations
- Type-check: PASS
- Tests: PASS (815 total, no changes)
- Browser: PASS — address autocomplete now displays suggestions correctly in both AddressField and LocationField

### Learnings
- The `mountedRef` pattern for guarding against unmounted state updates must always include `mountedRef.current = true` at the start of the effect body, not just `false` in the cleanup. This is a React StrictMode gotcha that only manifests in development mode.

---
