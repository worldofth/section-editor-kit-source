# Process Reflection — Finder: dead-code, src-lib area
## Audit: 2026-06-12-1 | Date: 2026-06-12

### Tool-call friction patterns

**rg output compression:** The first few `rg` searches for symbol names like `COMPOUND_OBJECT_TYPES` and `COMPOUND_ARRAY_TYPES` returned results where the symbol names appeared as single-character `n` in the output (e.g., `export const n = new Set`). This was terminal color-code interference in the bash output display — the actual file content is correct. Subsequent targeted `rg -F` (literal) searches and direct `Read` tool calls confirmed the real symbol names. No retry loops were needed; the Read tool resolved the ambiguity in one call.

**LSP character positions:** The LSP `findReferences` operation requires the character to point at the symbol's identifier. For `MULTI_VALUE_ARRAY_TYPES` at `sectionsDataLayer.ts:43`, the `export const ` prefix is 13 characters, so character 14 (1-based). For `HistoryState` at `historyManager.ts:20`, `export interface ` is 17 characters, so character 18. Both worked on first attempt.

**`rg` grep alias:** Following project instructions, `rg` was used throughout. The project CLAUDE.md notes that `grep` is aliased to `rp` in zsh config and plain grep invocations fail — no grep calls were attempted.

**ResolveResponseEntry / ResolveResponseMissing false-file matches:** The rg count pass for `ResolveResponseEntry` returned count=2, triggering LSP verification. The findReferences result (2 references, both in same file — declaration + type alias line 11) confirmed the dead export status. A secondary rg -F across the full project returned 1 file only (globalSectionsApi.ts), confirming no test or other file imports these types. Total call count for this candidate: 2 rg calls + 1 LSP call.

**tsc --noUnusedLocals:** The command ran cleanly with no output, confirming no unused local variables or parameters in the project. Single invocation, no friction.

**No retries required** for any LSP call. The LSP server was immediately responsive and returned deterministic results on first attempt for all four candidate symbols.

### Candidate set size

52 exported symbols enumerated by the pre-filter. Text-count narrowing reduced the LSP-verification candidate set to 4 symbols. All 4 were confirmed dead by LSP. The pre-filter + text-count approach was efficient — no false positives reached the LSP stage.

### Scope discipline

`src/lib/migrations/` was excluded throughout. No reads of files in that path occurred.
