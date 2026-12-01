---
title: "Field-Type Addition: Touchpoint Surface"
type: flowchart
status: implemented
created: 2026-05-26
updated: 2026-11-24
spec: field-type-coverage-audit
changelog:
  - date: 2026-05-26
    reason: "Initial creation in Phase 2 of field-type-coverage-audit (ftc-2-1)"
  - date: 2026-11-24
    reason: "Step 5 description updated: loader now reads extension directories through PHP registry (psl-1-2) instead of is_plugin_active() conditional"
  - date: 2026-11-24
    reason: "psl-1-4: Step 3 gains a third route for extension (Pro) field types: registerFieldComponent(type, { load | component, compound }) from src/editor/registries.ts, called by a module imported in main.tsx before initSectionEditors(); a registered type is NOT added to FieldRenderer's maps, COMPOUND_FIELD_TYPES or ALL_KNOWN_FIELD_TYPES (compound is a registration option). Step 1's compound branch notes the same. global-section is the first such type. Mermaid parse check: fence diff read by the documentation step, render not run (maker runs it)."
  - date: 2026-11-24
    reason: "psl-1-5: Step 1 gains an extension route: a Pro field type is NOT added to free's FieldType union; Pro adds it by declaration merging (declare module '@/types/index' { interface FieldTypeExtensions { 'type-name': ... } } in pro/src/types.ts), and free's src/types/index.ts keeps an empty FieldTypeExtensions interface that FieldType and SectionConfigField read. Step 3's registering module now lives in pro/src/ and is imported by pro/src/main.tsx. Step 4 loses the premium.yaml branch: build-profiles/ holds only free.yaml, the two global-section flag constants are gone, and a Pro-only field type needs no flag at all. Step 6 notes that free's schemas describe built-in types only (the extension member is @hidden for the generator). Mermaid parse check: fence diff read by the documentation step, render not run (maker runs it)."
  - date: 2026-11-24
    reason: "psl-1-review review-fix (L2). Wording only; no node or edge changed. The S4_yes item (b), Step 4 item 2 and the cross-reference to lesson feature-flag-constants-live-in-two-places now name vite-plugins/shared-config.ts FEATURE_FLAG_DEFAULTS (define defaults for dev and Vitest) instead of the vite.config.ts define block, which no longer holds them after psl-1-5. Render: the main thread ran npx --yes @mermaid-js/mermaid-cli on this file, exit 0 (psl-1-review orchestrator addendum); this closes the earlier entries' 'render not run' remark."
---

# Field-Type Addition: Touchpoint Surface

This diagram is the **prevention artefact** for adding a new field type to the WP Component Editor. Consult it *when adding* a new field type. The complementary audit-time artefact — the coverage table — lives at `.context/praxis/diagrams/architecture/field-type-coverage.md`. Together they form the two-artefact preventive-context model described in the `field-type-coverage-audit` spec's Architecture Overview.

The ten steps below cover every touchpoint a new field type must reach before landing. The conditional branches (compound, wrapper-component, eager/lazy, feature-flagged, free/pro YAML location) fork the happy path for free-tier eager field types and must be taken where the conditions apply.

## Decision Tree

