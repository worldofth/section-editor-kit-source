```yaml
agent_step: generator
tool_friction:
  - pattern: "Meta-config handle-to-options-key mapping required full pass of section.yaml"
    detail: "section.yaml is 1063 lines. Reading it in full was necessary to build the complete type-specific handle map (numberMin→options.min, etc.). No friction with the tool itself, but the mental model required holding the full mapping while writing the transformer."
    count: 1
  - pattern: "Tab/repeater nested fields limitation required test revision"
    detail: "Initially wrote tests for tabs with full nested fields (tab entries containing their own fields arrays). Then realised the meta-config's tabsFields sub-repeater only models {label, handle, type, description} — no nested fields repeater. Had to revise three tests and add explanatory comments."
    count: 1
clean_runs:
  - "Reading all context files in parallel (section.yaml, ConfigFormHandler.php, ConfigFileManager.php, showcase.yaml, hero.yaml, cta.yaml, src/types/index.ts, RepeaterField.tsx) worked first time without retries."
  - "Writing ConfigTransformer.php in one shot — the handle→property mapping is mechanical once the meta-config structure is understood."
  - "Edit calls for ConfigFormHandler.php and AdminPages.php wiring were clean — no mismatches."
suggestions:
  - "The tabs/repeater nested fields limitation is a significant authoring gap. The prompt should note explicitly: 'the meta-config tabsFields and repeaterFields sub-repeaters only support flat {label, handle, type, description} entries — nested tab/repeater content cannot be round-tripped.' This prevents the test revision loop."
  - "The prompt says 'Tabs containing fields arrays … round-trip must preserve the full nested structure' — but the meta-config can't represent this. Adding a note about this constraint would prevent generators from writing tests that must then be revised."
```
