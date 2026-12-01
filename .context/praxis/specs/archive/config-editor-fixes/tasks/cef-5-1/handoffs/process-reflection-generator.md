```yaml
agent_step: generator
tool_friction:
  - pattern: "PHP file path miss on first attempt"
    detail: "Tried /data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/src/ConfigTransformer.php (wrong — no src/ in plugin), had to Glob includes/ to find the correct path at includes/ConfigTransformer.php."
    count: 1

  - pattern: "Bash rg --include flag not supported"
    detail: "Used `rg --include='*.tsx'` and `rg --type tsx` — both failed with unrecognized flag. Correct form is `--type ts` for both .ts and .tsx. Required a retry with corrected flag."
    count: 2

clean_runs:
  - "All Read calls for React source files (ChildrenField.tsx, ComponentList.tsx, AddComponentButton.tsx, ComponentSelectorModal.tsx, InsertionPoint.tsx, FieldTypesContext.tsx, sectionLists.ts, main.tsx) succeeded on first attempt — paths were correctly predicted from the src/components/ and src/lib/ structure."
  - "All parallel reads (tabs.yaml + children.yaml + sectionLists.ts) resolved cleanly."
  - "rg category search on YAML files worked first attempt using `--type yaml`."
  - "ConfigTransformer.php children section was located quickly once the correct path was known."

suggestions:
  - "The prompt lists the transformer path as `site/web/app/plugins/wp-component-editor/src/ConfigTransformer.php`. The actual path is `includes/ConfigTransformer.php`. The prompt loci reference should be corrected to eliminate the path-miss friction."
  - "The prompt should note that ripgrep's `--type` flag does not recognise `tsx` as a file type — use `--type ts` (which covers both .ts and .tsx) or use a glob pattern instead."
```
