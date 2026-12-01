## Session 11 - 2026-07-01T00:00:00Z

### Task: ar-5-2 - Narrow confirmed over-scoped type-only exports + author TS-export-discipline lesson
**Status**: passed
**Complexity**: 1hr

### What was done

The generator narrowed 30 confirmed actionable symbols across 24 source files: 29 export-keyword drops (from `export interface` / `export type` declarations to private scope) and 1 value-dead const deletion (`MULTI_VALUE_ARRAY_TYPES`). A new lesson, `ts-export-visibility-discipline`, was authored and registered.

The evaluator identified that dropping `export` from `HistoryState` in `src/lib/historyManager.ts` left it as a private dead declaration, surfacing TS6196 error "declared but never used" during type-check, lint, and build. The evaluator pre-approved a deviation: deleting the entire `HistoryState` interface rather than merely un-exporting it. Iteration 2 executed the deletion, fixed all three validation gates to exit 0, and amended the lesson to document the edge case ("LSP 1 ref = declaration only → delete, not narrow").

### Deviations from Plan

**Expected approach:** Drop `export` from confirmed over-scoped type-only symbols; keep symbol declarations intact.

**Reality required:** The `HistoryState` interface had zero internal references (1 LSP ref = its own declaration) and zero external importers. Un-exporting it produced a private dead declaration that TypeScript flags with TS6196. The interface could not be kept as a private stub — it would block type-check, lint, and build perpetually. Deletion was the only sound remediation.

**Why the deviation:** The generator's initial reasoning that "TypeScript does not warn on unused interface declarations" was incorrect. TypeScript's TS6196 fires on any type-level declaration (interface, type alias) with zero internal references. The `export` keyword had been suppressing the warning by marking the symbol as "in use" (part of the module's public surface). Removing the `export` revealed the underlying unused-declaration state.

**What assumption was wrong:** The assumption that a private interface with only its own declaration reference is a valid end state. It is not; TypeScript treats it as dead code.

**What this teaches us:** When a symbol's only LSP reference is its own declaration, un-exporting it immediately produces a TS6196 error. The correct action is deletion, not narrowing to private scope. This edge case is now documented in the lesson's Counter-examples section with `HistoryState` as the named instance, so future export-visibility work does not repeat the pattern.

### Disposition Shifts

**Reinforced patterns:**
- Validation gates (type-check, lint, build) are load-bearing correctness checkpoints, not optional formality. The iter-1 failure was non-baseline (introduced by the task itself) and required fixing within the task's pipeline, honoring the `test-failures-never-out-of-scope` discipline.
- Per-symbol rg sweeps (confirming zero external importers before narrowing) are the minimal insurance for removal-only edits, but they are not sufficient to detect private dead declarations that will trigger TS6196.

**Challenged patterns:**
- The assumption that LSP "1 ref = declaration only" is a safe heuristic for un-exporting without further checking. It is not. The discipline must include a post-narrowing type-check run to surface TS6196 before declaring the narrowing complete.

**New patterns emerged:**
- Export-visibility narrowing has a subtly asymmetric risk profile: dropping `export` from a symbol with zero external importers is always removal-safe (cannot break a consumer), but it can expose a private dead-declaration warning if the symbol also has zero internal uses. The safe sequence is: narrow (drop export) → type-check → if TS6196, delete the dead declaration. The deleted symbol is then correctly framed as `value-dead` (was dead all along; the export was masking it).

### Disposition Details

No phase completion occurs; ar-5-2 is a task in phase 5, and ar-5-review (the phase's review gate) remains pending until ar-5-2 passes. With ar-5-2 now passed, ar-5-review's two dependencies (`ar-5-1` and `ar-5-2`) are both satisfied.

### Validations

All three mechanical gates (required validations for ar-5-2 per the task index) are passing after iter-2's deletion of `HistoryState`:

- Type-check: PASS (`npm run type-check` exit 0, zero errors after HistoryState deletion)
- Lint: PASS (`npm run lint` exit 0, zero errors after HistoryState deletion)
- Build: PASS (`npm run build` exit 0, vite successfully emitted `main-BSP8l9k9.js`)

The iter-1 failures (TS6196, eslint no-unused-vars, vite build exit 2) are fully resolved.

### Lessons Applied

#### `out-of-scope-validation` (weight 5)

Applied at two levels in iter-2. First, the `editUrl` dead field on `RowActionsProps` was confirmed out-of-scope (data-shape change, not export narrowing) and left untouched — this carry-forward from iter-1 is recorded explicitly as an expected deviation rather than treated as an oversight. Second, the `HistoryState` deletion went beyond the strict `over-scoped-type-only` scope (which prescribes "keep symbol, drop export"), but was pre-approved by the iter-1 evaluator as the only sound remediation. The generator documented the deviation explicitly; the documentation step records it in the task's deviations array. No symbol in the actionable set turned out to require touching a declared non-goal or being escalated at edit time — all narrowings were clean within the confirmed-actionable set except for this pre-approved deletion.

#### `test-failures-never-out-of-scope` (weight 5)

Applied directly in iter-2. Iter-1's three mechanical failures (TS6196, eslint no-unused-vars, build failure) were non-baseline failures introduced by the task's own narrowing edit. They were identified as root-caused by the evaluator, pre-approved for fix-by-deletion, and fixed in iter-2. All three validation gates now exit 0. The lesson's core discipline ("if type-check/lint/test/build fails — fix it within the task's pipeline") was honoured; the failures did not pass through to the human; the task completed with all gates green.

#### `premium-suite-default-test` (weight 2)

Applied as a reasoning discipline, not a command executed. All three premium-only field types whose types were narrowed (`ShortcodeFieldValue`, `RegisteredShortcode`, `UseRegisteredShortcodesOptions`) were confirmed dead in *both* build profiles by ar-5-1's verdict table: it is the *type export* that is unused, not the component. Narrowing these types cannot break the premium build. `HistoryState` is a free-build type with zero premium consumers; its deletion cannot affect the premium build. The `build` gate exercises tree-shaking across both profiles via the dual-entry vite config; a narrowing that broke premium type resolution would surface there. The gate passed iter-2.

### Next action

ar-5-2 is now passed. The orchestrator will record the status change, update `next_task` to `ar-5-review` (since both `ar-5-1` and `ar-5-2` are now passed and `ar-5-review` depends on both), and proceed to the Phase 5 review gate.
