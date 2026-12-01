```yaml
agent_step: evaluator
predecessor_reads:
  - task_id: "bcf-1-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "Primary read — generator's description of the SKILL's structure and lessons applied guided qualitative check priorities."
tool_friction:
  - pattern: "Bash rg returning no output for patterns that should match"
    detail: "Two Bash calls using rg with pipe-separated alternation patterns (e.g., 'synthesise-foundation|recovery' and 'rm -rf .context/brand|hand-write') returned no output in Bash, even though the content was clearly present when the file was subsequently Read directly. Switched to the Grep tool (ripgrep under the hood) which returned correct matches for the same patterns."
    count: 4
clean_runs:
  - "All rg -F and rg -n calls via Bash executed cleanly on first attempt when using simple literal or anchored patterns."
  - "All Read tool calls returned correct content on first attempt."
  - "All Grep tool calls (after switching from Bash rg for alternation patterns) returned correct results on first attempt."
suggestions:
  - "For the first friction pattern: the evaluator prompt could note that for alternation-pattern search (pipe-separated alternatives), the Grep tool is more reliable than Bash rg in this environment. Alternatively, instruct the evaluator to use Grep tool for all content searches and reserve Bash rg for the mechanical structural checks (anchored patterns, -F literals)."
```
