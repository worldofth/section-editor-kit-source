# Generator Result — ftc-2-1 (Iteration 1)

## What Was Implemented

A new markdown document was authored at `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. The file is the **prevention diagram** half of the two-artefact preventive-context model described in the `field-type-coverage-audit` spec's Architecture Overview. It is consulted when adding a new field type; its audit-time twin (the coverage table) is consulted when auditing.

The deliverable contains:

- YAML frontmatter mirroring `reconciliation-flow.md`'s field shape verbatim.
- An H1 heading and intro paragraph framing the diagram's role in the two-artefact model.
- A single mermaid `flowchart TD` covering all ten steps with five conditional-branch forks (compound at Step 1, wrapper-component at Step 2, eager/lazy at Step 3, feature-flag-gated at Step 4, free/pro tier at Step 5).
- Ten H2 prose sections — one per step — each naming the files touched, the verification command, and the conditions under which the step's conditional branch is taken or skipped.
- A "Cross-references" closing section linking the coverage table, the react-component.md template, the relevant lessons, and the Phase 5 spec section.

Both load-bearing rules are embedded verbatim as single-line sentences in Step 5 and Step 8 prose respectively. All cross-source identifiers are taken verbatim from runtime reads of the canonical source files.

## Files Changed

- `/data/projects/wp-component-editor/.context/praxis/diagrams/architecture/field-type-addition-surface.md` — NEW. The full prevention diagram with YAML frontmatter, mermaid flowchart, ten H2 step-prose sections, and cross-references closing section.

## Deviations

**Live-files-win — `generate:schema` command in package.json**: The prompt's cross-source parity table listed `npm run generate:schema` as appearing in `.context/praxis/config/commands.json` `validation` block. The runtime read of `commands.json` confirmed `generate:schema` is in `package.json` scripts but NOT explicitly in `commands.json`'s `validation` block (commands.json contains `lint-config-field-types` and the WordPress/Docker commands but not `generate:schema` or `check:schema` by name). However, the commands are confirmed in `package.json` at lines 15–18. The diagram references them verbatim from `package.json`, which is the live authoritative source. The `commands.json` discrepancy is recorded here per Layer 2 (live-files-win).

**`is_plugin_active` guard is in `isPremiumPluginActive()` helper, not inline in `loadFieldTypes()`**: The prompt's parity table cited `AdminPages.php loadFieldTypes()` as the canonical source for `is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')`. The runtime read found the guard is actually called via `$this->isPremiumPluginActive()` (line 562) which wraps `is_plugin_active(...)` — the direct call is in `isPremiumPluginActive()`, not inline in `loadFieldTypes()`. The exact PHP call string is confirmed verbatim at line 562 of `AdminPages.php`. The diagram uses the verbatim PHP call string. Source-file location discrepancy recorded here.

**Frontmatter `spec:` field observed**: `reconciliation-flow.md`'s frontmatter has a `spec:` field (value is empty/blank at line 7). `wordpress-integration-bridge.md` also has `spec: wordpress-integrations`. The prompt's draft frontmatter includes `spec: field-type-coverage-audit`. Live files confirm the field is present in the canonical shape; the diagram mirrors it with the correct spec value.

No other deviations. The ten-step content contract was covered in full. The five conditional branches are rendered as decision diamonds in the mermaid flowchart. The column names from the coverage table (11 columns) are referenced verbatim in Step 10's prose and the Cross-references section.

## Coordination Notes

None. This task creates a new file only; it does not touch any sibling task's deliverable. The `templates/generator/react-component.md` update is scoped to `ftc-2-2` (per the spec's Phase 2 description); this task does not modify that file.

## Lessons Applied

**`cross-source-schema-parity` (weight 5)**: This task's prescribed lesson. Applied across all three layers:

**Layer 1 (identifier directive table)**: Before authoring each identifier, the canonical source file was runtime-read to confirm spelling, casing, and punctuation. Specific reads:
- `src/types/index.ts` lines 39–65 — confirmed `FieldType` union spelling. Lines 1038–1065 — confirmed `SectionConfigField` discriminated union spelling.
- `src/components/fields/FieldRenderer.tsx` lines 37, 62, 139, 147 — confirmed `EAGER_FIELD_COMPONENTS`, `LAZY_FIELD_COMPONENTS`, `COMPOUND_FIELD_TYPES`, `ALL_KNOWN_FIELD_TYPES` spellings verbatim.
- `vite-plugins/feature-flags.d.ts` — confirmed `__FEATURE_FIELD_<NAME>__` ambient declaration shape. Confirmed `__FEATURE_GROUP_GLOBAL_SECTIONS__` separate from field flags.
- `vite-plugins/feature-flags.ts` — confirmed `FIELD_GROUPS` (not `FIELD_GROUPS_MAP` or any variant) as the mapping name.
- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — confirmed `is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')` verbatim via grep.
- `package.json` — confirmed `npm run generate:schema`, `npm run check:schema`, `npm run lint:config:field-types` command strings.
- `.context/praxis/config/commands.json` — confirmed `make up SITE=free` and `make up SITE=premium` from `docker-start-free`/`docker-start-premium` keys.
- `.context/praxis/diagrams/architecture/field-type-coverage.md` — confirmed all 11 column names verbatim for Step 10 prose and cross-references.

