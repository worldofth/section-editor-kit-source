```yaml
agent_step: verifier
predecessor_reads:
  - task_id: "components-fields-inconsistent-patterns-finder"
    handoff: "handoffs/finder-inconsistent-patterns.md"
    notes: "Primary input — read in full before any source-file examination per template Step 1"
tool_friction:
  - pattern: "rg regex parse error on unescaped parentheses"
    detail: "First attempt to re-run the .then() pre-filter used the finder's command verbatim (rg -n '\\.then\\(' ...) but shell expansion caused rg to receive an unclosed group regex error. Required switching to rg -F for literal-string matching."
    count: 1
clean_runs:
  - "Read of GlobalSectionField.tsx lines 25-84 confirmed all cited code (declare const wp at line 30, .then() at line 68, .catch() at line 73) on first attempt."
  - "Read of ChildrenField.tsx and TabsField.tsx confirmed fieldId usage at cited lines on first attempt."
  - "rg for 'declare const wp' in area returned exactly one result matching the finder's claim on first attempt."
  - "rg for 'const (inputId|fieldId)' in area returned complete grouped output confirming finding 2 counts on first attempt."
  - "ls of src/hooks/ and rg for hook imports in peer field files confirmed all five referenced hooks exist and are actively imported on first attempt."
suggestions:
  - "Finder commands that embed regex metacharacters (parentheses, dots) should use rg -F to avoid ambiguity when a verifier re-runs them verbatim. A note in the category pre-filter section recommending rg -F for .then() would prevent this friction."
```
