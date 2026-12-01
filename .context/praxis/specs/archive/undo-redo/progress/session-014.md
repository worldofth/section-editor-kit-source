## Session 14 - 2026-03-06T21:00:00Z RETRY (Attempt 2/3)

### Task: ur-4-1 - Enable Immer patches and switch to produceWithPatches
**Status**: passed
**Complexity**: 1hr
**Previous attempts**: 1
**Last failure**: Type error with readonly tuples from Immer's `produceWithPatches`

### What was different this time

The initial attempt declared the `WithPatches` function return types as mutable `[Section[], Patch[], Patch[]]` tuples, but Immer's `produceWithPatches` returns `readonly [Section[], Patch[], Patch[]]`. The retry changed all five function signatures to use `readonly` tuple return types, resolving the type-check failure.

### Root cause analysis

Immer's `produceWithPatches` returns a `readonly` 3-tuple (`PatchesTuple`), which is not assignable to a mutable tuple type without explicit casting. This is a common TypeScript subtlety when working with Immer's typed API where the library enforces immutability guarantees at the type level, not just at runtime. The fix was straightforward once the mismatch was identified: declare the return types as `readonly`.

### What was done

Enabled Immer's patch system by calling `enablePatches()` at the three application entry points: `src/main.tsx` for production builds, `src/dev/DevApp.tsx` for the dev harness, and `src/test/setup.ts` for the test suite. This is a runtime prerequisite for using `produceWithPatches` anywhere in the application.

Extended `src/lib/sectionsDataLayer.ts` with five `WithPatches` variants of the existing mutation functions: `updateFieldWithPatches`, `addSectionWithPatches`, `removeSectionWithPatches`, `duplicateSectionWithPatches`, and `moveSectionWithPatches`. Each variant contains identical mutation logic to its original counterpart but is wrapped in `produceWithPatches` instead of `produce`, returning a `readonly [Section[], Patch[], Patch[]]` tuple containing the next state, forward patches, and inverse patches. The `Patch` type is re-exported from Immer for downstream consumers.

Added a `WithPatches variants` test suite in `src/lib/sectionsDataLayer.test.ts` with 6 test cases covering the 3-tuple return shape, non-empty patch arrays, and state equivalence between the original `produce`-based functions and their `WithPatches` counterparts. The test file also calls `enablePatches()` to ensure the patch system is active during testing.

### Decisions Made

The `WithPatches` variants duplicate the mutation logic rather than extracting a shared recipe function. This keeps each function self-contained and avoids introducing an abstraction layer that would complicate the existing `produce`-based functions, which remain the primary API for callers that do not need patch tracking. The duplication is acceptable because the mutation recipes are stable and well-tested.

Re-exporting `Patch` from the data layer module means downstream consumers (the upcoming history store) can import both the mutation functions and the patch type from a single module without depending on Immer directly.

### Validations
- Type-check: PASS (after readonly tuple fix on retry)
- Tests: PASS (1103 tests across 76 files)

### Issues encountered and fixed
- Mutable vs readonly tuple mismatch: The first attempt used `[Section[], Patch[], Patch[]]` as the return type, but `produceWithPatches` returns `readonly [Section[], Patch[], Patch[]]`. Fixed by changing all five function signatures to use `readonly` tuple returns.
  - Why it happened: Easy to overlook that Immer's `PatchesTuple` is a readonly type, especially when `produce` itself returns a plain mutable value.
  - Learning: When wrapping Immer APIs, match the exact return type from the library rather than assuming mutability.

### Learnings

The patch system adds zero runtime overhead to existing code paths because `enablePatches()` only unlocks the capability and the original `produce`-based functions remain unchanged. The `WithPatches` variants are opt-in, used only where patch tracking is needed. This is a clean foundation for the history store in upcoming tasks.

### Next action

Proceed to ur-4-2 which will build the `HistoryStore` on top of these patch-producing functions, accumulating patches into an undo/redo stack.

---