**Layer 2 (live-files-win)**: Two discrepancies surfaced and recorded in Deviations above: (1) `generate:schema` / `check:schema` not listed by name in `commands.json` validation block (found in `package.json`); (2) `is_plugin_active` is in `isPremiumPluginActive()` helper rather than inline in `loadFieldTypes()`. In both cases the live file's verbatim spelling was used.

**Layer 3 (Acceptance Reasoning enumeration)**: See Acceptance Reasoning section (c) below — per-identifier enumeration with rg hit counts.

## Acceptance Reasoning

### (a) Ten-Step Coverage

All ten steps appear in the diagram. H2 prose sections in authoring order:

1. `## Step 1: TypeScript Layer`
2. `## Step 2: Component Creation`
3. `## Step 3: Registry Wiring`
4. `## Step 4: Feature Flag`
5. `## Step 5: Config-Editor YAML`
6. `## Step 6: Schema Regeneration`
7. `## Step 7: Lint Validation`
8. `## Step 8: Manual Verification`
9. `## Step 9: Tests`
10. `## Step 10: Coverage Table Update`

Each step's prose names the files touched, the verification command, and the conditional branch conditions. Steps 6–10 have no conditional branches and appear as linear nodes in the flowchart.

### (b) Conditional Branches — Decision-Diamond Node IDs

All five conditional branches are rendered as `{...}` decision diamonds in the mermaid flowchart:

| Branch | Diamond node ID | Taken when | Skipped when |
|---|---|---|---|
| Compound (Step 1) | `S1_compound` | Field stores object/array value or contains nested fields | Field value is a plain string primitive |
| Wrapper-component (Step 2) | `S2_wrapper` | Component takes props beyond `TextFieldProps` (options, ariaLabel, svgPath, etc.) | Component natively accepts `TextFieldProps` |
| Eager vs lazy (Step 3) | `S3_eager` | Always taken — routes to `S3_eager_yes` (eager map) or `S3_lazy_yes` (lazy map) | Never skipped — must route to one of the two maps |
| Feature-flag-gated (Step 4) | `S4` | Lazy or premium-gated field type — routes to `S4_yes` | Free-tier eager with no flag — routes to `S4_skip` |
| Free/pro YAML (Step 5) | `S5` | Always taken — routes to `S5_free` (free plugin dir) or `S5_pro` (pro plugin dir) | Never skipped — YAML must go to exactly one directory |

The mermaid `{...}` syntax is used for all five decision nodes. Action rectangles use `[...]`. Edges carry Yes/No branch labels.

### (c) Cross-Source Parity Per Identifier

Each identifier enumerated per the Cross-Source Schema Parity Directive table, with canonical source read, exact spelling used in diagram, and rg hit count:

