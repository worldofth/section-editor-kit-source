agent_step: review
tool_friction:
  - pattern: "Wrong assumed path for field-type YAMLs"
    detail: "Initial `ls /data/projects/wp-component-editor/configs/field-types/` failed because the configs live under the plugin directory at `site/web/app/plugins/wp-component-editor/configs/field-types/`. Had to Glob/find the real path and retry."
    count: 1
  - pattern: "Large file Read exceeded token budget"
    detail: "Reading `project-plan.md` and `ConfigTransformer.php` in full exceeded the 10k-token Read limit; had to use offset/limit or Grep instead."
    count: 2
  - pattern: "Grep pattern interpretation"
    detail: "Regex `^## (Recommendation|Outcome|...)` returned nothing with default multiline off; switched to a simpler pattern to find phase review outcomes."
    count: 1
clean_runs:
  - "All Read calls against `.claude/specs/config-editor-v2/*` succeeded first time with the correct absolute paths."
  - "Grep completeness checks for `configs/meta` and `numberMin|selectMultiple|selectDisplay|selectSearchable` confirmed Phase 8 cleanup in one call each."
  - "Git log with --since bounded the commit window for the spec cleanly."
suggestions:
  - "For the full-spec-review template, include a preamble block listing canonical paths discovered during spec setup (e.g. `plugin_root: site/web/app/plugins/wp-component-editor`) so the reviewer does not have to re-discover filesystem layout. Addresses friction #1."
  - "Document in the full-spec-review template that large PHP/YAML files may exceed the 10k Read limit and recommend using Grep with narrow patterns instead of full Reads. Addresses friction #2."
