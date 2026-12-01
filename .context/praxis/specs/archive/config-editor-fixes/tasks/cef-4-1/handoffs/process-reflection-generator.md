agent_step: generator
tool_friction:
  - pattern: "Edit failed due to Unicode characters in old_string"
    detail: "children.yaml uses Unicode box-drawing characters in section comments. First Edit attempt used exact comment text but the string was not found — required reading the file's raw bytes (cat -A) to discover the mismatch, then using a shorter unique anchor string."
    count: 1
  - pattern: "Deep architectural tracing required before understanding reconciliation path"
    detail: "Understanding why childrenSections ended up in lostValues required tracing through AdminPages.php → sectionLists → resolveSections → reconcileFields. Multiple Read calls on AdminPages.php, sectionLists.ts, ChildrenField.tsx, and types/index.ts were needed before the full picture emerged. The prompt did not anticipate this third-level fix (children.yaml childrenSections field addition)."
    count: 1
clean_runs:
  - "PHP tests (make test) ran cleanly on first attempt after each edit and all passed."
  - "npm run build, type-check, lint, lint:config, lint:config:field-types all passed first try with no issues."
  - "All Grep/Glob searches for reconcile*, childrenSections, and resolveSections found target files on first attempt."
  - "sectionsDataLayer.ts Edit succeeded first try — unique context string matched unambiguously."
  - "ConfigTransformer.php both load and save path Edits succeeded first try."
suggestions:
  - "The prompt describes three fix parts (load path, save path, reconciliation) but misses a fourth: childrenSections must be declared in children.yaml so reconciliation preserves it in values rather than lostValues. Add an explicit note: 'verify that every key the PHP transformer reads from $entry[values] is declared as a field in the corresponding field-type YAML so it survives reconciliation'."
  - "When editing YAML files with Unicode box-drawing comments (── section headers), suggest using the line content after the comment (e.g. the first field label line) as the old_string anchor instead of the comment line itself."
