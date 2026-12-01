agent_step: generator
predecessor_reads:
  - task_id: "ifm-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing: quoted deviation history (multi-segment helpers, 11/11b split, iter-2 return-match fix for case 7d). Read via static context in predecessor-output.md — no direct handoff file read was needed."
tool_friction:
  - pattern: "Multi-rg chain short-circuits on early grep match"
    detail: "Ran multiple rg commands chained with && to verify the canonical-source pin sentence in both locations. The chain exit-code 1 from the second rg (which had no match yet) caused the whole chain to appear failed. Had to run each grep separately to diagnose — the first grep succeeded and the second grep revealed the sentence was split across two lines in the test file comment, causing the single-line pattern match to fail."
    count: 1
clean_runs:
  - "All six context files read in parallel on first attempt — no file-not-found errors."
  - "jq validation gates ran first-attempt and all passed (15 cases, canonical sentence, valid sentinels)."
  - "npm run test invocation succeeded on first attempt; 31 tests passed."
  - "readFileSync + JSON.parse import decision confirmed cleanly: single rg for resolveJsonModule + rg for 'with { type: json }' both returned definitive answers."
suggestions:
  - "The canonical-source pin sentence grep check in cross-source-parity-table.md targets a single-line match. The prompt example shows a two-line comment split. These are in tension: if a generator writes the sentence split across two comment lines, the evaluator's rg -F grep will fail. The prompt or static context should explicitly state that the comment must be a single line (not wrapped) so the rg -F confirmatory grep succeeds without multiline flags."
