# Process Reflection — Finder, inconsistent-patterns
# Area: components-fields
# Audit: 2026-06-12-1

## Tool-call friction

**No significant friction.** All tool calls succeeded on first attempt.

- Pre-filter rg commands ran cleanly. One false-positive pattern noted: `rg -n 'try \{'` matched two JSX string-literal lines in RepeaterField.tsx (`Entry {index + 1}`) — the `{` in the JSX literal triggered the pattern. This is the same false-positive as in yesterday's audit; it is easy to exclude by inspection (the surrounding context makes clear it is a JSX attribute, not a try-block opener).

- `rg -n -F '.then(' ... | rg -v 'lazy('` was attempted as a single pipeline but failed because `lazy(` contains a regex metacharacter and the second `rg` call was not given `-F`. Adjusted to run `rg -n -F '.then('` on the target file directly, which was sufficient to confirm the GlobalSectionField finding.

- LSP tool loaded via ToolSearch on first attempt, no retry needed.

- LSP `findReferences` calls on the five peer hook symbols (usePostSearch, useTermSearch, useUserSearch, useMenuList, useOEmbedPreview) returned precise file:line data confirming each hook is actively imported and called by exactly one field component — a stronger evidence form than the text-search reference list in yesterday's finder output.

- LSP `workspaceSymbol` for `wpApiFetch` confirmed the function is declared and used only inside GlobalSectionField.tsx (2 references in 1 file), with no external callers. This is cleaner evidence than the prior audit's text-search approach.

## Prior-audit re-establishment

Both findings from 2026-06-11-1 were re-established with fresh evidence rather than copied forward:
- `components-fields-inconsistent-patterns-1` (GlobalSectionField hook bypass): re-confirmed via live rg pre-filter + LSP findReferences on wpApiFetch + LSP findReferences on all five peer hooks.
- `components-fields-inconsistent-patterns-2` (fieldId vs inputId naming): re-confirmed via live rg pre-filter (counts: 35 inputId files, 2 fieldId files) + LSP findReferences on both divergent fieldId variables.

## No new findings surfaced by LSP

LSP evidence did not surface any candidates that yesterday's text-search pass missed within this area. The two findings from yesterday are the full finding set for this area/category pair.
