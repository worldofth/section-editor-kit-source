# Module-Level Store Subscribers Must Mount Before Their Effect Publishers

**What we learned**: When a child component publishes to a module-level store via a `useEffect` (e.g., `toast.error(...)` from sonner), the `<Provider>` / mount-point component that subscribes to that store must be positioned EARLIER in document order than the publishing consumer under the same parent. React fires effects depth-first in render order; a sibling whose subscribe effect fires AFTER the consumer's publish effect receives zero subscribers at publish time, and the data is silently dropped. Unit tests that mock the store at module level bypass the subscribe-on-mount path entirely and produce false-green signal — only the integration layer catches the trap. The fix is to reorder children so the store-subscriber is the first child, OR to subscribe synchronously rather than in an effect.

**Origin story**: ifm-3-2 (inactive-fields-and-migrations Phase 3, 2026-05-14). The `<Toaster />` component from sonner was placed as the LAST child of `PortalContainerProvider`, and `<AppContent>` (which calls `useMigrationFailureDrain()` and emits `toast.error()` for each buffered migration failure) was an earlier sibling. The generator burned four iteration cycles diagnosing why migration-failure toasts never appeared. The unit tests passed because `vi.mock('sonner', ...)` replaces the toast surface at module level — the subscribe-on-mount path was never exercised. The Playwright failure scenario (IFM-M2) was the first signal because it ran against the un-mocked sonner runtime. Fix: move `<Toaster />` to be the FIRST child of `PortalContainerProvider` (a one-line reorder). Inline comment at `src/App.tsx:170–177` documents the constraint at the call site.

**When it applies**:
- Any module-level store with subscribe-on-mount semantics (sonner, react-hot-toast, possibly some Radix singletons, future custom event emitters / EventTarget-backed stores)
- Any pattern where a consumer effect publishes to a store on first mount and the store's subscriber lives in a sibling component
- Wiring decisions that place provider components alongside their consumers (not strictly above them in the tree)
- Any time the integration-test layer is the only signal for a wiring decision because module-level mocks hide the trap in unit tests

**Counter-examples**:
- Stores that take a synchronous subscriber from props/context at mount time (the subscribe happens during render, before any effect fires) — ordering does not matter
- Consumers that emit via an event handler triggered by user action rather than a mount-time effect — by the time the user clicks, the subscriber's mount effect has fired in any depth-first ordering
- Provider components positioned strictly ABOVE their consumers in the tree (e.g., wrapping all children rather than sitting as a sibling) — depth-first traversal puts the provider's subtree (and its effects) ahead of the consumer's subtree

**Validation**: 1 validation — ifm-3-2 (inactive-fields-and-migrations Phase 3). The `<Toaster />` reorder from last child to first child of `PortalContainerProvider` is the canonical fix; the IFM-M2 Playwright scenario validates that subsequent reorders are caught. Promote to weight 3 if observed in another spec.
