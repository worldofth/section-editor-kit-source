# Process Reflection — Finder: error-handling-theater, src-hooks

**Audit run:** 2026-06-12-1
**Area:** src-hooks
**Category:** error-handling-theater

---

## Tool-Call Friction

**rg glob syntax error on first attempt.** The initial `rg` call used `--type tsx` which is not a valid ripgrep file type, producing exit code 2. Switched to `-g '*.tsx'` (explicit glob). No information was lost; the retry was immediate.

**Empty rg results on second attempt.** A follow-up `rg` call with quoted alternation (`useOEmbedPreview\|usePostSearch\|...`) failed to match anything when run without `-r` (recursive flag was present but search returned nothing). Cause was likely a shell escaping issue with the `\|` alternation combined with the `--type` approach. Resolved by switching to `rg -rn` with explicit patterns, then later to per-hook `rg` calls and LSP `findReferences`.

**LSP was the primary evidence mechanism and was reliable.** `findReferences` on each hook's export function yielded precise caller lists (file:line). No LSP call failed or returned empty unexpectedly. LSP was critical for confirming that `ShortcodeField.tsx` drops `error`, that `ButtonGroupField.tsx` and `ColorField.tsx` drop `loading`+`error`, and that `MenuField.tsx`, `PostObjectField.tsx`, `UserField.tsx`, `TaxonomyField.tsx`, and `LinkField.tsx` correctly forward the error to their UI.

**Caller files outside area boundary.** Several findings required reading `src/components/fields/*.tsx` to establish secondary impact (caller drops the hook's error return). These reads were necessary for judgment under step 3 of the prompt fragment and for populating `evidence.references`. This adds some cross-boundary reading; however, the finding sites themselves are in `src/hooks/` and the caller evidence is cited without making in-area findings about out-of-area code.

**No CLI discovery loops.** All needed files were found on first attempt. File inventory confirmed the exact hook file list.

---

## Judgment Notes

**`useGlobalSectionOrphanReconciliation.ts:234` exclusion.** The `.catch(() => {})` was the most prominent initial candidate. After reading the inline comment ("best-effort", "silently ignored") and the "Do NOT flag" list, this was correctly excluded: the exclusion requires the promise to be "explicitly documented as fire-and-forget side effects where failure is intentionally tolerated" — the comment meets this bar. Noted as an out-of-scope observation for the no-console-warn gap rather than forcing it into a finding.

**`PreviewPanel.tsx:162` message-loss.** The `usePreview` hook returns `{ status, error }` and App.tsx drops `error`. PreviewPanel shows "Preview update failed" without the actual error message. This is a real diagnostic loss but the primary culprit is in `src/App.tsx` and `src/components/PreviewPanel.tsx`, both outside the area boundary. Recorded as an out-of-scope observation.

**Four-hook body-parse divergence (Finding 3).** The `.catch(() => ({}))` pattern in the four hooks is not theater on the main error path (the error IS thrown), but the body-parse failure diagnostic is silently lost. `useRegisteredShortcodes`'s `console.warn` variant shows the intended pattern. Classified as `low` because the main error propagation is intact; only a secondary diagnostic is dropped.
