```yaml
agent_step: generator
tool_friction:
  - pattern: "Large method body deletion required multiple Read+Edit cycles"
    detail: "Trying to delete `unflattenTypeOptionsToEditorLegacy` (250+ lines) via a single Edit failed on first attempt because the method body contained repeated string patterns. Had to read the exact content first, then accidentally introduced a stub method name that required an additional fix cycle."
    count: 3
  - pattern: "ConfigTransformer file too large for single Read"
    detail: "The file exceeded the 10,000 token limit so had to use offset+limit parameters to read specific sections. Required multiple reads to understand the full structure before editing."
    count: 4
clean_runs:
  - "AdminPages.php edits for new buildAvailableSectionsJson and renderEditorPage changes worked first time"
  - "ContentTypeEditor.tsx and ContentTypeEditor.test.tsx written cleanly on first pass"
  - "main.tsx bootstrapping changes worked first time"
  - "All ConfigTransformerTest.php additions applied cleanly"
  - "AdminPagesTest.php test updates (replacing old content-type tests) worked without retry"
suggestions:
  - "For large PHP method deletion tasks, the prompt could suggest using Bash with sed/awk — but given the grep-aliased shell constraint, suggest adding a note that Edit on large unique blocks requires reading the exact content first to match character for character."
  - "Prompts that involve removing dead code should explicitly state the scope — e.g. 'remove the following methods: X, Y, Z' — rather than leaving the agent to discover dead code organically. Discovery adds Read cycles."
```
