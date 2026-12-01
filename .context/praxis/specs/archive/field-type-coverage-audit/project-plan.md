# Implementation Plan: Field-Type Coverage Audit

**Spec**: `.context/praxis/specs/field-type-coverage-audit/spec.md`
**Created**: 2026-05-25
**Complexity (overall)**: 22-28 hours across 10 phases / 14 tasks

## Approach

This is a hybrid audit + remediation + UX-fix + infrastructure-hardening spec. Each phase is shippable in isolation; the cross-cutting primitive is the **prevention diagram** (Phase 2) and the **field-type JSON schema** (Phase 3), both of which inform later phases.

Phase ordering trades a strict linear chain for a small amount of parallelism on independent surfaces:
- **Phases 1–2** (audit table + prevention diagram) ship the documentation backbone early so the later remediation phases consult a canonical reference.
- **Phase 3** (`FieldTypeConfig` TS type + `field-type.schema.json` + lint:config:field-types wiring) lands the schema infrastructure that Phase 4 needs.
- **Phase 4** (loader hardening) replaces the silent-skip with admin-notice surfacing using the Phase 3 schema as the validation source.
- **Phase 5** (free → pro YAML migration, 11 files) closes the largest structural gap. Depends on Phase 4 so any malformed-YAML issues surface during migration with proper feedback.
- **Phase 6** (close global-section YAML) lands the originating-bug fix after migration so the new YAML lands in its correct home (pro).
- **Phase 7** (dropdown UX hook fix) is structurally independent and could ship before Phase 6; sequenced after Phase 5 only to keep the spec's narrative linear.
- **Phases 8–9** (kitchen-sink extension + spot-check) consume all preceding phases' outputs.
- **Phase 10** (close the audit) re-walks the Phase 1 table to confirm every cell is now green.

### Alternatives Considered

- **Two artefacts (diagram + table) vs one merged document**: Rejected merge per the user's Phase 3 narrowing decision. The diagram is consulted *when adding* a field (preventive, decision-tree shape); the table is consulted *when auditing* (detective, row-per-field snapshot). Their consumers and use times differ.
- **Script-generated coverage table vs hand-maintained markdown**: Rejected script-generated per P6. The table is reference context for human + AI developers, not a drift-detection system. Future drift is prevented by the prevention diagram telling future field-type authors to update the table — the feedback loop is documented, not automated.
- **Plug into audit-route as a new category vs standalone deliverable**: Rejected audit-route integration per P7. This spec is "close the gap + leave context," not "build a coverage-check framework."
- **JSON schema authored by hand vs generated from TypeScript type**: Chose generated from a new `FieldTypeConfig` TS type via the existing `npm run generate:schema` pipeline. Mirrors the pattern for `SectionConfig` → `component.schema.json` and `PostTypeConfig` → `post-type.schema.json`. Adding the schema by hand would diverge from the cross-source-schema-parity discipline.
- **Schema validation library: opis/json-schema vs custom PHP validator**: Chose `opis/json-schema` (composer install in Phase 3). Mature, JSON-Schema draft-07 compliant (matches our generated schemas), small dependency footprint. Custom validator would duplicate well-tested upstream work.
- **PHP loader's error-capture surface: transient vs in-memory accumulator**: Chose in-memory per-request accumulator (`AdminPages` instance property), hooked to `admin_notices` with `$_GET['page']` screen-gating (matches `ConfigFormHandler::renderAdminNotice` pattern at `wp-component-editor.php:72`). Transients add cache-invalidation complexity that pays nothing back — errors are computed fresh on every page load.
- **Migrate 11 premium YAMLs vs symlink + document**: Chose physical migration per P12. Symlinks couple the two plugins' filesystems and break when the pro plugin is uninstalled. Physical migration with the existing cross-plugin loader merging both directories is the cleaner separation.
- **Remove `enabled: search.length > 0` gate vs add `enabled: open` flag passed from SearchCombobox**: Chose remove the gate. The hooks already accept an `enabled` flag from the caller for prop-driven control; the additional length-gate is the bug. SearchCombobox passes `enabled: open` semantically by mounting/unmounting the hook with the dropdown — but the verified loading-state branch in SearchCombobox already handles the new behaviour without further edits (per Section E of research agent 3).
- **Kitchen-sink: one representative premium field vs extend with every missing field**: Chose extend with every missing field per P8. The audit's purpose is comprehensive coverage; partial extension would leave the same shape of gap this spec exists to close.

## Implementation Phases

### Phase 1: Coverage Table

**Goal**: Hand-author a markdown coverage table enumerating all 43 field types (the `FieldType` union's runtime member count; the spec preamble's earlier "34" was a stale draft count) and their compliance against the touchpoint surface.
**Complexity**: 1.5hr total
**Dependencies**: None

**Tasks**:

