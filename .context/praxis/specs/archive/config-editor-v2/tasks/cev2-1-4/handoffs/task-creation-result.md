# Task Creation Result: cev2-1-4

## Task overview

Task cev2-1-4 creates the remaining 16 field-type YAML files across five categories: Layout (tabs, repeater), Compound (block-padding, link, address, map, location), WordPress Media (image, file, gallery), WordPress Relational (post-object, taxonomy, user, menu), and WordPress Content (wysiwyg, oembed). This is the largest Phase 1 task by file count, though many of the WordPress types are simple (just a placeholder text field).

The task depends on cev2-1-1 for the common fields block pattern. It does not depend on cev2-1-2 or cev2-1-3 since it only needs the common block from text.yaml.

Two field types require special attention: tabs and repeater both need a placeholder `fields` repeater for subfield definition. In Phase 1 this is a basic repeater with label/handle/type/description sub-fields. Phase 4 will replace this with recursive field-type picker integration.

## Template catalogue patterns referenced

Same `generator/general.md` adaptation as the other Phase 1 tasks, with the predecessor output pointing to text.yaml. The prompt is significantly longer than the others due to 16 field types, but follows the same structural pattern: common block reference, type-specific options per field type, handle naming convention, round-trip verification.

The evaluator adapts `evaluator/prompt.md` with lint-config-field-types as the only mechanical check. The qualitative review section is extended with a structural modelling verification subsection that specifically checks the intermediate representations (flattened defaultCenter, repeater-of-strings for link types and countries, post_type underscore preservation).

Documentation uses `documentation/standard.md`.

## Validations rationale

`lint-config` only, matching the other Phase 1 tasks. No TypeScript source is modified. The lint validates all 28 field-type YAMLs in the directory (including those from cev2-1-1 through cev2-1-3).

## Prompt design choices

The prompt is optimised for structural modelling correctness. Several TypeScript interfaces use data structures (nested objects, string arrays) that YAML forms cannot directly express. The prompt dedicates an entire section to these modelling decisions, explaining the intermediate representation for each case and pointing to the meta section.yaml as precedent.

The tabs and repeater `fields` repeater is explicitly called out as a placeholder. The prompt instructs the generator to use a simple text field for the `type` sub-field rather than replicating the full type dropdown from the meta section.yaml, since Phase 4 will replace this with the recursive modal picker. This prevents the generator from wasting effort on a structure that will be replaced.

Context files are text.yaml (common block), section.yaml (all type-specific structures), TypeScript interfaces (option completeness), and showcase.yaml (coverage verification). The section.yaml line references are exhaustive — every type-specific block is called out with exact line numbers.

The 16 types are grouped by category in the prompt to aid the generator in batch-processing similar types (e.g., the five WordPress types with just a placeholder field can be knocked out quickly).

## Concerns and risks

The main risk is volume — 16 files is a lot for a single generator session. The types vary in complexity from trivial (image, file, user, menu — common block only or common block + one text field) to moderately complex (block-padding with three repeaters, location with six options). The generator might lose focus partway through and start making errors on the later types.

The structural modelling for map/location defaultCenter (flattened to two separate lat/lng fields) is a decision that the Phase 5 transformer must understand. The task-creation-result records this so the Phase 5 prompt can reference it. If the generator deviates from this modelling (e.g., uses a different handle convention), the transformer will need to adapt.

The post_type handle is unusual — it keeps its underscore rather than being camelCased. This matches the TypeScript interface and the YAML output format, but the generator might reflexively camelCase it to `postType`. The prompt explicitly calls this out.
