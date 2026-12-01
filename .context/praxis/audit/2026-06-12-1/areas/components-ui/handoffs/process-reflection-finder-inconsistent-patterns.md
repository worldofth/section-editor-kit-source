# Process Reflection: Finder — inconsistent-patterns, components-ui

audit: 2026-06-12-1
area: components-ui
category: inconsistent-patterns
agent: finder

## Tool-call Friction

**rg regex parse error on `.then(`:** The first attempt to run the `.then(` pre-filter used the literal string `'.then('` as the rg pattern, which caused a regex parse error ("unclosed group"). Fixed by escaping: `'\.then\('`. One retry required.

**rg `-L` flag misbehaviour:** An attempt to use `rg -L` (files without matches) to enumerate tsx files that do not include `import * as React` produced unexpected output (it printed matching lines rather than non-matching filenames). Fell back to a shell loop over the file list with `rg -q` per file. This discovered `skeleton.tsx` and `sonner.tsx` correctly in one pass.

**rg `--include` flag rejection:** One bash command used `--include='*.tsx'` (grep-style), which rg rejected ("unrecognized flag"). Corrected to rg's `-g '*.tsx'` glob syntax on retry.

**LSP on type annotation sites:** Attempted `findReferences` on `React.ComponentProps` at the usage site in `skeleton.tsx` to establish the React import omission evidence, but the operation target was a type annotation position, not a referable declaration. Noted this in the findings and used the rg cross-check as the deterministic evidence instead.

## Pre-filter Behaviour

The three primary pre-filter commands all returned zero candidates for this area. This matches the 2026-06-11-1 result exactly. The area's shadcn-primitive character makes it structurally unlikely to surface error-handling or async-flow inconsistencies. The supplementary scans (export style, import quoting, React namespace import) were the productive signal path.

## No False Starts

The candidate set from yesterday's audit was consulted before any judgment pass, which eliminated the risk of re-discovering already-documented findings and provided a calibrated baseline. All three findings are confirmed re-observations of 2026-06-11-1 findings with no source code changes between runs.

## LSP Usability

The LSP server was available and functional. `findReferences` on the `Toaster` export in `sonner.tsx` (line 6, character 17) returned 6 references across 3 files in one call. The server was not needed for findings 2 and 3 (import style divergences that are purely syntactic; no symbol resolution required).