1. **ftc-1-1**: Author `.context/praxis/diagrams/architecture/field-type-coverage.md` with one row per field type and one column per touchpoint
   - Files: NEW `.context/praxis/diagrams/architecture/field-type-coverage.md`
   - Pattern: existing architectural diagram frontmatter — see `.context/praxis/diagrams/architecture/overall-architecture.md:1-30` and `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md:1-15` for frontmatter shape (title, type, status, created, updated, spec, changelog[])
   - Sources to walk for each row (verbatim from research, do not invent):
     - Field type handle: `src/types/index.ts:39-65` (FieldType union)
     - Tier: `build-profiles/free.yaml`, `build-profiles/premium.yaml`, `vite-plugins/feature-flags.ts:7-22` (FIELD_GROUPS)
     - Eager/Lazy: `src/components/fields/FieldRenderer.tsx:37` (EAGER_FIELD_COMPONENTS), `:62` (LAZY_FIELD_COMPONENTS)
     - React component: `src/components/fields/<Name>Field.tsx` existence
     - ALL_KNOWN_FIELD_TYPES: `src/components/fields/FieldRenderer.tsx:147`
     - COMPOUND_FIELD_TYPES: `src/components/fields/FieldRenderer.tsx:139`
     - Feature flag ambient: `vite-plugins/feature-flags.d.ts`
     - Feature flag define: `vite.config.ts` define block
     - Feature group membership: `vite-plugins/feature-flags.ts:7-22` FIELD_GROUPS
     - YAML location: `site/web/app/plugins/wp-component-editor/configs/field-types/<handle>.yaml` OR `site/web/app/plugins/wp-component-editor-pro/configs/field-types/<handle>.yaml` OR missing
     - Kitchen-sink coverage: `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml`
   - Columns: handle, tier (free/premium), eager/lazy, React component (✅/❌), ALL_KNOWN_FIELD_TYPES (✅/❌), COMPOUND_FIELD_TYPES (✅/N-A), feature flag (✅/N-A), build-profile group (✅/N-A), YAML location (free/pro/missing), kitchen-sink (✅/❌)
   - The initial pass MUST show ❌ for: global-section YAML (missing), 11 premium YAMLs misplaced in free (record current state — to be migrated in Phase 5), every field missing from kitchen-sink fixtures (per research agent 3's inventory)
   - Validation: visual review against research findings (this spec's research log) + `rg -F "ShortcodeField"` and similar greps confirming the table claims match codebase reality
   - Generator template: `coding/general.md` -- markdown deliverable, no React or PHP scope
   - Evaluator template: `evaluator/prompt.md` -- lightweight markdown evaluation
   - Context files:
     - `.context/praxis/diagrams/architecture/overall-architecture.md` -- frontmatter pattern reference
     - `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` -- frontmatter pattern reference + structurally similar (boundary-mapping) precedent
     - `.context/praxis/specs/field-type-coverage-audit/spec.md` -- spec being implemented (Section: Architecture Overview > "Coverage table row shape" defines the canonical column list)
     - `src/types/index.ts` -- FieldType union (lines 39-65) — authoritative field-type roster
     - `src/components/fields/FieldRenderer.tsx` -- registry maps (EAGER/LAZY/ALL_KNOWN/COMPOUND)
     - `vite-plugins/feature-flags.ts` -- FIELD_GROUPS mapping
     - `build-profiles/free.yaml`, `build-profiles/premium.yaml` -- group membership per tier

**Gotchas**:
- The `tab` field type is intentionally without YAML (control-plane internal, consumed only by TabsField) — mark as N/A not ❌
- The 11 premium YAMLs currently in `wp-component-editor/configs/field-types/` (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) should be flagged as ❌ in the YAML-location column with a note "should be in pro" — these are Phase 5's migration targets

---

### Phase 2: Prevention Diagram + Generator Template Update

**Goal**: Author a flowchart-style decision tree describing the full field-type addition touchpoint surface; update the `react-component.md` generator template to point at it.
**Complexity**: 2hr total
**Dependencies**: Phase 1 (the coverage table inventory informs the diagram's touchpoint list)

**Tasks**:

1. **ftc-2-1**: Author `.context/praxis/diagrams/architecture/field-type-addition-surface.md`
   - Files: NEW `.context/praxis/diagrams/architecture/field-type-addition-surface.md`
   - Pattern: mermaid flowchart diagram with frontmatter — see `.context/praxis/diagrams/architecture/reconciliation-flow.md:1-15` (frontmatter shape) and the flowchart syntax in any existing architecture diagram
   - Diagram contents — decision tree covering:
     - Step 1: TypeScript layer (FieldType union, SectionConfigField discriminated union, COMPOUND_FIELD_TYPES if compound)
     - Step 2: Component creation (`src/components/fields/<Name>Field.tsx` + `.test.tsx`)
     - Step 3: Registry wiring (EAGER vs LAZY decision branch; ALL_KNOWN_FIELD_TYPES; wrapper-component bridging if not TextFieldProps-shaped)
     - Step 4: Feature flag (conditional branch: only required for lazy/premium) → ambient .d.ts + vite.config.ts define + FIELD_GROUPS + build-profile membership
     - Step 5: Config-editor YAML (conditional branch: free plugin vs pro plugin per tier rule; reference the new field-type.schema.json from Phase 3)
     - Step 6: Schema regeneration (`npm run generate:schema && npm run check:schema`)
     - Step 7: Lint validation (`npm run lint:config:field-types`)
     - Step 8: Manual verification (does the field appear in the config-editor picker? Does the YAML parse without admin notices?)
     - Step 9: Tests (unit + kitchen-sink extension + optional spot-check)
     - Step 10: Coverage table update (Phase 1's table; add the new row)
   - Must explicitly document: **"premium field types' YAMLs live in `wp-component-editor-pro/configs/field-types/`, NOT in the free plugin's directory"** (the rule established by Phase 5's migration)
   - Must reference: the malformed-YAML admin notice surfacing from Phase 4 (so developers know the feedback signal exists)
   - Validation: visual review; mermaid syntax validation via any markdown preview tool; the diagram is referenced from the updated `react-component.md` (next task) and that reference must resolve
   - Generator template: `coding/skill-implementation.md` -- markdown/YAML prompt content for the praxis system
   - Evaluator template: `evaluator/prompt.md` -- lightweight markdown evaluation
   - Context files:
     - `.context/praxis/diagrams/architecture/reconciliation-flow.md` -- mermaid flowchart pattern reference (decision-tree shape with config-driven branches)
     - `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` -- boundary-mapping pattern (similar architectural-overview style)
     - `.context/praxis/templates/generator/react-component.md` (lines 111-148) -- existing five-touchpoint section that this diagram supersedes/extends
     - `.context/praxis/specs/field-type-coverage-audit/spec.md` -- Architecture Overview section
     - Generator handoff from `ftc-1-1` -- the coverage table will be referenced from the diagram

2. **ftc-2-2**: Update `react-component.md` generator template — replace the five-touchpoint section with a pointer to the new diagram + a one-paragraph summary
   - Files: `.context/praxis/templates/generator/react-component.md:111-148` (the "When introducing a new field type" section through "Wrapper-component bridging")
   - Pattern: pointer-and-summary structure used elsewhere in praxis templates when a topic is fully covered in a referenced diagram
   - Specific change: replace lines 111-125 (the FIVE touchpoints + after-touchpoint-5 validation) with a paragraph saying "see `.context/praxis/diagrams/architecture/field-type-addition-surface.md` for the canonical touchpoint surface" + a one-paragraph summary listing the high-level steps. Lines 127-141 (wrapper-component bridging) stay — that's specialised guidance for non-TextFieldProps components that the diagram references but doesn't duplicate.
   - Validation: `rg -c '^### .generator/react-component' .context/praxis/templates/composition-diagram.md` returns ≥1 (the template's catalogue entry still resolves); the new diagram reference resolves via `Read` tool
   - Generator template: `coding/skill-implementation.md` -- praxis template edit
   - Evaluator template: `evaluator/prompt.md` -- lightweight markdown evaluation
   - Context files:
     - `.context/praxis/templates/generator/react-component.md` -- file being modified
     - Generator handoff from `ftc-2-1` -- the new diagram's path and section list

**Gotchas**:
- The `react-component.md` template is referenced from `composition-diagram.md` (per the catalogue authoring conventions section) — verify the catalogue entry still applies after the edit and update its description if the template's scope materially changes
- Don't delete the wrapper-component-bridging guidance (lines 127-141) — that's specialised content the diagram doesn't duplicate
- Don't delete the "Feature-flag constants live in two places" section (lines 145+) — same reason; the diagram references it but the template keeps the prose

---

### Phase 3: Field-Type JSON Schema

**Goal**: Add `FieldTypeConfig` TS type + `field-type.schema.json` generated from it; wire into freshness check and `lint:config:field-types`.
**Complexity**: 2hr total
**Dependencies**: None (structurally independent — can ship in parallel with Phases 1-2)

**Tasks**:

1. **ftc-3-1**: Author `FieldTypeConfig` TypeScript type in `src/types/index.ts`; extend `scripts/generate-schema.js`, `scripts/check-schema-freshness.js`, and `scripts/lint-config.js` to handle the new schema; update `package.json`'s `lint:config:field-types` invocation
   - Files:
     - `src/types/index.ts:1252` -- add `FieldTypeConfig` interface after `PostTypeConfig` (line 1251), before the Runtime Data section comment (line 1253)
     - `scripts/generate-schema.js:8-11` -- add third entry to `schemas` array: `{ type: 'FieldTypeConfig', out: \`${outDir}/field-type.schema.json\` }`
     - `scripts/check-schema-freshness.js:13` -- add `'field-type.schema.json'` to `schemaFiles` array; add a third `execSync` call after line 40 generating FieldTypeConfig (mirrors the existing SectionConfig + PostTypeConfig blocks)
     - `scripts/lint-config.js:17` -- update enum validation to include `'field-type'`
     - `package.json:18` -- change `lint:config:field-types` script to pass `--schema=field-type` flag: `node scripts/lint-config.js --schema=field-type site/web/app/plugins/wp-component-editor/configs/field-types`
   - `FieldTypeConfig` shape (per spec Data Models):
     ```typescript
     export interface FieldTypeConfig {
       label: string;
       handle: string;
       icon: string;
       description: string;
       category: string;
       fields: SectionConfigField[];
     }
     ```
   - After implementation: run `npm run generate:schema` to emit `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`; verify the file commits with the expected shape (top-level `$ref: '#/definitions/FieldTypeConfig'`)
   - Validation: `npm run type-check && npm run generate:schema && npm run check:schema && npm run lint:config:field-types && npm test` all pass; the new schema exists and validates against all 23 currently-existing field-type YAMLs (will detect any malformed YAML, including ones the migration in Phase 5 will move)
   - Generator template: `coding/general.md` -- TypeScript type + Node script edits; no React, no refactor
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation (runs type-check, schema generation, freshness check, lint:config, vitest)
   - Context files:
     - `src/types/index.ts` -- file being modified; SectionConfig at 1167-1191, PostTypeConfig at 1235-1251 (patterns to mirror)
     - `scripts/generate-schema.js` -- file being modified; existing schemas array at lines 8-11
     - `scripts/check-schema-freshness.js` -- file being modified; existing schemaFiles array at line 13, existing generation blocks
     - `scripts/lint-config.js` -- file being modified; args handling at lines 6-10, validation at line 17
     - `package.json` -- file being modified; existing `lint:config:field-types` script at line 18
     - `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` -- top 30 lines for shape reference
     - `.context/praxis/specs/field-type-coverage-audit/spec.md` -- Data Models section defines the FieldTypeConfig shape

**Gotchas**:
- Per `schema-generation-invariant` lesson (weight 1): never hand-edit `field-type.schema.json` — always regenerate via `npm run generate:schema`. The freshness check enforces this.
- Per `cross-source-schema-parity` lesson (weight 5): the FieldTypeConfig type, the generated JSON schema, and the YAML files in `configs/field-types/` are now three sources of truth for the field-type shape — keep them aligned via the regeneration pipeline; do not allow drift.
- The existing `lint:config:field-types` script currently defaults to `--schema=component` (wrong) — the package.json edit fixes this AND the script's enum validation must accept the new value first, so order matters: edit `scripts/lint-config.js:17` before editing `package.json`.
- Running `npm run lint:config:field-types` after this change WILL validate the 23 existing field-type YAMLs against the new schema. Some may have non-conforming shapes (extra keys, missing required keys). Per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3): fix those in scope as part of this task; don't defer.

---

### Phase 4: Loader Error Surfacing

**Goal**: Replace silent-skip in `AdminPages::scanFieldTypesDirectory()` with capture-and-surface; render WordPress admin notices on the config-editor admin pages.
**Complexity**: 3hr total
**Dependencies**: Phase 3 (schema validation is part of the new error-capture surface)

**Tasks**:

1. **ftc-4-1**: Add `opis/json-schema` to composer requires; extend `AdminPages::scanFieldTypesDirectory()` to return errors alongside results; extend `AdminPages::loadFieldTypes()` to aggregate errors; add a new `renderFieldTypeLoadErrors()` method hooked to `admin_notices` with screen-gating
   - Files:
     - `site/composer.json` -- add `"opis/json-schema": "^2.4"` to requires
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:523-550` -- replace `scanFieldTypesDirectory()` to return `['results' => [], 'errors' => []]` tuple; capture `ParseException` per-file as `{file, type: 'parse', error: message}`; capture non-array parse-result as `{file, type: 'parse', error: 'YAML must parse to an array'}`; load `field-type.schema.json` (Phase 3 output) and validate each parsed array, capturing schema failures as `{file, type: 'schema', error: message, path: pointer}`
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php:459-513` -- update `loadFieldTypes()` to accumulate errors from both free and premium scans into a new instance property `$this->fieldTypeLoadErrors`; preserve handle-collision warning path (line 499) — add the collision as an error entry `{file, type: 'collision', handle, otherFile}` so all three categories surface in admin notices uniformly
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` -- new public method `renderFieldTypeLoadErrors()` that reads `$this->fieldTypeLoadErrors` (which `loadFieldTypes` populates as a side effect of being called from the admin page render) and emits one `<div class="notice notice-error is-dismissible">` per error, with screen-gating via `$_GET['page']` check (config pages: `wce-config`, `wce-config-content-types`, `wce-config-edit`)
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php:69` -- after the existing `admin_menu` registration, add `add_action('admin_notices', [$adminPages, 'renderFieldTypeLoadErrors'])`
   - Pattern: `ConfigFormHandler::renderAdminNotice()` at `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php:99-117` is the canonical screen-gated admin-notice pattern; hook site at `wp-component-editor.php:72`. Mirror exactly.
   - JSON-Schema validation: use `Opis\JsonSchema\Validator` and `Opis\JsonSchema\Resolvers\SchemaResolver`. Resolve the schema once per request from `dirname(__DIR__) . '/schemas/field-type.schema.json'`. The library is well-documented for draft-07 (matches our schema output).
   - Validation:
     - `make test` (existing PHPUnit suite passes — no AdminPages-related regression)
     - New PHPUnit test in `site/web/app/plugins/wp-component-editor/tests/AdminPagesFieldTypeLoaderTest.php` covers: parse failure captured; non-array failure captured; schema-validation failure captured; collision captured; valid YAML produces no errors
     - agent-browser: deliberately malform one field-type YAML (e.g. add `handle: [unclosed array` to `wp-component-editor/configs/field-types/text.yaml`), navigate to the config-editor admin page (https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config), confirm error notice appears with file path + error message; restore the YAML; refresh; confirm notice disappears
   - Generator template: `coding/general.md` -- PHP changes; no React, no refactor (additive to existing class)
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation; PHP runtime code changes; browser verification required
   - Context files:
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` -- file being modified; scanFieldTypesDirectory at 523-550, loadFieldTypes at 459-513, isPremiumPluginActive at 560-562, getPremiumFieldTypesDirectory at 601-603
     - `site/web/app/plugins/wp-component-editor/includes/ConfigFormHandler.php` -- admin-notice pattern at lines 99-117
     - `site/web/app/plugins/wp-component-editor/wp-component-editor.php` -- hook attachment site at line 72
     - `site/composer.json` -- file being modified
     - Generator handoff from `ftc-3-1` -- `field-type.schema.json` path and shape
     - `.context/praxis/config/commands.json` -- WordPress admin URL + credentials for agent-browser
     - `site/web/app/plugins/wp-component-editor/tests/` -- existing PHPUnit pattern (read any existing test file for class structure)

**Gotchas**:
- The opis/json-schema library returns rich validation errors with JSON-Pointer paths to the failing property. Surface those (`/handle`, `/fields/2/type`) in the admin notice so the developer can locate the issue immediately.
- Hook the new admin-notice method via `wp-component-editor.php:72` AFTER the existing `admin_menu` registration so `loadFieldTypes` has been called by the time `admin_notices` fires. If load fires before `admin_notices`, the errors will be ready. If not (e.g. on a list page that doesn't render the editor), the errors won't be captured — that's fine, the notice simply doesn't appear.
- Per `wp-cross-plugin-hook-contract` (weight 3): the hardcoded premium directory path is intentional and `is_plugin_active`-gated — do not change that contract during this phase. If pro is inactive, only free YAMLs are validated; that's correct behaviour.
- The screen-gating MUST match the three config pages exactly (`wce-config`, `wce-config-content-types`, `wce-config-edit`) — gating on the wrong slug means notices either never fire or fire globally polluting unrelated admin screens.

---

### Phase 5: Migrate Premium YAMLs Free → Pro

**Goal**: Move 11 premium field-type YAML files from the free plugin directory to the pro plugin directory; verify free build's config-editor no longer surfaces them.
**Complexity**: 2.5hr total
**Dependencies**: Phase 2 (the diagram documents the "premium YAMLs in pro" rule), Phase 4 (so any malformed-YAML issues surface during migration with proper feedback)

**Tasks**:

1. **ftc-5-1**: Pre-migration grep + physical migration of 11 YAML files; verify free and premium config editors via agent-browser
   - Files to MOVE (from `site/web/app/plugins/wp-component-editor/configs/field-types/` to `site/web/app/plugins/wp-component-editor-pro/configs/field-types/`):
     - `post-object.yaml`
     - `taxonomy.yaml`
     - `user.yaml`
     - `menu.yaml`
     - `address.yaml`
     - `map.yaml`
     - `location.yaml`
     - `link.yaml`
     - `icon.yaml`
     - `block-padding.yaml`
     - `oembed.yaml`
   - Pre-migration audit (assumption A4):
     - `rg -F "configs/field-types/post-object"` across `tests/`, `src/`, `cli/`, `scripts/` — confirm no test or script hardcodes the path
     - Repeat for all 11 file names (or use one rg invocation: `rg -F "configs/field-types/" -g '!**/configs/field-types/**' -g '!*.json'`)
     - If hardcodes found: report as a Deviation; resolve in scope by updating the reference to use the pro directory
   - Pre-migration audit (assumption A7):
     - `rg -F "fieldTypes" src/admin/` — confirm no React-side filter conditionally surfaces premium field types
     - If filter found: report as a Deviation; the YAML migration alone may need to be paired with React-side logic changes
   - Migration: use `git mv` for each file (preserves git history); run `npm run lint:config:field-types` to verify all moved YAMLs still validate against the new schema (Phase 3)
   - Per-file YAML edit (if needed): some YAMLs may need their `category` field updated to use the canonical "WordPress Relational" / "WordPress Content" / "Compound" tier; verify against the existing premium `shortcode.yaml` for category-naming consistency
   - Pattern: per `refactors-replace` (weight 4): the migration removes the old approach (free-directory location) and replaces with the new (pro-directory location). Do NOT leave files in both locations.
   - Validation:
     - `git status` shows 11 file renames from free directory to pro directory (no duplicates, no leftover files)
     - `npm run lint:config:field-types` passes; the script must now lint BOTH directories (update package.json's `lint:config:field-types` invocation to scan the pro directory too, or invoke it twice — verify which during implementation)
     - `npm run type-check && npm run lint && npm test && npm run check:schema` all pass
     - `make test` passes (PHP unit tests)
     - agent-browser FREE site (https://free.wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config): the 11 migrated field types do NOT appear in the field-type picker when authoring a section
     - agent-browser PREMIUM site (https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config): the 11 migrated field types DO appear in the field-type picker
   - Generator template: `coding/refactor.md` -- migration with old-approach removal; `refactors-replace` is the load-bearing discipline
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation; browser verification on both sites
   - Context files:
     - `.context/praxis/specs/field-type-coverage-audit/spec.md` -- spec context, esp. Architecture Overview "Free/pro YAML topology"
     - `site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml` -- example of file being migrated (pattern reference for the others)
     - `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` -- example of existing premium YAML in the correct location (shape + category-naming reference)
     - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` -- the loader (no change here; this task verifies the loader handles the new file distribution correctly without modification)
     - `package.json` -- contains the `lint:config:field-types` script that may need extending to scan both directories
     - `.context/praxis/config/commands.json` -- WordPress admin URLs (free + premium) and credentials for agent-browser
   - Lesson: `refactors-replace` (weight 4)

**Gotchas**:
- Use `git mv` not `mv` + `git add` — preserves rename detection in git log + blame
- The `lint:config:field-types` script in `package.json:18` currently scans only the free directory; either extend it to also scan the pro directory (two invocations) or update its argument to a glob; verify the script's args handling supports the chosen approach (per Phase 3's research: it accepts one positional directory)
- After migration, agent-browser tests MUST run against BOTH sites — free (negative: fields absent) and premium (positive: fields present). A green test on premium alone doesn't validate the free/pro split.
- The loader's cross-plugin merge logic (lines 475-512) is unchanged by this task — it correctly sweeps both directories with collision-warning preserved. The migration relies on this; if the merge logic regresses, the agent-browser test on premium will fail.
- 11 file moves is a single logical commit; do not split unless one of the YAMLs requires content edits (in which case: one commit for the moves, one for the content fix)

---

### Phase 6: Close Global-Section YAML Gap

**Goal**: Author `global-section.yaml` in the pro plugin's directory; verify it surfaces in the config-editor picker on premium.
**Complexity**: 1hr total
**Dependencies**: Phase 5 (the new file lands in its correct home post-migration)

**Tasks**:

1. **ftc-6-1**: Author `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`
   - Files: NEW `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`
   - Pattern: existing `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` (the only existing premium YAML in pro) for shape; `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` for the common-fields block pattern
   - YAML contents must include:
     - `label: Global Section`
     - `handle: global-section`
     - `icon: <appropriate dashicon — likely "screenoptions" or "admin-page">`
     - `description: <one-sentence picker tooltip>`
     - `category: WordPress Relational` (it's a reusable section reference, structurally similar to relational fields)
     - `fields: <configuration form for the global-section field — what a developer sets when adding it to a section>`
   - Read `src/components/fields/GlobalSectionField.tsx` to understand what configurable options the field accepts (e.g. `multiple`, `defaultValue`, anything tier-specific); the YAML's `fields` array describes these as configurable inputs in the config editor
   - Validation:
     - `npm run lint:config:field-types` passes against the new YAML (Phase 3 schema validation)
     - `npm run type-check && npm run lint && npm test` pass
     - agent-browser PREMIUM site: open the config editor's section authoring page, add a new field; "Global Section" appears in the field-type picker; selecting it surfaces the configuration form with the expected fields
   - Generator template: `coding/general.md` -- single new YAML file; no React, no refactor
   - Evaluator template: `evaluator/prompt.md` -- lightweight + browser evaluation
   - Context files:
     - `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` -- existing premium YAML for shape reference
     - `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` -- common-fields block pattern (for the configuration form)
     - `src/components/fields/GlobalSectionField.tsx` -- the React component whose configurable options the YAML describes
     - `src/components/fields/GlobalSectionField.test.tsx` -- tests reveal which props the component uses (helpful for designing the YAML's `fields` array)
     - Generator handoff from `ftc-3-1` -- the field-type.schema.json shape
     - `.context/praxis/config/commands.json` -- PREMIUM admin URL + credentials for agent-browser

**Gotchas**:
- The handle MUST match the FieldType union literal: `global-section` (kebab-case, matching `src/types/index.ts:39-65`)
- Do NOT add a `global-section.yaml` to the free plugin's directory — global-section is premium-only per `build-profiles/free.yaml` (the `global-sections` group is false)
- The `category` choice matters for picker grouping; "WordPress Relational" is the existing canonical category for fields that reference other entities (matches taxonomy, post-object, user, menu) — global-section references reusable section bundles, conceptually adjacent

---

### Phase 7: Fix Dropdown Open-Fetch Behaviour

**Goal**: Remove `enabled: search.trim().length > 0` gate from `usePostSearch` and `useUserSearch`; verify SearchCombobox loading state renders correctly on initial open; add unit tests.
**Complexity**: 2hr total
**Dependencies**: None (structurally independent; sequenced after Phase 6 for narrative)

**Tasks**:

1. **ftc-7-1**: Remove length-gate from two hooks; verify SearchCombobox loading state; add unit tests
   - Files:
     - `src/hooks/usePostSearch.ts:47` -- change `enabled: enabled && search.trim().length > 0` to `enabled: enabled` (or just remove the `enabled` key entirely if the default-true behaviour is preferred, but keep the prop-driven enabled for callers who may want to disable explicitly)
     - `src/hooks/useUserSearch.ts:49` -- same change
     - `src/hooks/usePostSearch.test.ts` -- new or extended tests verifying: (a) empty search with `enabled: true` triggers a fetch, (b) loading state is exposed during fetch, (c) results returned for empty search
     - `src/hooks/useUserSearch.test.ts` -- same shape
   - Pre-implementation grep (assumption A2):
     - `rg -F "usePostSearch" src/` — confirm callers: PostObjectField.tsx:67, LinkField.tsx:79 (per research)
     - `rg -F "useUserSearch" src/` — confirm caller: UserField.tsx:55 (per research)
     - Confirm no caller passes `enabled: false` expecting the length-gate to be the only enablement signal (per research: none do — all three rely on the default)
   - SearchCombobox verification (assumption A1):
     - Read `src/components/ui/search-combobox.tsx:130, 191-195` — per research, the loading branch ALREADY exists (`{loading && <Loader2 .../>}` at lines 191-195) AND `showDropdown` includes `loading || error || results.length > 0` (line 130), so the dropdown shows the spinner when the empty-search fetch is in flight
     - If verification confirms the existing behaviour: NO edit needed to SearchCombobox
     - If verification surfaces a gap: edit in scope (per `discovery-first-scope-expansion-vs-phase-boundary-deferral` weight 3)
   - Validation:
     - `npm run type-check && npm run lint && npm test` all pass
     - `npm run build:free && npm run build:premium` complete (required for browser testing per `bundle-rebuild-precondition-for-typescript-regressions` weight 5)
     - agent-browser PREMIUM site: open a post that uses a post-object field; click the dropdown without typing; observe a loading spinner followed by a result list (first page of posts); repeat for user field and link field (the page-search variant in LinkField)
   - Generator template: `coding/react-component.md` -- TypeScript hook + Vitest test changes; non-JSX TypeScript modules that consume the apiFetch and mock-stability disciplines per the template's "Selection guidance (non-JSX edge cases)" section
   - Evaluator template: `evaluator/prompt.md` -- full-suite evaluation; React tree changes require browser verification
   - Context files:
     - `src/hooks/usePostSearch.ts` -- file being modified; line 47 is the gate
     - `src/hooks/useUserSearch.ts` -- file being modified; line 49 is the gate
     - `src/hooks/usePostSearch.test.ts` -- file being extended
     - `src/hooks/useUserSearch.test.ts` -- file being extended
     - `src/hooks/useTermSearch.ts` -- reference for the no-gate pattern (line 48 has no length guard); the fix brings usePostSearch/useUserSearch into alignment with this
     - `src/components/ui/search-combobox.tsx` -- caller of the loading state; lines 130 + 191-195 are the relevant render branches
     - `src/components/fields/PostObjectField.tsx`, `LinkField.tsx`, `UserField.tsx` -- callers of the hooks; verify no regression
     - `.context/praxis/config/commands.json` -- PREMIUM admin URL for agent-browser
   - Lesson: `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) -- bundle rebuild required between source edit and browser test
   - Lesson: `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) -- if SearchCombobox verification surfaces a gap, fix in scope

**Gotchas**:
- The `enabled` flag passed by the caller (e.g. `PostObjectField`) should still be respected — removing the entire `enabled` key would prevent callers from explicitly disabling the hook. Keep the prop-driven `enabled` and only remove the length-gate part of the boolean.
- WP REST API for `/wp/v2/posts?search=` returns the first page of results when `search=""` — this is the expected behaviour, not an error. Same for `/wp/v2/users?search=`.
- After the fix, opening the dropdown triggers a network request immediately. If a user opens and closes the dropdown rapidly, multiple requests may fire; TanStack Query's default deduplication handles this (same queryKey → one in-flight request). No additional debouncing needed.
- Per `mock-referential-stability` (weight 3): test mocks for these hooks (in the Vitest tests + any consumer-component tests) must use module-level constants for return values, not inline objects.

---

### Phase 8: Extend Kitchen-Sink

**Goal**: Add every missing field type to `kitchen-sink-{free,premium}.yaml` fixtures and extend the corresponding spec assertions.
**Complexity**: 6hr total (largest phase; 33 field-type additions across two fixtures)
**Dependencies**: Phase 5 (migrated YAMLs land first), Phase 6 (global-section YAML in place), Phase 7 (dropdown UX fixed so any relational-field assertions work as expected)

**Tasks**:

1. **ftc-8-1**: Extend free-tier kitchen-sink — add 21 missing field types to `kitchen-sink-free.yaml`; extend `tests/e2e/free/kitchen-sink.spec.ts` Chains 1 + 4 with Layer 1 + Layer 2 (+ Layer 3 for compounds) assertions
   - Files:
     - `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` -- append field definitions for: email, number, url, password, select, radio, checkbox, switch, hidden, color, calendar, datetime, date-range, time, range, image, file, gallery, wysiwyg, children, repeater, tabs (21 fields per research)
     - `tests/e2e/free/kitchen-sink.spec.ts` -- extend Chain 1 (config-editor authoring; lines 159-186 per research) with field-fill + Layer 2 contains-assertion per new field; extend Chain 4 (publish + render; lines 303-423) with new field values in `sectionValues` + Layer 3 fragment-readback assertions
   - Field-by-field assertion shape per `playwright-spec-multi-layer-assertion-shape` (weight 4):
     - **Layer 1**: `page.getByLabel('<Label>').fill('<test value>')` for text-like fields; `page.getByRole('combobox', { name: '<Label>' }).click()` + `.getByRole('option', { name: '<value>' }).click()` for select/radio/etc.
     - **Layer 2**: `expect(yaml).toContain('handle: <handle>')` and `expect(yaml).toMatch(/type: <type>/m)` for each new field — confirms the YAML round-trips through the config editor
     - **Layer 3** (compound fields only — none in free tier per research, but children/tabs/repeater nest; treat as structural): `expect(parsed).toMatchObject({ <handle>: <expected value> })` against the fragment-readback data-test-data parse
   - Pattern: existing Chain 1 free-tier assertions at `tests/e2e/free/kitchen-sink.spec.ts:159-186` are the copy-paste reference
   - Layout fields (children, tabs, repeater) need representative nested sections in the fixture YAML — keep nesting shallow (one level of nesting suffices to verify the field type round-trips)
   - Validation:
     - `npm run type-check && npm run lint && npm test` pass
     - `npm run build:free && npm run build:premium` complete (per `bundle-rebuild-precondition-for-typescript-regressions` weight 5)
     - `npx playwright test --project=setup-free` then `npx playwright test --project=kitchen-sink-free --project=spot-check-free` all pass against the free Docker site
     - The fixture YAML validates against the spec's component.schema.json (existing `npm run lint:config` covers this)
   - Generator template: `coding/general.md` -- Playwright spec + YAML fixture additions; no React, no refactor
   - Evaluator template: `evaluator/prompt.md` -- full-suite + Playwright evaluation
   - Context files:
     - `tests/e2e/fixtures/sections/kitchen-sink-free.yaml` -- file being extended
     - `tests/e2e/free/kitchen-sink.spec.ts` -- file being extended; existing patterns at Chain 1 (159-186), Chain 4 (303-423)
     - `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` -- reference for how compound fields (link) are represented in YAML
     - `.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md` -- the load-bearing discipline for assertion shape
     - Generator handoff from `ftc-1-1` -- the coverage table tells you which free fields are missing
   - Lesson: `playwright-spec-multi-layer-assertion-shape` (weight 4) -- Layer 1 + Layer 2 (+ Layer 3 for compounds) per new field
   - Lesson: `bundle-rebuild-precondition-for-typescript-regressions` (weight 5)
   - Lesson: `regression-net-chain-pair-and-reachability` (weight 4) -- verify each new field's data flow from fixture → React render → DOM before authoring the assertion
   - Lesson: `cross-spec-test-helper-duplication-silent-drift` (weight 4) -- if any helper is needed (e.g. `parseHiddenInputWrapper`), use the existing shared helper at `tests/e2e/utils/` rather than inlining

2. **ftc-8-2**: Extend premium-tier kitchen-sink — add 12 missing field types to `kitchen-sink-premium.yaml`; extend `tests/e2e/premium/kitchen-sink.spec.ts` with corresponding assertions
   - Files:
     - `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` -- append field definitions for: post-object, taxonomy, user, menu, block-padding, address, map, location, oembed, global-section, shortcode, icon (12 fields per research)
     - `tests/e2e/premium/kitchen-sink.spec.ts` -- extend Chains 1 + 4 (mirroring free-tier task's shape)
   - Field-by-field assertion shape: as above, with **Layer 3 mandatory for compound fields** (block-padding, address, map, location, link/already present, shortcode) per `playwright-spec-multi-layer-assertion-shape`
   - Relational fields (post-object, taxonomy, user, menu): need fixture data — create a deterministic post / term / user / menu via REST or WP-CLI before the field assertion, reference it from `sectionValues`, clean up in `afterAll`
   - Global-section field: requires a pre-existing global section in the test environment — create via REST POST to `/wce/v1/global-sections` in test setup, reference its UUID in `sectionValues`, clean up
   - Shortcode field: register a deterministic test shortcode via mu-plugin (the existing `tests/e2e/mu-plugin/wce-e2e-fixtures.php` is the right place) so it's discoverable; reference it in the fixture
   - Validation:
     - `npm run type-check && npm run lint && npm test` pass
     - `npm run build:premium` completes
     - `npx playwright test --project=setup-premium` then `npx playwright test --project=kitchen-sink-premium --project=spot-check-premium` all pass against the premium Docker site
   - Generator template: `coding/general.md` -- Playwright + YAML fixture work
   - Evaluator template: `evaluator/prompt.md` -- full-suite + Playwright evaluation
   - Context files:
     - `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` -- file being extended
     - `tests/e2e/premium/kitchen-sink.spec.ts` -- file being extended
     - `tests/e2e/mu-plugin/wce-e2e-fixtures.php` -- mu-plugin for any required premium-specific fixture (test shortcode registration, deterministic terms)
     - Generator handoff from `ftc-8-1` -- free-tier task's chain extension shape (mirror it for premium)
     - Generator handoff from `ftc-1-1` -- the coverage table tells you which premium fields are missing
     - `.context/praxis/lessons/playwright-spec-multi-layer-assertion-shape.md`
   - Lessons: same as ftc-8-1, plus `host-vs-container-path-discipline` (weight 3) if any new fixture-path env vars are introduced

**Gotchas**:
- 33 field-type additions across two tasks is the largest body of work in the spec. If iteration cycles drag, split each task further by field-category (e.g. ftc-8-1a for free-tier Selection fields, ftc-8-1b for free-tier Date/Time fields). Record as a Plan Deviation.
- The kitchen-sink fixtures are exercised by both Chain 1 (round-trips through config-editor UI) and Chain 4 (round-trips through render pipeline). Adding a field to the YAML implicitly extends both. Both layers must be updated to cover the new field; missing one layer means a silent gap.
- Premium relational fields (post-object, taxonomy, user, menu) require pre-existing instances of the relational target in the test environment. The mu-plugin can register deterministic posts/terms/users via the `wp_loaded` hook for guaranteed availability.
- Per `regression-net-layer-2-surfaces-real-production-bugs` (weight 4): if Layer 2 assertions surface a real bug during this work (e.g. a field doesn't round-trip its YAML correctly), fix in scope.

---

### Phase 9: Data-Refresh Dropdown Spot-Check

**Goal**: Author a self-contained Playwright spot-check validating that newly-created posts appear in a relational-field dropdown without page refresh (regression-pins Phase 7's UX fix).
**Complexity**: 2hr total
**Dependencies**: Phase 7 (the UX fix being validated)

**Tasks**:

1. **ftc-9-1**: Author `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`
   - Files: NEW `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`
   - Pattern: existing spot-check spec at `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts` for self-containment + afterEach cleanup shape; existing spot-check at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` for premium-tier setup
   - Spec shape:
     - `test.beforeEach`: navigate to admin, capture REST nonce
     - `test('newly created post appears in post-object dropdown on re-open without refresh')`:
       - Create a deterministic post via REST POST `/wp-json/wp/v2/posts` with title `Spot Check Post ${Date.now()}` and `status: 'publish'`; capture postId
       - Navigate to an edit page for a fixture post that uses a section with a post-object field
       - Open the post-object dropdown (click to focus, no typing)
       - Layer 1 assertion: a loading indicator is visible (`data-testid="search-loading"` per SearchCombobox)
       - Layer 1 assertion: the newly-created post title appears in the result list within a reasonable timeout (e.g. `page.getByRole('option', { name: testPostTitle })` resolves)
       - Layer 2 assertion: REST GET `/wp-json/wp/v2/search?search=<testPostTitle>&type=post` returns the post (proves server-side queryability, not just UI cache)
     - `test.afterEach`: REST DELETE the created post (`/wp-json/wp/v2/posts/<postId>?force=true`); catch errors and log (don't fail teardown)
   - Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4): this is SYNTHETIC Playwright, not agent-browser. No DO-NOT-REVERT markers, no live posts (222/224), no agent-browser orchestration.
   - Per `fixture-isolation-for-round-trip-tests` (weight 5): test creates its own fixture, cleans up in afterEach; never modifies committed fixtures.
   - Validation:
     - `npm run type-check && npm run lint && npm test` pass
     - `npx playwright test --project=setup-premium` then `npx playwright test tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts` passes
     - The spec must FAIL if Phase 7's hook fix is reverted (regression-net invariant — verify by temporarily reverting `src/hooks/usePostSearch.ts:47`, running the spec, observing failure, restoring the fix)
   - Generator template: `coding/general.md` -- Playwright spec authoring
   - Evaluator template: `evaluator/prompt.md` -- Playwright evaluation
   - Context files:
     - `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts` -- self-contained spot-check pattern (REST setup, afterEach cleanup)
     - `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` -- premium-tier spot-check setup pattern
     - `src/components/ui/search-combobox.tsx` -- the `data-testid="search-loading"` selector + dropdown render branches
     - `src/components/fields/PostObjectField.tsx` -- the field whose dropdown is being tested
     - `playwright.config.ts` -- premium project configuration
     - `tests/e2e/fixtures/post-types/wce_e2e_test.yaml` -- existing fixture post-type that may already include a post-object field, or needs extension
     - Generator handoff from `ftc-7-1` -- the hook fix being regression-pinned
     - `.context/praxis/config/commands.json` -- PREMIUM admin URL + credentials
   - Lesson: `playwright-spec-multi-layer-assertion-shape` (weight 4) -- Layer 1 + Layer 2
   - Lesson: `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) -- this is synthetic
   - Lesson: `fixture-isolation-for-round-trip-tests` (weight 5) -- create + cleanup, never modify committed fixtures
   - Lesson: `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) -- rebuild needed since this regression-pins a TS hook fix

**Gotchas**:
- The fixture post-type used by the test (`wce_e2e_test` or a new one) must include a section that uses a `post-object` field. If the existing fixture doesn't, extend it OR author a new fixture for this spot-check. Per `host-vs-container-path-discipline` (weight 3): any new fixture-path additions need the env-var propagation to be three-layer-aligned.
- The post-object field's REST query goes against `/wp/v2/search?type=post&search=`. The newly-created post must be indexable; WP indexes on publish, so creating with `status: 'publish'` is essential.
- Cleanup discipline: `force=true` on the DELETE bypasses trash. If cleanup fails the next test run may collide with the leftover post — log + don't fail teardown.
- The spec should NOT add the test post-object field to the kitchen-sink fixture's permanent shape (separate concern from Phase 8); it creates the post as part of its own setup.

---

### Phase 10: Close the Audit (Update Coverage Table)

**Goal**: Re-walk the coverage table from Phase 1; mark every previously-❌ cell as ✅ or annotate with Deviation rationale; confirm the audit is closed.
**Complexity**: 1hr total
**Dependencies**: Phases 5, 6, 7, 8 (all gaps must be closed)

**Tasks**:

1. **ftc-10-1**: Update `.context/praxis/diagrams/architecture/field-type-coverage.md` with final state
   - Files: `.context/praxis/diagrams/architecture/field-type-coverage.md` (Phase 1's deliverable)
   - Two-pass audit per `two-pass-acceptance-audit` (weight 3):
     - Pass 1: verify the handoff (table content) reasoning is substantive — every cell change is justified
     - Pass 2: independently re-read each source-of-truth file (FieldRenderer.tsx, build-profiles, configs/field-types/, kitchen-sink-{free,premium}.yaml) and confirm the table claims hold
   - For every cell that remains ❌: add an inline Deviation note explaining why (e.g. "global-section: kitchen-sink coverage deferred to a follow-up spec because <reason>") — the spec's success criterion is "no unexplained ❌"
   - If Phases 3-9 surfaced any new touchpoint not in the original diagram (Phase 2 deliverable): update `.context/praxis/diagrams/architecture/field-type-addition-surface.md` accordingly (a new column / decision branch). This is the only place where Phase 10 may touch Phase 2's output.
   - Add a changelog entry to the table's frontmatter recording the close-of-audit
   - Validation: visual review against source-of-truth files; cross-check with `rg -F` for any touchpoint-name across the codebase
   - Generator template: `coding/general.md` -- markdown deliverable
   - Evaluator template: `evaluator/prompt.md` -- lightweight markdown evaluation; two-pass audit
   - Context files:
     - `.context/praxis/diagrams/architecture/field-type-coverage.md` -- file being updated (Phase 1 deliverable)
     - `.context/praxis/diagrams/architecture/field-type-addition-surface.md` -- diagram (Phase 2 deliverable) — only updated if a new touchpoint emerged
     - Generator handoffs from all prior phases (especially Phases 5, 6, 7, 8) -- the work whose completion the table records
     - Every source-of-truth file the table references (sampled per Pass 2)
   - Lesson: `two-pass-acceptance-audit` (weight 3) -- the deliberate two-pass discipline
   - Lesson: `audit-procedure-as-template-deliverable` (weight 4) -- the audit's deliverable IS its primary output

**Gotchas**:
- The two-pass audit must actually be two passes, not one pass with cosmetic re-statement. Pass 1 reads the handoff; Pass 2 reads the files independently. If Pass 2 disagrees with Pass 1's claim, the handoff is wrong.
- If a remaining ❌ cell exists for a defensible reason (e.g. some field type's kitchen-sink integration was found to be infeasible without redesigning the fixture topology), record as a Deviation — the spec accepts these provided they're explicit, not silent.
- This phase is NOT a place to do new implementation work. If Pass 2 surfaces a missing migration or a malformed YAML, raise as a deviation requiring a back-to-Phase-N retry, not an in-Phase-10 fix.

---

## Diagram Impact

- `.context/praxis/diagrams/architecture/field-type-coverage.md` (NEW): created by ftc-1-1, updated by ftc-10-1. Records the audit's current and final state.
- `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (NEW): created by ftc-2-1, optionally updated by ftc-10-1 if a new touchpoint emerges.
- `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md`: not affected. The cross-plugin field-type discovery infrastructure documented in this existing diagram is unchanged by the spec (we use the existing loader; we don't modify the bridge).
- `.context/praxis/diagrams/architecture/overall-architecture.md`: not affected. Changes are local to the loader and the React hooks; the context-provider hierarchy is unchanged.
- `.context/praxis/diagrams/architecture/reconciliation-flow.md`: not affected. No changes to reconciliation logic.
- `.context/praxis/templates/generator/react-component.md`: edited by ftc-2-2 (five-touchpoint section updated to point at the new diagram).

## Lesson Suggestions

- **Phase 1 (ftc-1-1)**: `two-pass-acceptance-audit` (weight 3) -- the coverage table's accuracy depends on independent verification against source files; the two-pass discipline catches the failure mode "table claims something the codebase contradicts"
- **Phase 2 (ftc-2-1, ftc-2-2)**: `cross-source-schema-parity` (weight 5) -- the diagram becomes a third source of truth for the touchpoint surface (alongside the coverage table and the react-component.md template); keep aligned
- **Phase 3 (ftc-3-1)**: `schema-generation-invariant` (weight 1) -- never hand-edit schemas, always regenerate; `cross-source-schema-parity` (weight 5) -- TS type + JSON schema + YAML files must stay aligned; `feature-flag-constants-live-in-two-places` (weight 2) -- not directly applicable but exemplifies the same shape of "this thing lives in N places, keep them aligned"; `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) -- if `npm run lint:config:field-types` surfaces a malformed existing YAML, fix in scope
- **Phase 4 (ftc-4-1)**: `wp-cross-plugin-hook-contract` (weight 3) -- the existing cross-plugin discovery contract must be preserved; `wp-apifetch-parse-false-rejects` (weight 3) -- not directly applicable but exemplifies the same shape of "test mocks must match the runtime contract" for the new PHP tests
- **Phase 5 (ftc-5-1)**: `refactors-replace` (weight 4) -- migration removes the old approach, doesn't keep both; `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) -- if pre-migration grep surfaces hardcoded paths, fix in scope; `predecessor-scaffolding-cleanup-at-contract-shift` (weight 2) -- when the YAML location contract shifts, any consumer that hardcoded the old location is scaffolding-debt to clean up
- **Phase 6 (ftc-6-1)**: None directly — single new YAML file following an established pattern; risk pattern is low
- **Phase 7 (ftc-7-1)**: `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) -- rebuild required between source edit and browser test; `mock-referential-stability` (weight 3) -- test mocks for hooks need module-level constants; `userEvent-clipboard-polyfill-collision` (weight 2) -- not directly applicable but exemplifies how test polyfills can collide with hook behaviour; `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) -- if SearchCombobox loading state is missing, fix in scope
- **Phase 8 (ftc-8-1, ftc-8-2)**: `playwright-spec-multi-layer-assertion-shape` (weight 4) -- Layer 1 + Layer 2 + Layer 3 for compounds; `bundle-rebuild-precondition-for-typescript-regressions` (weight 5); `regression-net-chain-pair-and-reachability` (weight 4) -- verify each field's data flow is reachable before authoring assertions; `cross-spec-test-helper-duplication-silent-drift` (weight 4) -- use shared helpers, not inline copies; `regression-net-layer-2-surfaces-real-production-bugs` (weight 4) -- if Layer 2 surfaces a bug, fix in scope; `static-context-briefing-inaccuracy-as-iter-1-signal` (weight 3) -- iter-1 briefing inaccuracies (e.g. a field's REST shape isn't what the brief claims) are normal, adapt on iter-2
- **Phase 9 (ftc-9-1)**: `playwright-spec-multi-layer-assertion-shape` (weight 4); `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) -- this is synthetic, NOT a live-user repro; `fixture-isolation-for-round-trip-tests` (weight 5); `bundle-rebuild-precondition-for-typescript-regressions` (weight 5); `regression-net-chain-pair-and-reachability` (weight 4)
- **Phase 10 (ftc-10-1)**: `two-pass-acceptance-audit` (weight 3) -- the load-bearing discipline for closing the audit; `audit-procedure-as-template-deliverable` (weight 4) -- the table IS the deliverable, not an afterthought

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase (not invented)
  - Examples throughout: `src/hooks/usePostSearch.ts:47`, `scripts/generate-schema.js:8-11`, `AdminPages.php:523-550`, `tests/e2e/free/kitchen-sink.spec.ts:159-186`

- [x] No placeholders or TODOs in implementation steps
  - All edits specify exact files, lines, and content. The single intentionally-deferred decision (whether SearchCombobox needs an edit) is gated on a verification step with both branches specified.

- [x] Every task has executable validation command (not generic)
  - Examples: `npm run lint:config:field-types`, `npm run generate:schema && npm run check:schema`, `npx playwright test --project=kitchen-sink-free`, `make test`, agent-browser flows with explicit URLs

- [x] Integration points mapped to specific files
  - Examples: hook attachment at `wp-component-editor.php:69`, schema array at `generate-schema.js:8-11`, package.json script at `package.json:18`, hook gate at `usePostSearch.ts:47`

- [x] Gotchas documented with mitigation strategies
  - Each phase has a Gotchas subsection with specific mitigations

- [x] External dependencies have versions specified
  - opis/json-schema: `^2.4` (matches draft-07 generated schemas)

- [x] Edge cases listed with test approaches
  - Examples: malformed YAML deliberate-fail browser test in Phase 4; reverting Phase 7's hook fix to confirm Phase 9's regression-net catches it; pre-migration grep for hardcoded paths in Phase 5

- [x] Lesson suggestions target genuine risk patterns
  - Each phase's lesson suggestions are matched to the specific risk shape (e.g. `bundle-rebuild-precondition-for-typescript-regressions` only on phases with TS source edits + browser verification)

- [x] Template selections have rationale
  - Each task names the template with a one-line rationale (e.g. "coding/refactor.md -- migration with old-approach removal; refactors-replace is the load-bearing discipline")

- [x] Context files reference actual codebase paths
  - All context files paths verified against research findings; no placeholders

## Codebase Patterns Identified

- **Schema generation**: hardcoded type → schema mapping in `scripts/generate-schema.js:8-11`; freshness check via deep-key-sort diff in `scripts/check-schema-freshness.js:56-76`; YAML validation against schemas via AJV in `scripts/lint-config.js`. Extension shape: add a third entry to each script's hardcoded list.
- **Admin notice surfacing**: `ConfigFormHandler::renderAdminNotice()` at `ConfigFormHandler.php:99-117` is the canonical screen-gated pattern (gates on `$_GET['page']`, not `get_current_screen()`); hooked via `wp-component-editor.php:72`. Mirror for the new field-type-load-error surfacing.
- **Cross-plugin field-type discovery**: hardcoded directory paths + `is_plugin_active()` gate in `AdminPages.php:560-562, 588-604`. Loader sweeps both directories with collision warning at `:498-499`. Established in wpi-6-3; do not modify the contract.
- **Field component registration**: five-touchpoint surface documented at `templates/generator/react-component.md:111-148`; extends to ~10-12 touchpoints per research findings. Phase 2 supersedes the inline list with a diagram pointer.
- **Multi-layer Playwright assertions**: established in `tests/e2e/free/kitchen-sink.spec.ts:159-186` (Chain 1) and `:303-423` (Chain 4). Layer 1 = UI fill + notice; Layer 2 = on-disk YAML read; Layer 3 = fragment readback parse. Codified in `playwright-spec-multi-layer-assertion-shape` lesson.
- **Spot-check shape**: self-contained per `tests/e2e/free/spot-check-clipboard-between-pages.spec.ts`; beforeEach REST setup, afterEach cleanup. Per `fixture-isolation-for-round-trip-tests`.
- **TanStack Query relational hooks**: `usePostSearch`, `useUserSearch`, `useTermSearch`, `useMenuList`, all in `src/hooks/`. Two have a length-gate bug (usePostSearch, useUserSearch); two work correctly (useTermSearch, useMenuList). Fix brings the broken two into alignment.
- **WordPress integration bridge**: established in `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md`. Not extended by this spec, but referenced by Phase 2's new diagram.

## Deviation Budget

**Expected deviations**: 4-6 across the spec's 14 tasks
**Reasoning**: This is a hybrid audit + remediation + UX-fix + infrastructure-hardening spec — four substantively different surfaces with their own iter-1 inaccuracy patterns per `static-context-briefing-inaccuracy-as-iter-1-signal` (weight 3). Specific deviation-prone surfaces:
- Phase 3: existing field-type YAMLs may have non-conforming shapes that the new schema flags — likely 1-2 in-scope fixes
- Phase 4: PHP-side schema validation library integration (opis/json-schema) may have iter-1 setup friction
- Phase 5: pre-migration grep may surface hardcoded path references requiring updates (assumption A4 outcome)
- Phase 7: SearchCombobox verification may surface a gap (assumption A1 outcome)
- Phase 8: 33 field types × 2 fixtures × multi-layer assertions = high surface area for iter-1 fixture/assertion mismatches; expect 2-3 deviations
- Phase 9: WP REST search indexing timing may require an explicit wait before the assertion resolves

Per `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3): all deviations resolved in scope unless they require architectural changes, in which case escalate to human decision.

## Dependencies & Integration Points

**External dependencies**:
- `opis/json-schema: ^2.4` (composer) -- PHP JSON-Schema draft-07 validation library; needed for Phase 4's loader error surfacing

**Integration points**:
- `wp-component-editor.php:69` -- admin_menu registration site for AdminPages; Phase 4 adds an `admin_notices` registration after this line
- `scripts/generate-schema.js:8-11` -- schema generation hardcoded list; Phase 3 extends
- `scripts/check-schema-freshness.js:13` -- freshness check hardcoded list; Phase 3 extends
- `scripts/lint-config.js:17` -- schema-type enum validation; Phase 3 extends
- `package.json:18` -- `lint:config:field-types` script; Phase 3 extends to pass `--schema=field-type`
- `src/types/index.ts:1252` -- insertion point for `FieldTypeConfig` type (after PostTypeConfig at line 1251)
- `src/hooks/usePostSearch.ts:47`, `src/hooks/useUserSearch.ts:49` -- length-gate edit sites for Phase 7
- `src/components/ui/search-combobox.tsx:130, 191-195` -- verification target for SearchCombobox loading state (assumption A1)
- `site/web/app/plugins/wp-component-editor/configs/field-types/` -- source directory for Phase 5 migration (11 files exit)
- `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` -- destination directory for Phase 5 migration; also home of Phase 6's new `global-section.yaml`
- `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` -- Phase 8 extension targets
- `tests/e2e/{free,premium}/kitchen-sink.spec.ts` -- Phase 8 extension targets; Chain 1 + Chain 4
- `tests/e2e/premium/` -- Phase 9 new spot-check spec location

## Risk Assessment

**High risk areas**:
- **Phase 4 PHP-side schema validation library integration**: opis/json-schema is well-documented but new to this codebase. Risk mitigation: keep the validation call simple (read schema → validate parsed array → collect errors); resist the temptation to abstract early.
- **Phase 5 free → pro YAML migration**: 11 file moves with cross-plugin loader expectations. Risk mitigation: pre-migration greps for hardcoded paths AND React-side filters (assumptions A4, A7); both-site agent-browser verification.
- **Phase 8 kitchen-sink extension breadth**: 33 field-type additions is the largest surface in the spec. Risk mitigation: per `playwright-spec-multi-layer-assertion-shape`, layer assertions catch silent gaps; if any field's round-trip surfaces a bug, fix in scope per `regression-net-layer-2-surfaces-real-production-bugs`.

**Unknown complexity**:
- **Phase 3 lint:config:field-types surface against existing YAMLs**: how many of the 23 existing field-type YAMLs will fail the new schema's validation? Unknown until iter-1; budget room for 1-2 in-scope corrections.
- **Phase 4 admin notice timing**: confirm `loadFieldTypes` fires before `admin_notices` on the config-editor admin pages. If not, the errors may not surface; mitigation is to explicitly call `loadFieldTypes` from the admin-notice handler if needed (small refactor).
- **Phase 7 WP REST behaviour on empty search**: confirm `/wp/v2/posts?search=` returns the first page (not 400, not empty) — the assumption is documented but not exercised by the existing codebase.

## Success Criteria

- [ ] The coverage table exists and lists all 43 field types (FieldType union runtime member count) with no unexplained ❌ cells (Spec AC #1)
- [ ] The prevention diagram exists and is referenced from `react-component.md` (Spec AC #2)
- [ ] `field-type.schema.json` exists, is generated from `FieldTypeConfig`, and is freshness-checked (Spec AC #3)
- [ ] `npm run lint:config:field-types` validates field-type YAMLs against the schema (Spec AC #4)
- [ ] Malformed YAMLs surface as admin notices on config-editor pages (Spec AC #5, browser-verified)
- [ ] All 11 premium YAMLs live in pro; free picker hides them, premium picker shows them (Spec AC #6, browser-verified on both sites)
- [ ] `global-section.yaml` surfaces in the premium picker (Spec AC #7, browser-verified)
- [ ] Opening a relational dropdown without typing shows a loading state then a list (Spec AC #8, agent-browser + Phase 9 spot-check verified)
- [ ] Kitchen-sink runs green on both free and premium with new field-type fixtures (Spec AC #9)
- [ ] Data-refresh spot-check runs green on premium (Spec AC #10)
- [ ] `npm run type-check && npm run lint && npm test && npm run check:schema && npm run lint:config && npm run lint:config:field-types && make test` all green at spec close (Spec AC #11)
- [ ] No regression in existing functionality (verified via full Playwright suite + PHPUnit suite at every phase boundary)
