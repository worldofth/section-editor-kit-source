# Process Reflection — sba-1-review RE-REVIEW (iteration 2)

Tool-call friction only. (First review's reflection preserved at `process-reflection-review.md`.)

## Friction

- **`rg -o` includes filenames by default; `-N` suppresses line numbers, not filenames.** My first two enumeration passes (`rg -oiN 'wce…'`) returned `path:token` pairs, defeating the `sort -u` distinct-token intent and blowing past the output cap (55KB) twice. The correct flag is `-I` / `--no-filename`. The third pass (`rg -oiI …`) produced the clean distinct-token list. One wasted round-trip per stratum. Worth noting in any template prescribing the enumerate-then-reconcile sweep — the canonical command should be `rg -oiI '<stem>[a-zA-Z_-]*' | tr A-Z a-z | sort -u`, with `-I` explicit.
- **Large enumeration output routed to a persisted file** rather than inline; fine, but I had to re-run with shaping to get a scannable distinct list, then again with `-I`. Batching the shaping into the first command avoids the re-runs.

## Effective

- **Reconciling the distinct-token list by eye against a ledger I had fully read** was fast and caught the three residuals directly — the enumeration is genuinely cheap (one sweep per stratum), exactly as the new lesson claims.
- **Spot-verifying the highest-risk new rows against live source** (`wce_gs_*`, `wce_preview_*`, `wcepro-usage-rebuild`, `wpce-premium`) in a single batched `rg` reproduced the cited lines exactly with no iteration — the ledger's location samples are accurate and re-checkable.
- **`rg -c` per assigned_task** gave the row-count reconcile (88/26/3=117) in one call.
