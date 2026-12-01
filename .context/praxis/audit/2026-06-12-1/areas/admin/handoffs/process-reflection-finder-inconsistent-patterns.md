# Process Reflection — finder: inconsistent-patterns (area: admin)

**Audit run:** 2026-06-12-1
**Phase:** 3 (finder)
**Category:** inconsistent-patterns

---

## Tool-call friction

**rg regex parse error on `.then(`:** The pre-filter command in the catalogue entry uses `rg -n '\.then(' src/` — the unclosed parenthesis triggers ripgrep's regex parser with "unclosed group". Required one retry using `\.then\(` (escaped closing paren). Low friction — one retry.

**LSP ToolSearch required:** LSP was not pre-loaded; one `ToolSearch select:LSP` call was needed before any LSP operations. Expected overhead per the template.

**Read with `line` parameter rejected:** Attempted `Read` with an `offset` alias of `line`; that parameter is not supported. No content was lost — the file had already been fully read. Zero impact.

**No other retries or discovery loops.** All rg commands, LSP calls, and file reads succeeded on the first attempt after the above corrections.

---

## Candidate set size

The pre-filter returned a moderate candidate set (8 try/catch sites, 7 `.then()` sites, ~15 `await` sites in source files). Grouping by equivalent context reduced the judgment pass to three groups, only one of which produced a finding. The null result for naming-convention sites (empty pre-filter output) was clean.

---

## LSP utility

LSP was available and used successfully. `workspaceSymbol 'wp'` located all `declare const wp` sites efficiently (faster than a second rg pass). `findReferences` confirmed each `wp` declaration is file-local — no cross-file sharing — which strengthened the finding's evidence. LSP added value for this category.

---

## Judgment notes

The async-flow split (`.then()/.catch()` in effects vs `async/await` in event handlers) initially appeared to be a finding candidate. Reading ±10 lines of context around each site revealed it is a documented, consistent design choice tracking the `react-hooks/set-state-in-effect` constraint — `MassMigrationPreviewDialog.tsx:132` explicitly names this. Correctly excluded per `## Do NOT flag` (different concern, not equivalent context).

The raw `fetch()` in `MassMigrationPreviewDialog.tsx` was also an initial candidate. The file header's explanation (custom WP rewrite rule outside `/wp-json/`) is a legitimate structural difference. Excluded per `## Do NOT flag`.

One finding produced: low-severity `wp.apiFetch` declaration shape divergence.
