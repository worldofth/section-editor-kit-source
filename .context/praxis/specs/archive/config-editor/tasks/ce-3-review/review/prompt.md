# Phase Review: config-editor Phase 3

Review all changes made during Phase 3 (section meta-config) of the config-editor spec.

Follow the instructions in `.claude/templates/review/phase-review.md` with these parameters:

- `{{phase_number}}`: 3
- `{{spec_name}}`: config-editor
- `{{spec_path}}`: `.claude/specs/config-editor`
- `{{phase_title}}`: Section meta-config

Phase 3 includes a single implementation task: ce-3-1 (Author section meta-config YAML). This task creates the meta-config YAML file at `configs/meta/section.yaml` and wires it into `AdminPages::renderEditPage()`. The meta-config is a `PageTypeConfig` describing how to edit a `SectionConfig` using the existing React editor.

Key areas to pay attention to during review:

1. **Field type completeness**: The meta-config must cover all 32+ field types from `src/types/index.ts:39-60`. Cross-reference every value in the `FieldType` union against the meta-config's type select options. Missing types mean the config editor can't describe those field types.

2. **Type-specific option completeness**: Cross-reference each type's options against `site/web/app/plugins/wp-component-editor/schemas/component.schema.json`. Each `*FieldOptions` definition in the schema should have corresponding fields in the meta-config. Missing options mean developers can't configure those properties via the editor.

3. **showWhen correctness**: Every type-specific field must have `showWhen: { field: "type", value: "<correct-value>" }`. Verify the field handle references are correct (must reference a sibling at the same nesting level). Typos in showWhen conditions silently hide fields.

4. **Handle uniqueness**: All handles within the same nesting level must be unique. Type-specific handles should follow the `{typeName}{PropertyName}` convention to avoid collisions.

5. **Shared property duplication**: Properties shared across types (like `placeholder`) must be duplicated as separate fields per type, each with its own showWhen. Verify no single field tries to serve multiple types.

6. **Repeater nesting**: Nested repeaters (options lists, inner fields for tabs/repeater/children) must be structurally correct. Inner fields repeaters should have simplified base-only fields (not the full type cascade).

7. **PHP glue correctness**: `AdminPages::renderEditPage()` must correctly load the meta-config via `Yaml::parseFile()` with the right file path. Verify the path resolves correctly and doesn't break the existing DOM contract.

8. **Assumption validation**: Phase 3 is the critical reality test for spec assumptions A1 (showWhen cascading sufficiency) and A4 (repeater handles recursive definitions). Check whether the generator reported deviations in `tasks/ce-3-1/handoffs/generator-result-*.md` and evaluate their impact on downstream phases.

Save the report to `.claude/specs/config-editor/reviews/phase-3-review.md`.
