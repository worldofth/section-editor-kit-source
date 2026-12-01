# Process Reflection — finder, premature-abstraction-and-overengineering, src-lib
# Audit: 2026-06-12-1

## Tool-call friction patterns

**LSP availability**: The LSP tool required one ToolSearch call (`select:LSP`) to load its schema before first use. No retry needed; it loaded on the first invocation and worked correctly throughout.

**LSP operation friction**: Zero failed LSP calls. All `findReferences` and `incomingCalls` calls returned results on the first attempt. Character offsets needed to point at the identifier, which required counting from the `export ` prefix — a minor mental step but no call failures.

**rg exclusion of migrations/**: The lib-migrations exclusion boundary required explicitly filtering results when using rg over src/. The pattern `| rg -v 'src/lib/migrations/'` was appended where needed. No tool failures from this, but it required attention on every rg call that could return migrations/ hits.

**Prior audit comparison**: Reading the previous audit's finder and verifier handoffs was the single most efficient step — it confirmed the candidate set was identical to yesterday's (zero source changes) and identified the `HistoryManager` interface finding that the previous finder had eliminated with incorrect reasoning (conflating factory test call-count with interface type usage count). The LSP then cleanly confirmed that the `HistoryManager` type has only 1 external importer (HistoryContext.tsx), establishing the interface-with-one-impl shape more precisely than the grep fallback could.

**False start on HistoryManager elimination**: The previous finder's table listed HistoryManager as "Eliminated — 2 external imports (HistoryContext.tsx, test)." The test file imports `createHistoryManager`, not the `HistoryManager` type. The LSP `findReferences` result (`Found 5 references across 2 files`) and checking the test's actual import line confirmed the table entry was imprecise. This resulted in adding finding #5, which the verifier should assess.

**No failed Read or Edit calls**: All file reads succeeded on the first attempt. No retries required.

## What went smoothly

- LSP `findReferences` gave definitive one-call answers for all major candidates; no multi-step grep loops needed for usage counting.
- LSP `incomingCalls` on `createQueryClient` cleanly identified `bootstrap()` in `main.tsx` as the sole incoming call — more precise than the grep fallback from the prior run.
- The two-file prior-audit read (finder + verifier) fully substituted for a blank-slate candidate sweep and allowed the effort to focus on LSP evidence quality improvement rather than re-discovering candidates.