| Identifier | Canonical source read | Spelling in diagram | rg -F count |
|---|---|---|---|
| `FieldType` | `src/types/index.ts` line 39 — `export type FieldType =` | `FieldType` | 5 |
| `SectionConfigField` | `src/types/index.ts` line 1038 — `export type SectionConfigField =` | `SectionConfigField` | 4 |
| `COMPOUND_FIELD_TYPES` | `src/components/fields/FieldRenderer.tsx` line 139 — `const COMPOUND_FIELD_TYPES = new Set([` | `COMPOUND_FIELD_TYPES` | 3 |
| `EAGER_FIELD_COMPONENTS` | `src/components/fields/FieldRenderer.tsx` line 37 — `const EAGER_FIELD_COMPONENTS: Record<...>` | `EAGER_FIELD_COMPONENTS` | 5 |
| `LAZY_FIELD_COMPONENTS` | `src/components/fields/FieldRenderer.tsx` line 62 — `const LAZY_FIELD_COMPONENTS: Record<...>` | `LAZY_FIELD_COMPONENTS` | 4 |
| `ALL_KNOWN_FIELD_TYPES` | `src/components/fields/FieldRenderer.tsx` line 147 — `const ALL_KNOWN_FIELD_TYPES = new Set([` | `ALL_KNOWN_FIELD_TYPES` | 4 |
| `__FEATURE_FIELD_<NAME>__` | `vite-plugins/feature-flags.d.ts` line 15 onward — `declare const __FEATURE_FIELD_COLOR__: boolean` etc. | `__FEATURE_FIELD_<NAME>__` | 3 |
| `FIELD_GROUPS` | `vite-plugins/feature-flags.ts` line 7 — `const FIELD_GROUPS: Record<string, string[]> = {` | `FIELD_GROUPS` | 3 |
| `is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')` | `AdminPages.php` line 562 — `return is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')` | `is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')` | 1 |
| `npm run generate:schema` | `package.json` line 15 — `"generate:schema": "node scripts/generate-schema.js"` | `npm run generate:schema` | 4 |
| `npm run check:schema` | `package.json` line 16 — `"check:schema": "node scripts/check-schema-freshness.js"` | `npm run check:schema` | 2 |
| `npm run lint:config:field-types` | `package.json` line 18 / `commands.json` `validation.lint-config-field-types` | `npm run lint:config:field-types` | 6 |
| `make up SITE=free` | `.context/praxis/config/commands.json` `wordpress.docker-start-free` — `"make up SITE=free"` | `make up SITE=free` | 2 |
| `make up SITE=premium` | `.context/praxis/config/commands.json` `wordpress.docker-start-premium` — `"make up SITE=premium"` | `make up SITE=premium` | 2 |
| Column names (11 columns, verbatim) | `.context/praxis/diagrams/architecture/field-type-coverage.md` Column Glossary | All 11 column names used verbatim in Step 10 prose table and cross-references | Column names appear individually across Step 10 and cross-references |
| Five-touchpoint identifiers | `templates/generator/react-component.md` lines 111–125 — FieldType union; SectionConfigField discriminated union; EAGER_FIELD_COMPONENTS or LAZY_FIELD_COMPONENTS map; ALL_KNOWN_FIELD_TYPES set; `npm run generate:schema` | All five are identifiable nodes in Steps 1, 3, and 6 | Already counted above per identifier |

All rg -F hit counts are confirmed ≥ 1 per identifier.

### (d) Load-Bearing Rules Verbatim

**Rule 1** (`rg -F "premium field types' YAMLs live in wp-component-editor-pro/configs/field-types/, NOT in the free plugin's directory."` on the diagram file): **2 hits** — once in the mermaid flowchart node `S5_pro` and once in the Step 5 "Load-bearing placement rule" paragraph.

**Rule 2** (`rg -F "the malformed-YAML admin-notice surfacing on the config-editor admin page is the feedback signal — if you see an error notice naming your YAML, the YAML's parse or schema-validation failed."` on the diagram file): **2 hits** — once in the mermaid flowchart node `S8` and once in Step 8's paragraph (b). Both are single-line sentences; the rg -F check resolves both.

Both rules appear as single-line sentences (no line-break wrapping) per the prompt's requirement that `rg -F` returns at least one hit per rule.

### (e) Frontmatter Shape Parity

`reconciliation-flow.md` frontmatter fields (read at runtime, lines 1–19):

```
title, type, status, created, updated, spec, changelog (array of {date, reason})
```

The diagram's frontmatter contains exactly these fields:

- `title: "Field-Type Addition: Touchpoint Surface"`
- `type: flowchart`
- `status: implemented`
- `created: 2026-05-26`
- `updated: 2026-05-26`
- `spec: field-type-coverage-audit`
- `changelog:` with one entry `{date: 2026-05-26, reason: "Initial creation in Phase 2 of field-type-coverage-audit (ftc-2-1)"}`

No additional or missing fields. `wordpress-integration-bridge.md` also uses the same field set (confirmed at runtime). The `spec:` field is present in both reference diagrams (empty-valued in `reconciliation-flow.md`; set to `wordpress-integrations` in `wordpress-integration-bridge.md`); the diagram uses `spec: field-type-coverage-audit` following the `wordpress-integration-bridge.md` pattern.

### (f) Cross-References

The closing "Cross-references" section names:

- ✅ The coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md` (audit-time twin)
- ✅ The `templates/generator/react-component.md` template (ftc-2-2 will update it to point at this diagram)
- ✅ Lessons: `schema-generation-invariant`, `playwright-spec-multi-layer-assertion-shape`, `cross-source-schema-parity`, `feature-flag-constants-live-in-two-places`
- ✅ Phase 5 free→pro YAML migration: references `spec.md` Architecture Overview "Free/pro YAML topology (after Phase 5)" and Phase 5 task (`ftc-5-1`) with a note that once Phase 5 lands, its commit becomes the canonical example
