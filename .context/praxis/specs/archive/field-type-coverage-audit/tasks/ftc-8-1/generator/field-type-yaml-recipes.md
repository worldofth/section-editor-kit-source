# Field-Type YAML Recipes — ftc-8-1

> **Canonical-source pointer.** This file previously inlined per-field-type recipe prose (checkbox/range/children/repeater shapes etc.). The prose drifted from runtime reality across Phases 8/9/10 of the `field-type-coverage-audit` spec (Phase 8 review M1 surfaced three concrete drifts: checkbox claimed "boolean, no options array" while live schema requires `options:`; range top-level min/max/step while live schema wraps under `options:`; children with `fields:` while live schema uses `sections:`). Per Phase 8 review's Path B and full-spec review's M3 closure, the recipes were replaced with short pointers — read the canonical sources at runtime rather than trusting copied shape prose.

Read at runtime, in this order:

1. **Schema** — `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` (~4800 lines, generated). Extract per-type shapes with `jq` against the `Field` `oneOf` union, keyed by the `type` const marker. Example: `jq '.definitions.Field.oneOf[] | select(.properties.type.const == "checkbox")' site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`.
2. **TypeScript source** — `src/types/index.ts` `SectionConfigField` discriminated union (~line 1038 at Phase 8 authoring time; verify with `rg -n 'SectionConfigField' src/types/index.ts`). The schema is generated from this; treat the TypeScript as upstream specification and the schema as runtime ground truth.
3. **Live precedent YAMLs** — `site/web/app/plugins/wp-component-editor{,-pro}/configs/field-types/<handle>.yaml`. Each file is the byte-accurate exemplar for that handle's shape in a config-form context. The kitchen-sink section YAML is a *section* config (validated against `component.schema.json`), but per-entry `type:` values and their associated keys follow the same per-type shape contracts the field-type schema defines.
4. **Lint feedback** — `npm run lint:config:field-types` and `npm run lint:config` surface shape errors with the offending path and validation message. Prefer fall-through-to-lint over reading a static recipe; the lint output is the runtime arbiter.

Lessons: `handoff-runtime-read` (weight 5) — do not copy shape prose into static context; read the schema and live YAMLs at runtime.