```mermaid
flowchart TD
    S1["Step 1: TypeScript layer\nAdd literal to FieldType union\nAdd variant to SectionConfigField\n(src/types/index.ts)\nPro extension type: merge it into FieldTypeExtensions\n(pro/src/types.ts), not into free's union"]
    S1_compound{"Compound field?\n(children/repeater/sections/tabs-like\nor stores object/array value)"}
    S1_compound_yes["Add to COMPOUND_FIELD_TYPES\n(src/components/fields/FieldRenderer.tsx)"]
    S1_join((" "))

    S2["Step 2: Component creation\nAuthor src/components/fields/&lt;Name&gt;Field.tsx\nplus &lt;Name&gt;Field.test.tsx sibling"]
    S2_wrapper{"Does component take props\nbeyond TextFieldProps?\n(options, ariaLabel, svgPath, icons, etc.)"}
    S2_wrapper_yes["Use wrapper-component-bridging pattern:\nwrapper accepts TextFieldProps,\nreads extra inputs from React context,\nmemoises derived data,\nforwards bridged props to richer component\n(see templates/generator/react-component.md)"]
    S2_join((" "))

    S3["Step 3: Registry wiring\nBuilt-in: add to EAGER_FIELD_COMPONENTS or LAZY_FIELD_COMPONENTS map\nand to ALL_KNOWN_FIELD_TYPES set (src/components/fields/FieldRenderer.tsx)\nExtension (Pro): registerFieldComponent(type, registration)\n(src/editor/registries.ts, called before initSectionEditors)"]
    S3_eager{"Eager or Lazy?\n(small/synchronous = eager;\nlarge/premium-gated = lazy;\nextension = registered, no map edit)"}
    S3_eager_yes["EAGER_FIELD_COMPONENTS:\nstatically imported,\nlanded in main bundle\n(verify: npm run build:free ~3 JS files)"]
    S3_lazy_yes["LAZY_FIELD_COMPONENTS:\nReact.lazy(() => import(...))\nguarded by feature flag constant\n(verify: npm run build:premium ~21 JS files)"]
    S3_join((" "))

    S4{"Step 4: Feature flag\n(required for lazy and/or\npremium-gated field types)"}
    S4_skip["Skip Step 4:\nFree-tier eager fields with\nno flag gating — no feature flag needed"]
    S4_yes["Update FOUR places in lockstep:\n(a) vite-plugins/feature-flags.d.ts — ambient declare const __FEATURE_FIELD_&lt;NAME&gt;__\n(b) vite-plugins/shared-config.ts FEATURE_FLAG_DEFAULTS — define defaults for dev + Vitest\n(c) vite-plugins/feature-flags.ts FIELD_GROUPS mapping — add handle to its group\n(d) build-profiles/free.yaml — group membership (the only profile since psl-1-5)"]
    S4_join((" "))

    S5{"Step 5: Config-editor YAML\n(free vs pro tier rule)"}
    S5_free["Free field type:\nAuthor YAML under\nwp-component-editor/configs/field-types/&lt;handle&gt;.yaml\nValidate against field-type.schema.json\n(npm run lint:config:field-types)"]
    S5_pro["Premium field type:\npremium field types' YAMLs live in wp-component-editor-pro/configs/field-types/, NOT in the free plugin's directory.\nValidate against field-type.schema.json\n(npm run lint:config:field-types)"]
    S5_join((" "))

    S6["Step 6: Schema regeneration\nRun: npm run generate:schema && npm run check:schema\nJSON schemas are NEVER hand-edited —\nalways regenerate from src/types/index.ts\n(schema-generation-invariant lesson)"]

    S7["Step 7: Lint validation\nRun: npm run lint:config:field-types\nValidates every field-type YAML in both plugin directories\nagainst field-type.schema.json\nSurfaces shape errors before runtime"]

    S8["Step 8: Manual verification\nTwo checks, both required:\n(a) Field appears in picker: make up SITE=free (free-tier) or make up SITE=premium (premium-tier)\n(b) the malformed-YAML admin-notice surfacing on the config-editor admin page is the feedback signal — if you see an error notice naming your YAML, the YAML's parse or schema-validation failed."]

    S9["Step 9: Tests\nUnit test sibling: &lt;Name&gt;Field.test.tsx\nKitchen-sink extension:\n  tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml\n  tests/e2e/{free,premium}/kitchen-sink.spec.ts\n  Layer 1 (UI fill) + Layer 2 (on-disk YAML) + Layer 3 (fragments-parse for compound)\nOptional spot-check Playwright spec for non-deterministic UX"]

    S10["Step 10: Coverage table update\nAdd a row to\n.context/praxis/diagrams/architecture/field-type-coverage.md\nRe-evaluate every cell against the touchpoint surface\n(see 'How to update this table' in that file)"]

    S1 --> S1_compound
    S1_compound -->|Yes| S1_compound_yes
    S1_compound -->|No| S1_join
    S1_compound_yes --> S1_join
    S1_join --> S2

    S2 --> S2_wrapper
    S2_wrapper -->|Yes — richer props| S2_wrapper_yes
    S2_wrapper -->|No — TextFieldProps only| S2_join
    S2_wrapper_yes --> S2_join
    S2_join --> S3

    S3 --> S3_eager
    S3_eager -->|Eager| S3_eager_yes
    S3_eager -->|Lazy| S3_lazy_yes
    S3_eager_yes --> S3_join
    S3_lazy_yes --> S3_join
    S3_join --> S4

    S4 -->|Free-tier eager,\nno feature flag| S4_skip
    S4 -->|Lazy or premium-gated| S4_yes
    S4_skip --> S4_join
    S4_yes --> S4_join
    S4_join --> S5

    S5 -->|Free field type| S5_free
    S5 -->|Premium field type| S5_pro
    S5_free --> S5_join
    S5_pro --> S5_join
    S5_join --> S6

    S6 --> S7
    S7 --> S8
    S8 --> S9
    S9 --> S10
```

