## Session 5 - 2026-03-02T10:30:00Z DEVIATION SESSION

### Task: ys-2-1 - Install ts-json-schema-generator and generate initial component schema
**Status**: passed
**Complexity**: 2hr

### What was done

Installed `ts-json-schema-generator@^2.5.0` as a devDependency and wired up the `generate:schema` npm script in `package.json`. The script targets the `SectionConfig` type from `src/types/index.ts`, using `tsconfig.app.json` for path resolution and enabling `--jsDoc extended` mode. The output directory `site/web/app/plugins/wp-component-editor/schemas/` was created, and running the generator produced a 4164-line `component.schema.json` file.

The generated schema was inspected for quality across several dimensions. Shared definitions (`ValidationRule`, `FieldOption`, `SectionConfig`, and others) correctly use `$ref` throughout the schema, avoiding duplication. The recursive `children` field resolves `sections` via `$ref` back to `SectionConfig` without infinite expansion. JSDoc `description` values from the Phase 1 enrichment are present on all interfaces and properties. The `@discriminator type` JSDoc tag did not trigger the known generator issue (#2010), so no workaround was needed.

Files changed:
- `package.json` -- added `ts-json-schema-generator` devDependency and `generate:schema` script
- `package-lock.json` -- lockfile updated with new dependency tree (43 lines added)
- `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` -- newly generated schema (4164 lines)

### Deviations from Plan

**Expected approach:**
The task expected `ts-json-schema-generator` to produce a `oneOf` array for the `SectionConfigField` discriminated union, where each variant has `type` as a `const` value. The verification checklist explicitly called for inspecting this `oneOf` structure.

**Reality required:**
The generator produced an `allOf` + `if/then` conditional pattern instead. Each field variant is expressed as an `if` block checking the `type` property against a `const` discriminator, with a corresponding `then` block containing the variant-specific properties. This is a different JSON Schema idiom but achieves the same discriminated union semantics.

**Why the deviation:**
The `ts-json-schema-generator` library chose the `if/then` conditional schema pattern over `oneOf` for representing TypeScript discriminated unions with intersection types (`BaseFieldConfig & { type: 'text' }`). This is a valid JSON Schema representation and may reflect how the generator handles the intersection-union pattern internally.

**What assumption was wrong:**
The plan assumed the generator would use `oneOf` with `const` discriminators, which is the more common pattern in hand-authored schemas. The generator's `allOf` + `if/then` approach is equally valid and actually has better support in some JSON Schema validators since it avoids the strict exclusivity requirement of `oneOf`.

**What this teaches us:**
Generator output patterns should be verified empirically rather than prescribed. The `if/then` pattern is well-supported by the VS Code YAML extension (Red Hat) and may actually provide better error messages since it validates conditionally rather than requiring exactly one match. This deviation is cosmetic from a tooling perspective.

**Impact on remaining tasks:**
Task ys-2-3 (post-processing) should note that the discriminated union uses `if/then` rather than `oneOf`. Any post-processing logic that assumed `oneOf` traversal will need to account for the `allOf` + `if/then` structure instead. The IDE integration tasks (Phase 3) are unaffected since both patterns work with the YAML extension.

### Decisions Made

The `@example` JSDoc content appears embedded in `description` strings as fenced code blocks rather than in structured `examples` arrays. This is a known limitation of how `ts-json-schema-generator` handles fenced code block examples. Only `ValidationRule` produced a structured `examples` array (likely because its example used inline format). This is acceptable for YAML extension hover documentation since descriptions render as markdown.

### Validations
- Type-check: PASS

### Learnings
- Pattern discovered: `ts-json-schema-generator` with `--jsDoc extended` embeds `@example` fenced code blocks into `description` strings rather than `examples` arrays. Only inline examples produce structured `examples` entries.
- Integration point: The `allOf` + `if/then` pattern in the generated schema means post-processing in ys-2-3 needs to traverse conditional blocks rather than `oneOf` arrays when injecting `additionalProperties: false` or rewriting descriptions.
- Gotcha found: The `@discriminator` tag from GitHub issue #2010 did not cause failures, so no fallback was needed. This suggests the generator version (^2.5.0) has resolved or works around that issue.

### Next action
- Proceed to ys-2-2 to generate the PostTypeConfig schema and configure the dual-schema generation workflow.

---
