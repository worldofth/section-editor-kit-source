```yaml
agent_step: evaluator

tool_friction:
  - pattern: "Compound field sub-key verification required multi-step source read"
    detail: >
      To verify the Blade template's compound field accessors (address, link,
      block-padding), reading address.yaml alone was insufficient because the
      field-type YAML contains editor-control definitions, not stored sub-keys.
      Had to read AddressField.tsx to find the AddressData interface, then
      LinkField.tsx for LinkData, then src/types/index.ts for BlockPaddingEntry.
      Three separate Read calls were needed to confirm three compound field shapes.
      The generator's handoff correctly warned about this (field-type YAMLs hold
      editor controls, not storage shapes), but the evaluator still had to
      independently confirm each accessor.
    count: 3

  - pattern: "showcase.yaml value: key disambiguation"
    detail: >
      To confirm showcase.yaml's sectionId field still has no top-level `value:`
      key (as required for out-of-scope discipline), running
      `rg -F 'value:' showcase.yaml` returned ~80 lines of option value
      declarations (option values within fields). Had to visually scan the output
      to confirm none of these was a top-level `value:` on the sectionId field
      definition. A more targeted search (rg around the sectionId handle context)
      would have been more efficient.
    count: 1

clean_runs:
  - "All three mechanical checks (lint-config, lint-config-field-types, build) ran cleanly on first attempt with zero retry."
  - "git diff on the three out-of-scope files showed concise, easily parsed diffs — scope violation was immediately evident."
  - "git status output was unambiguous — all modified and new files were listed with clear paths; scope-containment assessment was straightforward."
  - "main.yaml read confirmed kitchen-sink registration at exactly the expected location (content sections field under content_tab tab)."
  - "Tabs __kind discriminator existence confirmed with a single rg call against TabsField.tsx."

suggestions:
  - >
    For the compound-sub-key verification step: the evaluator prompt could note
    that field-type YAML `fields:` arrays contain editor controls, not stored
    sub-keys, and direct the evaluator to read the React field component's
    primary interface (e.g., `AddressData`, `LinkData`) from the source file
    rather than the YAML. This would save the intermediate discovery step of
    "field-type YAML has editor controls, not storage keys."
  - >
    For out-of-scope showcase checks involving `value:` disambiguation: recommend
    `rg -A 5 'handle: sectionId' showcase.yaml` over `rg -F 'value:' showcase.yaml`
    to get targeted context around the specific field handle rather than all
    option-value declarations in the file.
```
