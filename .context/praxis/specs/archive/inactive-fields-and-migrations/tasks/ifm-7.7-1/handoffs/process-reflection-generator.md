# Process Reflection: Generator — ifm-7.7-1

## What went well

**Architectural decision pre-flight was correct.** The four `rg` commands for the Outcome A/B/C decision (checking for existing content-type REST routes, `getContentTypes`-style ConfigLoader methods, and `sections-ranked` data source) produced unambiguous evidence. Outcome C was selected without iteration. The prompt's choice to inline the greps rather than referencing them from a separate file ("previously the prompt referenced the greps as living in `integration-sites.md` without naming them") removed a derail loop.

**Component structure was stable.** The `ScopeHandleSelect` design (catalogue endpoint map, `extractItems` branching, scope-specific CSS classes, `id` preservation) required no mid-implementation revision. The `key={scopeType}` pattern for reducer reset resolved cleanly once the ESLint issue was identified.

**Deletion was clean.** `SectionHandleSelect.tsx` was removed without leaving import residue. The four-sweep confirmed only acceptable docblock references remain.

## Issues encountered

### ESLint `react-hooks/set-state-in-effect`

**What happened:** Initial `ScopeHandleSelect` implementation used three `useState` hooks with synchronous state resets at the top of `useEffect`. ESLint flagged these as `set-state-in-effect` violations.

**Resolution:** Replaced all three `useState` hooks with a single `useReducer`. The reducer starts in `{ status: 'loading' }` and only dispatches from async callbacks. `key={scopeType}` on the parent forces remount on scope switch, resetting the reducer to its initial state without any synchronous dispatch.

**Lesson reinforced:** Reducer-first pattern for async data states avoids this class of ESLint violation entirely. "Start with `useReducer` when a component has more than one related state variable that change together" is the right heuristic here.

### React child-before-parent effect ordering in Vitest mocks

**What happened:** Multiple Vitest tests failed when switching to content-type scope. The mock call sequences assumed the parent's badge fetch fires before the child's dropdown fetch. In React, child `useEffect` hooks fire before parent `useEffect` hooks. The badge (`MassMigrationPage`) is the parent; the dropdown (`ScopeHandleSelect`) is the child. So the child's `sections-ranked` fetch consumes call 1 and the parent's badge consumes call 2 — the reverse of the assumption.

**Impact:** 4 failing tests:
- "falls back to free-text input" — mock call 1 was badge (wrong); section dropdown consumed it and got the wrong response
- 3 content-type scope tests — mock sequences had 3 calls but needed 4 (section-dropdown + badge + content-type-dropdown + preview)

**Resolution:** Reordered all `mockResolvedValueOnce` chains to child-first order. Updated the test file docblock to document the ordering rule explicitly: "call 1 (dropdown): child effect fires first; call 2 (badge): parent effect fires second."

**Lesson for future tasks:** Whenever a parent component and a child component both make `useEffect`-initiated fetch calls on the same mount, mock call sequences must be ordered child-first, not render-tree-top-down. This is a reliable React invariant, not a timing heuristic.

## Prompt design notes

The `handoff-runtime-read` discipline (weight 3) was followed correctly — context files were re-read at the start of the session rather than relying on task-creation-time line numbers. The three source files flagged in `predecessor-output.md` (`MassMigrationPage.tsx`, `RestController.php`, `ConfigLoaderTest.php`) had indeed shifted since the task was authored.

The explicit note in the task-creation result that "`php-test` is intentionally omitted — if Outcome B or C is correct, this is a finding" was well-designed. It surfaced the decision cleanly: Outcome C was selected, PHPUnit tests were written, and the gap is documented for the evaluator.

## What the evaluator should know

The "shows error message on preview fetch failure (content-type scope)" test was the last failing test before the final run. Its fix is the representative example of the child-before-parent ordering issue — documenting it in the handoff provides the evaluator with a concrete repro if they want to verify the ordering rule.
