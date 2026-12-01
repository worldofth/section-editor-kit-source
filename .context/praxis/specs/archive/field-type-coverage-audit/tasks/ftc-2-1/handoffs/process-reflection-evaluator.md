```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: ftc-2-1
    handoff: handoffs/generator-result-1.md
    notes: "Load-bearing for Phase X — section (c) is the structural map for the confirmatory rg -F audits."
tool_friction:
  - pattern: "Parallel phase-check batching requires forward-reading the prompt before issuing any tool calls"
    detail: "The evaluator prompt is long (~248 lines) and the phases reference each other (S6 references predecessor artefacts; X4 references X2 results; Q references S6). Reading the prompt in full before any tool calls was necessary to batch the parallel Bash commands efficiently. First Bash batch (file existence + git status + H2 count) could not be issued until the full prompt was read."
    count: 1
  - pattern: "rg -F hit-count discrepancy between handoff claim and actual count (Rule 2)"
    detail: "Generator handoff claimed '2 hits' for Rule 2's rg -F check. Actual rg -F with lowercase 'the malformed-YAML...' returned 1 hit (mermaid node only). The Step 8 prose uses 'The' with capital T at sentence start. Had to re-read the deliverable at line 189 to confirm the prose was present but case-mismatched the search string. The X3 threshold of ≥1 was met; no iteration required. Extra read was needed to rule out a false alarm."
    count: 1
clean_runs:
  - "All rg -F identifier audits ran cleanly on first attempt — the mermaid block uses HTML-entity escapes (&lt;, &gt;) for angle brackets in node labels, which means the actual identifier strings (EAGER_FIELD_COMPONENTS, FIELD_GROUPS, etc.) are unescaped and rg -F hits them without needing special quoting."
  - "git status --short, ls predecessor-artefact checks, and rg column-name checks all executed correctly on first attempt."
  - "Lessons index rg -F lookup confirmed all four lesson IDs in a single batched call."
suggestions:
  - "The evaluator prompt (X3) could note that the Rule 2 verbatim string begins with lowercase 'the' — so rg -F will miss the prose occurrence if it is sentence-initial (capital T). Prompt could add: 'Note: the prose at Step 8 line 189 begins with capital T; the mermaid node (b) uses lowercase t. The rg -F check anchors to the lowercase form and will return 1 hit from the mermaid node; 2 hits is not achievable with -F unless the prose starts mid-sentence.'"
```
