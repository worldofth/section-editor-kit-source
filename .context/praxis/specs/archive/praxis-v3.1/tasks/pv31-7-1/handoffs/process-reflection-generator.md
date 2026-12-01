```yaml
agent_step: generator
tool_friction:
  - pattern: "Edit string not found on first attempt"
    detail: "The Key Points section of the diagram used em-dashes (--) not unicode em-dashes (—), so the exact string match failed. Had to Read the file to inspect the actual characters before retrying Edit."
    count: 1
clean_runs:
  - "Reading context files in parallel (prompt, lessons index, progress index) worked first time with no surprises"
  - "Write for the human-decision template succeeded immediately — file path was clear from the task description"
  - "All diagram edits after the initial character mismatch resolved cleanly"
suggestions:
  - "For the Edit-fails-on-first-attempt friction: the diagram file's Key Points section uses '--' (double hyphen) not '—' (em-dash), but the bullet points above in the mermaid block use '—'. A small note in the diagram template about consistent dash style would prevent this."
```
