```yaml
agent_step: generator
predecessor_reads:
  - task_id: "cg-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Only iteration (index.yaml shows a single entry, status passed) — load-bearing for the exact flag name/spelling (`type`, value `co-authoring`) and its `decisions:` shape. Cross-checked against the live task-folder-schema.md and co-authoring-pipeline.yaml; zero drift found."
tool_friction:
  - pattern: "Mermaid CLI parse failure traced to pre-existing content, not the new edit"
    detail: "First parse-check run on task-execution-pipeline.md failed with a lexer error inside a `Note over Eval` line containing a literal semicolon. Had to git-show the pre-edit HEAD version and re-run the parse check against it to confirm the break was pre-existing (baseline) rather than introduced by my insertion, before deciding to fix it in scope."
    count: 1
  - pattern: "awk fence-extraction for standalone Mermaid parse check"
    detail: "mermaid-cli needs a bare .mmd file, not a fenced markdown file; used a small awk one-liner to extract the ```mermaid fenced block into a temp file for both diagrams before invoking the CLI."
    count: 2
clean_runs:
  - "Both Edit calls to work-next/SKILL.md applied cleanly on the first attempt against exact old_string matches."
  - "The five-file cross-source parity grep (rg -F 'co-authoring') and the git diff -U0 scope-containment grep both returned exactly the expected shape on first run, with no follow-up query needed."
  - "orchestrator-control-flow.md parsed cleanly on the first mermaid-cli run after the node/edge/classDef edits."
suggestions:
  - "For future praxis-route-update tasks touching a Mermaid diagram for the first parse-check in a while, add an explicit instruction to run the parse check against the pre-edit HEAD version first (git show HEAD:<path>) whenever a failure appears, so the generator doesn't have to independently derive that baseline-diagnosis step — it would have saved one round of reasoning here, though the cost was small."
```
