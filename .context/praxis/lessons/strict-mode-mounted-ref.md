# React StrictMode Double-Mount Breaks mountedRef Guard Pattern

**What we learned**: The common `useRef(true)` + cleanup `mountedRef.current = false` pattern for guarding against unmounted state updates breaks in React StrictMode. StrictMode mounts, runs cleanup (setting ref to `false`), then remounts — but `useRef(true)` only sets the initial value on first render. The remount reuses the same ref object with value `false`, so all async callbacks that check `if (!mountedRef.current) return` bail out immediately. The canonical fix is to declare `const mountedRef = { current: true }` INSIDE the effect body (a plain object, not `useRef`) and return a cleanup that sets `mountedRef.current = false`. Each effect run gets its own fresh ref-shaped object — StrictMode's remount re-enters the effect body, which constructs a new object with `current: true` again; the prior cleanup's mutation is irrelevant because it targeted a different object instance.

**Origin story**: compound-fields bugfix session 21 (2026-02-24). AddressField and LocationField showed a permanent "Searching..." spinner despite Google Places API returning valid results. The `mountedRef` guard was introduced in commit c453490 as a review fix for guarding against post-unmount state updates, but didn't account for StrictMode's double-mount.

**When it applies**:
- Any component using the `mountedRef` pattern with async operations
- Development mode with React StrictMode enabled
- Components that fetch data or call external APIs in effects
- Custom hooks whose effect drains a module-level buffer to UI surfaces (`useGlobalSectionOrphanReconciliation`, `useMigrationFailureDrain`) — the double-mount must not re-fire the publish, and the canonical `{ current: true }` declared in effect body is the StrictMode-safe shape

**Counter-examples**:
- Production builds (StrictMode effects don't double-fire)
- Components without async operations in effects

**Validation**: 3 validations:
1. AddressField/LocationField fix in compound-fields spec (origin).
2. `useGlobalSectionOrphanReconciliation` in premium-architecture-and-section-tools (pa-9-5) — post-mount network resolution required the same plain-object mountedRef shape to avoid the StrictMode double-publish trap.
3. `useMigrationFailureDrain` in inactive-fields-and-migrations Phase 3 (ifm-3-2) — synchronous-but-post-mount buffer drain to sonner toast surface; the StrictMode double-mount unit test (`useMigrationFailureDrain.test.ts:72`) explicitly asserts total `toast.error` calls equal failure count rather than 2× failure count.
