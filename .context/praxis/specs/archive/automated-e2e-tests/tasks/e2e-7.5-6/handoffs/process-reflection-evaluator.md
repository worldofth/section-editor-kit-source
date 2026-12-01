# Process Reflection — e2e-7.5-6 Evaluator (Iteration 1)

## Tool-call friction patterns

### Deliverable-verdict reality-check parsing

The verdict block's fenced-code shape made the catch verdict immediately parseable: `Verdict: MISSED (structural gap C3 — see Findings)`. The comparison-to-e2e-7-2 block within the same fenced region was well-structured. Friction: the Verdict block only cites C3, but C4 is surfaced in a non-standard top-level section later in the document. A reader scanning the Verdict block alone would not see C4 mentioned. Recognising this required reading the full deliverable, not just the Verdict block and Findings section.

### Spec.md row-level diff inspection

The `git diff .context/praxis/specs/automated-e2e-tests/spec.md` output was a single-line diff (the full A10 table row changed). The line is very long; reading it required careful attention to distinguish old from new in the diff's `-`/`+` prefix lines. Parsing the specific field changes (Status, Validated When, Validation Method, Outcome) from a table row diff is mechanically tedious — the evaluator template's instruction to read "Validated When" and "Status" separately from the diff would benefit from a `rg -F "| A10 |" spec.md` call to see the current value directly rather than inferring it from the diff's `+` line.

### Dispatch log catch-chain identification

Not applicable for a MISSED verdict: no failing assertion to identify. The per-chain × environment grid in the Verdict block made the NONE catch chain unambiguous. The verification approach shifted from "find the failing assertion" to "verify the C3 code analysis is correct" — which required reading `src/lib/sectionsDataLayer.ts` and `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` directly rather than parsing dispatch logs.

### C4 mechanism verification

The generator's C4 claim ("globalSetup pre-builds bundles") required reading `global-setup.ts` in full to verify. This was a single Read call but required reading approximately 180 lines to confirm the absence of any build step. The absence-of-evidence pattern (proving something does NOT happen) is more expensive than presence-of-evidence. Confirming the bundle is a pre-existing artifact required a secondary check (`ls site/web/app/plugins/wp-component-editor/dist/assets/`) to verify the bundle directory exists and checking `.gitignore` to confirm `dist` is untracked. Three tool calls for one finding.

### Re-verification dispatch timing

The two browser dispatches (free and premium, sequentially) each took ~15–18s wall-clock. The prompt-to-result latency was dominated by Docker container force-recreates in globalSetup/globalTeardown. No friction in the dispatch itself; the tee-to-file pattern worked cleanly.

### Free baseline skip-count discrepancy

Identifying the skip-count discrepancy (deliverable says 1 skipped for baseline; evaluator run shows 2 skipped) required comparing three data sources: the deliverable's Step 0 claim, the deliverable's Step 3 (regressed) claim (2 skipped), and the evaluator's own dispatch output. The discrepancy was only visible because the regressed-tree count (2 skipped) in the deliverable contradicted the baseline claim (1 skipped). A deliverable that consistently reported 1 skipped throughout — including the regressed dispatch — would have been harder to catch. The internal inconsistency within the deliverable was the signal.
