# Process Reflection — finder-dead-code (src-hooks)

**Audit run:** 2026-06-12-1
**Area:** src-hooks
**Category:** dead-code
**Agent:** finder (Phase 3)

---

## Tool-call friction

**LSP availability:** The LSP tool was available and usable immediately after loading via ToolSearch. No retries or failures. Character positions required one lookup pass per symbol (reading the file first, then targeting the identifier column) — this is expected protocol overhead, not friction.

**rg truncation artefact:** Two `rg -F` calls returned visually truncated symbol names in the shell output (e.g., `export const n = 'wce'` instead of `export const WCE_QUERY_NAMESPACE = 'wce'`). This appears to be a terminal rendering or pager truncation, not an actual file mutation — the Read tool showed the full name, and the LSP confirmed the correct symbol. No retry was needed; the artefact was noted and resolved by cross-referencing with the Read output.

**Text-count supplementary pass:** The initial cheap text-count pass used a `for` loop over all exported symbol names in a single Bash call. This worked without friction but is susceptible to false negatives for symbols with common substrings (e.g., `MenuResult` matching partial occurrences in comments). The LSP `findReferences` pass was the authoritative step; the text count served only as a first filter to prioritise which symbols to check semantically.

**Extended candidate set:** The dispatch note warned about test-only usage for the wpi-migrated hooks. This prompted a supplementary LSP sweep on symbols that scored > 2 in the text count (not just the ≤ 2 initial candidates). The sweep required reading the test file for usePostSearch to confirm it does not import UsePostSearchOptions (only usePostSearch), and checking PostObjectField.tsx / LinkField.tsx imports to confirm PostSearchResult is not used in production. These were additional Read calls beyond the catalogue's pre-filter prescription, but were warranted by the dispatch context note.

**No failed Bash calls, no retries, no CLI discovery loops.** The tsc pre-filter ran cleanly on the first attempt.

---

## Deviations from catalogue pre-filter

The catalogue pre-filter prescribes narrowing by ≤ 2 text occurrences, then LSP confirmation. This pass extended the LSP check to symbols with > 2 occurrences where the dispatch note indicated test-only usage risk (GlobalSectionRef, collectFromValues, collectFromSections, PostSearchResult, MenuResult, UserSearchResult, TermSearchResult, UsePreviewOptions, RegisteredShortcode). This deviation was additive — it expanded the candidate set rather than reducing it, and is consistent with the catalogue's instruction to apply `findReferences` for any symbol whose judgment turns on caller/importer counts.
