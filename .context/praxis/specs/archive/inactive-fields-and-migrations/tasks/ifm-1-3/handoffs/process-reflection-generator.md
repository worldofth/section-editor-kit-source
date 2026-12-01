# Process Reflection — ifm-1-3 Generator

## What went smoothly

The `data-layer-context-flow` lesson was directly applicable to all three entry points and made the required work concrete. Reading the prompt carefully identified the four-file chain (not three as the prompt described) before touching any code. The PHP side was read first to confirm shape-permissiveness, which avoided a speculative Deviation.

The test additions fit naturally into the existing describe block structure. The round-trip test is self-contained data-layer logic (no React, no DOM) and runs fast.

## What was trickier than expected

**The App.tsx intermediary.** The prompt described a three-edit plan: main.tsx → EditorStateContext.tsx → HiddenInput.tsx. The actual prop chain is main.tsx → App.tsx → EditorStateProvider, so a fourth file required editing. This was caught immediately on reading App.tsx but should have been visible from the prompt's own "re-anchor by structural marker" instruction — if it had been followed more literally, App.tsx would have been read during the order-of-operations phase rather than discovered mid-implementation.

**HiddenInput's dependency array.** The `lostValues` and `hasTopLevelLostValues` variables were used inside `useEffect` but were not added to the dependency array on the first pass. ESLint caught it cleanly. The fix (adding both to the deps) is correct because `currentJson` already encodes `lostValues` when non-empty — so the effect would have fired on any lostValues change anyway — but the linter is right that the explicit dependency is required for the dev-mode logging path.

**Backward-compatibility shape detection.** The wrapper shape `{ values, lostValues }` needed a detection heuristic that cannot false-positive on legacy flat payloads. The check used (`'values' key present, value is a non-array object`) is structurally safe because any legacy flat payload whose top-level keys happen to include `values` would itself be a field named `values` — which is a legal field handle. This edge case is not covered by a test; documenting it here as a potential fragility if a user ever names a field `values`.

## Process notes

- Order of operations was followed almost exactly. The only reordering was reading App.tsx before implementing EditorStateContext.tsx changes (which is not in the prescribed order but was necessary once the fourth file was identified).
- The `handoff-runtime-read` lesson was applied as instructed: the ifm-1-1 handoff was read first, confirming no structural shifts to the files this task targets.
- All three validation gates were run in sequence (`type-check` → `lint` → `test`) rather than all at once, which surfaced the ESLint warning separately from the type error, making each fix easier to attribute.
