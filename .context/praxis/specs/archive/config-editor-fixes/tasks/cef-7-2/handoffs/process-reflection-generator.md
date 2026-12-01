```yaml
agent_step: generator
tool_friction:
  - pattern: "Compound field sub-key discovery — field-type YAML mismatch"
    detail: "The prompt instructs to read field-type YAMLs (address.yaml, link.yaml, etc.) to confirm sub-key names. However, the `fields:` arrays in these YAMLs are editor configuration controls (label, handle, description, showWhenField, etc.) — not stored value sub-keys. The sub-keys (e.g. `formatted`, `lat`, `lng`, `placeId` for address) only exist in the React component TypeScript interfaces. Required reading AddressField.tsx, LinkField.tsx, MapField.tsx, LocationField.tsx, BlockPaddingField.tsx, DateRangeField.tsx, and RangeField.tsx to find the actual stored shapes."
    count: 7

  - pattern: "lint:config failure on `value:` key for hidden field"
    detail: "First lint:config run failed because the component.schema.json did not include `value` as an allowed property on hidden fields. The TypeScript type `BaseFieldConfig & { type: 'hidden' }` lacked `value?: string`. Required: Edit src/types/index.ts, run npm run generate:schema, then re-run lint:config. Two extra tool calls plus the schema regeneration step."
    count: 1

  - pattern: "Tabs flattening assumption verification required extra reads"
    detail: "Coverage checklist says 'Sage flattens [tabs] at render time.' Had to read wce-sections.blade.php and content-22.blade.php to confirm there is no PHP flattening — `$data` is the raw values map. Tabs inner fields are NOT flat; they're nested under `$data['tabsHandle']['tabHandle']['fieldHandle']`. If the prompt had stated the actual storage shape rather than the (incorrect) flattening claim, one fewer file read would have been needed."
    count: 1

  - pattern: "date-range and range dual storage shape mismatch with checklist"
    detail: "Coverage checklist says date-range is compound {start, end} and range dual is {min, max}. Reading the React components revealed both are comma-separated scalar strings. Had to verify by reading DateRangeField.tsx and RangeField.tsx. The Blade template was then written with scalar accessors and comments explaining the storage format."
    count: 2

clean_runs:
  - "All 7 context files from the prompt (audit, lessons, existing section YAMLs, existing Blade templates) were found on first Glob/Read attempt — no search needed."
  - "main.yaml registration pattern was immediately clear from reading the file — the sections list structure matched the coverage checklist description exactly."
  - "npm run build passed on first attempt — no Blade syntax errors."
  - "npm run lint:config:field-types passed on first attempt — no field-type YAML changes needed."
  - "The handoffs/ directory already existed — Write tool calls for result and reflection files succeeded without needing to create parent directories."

suggestions:
  - "For the compound-field sub-key discovery friction: update the prompt to say 'the field-type YAML files contain editor configuration controls, NOT stored sub-keys. Read the React field component source files (src/components/fields/AddressField.tsx, LinkField.tsx, MapField.tsx, LocationField.tsx, BlockPaddingField.tsx, DateRangeField.tsx, RangeField.tsx) to discover the actual stored data shapes.' This removes the misdirecting instruction and saves 7 extra file reads."
  - "For the lint:config failure on hidden `value`: add the TypeScript type fix and schema regeneration to the task prompt as an explicit step: 'The hidden field TypeScript type does not yet include value?: string — you must add it and run generate:schema before lint:config can pass on a YAML with value: on a hidden field.'"
  - "For the tabs flattening claim: correct the coverage checklist to say 'There is NO PHP-level flattening. Tabs inner fields are accessed as $data[tabsHandle][tabHandle][fieldHandle] in Blade.' The current claim ('Sage flattens the structure at render time') is incorrect and requires verification reads to disprove."
  - "For date-range and range dual storage shape: update coverage checklist to say 'date-range stores a comma-separated string YYYY-MM-DD,YYYY-MM-DD (scalar, not an object)' and 'range dual stores min,max as a comma-separated string (scalar, not an object)'. The current checklist implies compound object shapes for both, which requires source-level verification to correct."
```
