```yaml
agent_step: generator
tool_friction:
  - pattern: "Schema file too large to read whole"
    detail: "component.schema.json exceeded the 10000-token Read limit. Had to use a Python Bash command to extract the relevant definitions instead of using the Read tool directly."
    count: 1
clean_runs:
  - "AdminPages.php Edit calls succeeded first attempt — the TODO comment provided a clear anchor string making replacement unambiguous."
  - "YAML file Write succeeded first attempt — no syntax errors on parse validation."
  - "Python schema extraction via Bash produced all required property info in a single call, covering all 27 FieldOptions types."
suggestions:
  - "For schema-heavy tasks, suggest using a Bash+Python snippet to extract relevant schema sections rather than attempting to Read the full JSON schema file — this avoids the token limit error."
```
