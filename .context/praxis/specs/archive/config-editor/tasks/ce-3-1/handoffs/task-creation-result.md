# Task Creation Result: ce-3-1

## Task overview

Task ce-3-1 is the sole implementation task in Phase 3 (section meta-config). It authors the complete meta-config YAML — a `PageTypeConfig` that describes how to edit a `SectionConfig` using the existing React editor — and wires it into `AdminPages::renderEditPage()` to replace the hardcoded test config from Phase 2. This is the largest single artifact in the spec (8hr complexity) and the critical reality test for assumption A1 (meta-config can describe all 32+ field types with showWhen cascading alone) and A4 (repeater handles recursive field definitions).

The meta-config covers: top-level section properties (label, handle, templatePath, category, icon, image, description), a fields repeater with base properties and a type select, and showWhen-gated type-specific options for all 32+ field types. Type-specific options include nested repeaters (for options lists, breakpoints, etc.) and simplified inner-fields repeaters for recursive types (tabs, repeater, children).

## Template catalogue patterns referenced

The generator prompt adapts `generator/general.md` — its structure (role statement, context loading, implementation sections, boundaries, output format) is preserved, but the implementation body is entirely task-specific. The prompt is mostly original content: the type-cascade sections, showWhen constraint guidance, handle naming conventions, schema cross-check instructions, and recursive nesting limitations are all authored from scratch. The general template provided the skeleton; the content is bespoke.

The evaluator adapts `evaluator/prompt.md` with browser-only validation. All mechanical checks are stripped — no `php-test`, `type-check`, `lint`, or `build`. The task's validations array is `[browser]` only. The plan originally specified `["lint-config", "browser"]`, but `lint:config` validates user configs (in `site/web/app/themes/sage/`) against `component.schema.json`, not meta-configs (in `configs/meta/`). The meta-config is a `PageTypeConfig`, not a `SectionConfig`, so the schema validation doesn't apply. Browser testing is the sole mechanical validation. The qualitative review section is custom-tuned to meta-config correctness: YAML structure, showWhen logic, field type completeness (cross-referencing against the FieldType union and schema), handle naming, and PHP glue correctness.

Browser test scenarios use representative coverage rather than exhaustive testing of all 32+ types. Four scenarios cover: editor loads with meta-config fields visible, showWhen cascading across a range of type categories (no-options, options-based, compound, structural), nested repeater interaction within type options, and existing config data loading. This balances thoroughness against the time cost of testing every type individually.

Documentation uses `documentation/deviation.md` as the default. The spec explicitly flags Phase 3 as the highest deviation risk ("critical reality test" for showWhen limitations). The generator has significant latitude to discover that some field types can't be represented as planned. If the generator reports no deviations, the documentation agent can switch to standard format.

## Validations rationale

- **browser**: Included. The only meaningful validation for a meta-config YAML authoring task. Browser testing proves the showWhen cascading works for each type, the repeater nesting renders correctly, and the PHP glue loads the meta-config into the editor. Confirmed in `.claude/config/commands.json`.
- **php-test**: Not included. The task's PHP change is minimal (replacing a hardcoded test config with `Yaml::parseFile()`). The existing AdminPages tests from Phase 2 cover rendering structure. No new PHP test files are created for meta-config loading — the browser test validates the end-to-end chain.
- **lint-config**: Not included. The `lint:config` command validates user-authored section/content-type configs against `component.schema.json`. The meta-config is a `PageTypeConfig` (different schema), stored in `configs/meta/` (different directory). The command wouldn't apply.
- **type-check, lint, build**: Not included. No TypeScript files are modified.

## Prompt design choices

The generator prompt is optimised for YAML authoring completeness and schema correctness. The primary risk is missing or incorrect field type options — if the meta-config omits options for a field type, the config editor can't fully describe that type's configuration.

**Schema as primary reference**: The prompt instructs the agent to use `component.schema.json` as the authoritative reference for field type options, rather than the TypeScript types. The schema is a flattened, self-contained JSON document that's easier to consume for YAML authoring than navigating discriminated union types across 1000+ lines of TypeScript. Since the schema is generated from the types, it's always in sync.

**Explicit type-by-type mapping**: Rather than letting the agent discover type options by reading the schema, the prompt provides an explicit mapping of every field type to its meta-config fields. This reduces the risk of the agent missing types or misinterpreting option structures. The mapping doubles as a cross-check instruction — the agent verifies its authored YAML against the schema after writing.

**Handle naming convention**: `{typeName}{PropertyName}` camelCase ensures unique handles within the repeater entry and makes Phase 5's JSON-YAML transformation straightforward. The transformer can identify type-specific properties by their handle prefix.

**Recursive nesting limitation**: The prompt explicitly limits inner-fields repeaters (for tabs, repeater, children types) to base properties only. Full recursive type cascading would require infinite depth and is out of scope. This is a pragmatic design decision that Phase 5's transformation can handle.

**No static context files**: Following the Phase 1-2 pattern, the prompt uses file:line references rather than static context files. The relevant information is concentrated in a few files with clear boundaries.

**showWhen double-condition workaround**: The prompt calls out the specific case of `selectSearchable` (ideally showWhen type=select AND display=transfer) and instructs the agent to show it whenever type=select rather than attempting unsupported multi-condition logic.

## Concerns and risks

**Primary risk — showWhen completeness**: The meta-config's correctness depends on every showWhen condition referencing the right field handle and value. A typo in a showWhen condition silently hides fields. Browser testing catches visible errors but can't easily verify all 32+ types in a single pass. The evaluator uses representative sampling (4 types across different categories) to balance coverage against time.

**Recursive nesting depth**: The meta-config nests repeaters within repeaters (options repeaters inside the fields repeater). The React editor handles this, but the evaluator should verify that at least one nested repeater renders correctly (Scenario 3 covers this).

**PHP path resolution**: The meta-config file path in `AdminPages::renderEditPage()` uses `dirname(__DIR__)` to resolve relative to the plugin root. If the file isn't at the expected path, the editor mounts with no fields and no error. The config-enablement lesson addresses this, and Scenario 1 of the browser test catches it immediately.

**Schema drift**: The prompt instructs the agent to cross-check against `component.schema.json`, but if the schema is outdated relative to the TypeScript types, the cross-check could miss new options. Since the schema is generated from types, this is unlikely but worth noting.

**Validation array change**: The plan specified `["lint-config", "browser"]` but the authored validations are `[browser]` only. This deviation is documented above in the validations rationale — `lint-config` doesn't apply to meta-configs.
