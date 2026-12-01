# Process Reflection: finder-error-handling-theater — src-lib

audit: 2026-06-12-1
area: src-lib
category: error-handling-theater
agent: finder
date: 2026-06-12

## Tool-call Friction

**Ripgrep alternation regex failure**: The initial rg command used `"catch|\.catch\(|try\s*{"` as an alternation pattern. This triggered a regex parse error (`repetition quantifier expects a valid decimal` on the `{`) because the unescaped `{` in `try\s*{` is interpreted as the start of a repetition quantifier. Recovered by splitting into two rg calls — one for `catch` and one for `.catch(`. On reflection, the simpler approach (just searching for `catch`) is sufficient because `try` always appears with `catch` in error-handling patterns and `.catch(` in Promise chains would also contain `catch`. One extra call was needed; low friction.

**LSP tool schema load**: The LSP tool was not in the initial tool list and required a ToolSearch call (`select:LSP`) before first use. Expected from the prompt; no retry needed.

**Prior audit read**: Reading the prior audit's finder and verifier outputs for this category (2026-06-11-1) was useful for calibrating expectations and confirming source code is unchanged. No friction here — paths were straightforward.

## Candidate Set

The src/lib/migrations/ exclusion was clear from the dispatch parameters. The 13-file candidate set (after excluding migrations/ and test files) was compact. All files were read in a two-batch parallel read, completing without errors.

## LSP Effectiveness

LSP was effective for confirming caller counts (`incomingCalls`, `findReferences`) on the two catch-block candidates and the `reactive403Middleware` error-propagation analysis. Results were deterministic and returned quickly. No LSP calls failed.

The key finding from the LSP pass: `attachHeartbeatListener` has exactly 1 incoming call (confirmed by incomingCalls), and `reactive403Middleware` has 0 incoming calls (it is registered via `apiFetch.use()`, not called directly) — both confirm the catalog exclusions are well-scoped.

## Empty Result Confidence

The `findings: []` result is consistent with the prior audit's clean verdict and the verifier's spot-check confirmations. The LSP-backed re-sweep adds deterministic reference-count evidence that was absent from yesterday's text-search pass. The empty result is warranted and well-evidenced, not a null-finding anxiety suppression.
