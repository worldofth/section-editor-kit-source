# Process Reflection — Finder: error-handling-theater (admin)

**Audit:** 2026-06-12-1  
**Area:** admin  
**Category:** error-handling-theater  
**Date:** 2026-06-12

---

## Tool-call friction patterns

**LSP: one position-boundary error.**  
`findReferences` at `MassMigrationPage.tsx:209:9` failed with a TypeScript server "Debug Failure. False expression" in `computePositionOfLineAndCharacter`. The error is a known edge case in the TypeScript language server when the requested character offset falls at a line boundary. Recovery was immediate — retrying at character 11 on line 208 (the `lastIndexed` identifier) succeeded. No retry loop required; one fallback call resolved it.

**LSP: documentSymbol as catch-body confirmation.**  
The standard approach for confirming an empty catch body was `hover` on the catch keyword — this returned "No hover information available" for catch blocks, as expected (catch is not a hoverable symbol). The correct approach was `documentSymbol`, which lists all named symbols including nested catch() callbacks. Empty catch bodies appear as `catch() callback` entries with no child symbols in the tree; occupied catch bodies show named variables, property accesses, or function calls as children. This technique worked cleanly for findings 1 and 2.

**LSP: findReferences at `.catch()` call sites.**  
Attempting `findReferences` on the `.catch` token itself at line 241 (the method call position) was not useful — it returned references to `Promise.catch` throughout the codebase. The correct approach was to call `documentSymbol` to locate the catch() callback's position in the symbol tree and then confirm its body contents.

**No failed Read calls.**  
All 12 source files in `src/admin/` were read successfully in three batches (3+2, 3, 2+2). No retries required.

**No Bash failures.**  
`rg` searches against the baseline outputs returned expected results (empty for lint/type-check since the baseline is clean). Directory creation for `areas/admin/handoffs/` was a single `mkdir -p` call with no issues.

**No candidate discovery loops.**  
The catalogue's `none` pre-filter meant there was no mechanical filtering step to debug. The judgment pass was a direct linear read of all 12 files. The 4 findings were identified on the first pass; no re-reads were needed to confirm candidate status.

---

## Category-specific notes

The `error-handling-theater` category is well-suited to direct file reading for this area. The mass-migration island is the densest surface, with 5 `wp.apiFetch` call sites in `MassMigrationPage.tsx` alone plus 3 per-row call sites in `MassMigrationPendingChangeList.tsx`. Most handlers are correctly wired; the two silent swallows in `MassMigrationPage.tsx` stand out against the otherwise consistent error-dispatch pattern.

The `Do NOT flag` list was applied cleanly. The trickiest exclusion was `RowActions.tsx:94` — the `.catch(() => ({ message: 'Unknown error' }))` on `response.json()` — which is a chained rescue inside a non-2xx handler that ultimately calls `window.alert`. The error is surfaced (non-silently), even if the server's JSON error body is lost on parse failure. Excluding it from findings was the correct call per the catalogue's "swallowed = caller receives no indication an error occurred" definition.
