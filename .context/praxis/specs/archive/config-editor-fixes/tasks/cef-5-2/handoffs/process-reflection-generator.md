```yaml
agent_step: generator
tool_friction:
  - pattern: "Schema additionalProperties: false not anticipated"
    detail: "The prompt warned about lint-config schema possibly needing extension but didn't confirm it. Had to read component.schema.json to verify SectionConfig uses additionalProperties: false before knowing a schema edit was required. No friction with the Read call itself — just two reads instead of one."
    count: 1
  - pattern: "PHP test file too large to read in one call"
    detail: "AdminPagesTest.php exceeded 25000 tokens. Had to use offset/limit to read it in three chunks. The failing assertion (line 1166) was in the third chunk, discovered only after reading the whole file piecemeal."
    count: 3
clean_runs:
  - "All Edit calls succeeded first attempt — each target file was Read before editing."
  - "Grep for 'sections.*fieldTypes' in AdminPages.php found both change targets (lines 312, 337) immediately, confirmed replace_all was safe."
  - "Schema location (schemas/component.schema.json) found via Glob in one call."
  - "cef-5-1's integration notes file was complete and precise — no ambiguity about the recommended call sites or mechanism. Implementation followed it verbatim for Parts A, B, C."
suggestions:
  - "For tasks that touch AdminPagesTest.php, note in the prompt that the file exceeds 25K tokens and requires chunked reads. Suggest offset ranges for sections most likely to contain affected assertions (e.g., 'loadFieldTypes' tests live around offset 1025+)."
  - "The prompt could pre-confirm whether the JSON schema uses additionalProperties: false on SectionConfig, saving a read of the 4000+ line schema file just to verify that one property. A note like 'check component.schema.json — SectionConfig uses additionalProperties: false, so you must add hiddenFromPicker to the schema' would eliminate the exploratory read."
```
