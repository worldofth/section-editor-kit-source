```yaml
agent_step: generator
tool_friction:
  - pattern: "Source convention ambiguity required reading multiple select fields"
    detail: "The prompt cited fontSize as the target but the fix needed to account for all select fields in showcase.yaml (visibleRegions, featuredItems, fontSize). Reading only the fontSize block would have missed that featuredItems has a different key order. Had to read lines 69-136 of showcase.yaml to see the full picture before deciding on the output order."
    count: 1
clean_runs:
  - "Read of ConfigTransformer.php at the audit line numbers (338-400) found the case 'select' immediately — no offset hunting needed"
  - "Edit to reorder the case 'select' block applied cleanly on first attempt"
  - "PHP test run (make test) completed in ~1s with 320/320 pass — no retries"
  - "rg cross-cutting grep for buildTypeOptionsForConfig and stripIds returned clear, unambiguous results first try"
suggestions:
  - "For ordering-fix tasks, the prompt could note which OTHER fixtures in showcase.yaml also use the same field type — this would save a read of the surrounding context to understand the full set of affected fields and whether the prescribed ordering will cause one-time drift for those fixtures."
```
