agent_step: generator
iteration: 1
tool_friction:
  - pattern: "Context window exhaustion during implementation"
    detail: "The implementation was large enough (updating all ~28 field type cases in two methods plus adding legacy methods) that the conversation ran out of context mid-implementation. Had to resume from a summary, requiring re-reading the entire ConfigTransformer.php to verify state before writing handoff files."
    count: 1
  - pattern: "Multiple Read calls to understand data structure"
    detail: "The Section object architecture (handle=fieldType, values={...}) was not explicitly described in enough detail in the prompt. Had to read sectionsDataLayer.ts, Reconciliation.integration.test.tsx, and AdminPages.php to understand that: fields are stored under `content` key (not `fields`), the section handle IS the field type, and values are nested under `values` sub-key."
    count: 4
  - pattern: "Countries key mismatch discovered during YAML reading"
    detail: "The prompt's handle mapping table did not note that address/location countries repeater entries changed from {countryCode:'gb'} to {value:'gb'}. Discovered by reading address.yaml and location.yaml directly. Required checking both the new field-type YAMLs and the old content-type meta-config to ensure legacy path preserved old key."
    count: 1
clean_runs:
  - "Reading all field-type YAMLs in configs/field-types/ — Glob + Read worked cleanly to enumerate and verify handles for all types"
  - "buildTypeOptionsForConfig switch update — all 28 cases mapped cleanly from the reference table once the data structure was understood"
  - "unflattenTypeOptionsToEditor switch — mirrored the buildTypeOptionsForConfig changes cleanly with setEditorOpt/setEditorBoolOpt helpers"
  - "Legacy method additions — clear separation between new direct-handle path and old namespace-prefixed path"
suggestions:
  - "For tasks involving Section object architecture: the prompt should explicitly state the JSON shape of a Section as it appears in editorData — `{id: string, handle: string, values: Record<string, unknown>}` — and clarify that `content` (not `fields`) is the key in editorData for section configs. This would save 3-4 Read calls to secondary files."
  - "For handle mapping tables: include the repeater entry sub-key changes (e.g., countries entries changed from {countryCode} to {value}) so implementors don't have to diff old and new YAMLs to discover structural changes."
  - "For large PHP file updates (>500 lines changed): consider splitting into two tasks — one for editorToConfig direction, one for configToEditor direction — to avoid context exhaustion mid-implementation."

---

agent_step: generator
iteration: 2
tool_friction:
  - pattern: "Multi-read required for large PHP file"
    detail: "ConfigTransformer.php exceeds the 10000-token read limit. Required four separate Read calls with offset/limit to cover the full file. The prompt says 'read the full file' but the file is too large for a single Read."
    count: 4
clean_runs:
  - "All Edit calls succeeded on first attempt — files were already read before editing"
  - "Test run (make test) returned clean output on first attempt after fixes were applied"
  - "Evaluator result contained precise line numbers for both failing tests, making the fix straightforward without additional exploration"
suggestions:
  - "For large PHP files that exceed the read limit, the prompt could note the file size and suggest offset/limit ranges for the key sections rather than instructing 'read the full file'. This would save the generator from discovering the limit at runtime."