## Step 1: TypeScript Layer

**Files touched**: `src/types/index.ts`

**Pro extension types (psl-1-5)**: a field type that only Pro contributes is not added to the union below. Add its key to `interface FieldTypeExtensions` by declaration merging from Pro's tree (`declare module '@/types/index' { interface FieldTypeExtensions { 'type-name': Record<never, never> } }` in `pro/src/types.ts`); `FieldType` is `CoreFieldType | keyof FieldTypeExtensions`, and `SectionConfigField` gains the matching variant, so `type-check:pro` narrows on it while free's union (and free's generated schemas) stay unchanged.

Add the new field-type literal to the `FieldType` union (lines 39–65 at Phase 2 authoring time — verify live line numbers before publishing). Add a variant to the `SectionConfigField` discriminated union (at line 1038 at Phase 2 authoring time); the variant's shape must include the `type` discriminant and any field-type-specific `options` interface.

**Verification**: `npm run type-check` — TypeScript will report a `never` error in `FieldRenderer.tsx` if the new literal is missing from `SectionConfigField`.

**Conditional branch**: If the field is a **compound** field type — meaning it contains nested fields (e.g., `children`, `repeater`, `sections`, `tabs`) or stores its value as a JavaScript object or array rather than a primitive — also add its handle to the `COMPOUND_FIELD_TYPES` set in `src/components/fields/FieldRenderer.tsx` (line 139 at Phase 2 authoring time). This set is distinct from `COMPOUND_OBJECT_TYPES` and `COMPOUND_ARRAY_TYPES` in `sectionsDataLayer.ts`; it is the FieldRenderer-level guard that prevents the reconciliation layer from coercing a compound value to a string. Skip this branch for field types whose stored value is a plain string. An extension field type registered through `registerFieldComponent` sets `compound: true` on its registration instead of editing this set (see Step 3).

## Step 2: Component Creation

**Files touched**: `src/components/fields/<Name>Field.tsx`, `src/components/fields/<Name>Field.test.tsx`

Author the React component in the canonical field-component directory. The component file and its test sibling must live together at the same path. Use PascalCase for the file name (e.g., `PostObjectField.tsx` for the `post-object` handle).

**Verification**: `npm run type-check && npm run test -- src/components/fields/<Name>Field.test.tsx`

**Conditional branch**: If the underlying component takes **additional props beyond `TextFieldProps`** (e.g., an `options` array, an `ariaLabel`, `svgPath`, or `icons` prop), do NOT register the richer component directly in the EAGER or LAZY registry. Use the **wrapper-component-bridging pattern** documented in `templates/generator/react-component.md` (the wrapper-component-bridging section): author a thin wrapper that (1) accepts `TextFieldProps`, (2) reads any additional inputs from React context (`useEditorState()`, `useConfig()`, etc.) rather than via prop threading, (3) memoises derived data on the narrowest stable dependency, and (4) forwards the bridged props to the richer component. The wrapper is the file registered in the map; the richer component is imported by the wrapper. Skip this branch if the component natively accepts `TextFieldProps`.

## Step 3: Registry Wiring

**Files touched**: `src/components/fields/FieldRenderer.tsx`

Register the component in exactly one of two maps, and add the handle to the `ALL_KNOWN_FIELD_TYPES` set (line 147 at Phase 2 authoring time):

- **`EAGER_FIELD_COMPONENTS`** (line 37): statically imported, bundled into the main JS chunk. Appropriate for small, synchronous-render components that every build loads unconditionally.
- **`LAZY_FIELD_COMPONENTS`** (line 62): `React.lazy(() => import(...))` wrapped in a compile-time feature-flag guard (`if (__FEATURE_FIELD_<NAME>__)`). Appropriate for large components, components with heavy third-party dependencies, or premium-feature-gated components.

The `ALL_KNOWN_FIELD_TYPES` set allows `FieldRenderer` to distinguish unknown types (a completely unknown handle) from feature-flagged-out types (a known-but-disabled handle). Both maps must include the handle for the renderer to function correctly.

**Extension field types register, they do not edit the maps (psl-1-4)**: a field type contributed by an extension (Pro's `global-section` is the first) is registered with `registerFieldComponent(type, registration)` from `src/editor/registries.ts`, where the registration is `{ load, compound? }` (lazy; wrapped in `React.lazy` once at registration) or `{ component, compound? }`. The registering module lives in `pro/src/` for a Pro type (`pro/src/globalSections/register.ts`) and is imported in `pro/src/main.tsx` before `initSectionEditors()` is called (free's `src/main.tsx` registers nothing), because the stores are not observable after mount. Such a type is NOT added to `EAGER_FIELD_COMPONENTS`, `LAZY_FIELD_COMPONENTS`, `ALL_KNOWN_FIELD_TYPES` or `COMPOUND_FIELD_TYPES` (`compound: true` on the registration replaces the Step 1 set entry). `FieldRenderer` consults the registry only after its static maps, so a built-in type wins over a registration of the same type, and an unregistered unknown type still renders "Unknown field type". Steps 4 to 10 are unchanged.

**Verification**: `npm run build:free` (should produce ~3 JS files for a free-tier eager field). `npm run build:premium` (should produce ~21 JS files; each lazy field's chunk appears in the premium output but is tree-shaken from the free output).

**Conditional branch**: Eager vs lazy is a **bundling decision**, not an arbitrary choice. Small, synchronous-render, free-tier components belong in `EAGER_FIELD_COMPONENTS`. Large, premium-gated, or heavy-dependency components belong in `LAZY_FIELD_COMPONENTS`. The feature-flag guard on lazy entries (see Step 4) is what enables tree-shaking the chunk from the free build.

## Step 4: Feature Flag

**Files touched**: `vite-plugins/feature-flags.d.ts`, `vite-plugins/shared-config.ts` (the `define` defaults moved there from `vite.config.ts` in psl-1-5), `vite-plugins/feature-flags.ts`, `build-profiles/free.yaml`

**Conditional branch**: This step is **required for lazy and/or premium-gated field types** and **skipped entirely for free-tier eager field types with no flag gating**. A free-tier eager field registered in `EAGER_FIELD_COMPONENTS` ships unconditionally in all builds and requires no feature-flag constant.

When the step is required, update **four places in lockstep**:

1. **`vite-plugins/feature-flags.d.ts`** — add `declare const __FEATURE_FIELD_<NAME>__: boolean` as the TypeScript ambient declaration. Without this, `npm run type-check` fails with `Cannot find name '__FEATURE_FIELD_<NAME>__'`.
2. **`vite-plugins/shared-config.ts` `define` defaults** — add `__FEATURE_FIELD_<NAME>__: 'true'` to `FEATURE_FLAG_DEFAULTS`, the `define` map `sharedViteConfig()` gives every build and Vitest run (the feature-flags plugin overrides it from the build profile at build time; the defaults moved here from `vite.config.ts` in psl-1-5). Without this, `ReferenceError: __FEATURE_FIELD_<NAME>__ is not defined` surfaces in any test file that transitively imports `FieldRenderer.tsx`. The ambient declaration and the `define` block are the two-place dependency described in the `feature-flag-constants-live-in-two-places` lesson.
3. **`vite-plugins/feature-flags.ts` `FIELD_GROUPS` mapping** — add the handle to the appropriate group array (e.g., `'wordpress-relational': ['post-object', 'taxonomy', 'user', 'menu', <new-handle>]`). The `FIELD_GROUPS` mapping is what the feature-flags plugin reads to generate the constant's runtime value.
4. **`build-profiles/free.yaml`** — confirm the handle's group is listed. `premium.yaml` was deleted in psl-1-5: there is one profile, and Pro's build reads the same one. A Pro-only field type lives in `pro/src/`, registers there, and needs no flag or group.

Omitting any one of the four produces a different failure mode; all four must land in the same task.

## Step 5: Config-Editor YAML

**Files touched**: either `site/web/app/plugins/wp-component-editor/configs/field-types/<handle>.yaml` (free) or `site/web/app/plugins/wp-component-editor-pro/configs/field-types/<handle>.yaml` (premium)

The YAML file tells the config-editor's field-type picker that this field type exists, what its label is, and what configuration fields it exposes to authors. Validate it against `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` (the schema added in Phase 3 of this spec) by running `npm run lint:config:field-types`.

**Load-bearing placement rule**: premium field types' YAMLs live in wp-component-editor-pro/configs/field-types/, NOT in the free plugin's directory. Free field types live in the free plugin's directory. The free plugin's loader reads extension field-type directories through the PHP extension registry (populated at plugin-load priority 4 by Pro's listener, or empty if Pro is inactive), so a misplaced premium YAML in the free directory leaks the field into the free-build picker — a free/pro boundary breach. This is the exact bug Phase 5 of this spec (`ftc-5-1`) was created to close. Always confirm tier before choosing the target directory.

**Verification**: `npm run lint:config:field-types` — validates every field-type YAML in both plugin directories against `field-type.schema.json` and fails on shape errors.

**Conditional branch**: Free field types go into the free plugin's directory; premium field types go into the pro plugin's directory. The placement is determined by the field's tier, not by the field's eager/lazy status.

## Step 6: Schema Regeneration

**Files touched**: `site/web/app/plugins/wp-component-editor/schemas/component.schema.json`, `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json`, `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`

Run `npm run generate:schema && npm run check:schema`. The generation pipeline reads `src/types/index.ts` and regenerates all three JSON schemas in sync. A Pro extension member (psl-1-5) is tagged `@hidden` in `ExtensionFieldConfig` because the generator cannot process the mapped type, so free's schemas describe built-in types only and a Pro type is not schema-validated until a Pro-side schema extension exists (psl-1-5 D1). The freshness check (`npm run check:schema`) is the gate — if it fails, the schemas are stale and the config-editor YAML validation will be operating against an outdated schema.

Per the `schema-generation-invariant` lesson: the JSON schemas are **never hand-edited**. A manual edit to any of the three schema files will be overwritten the next time `npm run generate:schema` runs and will silently break YAML validation in the interim. Always regenerate.

**No conditional branch** — schema regeneration is required for every new field type because adding a literal to `FieldType` and a variant to `SectionConfigField` always produces a schema diff.

## Step 7: Lint Validation

**Command**: `npm run lint:config:field-types`

This command validates every field-type YAML in both plugin directories against `field-type.schema.json`. It surfaces shape errors (extra keys, missing required keys, wrong value types) before runtime, failing the build on malformed YAML once Phase 3 of this spec lands.

Run this after Step 5 (authoring the YAML) and after Step 6 (regenerating the schema). A clean run means the YAML is schema-valid; a failed run names the offending file and the validation error.

**No conditional branch** — every field type requires a YAML (with the intentional exceptions: `tab`, `auto-uuid`, `migration-path`, `section-picker` are internal handles not surfaced in the picker and intentionally absent).

## Step 8: Manual Verification

Two checks are **both required**:

**(a) Field appears in the config-editor picker.** Start the appropriate Docker site and open the config-editor admin page:

- Free-tier field type: `make up SITE=free` then navigate to the config-editor.
- Premium-tier field type: `make up SITE=premium` then navigate to the config-editor.

Confirm the field-type handle appears in the picker under the correct category. Confirm it does NOT appear on the opposite-tier site (premium fields must be absent on the free-only build).

**(b) No admin-notice error for your YAML.** The malformed-YAML admin-notice surfacing on the config-editor admin page is the feedback signal — if you see an error notice naming your YAML, the YAML's parse or schema-validation failed. Fix the YAML and refresh the page. A clean page load with no error notices and the field present in the picker is the passing state. This admin-notice surfacing was added in Phase 4 of this spec (`ftc-4-1`) to replace the silent-skip behaviour in `AdminPages::scanFieldTypesDirectory()`.

## Step 9: Tests

**Files touched**: `src/components/fields/<Name>Field.test.tsx`, `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml`, `tests/e2e/{free,premium}/kitchen-sink.spec.ts`

Three layers of test coverage, per the `playwright-spec-multi-layer-assertion-shape` lesson:

- **Unit test** (Vitest): the `<Name>Field.test.tsx` sibling authored in Step 2. Covers rendering, prop handling, and context-reading.
- **Kitchen-sink extension** (Playwright): add the field type to the appropriate `kitchen-sink-{free,premium}.yaml` fixture. Extend `kitchen-sink.spec.ts` with Chains 1/2/4 assertions at:
  - **Layer 1** — UI fill: the field appears in the config-editor and can be filled with a representative value.
  - **Layer 2** — on-disk YAML assertion: the saved YAML at the expected path contains the filled value.
  - **Layer 3** (compound fields only) — fragments-parse: the field round-trips through the render pipeline.
- **Optional spot-check Playwright spec**: for field types whose UX is non-deterministic enough to need a regression net beyond the kitchen-sink (e.g., the relational-dropdown data-refresh spec from Phase 9 of this spec).

**Verification**: `npm run test` (Vitest) and the Playwright kitchen-sink spec suite on the appropriate environment. Per the `bundle-rebuild-precondition-for-typescript-regressions` lesson: any TypeScript changes (Steps 1–4) require `npm run build:free && npm run build:premium` before the Playwright dispatch — the browser executes the compiled bundle, not the TypeScript source.

## Step 10: Coverage Table Update

**File touched**: `.context/praxis/diagrams/architecture/field-type-coverage.md`

Add a new row to the coverage table with the correct cell values for all 11 columns:

1. **Field type handle** — the `FieldType` union member you added
2. **Tier** — `free` or `premium`
3. **Eager/Lazy** — `eager` or `lazy` (or `N/A` for layout/control-plane handles)
4. **React component** — `✅` if `src/components/fields/<PascalCase>Field.tsx` exists
5. **ALL_KNOWN_FIELD_TYPES** — `✅` if added to the `ALL_KNOWN_FIELD_TYPES` set
6. **COMPOUND_FIELD_TYPES** — `✅` if added to `COMPOUND_FIELD_TYPES`; `N/A` if primitive value
7. **Feature flag (ambient)** — `✅` if declared in `vite-plugins/feature-flags.d.ts`; `N/A (eager; group-controlled)` for eager group members; `N/A (system)` for non-group handles
8. **Feature flag (define)** — same semantics as ambient column
9. **Feature group** — the group name from `FIELD_GROUPS` in `vite-plugins/feature-flags.ts`, or `N/A`
10. **YAML location** — `free ✅` or `pro ✅` depending on placement; `missing ❌` if absent
11. **Kitchen-sink coverage** — `✅ (free)`, `✅ (premium)`, `✅ (both)`, or `❌`

Update the `updated` frontmatter date and append a changelog entry in `field-type-coverage.md`. Consult the "How to update this table" section in that file for the canonical procedure.

**No verification command** — the coverage table is hand-maintained markdown. Its accuracy depends on honest cell-by-cell cross-checking against the sources listed in the Column Glossary.

## Cross-references

- **Audit-time twin**: `.context/praxis/diagrams/architecture/field-type-coverage.md` — the hand-maintained coverage table that records each field type's current compliance. Consult it when auditing; consult this diagram when adding.
- **Component template**: `templates/generator/react-component.md` — the React component generator template. Phase 2 of this spec (`ftc-2-2`) updates its five-touchpoint inline checklist to point at this diagram as the authoritative touchpoint surface.
- **Lessons**:
  - `schema-generation-invariant` — JSON schemas are never hand-edited; always run `npm run generate:schema`.
  - `playwright-spec-multi-layer-assertion-shape` — Layer 1 + Layer 2 + Layer 3 kitchen-sink assertion shape for save-path specs.
  - `cross-source-schema-parity` — byte-symmetric parity across N≥2 sources describing the same touchpoint surface; this diagram is one of N≥3 sources.
  - `feature-flag-constants-live-in-two-places` — ambient `.d.ts` AND the `define` defaults in `vite-plugins/shared-config.ts` must both be updated when adding a feature-flag constant.
- **Phase 5 free→pro YAML migration**: see `spec.md` Architecture Overview "Free/pro YAML topology (after Phase 7.5)" and spec Phase 5 (`ftc-5-1`) for the precedent migration of 11 misplaced premium YAMLs from the free plugin's directory to the pro plugin's directory. Once Phase 5 lands, reference its task commit as the canonical example of a bulk YAML migration.
