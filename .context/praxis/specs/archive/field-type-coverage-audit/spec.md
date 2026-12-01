# Feature: Field-Type Coverage Audit

## Problem Statement

The WP Component Editor ships 43 field types across a dual free/premium plugin topology (the original spec drafting cited "34" — that was a stale count corrected during ftc-1-1's task-creation review; the runtime `FieldType` union member count is the authoritative source). During the `wordpress-integrations` spec (Phase 6, ShortcodeField), a gap surfaced: the new premium field had a working React component, feature flag, registry entry, and JSON schema — but the config-editor's field-type picker did not know about it. Authors using the config editor could not add the field to a section. The cause was a missing `wp-component-editor-pro/configs/field-types/shortcode.yaml`. The gap was patched inline as part of wpi-6, but the underlying questions went unanswered: how many other field types have similar gaps, and what prevents the next one?

A research audit conducted during spec exploration surfaced four substantive findings beyond the originating gap:

1. **A second instance of the same bug**: `global-section` (premium) has no field-type YAML at all — neither in free nor in pro. The bug is structurally identical to shortcode's, just discovered later.
2. **A latent free/pro split that was never completed**: 11 premium field-type YAMLs (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) currently live in `wp-component-editor/configs/field-types/` (the free plugin's directory). When the `premium-architecture-and-section-tools` spec split the plugin into free and pro, the React components and feature flags moved correctly but these YAMLs were missed. As a consequence the free plugin's config editor surfaces premium field types to developers who don't have pro active — misleading UX and a violation of the free/pro boundary.
3. **A real dropdown UX bug in relational fields**: `usePostSearch` and `useUserSearch` gate their queries on `search.trim().length > 0`. When a user opens a relational-field dropdown without typing, the query is disabled — no fetch, no loading state, no list. The user must type a character before any data appears. This violates the basic expectation that opening a dropdown shows you what's in it. The bug affects post-object, user, and link (LinkField inherits via usePostSearch). Taxonomy and menu fields behave correctly.
4. **Silent failure mode in the field-type loader**: `AdminPages::scanFieldTypesDirectory()` catches `ParseException` and `continue`s without surfacing any error. A developer authoring a malformed YAML sees "my field doesn't appear in the picker" with no feedback signal. There is also no JSON schema for field-type YAMLs (unlike section configs and post-type configs), so even valid YAML can have shape errors that propagate silently into the React picker.

The spec's goal is to **close all four gaps and leave behind preventive context** so the next field-type addition lands all touchpoints first time. The preventive context has two artefacts: a **prevention diagram** describing the full touchpoint surface a developer must cover, and a **hand-maintained coverage table** recording each field type's current compliance. Neither artefact is automated; both are reference material for human and AI developers who add field types in the future.

This is a hybrid audit + remediation + UX-fix + infrastructure-hardening spec. It is not a feature-build spec.

## Epistemic Humility

### What We Know (HIGH confidence)

- The shortcode field's config-editor YAML pattern works end-to-end (manually verified during spec exploration — shortcode.yaml surfaces in the picker on premium).
- The cross-plugin field-type discovery infrastructure (`AdminPages::loadFieldTypes()` sweeping both `wp-component-editor/configs/field-types/` and `wp-component-editor-pro/configs/field-types/`) was added in `wpi-6-3` and works correctly. No plumbing fix is needed before the migration.
- The dropdown bug's root cause is `enabled: enabled && search.trim().length > 0` at `src/hooks/usePostSearch.ts:47` and `src/hooks/useUserSearch.ts:49`. Taxonomy (`useTermSearch`) and menu (`useMenuList`) don't have the gate and work correctly. The asymmetry is documented; the fix is bounded to two hooks.
- The 43 field types are enumerated in `src/types/index.ts` (FieldType union, lines 39–65) and mirrored in `ALL_KNOWN_FIELD_TYPES` (`FieldRenderer.tsx:147`). Two are intentionally without YAML: `tab` (control-plane internal, consumed only by TabsField) and `global-section` (the open gap to close).
- The `npm run generate:schema` pipeline supports adding a new schema generation target alongside `component.schema.json` and `post-type.schema.json`. The lint:config command (per README) validates theme YAML configs against schemas; we'll extend it to validate field-type YAMLs against the new schema.
- The kitchen-sink fixture topology is well-documented (research agent 4): `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` consumed by `tests/e2e/{free,premium}/kitchen-sink.spec.ts` with Layer 1 / Layer 2 / optional Layer 3 assertions. Cost of adding a field type to the kitchen-sink is ~10–25 lines per field.
- The data-refresh spot-check is a **synthetic Playwright spec, not an agent-browser reproduction** (per `live-user-reproductions-belong-to-agent-browser-not-playwright`, weight 4). Fixture is deterministic; lives at `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`.

### What We're Assuming (MEDIUM confidence)

- The 11-YAML migration from free to pro is mechanical: move file, verify it surfaces correctly via agent-browser, no React-side or PHP-side changes needed beyond the relocation. Research suggests the loader handles this transparently (same merge logic, just the file now arrives via the pro-directory sweep).
- The malformed-YAML loader fix can use WordPress's `admin_notices` hook on the config-editor admin page screen. Each parse-or-schema failure becomes one notice. The notices should NOT appear on unrelated admin pages (gated on the config-editor screen ID).
- The field-type JSON schema is structurally close enough to `component.schema.json` that authoring a parallel TypeScript type and regenerating via `npm run generate:schema` is a contained piece of work. We're treating it as a separate type rather than reusing SectionConfig, because the semantics are different (a field-type YAML defines a *meta-field* — what configures a field — not a section).
- Removing the empty-search gate from `usePostSearch` and `useUserSearch` will not regress any callers. The hooks are consumed by PostObjectField, UserField, and LinkField (via usePostSearch). The SearchCombobox renders a loading state when isFetching is true (to be verified during Phase 7's first iteration).
- The kitchen-sink extension will not require structural changes to the existing chain assertion shape. Each new field type adds 1–2 Layer 1 fills, 1 Layer 2 contains-assertion, and (for compounds) 1 Layer 3 parse-assertion. No new chains needed.
- The coverage table is hand-maintained markdown; no script generates or validates it (per P6/P8). Future drift is prevented by the prevention diagram telling future field-type authors to update the table.

### What We Don't Know (Questions to resolve)

- **A1**: Does `SearchCombobox` render a loading state correctly when the query is in-flight with an empty search? Research agent 5 didn't trace SearchCombobox's render logic for the loading branch. If it doesn't, Phase 7 includes a SearchCombobox edit.
- **A2**: Are there any callers of `usePostSearch` or `useUserSearch` outside the relational-field components that depend on the empty-search-disabled behaviour? Phase 7's first iteration must grep for callers.
- **A3**: Does the field-type YAML loader's existing handle-collision-warning surface anywhere developer-visible today, or is it `error_log` only? Phase 4 should preserve any existing surfacing and add to it rather than replace.
- **A4**: Does the migration of 11 premium YAMLs from free to pro break any existing test or fixture that hardcodes their location? Phase 5 includes a pre-migration grep.
- **A5**: Are there field types missing from the kitchen-sink that aren't documented anywhere because they were assumed covered? Phase 1's audit table builds the canonical list; Phase 8 closes it.
- **A6**: Does the field-type schema generation pipeline integrate cleanly with the existing schema-freshness test (per `schema-generation-invariant` lesson)? Phase 3 first iteration may surface integration friction.
- **A7**: Does any free-build code path conditionally surface premium field types via a feature-flag check on the React side? If so, the YAML migration alone won't fully hide premium fields on the free build — there may be a parallel React filter. Phase 5's pre-migration grep covers this.

### How We'll Learn

- Phase 1's coverage table is reality-tested by directly reading every file the diagram names for every field type. If a row's claim ("post-object has feature flag X") doesn't match `rg -F "__FEATURE_FIELD_POST_OBJECT__"`, the table is wrong and gets corrected. The table-as-deliverable is the assumption-validation surface for the audit itself.
- Phase 5 (migration) is reality-tested via agent-browser: open the config-editor on the free Docker site → confirm migrated field types do NOT appear in the picker; open the config-editor on the premium Docker site → confirm they DO appear. Both gates must pass.
- Phase 6 (global-section YAML) is reality-tested the same way: agent-browser opens the config editor, the field appears in the picker on premium.
- Phase 7 (dropdown UX) is reality-tested via the Phase 9 spot-check (Playwright) and via agent-browser on the premium Docker site against an actual page-edit screen.
- Phase 8 (kitchen-sink extension) is reality-tested by running the kitchen-sink spec suite end-to-end against both free and premium environments. Layer 2 (on-disk YAML) catches silent-save bugs that Layer 1 alone would miss per `playwright-spec-multi-layer-assertion-shape`.
- The malformed-YAML surfacing in Phase 4 is reality-tested by deliberately authoring a malformed field-type YAML, opening the config-editor admin page, and confirming the error notice appears. Restore the YAML and confirm the notice disappears.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | SearchCombobox renders a loading state when query is in-flight with empty search | Assumed (medium confidence) | Confirmed | Phase 7 (ftc-7-1) | Code read of `src/components/ui/search-combobox.tsx:130` confirmed `loading` is part of the showDropdown OR-chain; lines 191–195 render the Loader2 spinner. Agent-browser scenarios on the premium docker site captured the loading spinner appearing on dropdown open without typing for post-object, user, and link fields. | SearchCombobox already implements the correct loading-state rendering; no edit was needed. The showDropdown OR-chain includes `loading` as a trigger condition, ensuring the dropdown opens during an in-flight fetch. The Loader2 spinner renders when loading is true, providing visual feedback to the user. |
| A2 | No `usePostSearch`/`useUserSearch` caller depends on empty-search-disabled behaviour | Assumed (medium confidence) | Confirmed | Phase 7 (ftc-7-1) | `rg -n 'usePostSearch\|useUserSearch' src/ tests/` enumerated three production callers (PostObjectField.tsx:67, LinkField.tsx:79, UserField.tsx:55); none pass `enabled: false` dependent on the length-gate. The hook fix preserves the prop-driven `enabled` flag so explicit-disable callers (if any are added in future) still get the expected behaviour. | All three production callers depend solely on the prop-driven `enabled` flag. Zero callers were dependent on the length-gate behaviour. The fix is safe; callers that explicitly pass `enabled: false` will continue to have queries disabled as intended. |
| A3 | Existing field-type loader collision warning is `error_log` only | Assumed (medium confidence) | Confirmed | Phase 4 (ftc-4-1) | Read of `AdminPages.php:697-700` confirmed `emitCollisionWarning()` is `error_log` only with no admin surfacing; `renderFieldTypeLoadErrors()` preserves the channel and adds notice-based surfacing as a new capability | Existing collision-warning channel is `error_log` only as assumed; Phase 4 added admin-notice surfacing without modifying the existing channel |
| A4 | No test/fixture hardcodes the 11 misplaced premium YAML paths | Assumed (medium confidence) | Confirmed | Phase 5 (ftc-5-1) | `rg -F "configs/field-types/"` across `tests/`, `src/`, `cli/`, `scripts/`, `site/web/app/plugins/` (pre-migration audit); secondary sweep with specific 11 filenames across all search roots (all returned zero hits) | Zero production-code hits to any of the 11 specific filenames. Generic directory references (JSDoc, schema descriptions, comments) are location-independent. PHP loader paths in AdminPages.php are correct (they sweep both directories). No In-Scope Override fixes required; assumption held. |
| A5 | Phase 1's coverage table is the canonical missing-field list | Assumed (high confidence) | Confirmed | Phase 1 (ftc-1-1) | Hand-walk of FieldType union + FIELD_GROUPS + kitchen-sink fixtures into the coverage table at .context/praxis/diagrams/architecture/field-type-coverage.md | 43-row baseline authored; 55 ❌ cells enumerated across 4 categories (11 misplaced-premium-YAMLs, 1 missing global-section YAML, 3 intentional system-field absences, 40 kitchen-sink absences); two-pass audit applied at both generator and evaluator boundaries |
| A6 | Field-type schema generation integrates cleanly with existing schema-freshness test | Assumed (medium confidence) | Confirmed | Phase 3 (ftc-3-1) | `npm run generate:schema` followed by `npm run check:schema` both exit 0; three-schema set validated cleanly | Integration was friction-free; `npm run generate:schema` produced field-type.schema.json; `npm run check:schema` confirmed freshness with "Schemas are up to date." output; generated schema follows component.schema.json and post-type.schema.json structure with matching post-processing and validation integration |
| A7 | No React-side feature-flag filter surfaces premium field types beyond YAML discovery | Assumed (medium confidence) | Confirmed | Phase 5 (ftc-5-1) | `rg -F "fieldTypes" src/admin/` (pre-migration audit) | No React-side filter logic gates premium field types. The picker UI consumes whatever the PHP loader provides via bootstrapped data. YAML migration alone is sufficient; no React-layer update required. |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Surface audit & coverage table | Hand-author the coverage table for all 43 field types (FieldType union runtime member count): rows = field type, columns = touchpoint compliance markers (React component, eager/lazy registry, ALL_KNOWN_FIELD_TYPES, feature flag ambient + define + build-profile, free-or-premium YAML location, schema entry, kitchen-sink presence). Markdown deliverable under `.context/praxis/diagrams/architecture/field-type-coverage.md`. (General TypeScript/markdown work; lightweight markdown evaluation.) | pending | project-plan.md | - |
| 2 | Prevention diagram | Author `.context/praxis/diagrams/architecture/field-type-addition-surface.md` as a flowchart-style decision tree covering the full touchpoint surface with conditional branches (premium-only, feature-flagged, compound, lazy, etc.). Document the "premium YAMLs live in pro" rule. Update `.context/praxis/templates/generator/react-component.md`'s five-touchpoint section to point at the new diagram. (Praxis skill/template authoring; lightweight markdown evaluation.) | pending | 1 | project-plan.md |
| 3 | Field-type YAML JSON schema | Define a TypeScript `FieldTypeConfig` type in `src/types/index.ts` describing the field-type YAML shape. Extend `scripts/generate-schema` (or equivalent) to emit `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`. Wire into `npm run check:schema` (freshness test). Extend `npm run lint:config` to validate existing field-type YAMLs against the schema. (General TypeScript + script work; full-suite evaluation including schema-freshness test.) | pending | project-plan.md | - |
| 4 | Loader error surfacing | Replace silent-skip in `AdminPages::scanFieldTypesDirectory()` with capture-and-surface. Catch `ParseException` and schema-validation failures (from Phase 3) per-file; aggregate; render as WordPress admin notices on the config-editor admin page (gated on screen ID, not global). Preserve existing handle-collision warning path. (PHP work; full-suite evaluation + agent-browser to deliberately malform a YAML and verify the notice appears.) | pending | 3 | project-plan.md |
| 5 | Migrate premium YAMLs free → pro | Move 11 premium field-type YAMLs from `site/web/app/plugins/wp-component-editor/configs/field-types/` to `site/web/app/plugins/wp-component-editor-pro/configs/field-types/`: post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed. Pre-migration: grep for any test/fixture/script that hardcodes these paths (A4). Verify via agent-browser on free Docker site (fields absent from picker) AND premium Docker site (fields present in picker). (Refactor with old-approach-removal; `refactors-replace` lesson; full-suite + browser evaluation.) | pending | 2, 4 | project-plan.md |
| 6 | Close global-section YAML gap | Author `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml` following the prevention-diagram's shape rules. Manual-verify via agent-browser that the field appears in the config-editor's field-type picker on premium. (Add-field-type-yaml template; browser evaluation.) | pending | 5 | project-plan.md |
| 7 | Fix dropdown open-fetch behaviour | Remove `enabled: enabled && search.trim().length > 0` gate from `src/hooks/usePostSearch.ts` and `src/hooks/useUserSearch.ts` (and verify LinkField inherits the fix via usePostSearch). Verify `SearchCombobox` renders a loading state on initial open (assumption A1); if missing, add. Add unit tests for empty-search refetch / dropdown-open-fetches behaviour. Manual-verify via agent-browser on the premium Docker site that opening a post-object / user / link dropdown shows a loading state then a list, without typing. (React-component template; full-suite + browser evaluation.) | pending | project-plan.md | - |
| 8 | Extend kitchen-sink with missing field types | Add field-type entries to `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` for every field type currently absent from the kitchen-sink (per Phase 1's table). Extend `tests/e2e/{free,premium}/kitchen-sink.spec.ts` Chains 1–2 (config-editor authoring) + Chain 4 (publish+render) with Layer 1 (UI fill) + Layer 2 (on-disk YAML read) assertions per `playwright-spec-multi-layer-assertion-shape`. Add Layer 3 (fragments parse) for compound fields. (Playwright spec authoring; full-suite + Playwright evaluation against both environments.) | pending | 5, 6, 7 | project-plan.md |
| 9 | Data-refresh dropdown spot-check | Author `tests/e2e/premium/spot-check-relational-dropdown-data-refresh.spec.ts`. Self-contained: (a) create a deterministic post via WP-CLI or REST, (b) open a relational-field dropdown on a section that uses post-object, (c) assert the new post appears in the dropdown list without prior typing, (d) clean up the created post in afterEach. Validates Phase 7's UX fix as a regression-net. Per `live-user-reproductions-belong-to-agent-browser-not-playwright`: this is synthetic Playwright, not agent-browser. (Playwright spot-check template; Playwright evaluation.) | pending | 7 | project-plan.md |
| 10 | Close the audit (update coverage table) | Re-walk the coverage table from Phase 1 and mark every cell. Every previously-❌ cell should now be ✅ or have an explicit Deviation note explaining why. The completed table is the deliverable proof that the audit closed all gaps. Update `.context/praxis/diagrams/architecture/field-type-addition-surface.md` if anything from Phases 3–9 surfaced a touchpoint not in the original diagram. (Markdown deliverable; lightweight markdown evaluation; two-pass audit per `two-pass-acceptance-audit` lesson.) | pending | 5, 6, 7, 8 | project-plan.md |

## Requirements

### Functional requirements (v1)

**Coverage artefacts (Phases 1–2):**
- A markdown coverage table enumerating every field type with one row per type and one column per touchpoint, lives at `.context/praxis/diagrams/architecture/field-type-coverage.md`.
- A prevention diagram living at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` describing what a developer must do when adding a new field type, with conditional branches for premium/feature-flagged/compound/lazy variants.
- The `react-component.md` generator template's five-touchpoint section is updated to point at the new diagram (closes the feedback loop so future tasks consult the diagram).

**Schema and loader hardening (Phases 3–4):**
- A JSON schema `field-type.schema.json` lives alongside `component.schema.json` and `post-type.schema.json`.
- `npm run generate:schema` regenerates all three schemas.
- `npm run check:schema` verifies all three are fresh.
- `npm run lint:config` validates field-type YAMLs against the new schema.
- The field-type loader (`AdminPages::scanFieldTypesDirectory()`) catches parse failures and schema-validation failures per-file and surfaces them as WordPress admin notices on the config-editor admin page (screen-ID-gated). Silent-skip behaviour is removed.

**YAML migration (Phases 5–6):**
- 11 premium field-type YAMLs (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) live in `wp-component-editor-pro/configs/field-types/`, NOT in `wp-component-editor/configs/field-types/`.
- The free build's config-editor picker does NOT surface these field types when premium is inactive.
- The premium build's config-editor picker surfaces these field types correctly.
- A new YAML `global-section.yaml` exists in `wp-component-editor-pro/configs/field-types/`, surfacing the global-section field in the premium config-editor picker.

**Dropdown UX (Phase 7):**
- Opening a post-object, user, or link relational-field dropdown WITHOUT typing triggers a fetch.
- A loading state is visible to the user while the fetch is in flight.
- The list of results appears after the fetch completes, without requiring the user to type a search term.

**E2E coverage (Phases 8–9):**
- Every premium field type previously absent from the kitchen-sink is now present in the kitchen-sink fixture and exercised by a Layer 1 + Layer 2 (and Layer 3 for compounds) assertion in the kitchen-sink spec on the corresponding build environment.
- A spot-check spec validates the dropdown UX fix from Phase 7: creating a new post in a separate admin surface, opening a post-object dropdown, and asserting the new post appears.

**Audit closure (Phase 10):**
- The coverage table from Phase 1 is updated; no ❌ cells remain (or, where they do, an explicit Deviation note explains why).

## Architecture Overview

### Two-artefact preventive context model

Two distinct artefacts serve overlapping but distinct purposes:

- **Prevention diagram** (`field-type-addition-surface.md`): consulted *when adding* a field type. Flowchart-style, decision-tree-shaped. Describes the touchpoint surface, branches by conditional (premium-only, feature-flagged, compound, lazy), and tells the developer how to verify each step worked.
- **Coverage table** (`field-type-coverage.md`): consulted *when auditing*. Row-per-field-type, column-per-touchpoint, cell-is-status. Snapshot of current compliance. Hand-maintained; updated by future field-type authors as part of the diagram-prescribed workflow.

These are not merged because their consumers and use times differ. The diagram explains; the table records.

### YAML loader contract (after Phase 4)

Today: `AdminPages::scanFieldTypesDirectory()` parses every `.yaml` / `.yml` file in a directory, catches `ParseException`, and silently `continue`s.

After Phase 4: parse failures are captured per-file with `{file, error, type: 'parse'}`. Schema-validation failures (against the Phase 3 schema) are captured per-file with `{file, error, type: 'schema'}`. Both buckets are aggregated and surfaced as WordPress admin notices on the config-editor admin page. The screen-ID gate ensures notices don't pollute unrelated admin screens. The handle-collision warning preserved as a third notice category.

### Free/pro YAML topology (after Phase 7.5)

| Plugin | YAML directory | Contains |
|---|---|---|
| Free | `wp-component-editor/configs/field-types/` | Free-tier field types only: text, email, number, password, url, textarea, range, select, radio, checkbox, switch, button-group, time, hidden, auto-uuid, children, tabs, sections, section-picker, migration-path, color, calendar, datetime, date-range, image, file, gallery, wysiwyg, repeater, link, icon, block-padding |
| Pro | `wp-component-editor-pro/configs/field-types/` | Premium-tier field types only: post-object, taxonomy, user, menu, address, map, location, oembed, global-section, shortcode |

The free plugin's loader sweeps both directories conditional on `is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')`. When pro is inactive, only the free directory is swept and only free-tier YAMLs surface in the picker — closing the free/pro UX leak. Phase 7.5 (`ftc-7.5-1`) reclassified `link`, `icon`, and `block-padding` from premium to free tier and re-migrated their YAMLs to the free directory; the post-Phase-5 topology listed `post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed, global-section, shortcode` in pro. Note: `global-section` was added by Phase 6 (`ftc-6-1`) and is confirmed present in pro.

### Dropdown query enablement (after Phase 7)

Today: `usePostSearch` and `useUserSearch` set `enabled: enabled && search.trim().length > 0`. Empty search → disabled → no fetch.

After Phase 7: `enabled: enabled` (just the prop-driven flag, no length gate). Empty search → enabled → fetches with `search=""`. The WP REST API returns the first page of results for an empty search. SearchCombobox renders a loading state during the in-flight fetch (verified or added in iter-1). User sees a list immediately upon opening the dropdown.

### Multi-layer assertion shape (Phases 8–9)

All new kitchen-sink + spot-check assertions follow `playwright-spec-multi-layer-assertion-shape` (weight 4):
- **Layer 1**: UI redirect + notice ("Config saved successfully") — proves the form submit was accepted.
- **Layer 2**: On-disk YAML read OR REST GET readback — proves the data actually persisted in the correct shape.
- **Layer 3** (compound fields only): Fragments render + `data-test-data` parse — proves the field round-trips through the render pipeline.

## Data Models

### FieldTypeConfig (TypeScript type, new)

Defines the shape of a field-type YAML. Mirrors `SectionConfig`'s structure with semantic differences (a field-type's `fields` array defines the *configuration form* for that field type, not the field type's own content).

```typescript
export interface FieldTypeConfig {
  label: string;             // User-facing name in the picker (e.g. "Post Object")
  handle: string;            // Unique identifier, matches FieldType union (e.g. "post-object")
  icon: string;              // Dashicon identifier
  description: string;       // One-sentence picker tooltip
  category: string;          // Picker grouping (e.g. "Text", "WordPress Relational")
  fields: SectionConfigField[]; // The configuration form for this field type
}
```

The schema generator emits `field-type.schema.json` from this type.

### Loader error envelope (new)

```typescript
type LoaderError =
  | { file: string; type: 'parse'; error: string }
  | { file: string; type: 'schema'; error: string; path?: string }
  | { file: string; type: 'collision'; handle: string; otherFile: string };
```

Captured per-sweep; rendered as admin notices on the config-editor screen.

### Coverage table row shape (markdown)

| Column | Source-of-truth |
|---|---|
| Field type handle | `FieldType` union (`src/types/index.ts`) |
| Tier | `build-profiles/{free,premium}.yaml` group membership |
| Eager/Lazy | `EAGER_FIELD_COMPONENTS` vs `LAZY_FIELD_COMPONENTS` (`FieldRenderer.tsx`) |
| React component | File existence under `src/components/fields/` |
| ALL_KNOWN_FIELD_TYPES | Set membership (`FieldRenderer.tsx:147`) |
| Feature flag (ambient) | `vite-plugins/feature-flags.d.ts` |
| Feature flag (define) | `vite.config.ts` define block |
| Feature group | `vite-plugins/feature-flags.ts` FIELD_GROUPS |
| YAML location | `wp-component-editor/configs/field-types/` OR `wp-component-editor-pro/configs/field-types/` OR missing |
| Kitchen-sink coverage | `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` |

## Testing Strategy

- **Unit tests** (Vitest): Phase 7 adds tests for `usePostSearch` and `useUserSearch` verifying empty-search-enabled behaviour. Phase 3 leans on the existing `npm run check:schema` test to verify schema freshness. Phase 4 may add a PHP unit test for the loader's error-capture path.
- **Integration / kitchen-sink** (Playwright): Phase 8 extends the existing kitchen-sink spec suite. Both `free` and `premium` projects run the suite. Per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5), any TS changes from Phase 7 require `npm run build:free && npm run build:premium` before the Playwright dispatch.
- **Spot-check** (Playwright): Phase 9 authors `spot-check-relational-dropdown-data-refresh.spec.ts` against the premium environment.
- **Browser testing** (agent-browser): Phases 4, 5, 6, 7 use agent-browser against the live Docker sites to validate admin-notice surfacing, free/pro YAML visibility split, global-section field availability, and dropdown UX respectively.
- **Lint and type-check**: every phase runs `npm run type-check` and `npm run lint` per `test-failures-never-out-of-scope` (weight 5).
- **Schema freshness**: Phase 3 onwards must pass `npm run check:schema` continuously.

## Acceptance Criteria

1. The coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md` exists and lists all 43 field types (the `FieldType` union's runtime member count at task-creation time; if the union has drifted by spec-close time, the table reflects the runtime count), with no ❌ cells (or every remaining ❌ has an explicit Deviation note).
2. The prevention diagram at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` exists, describes the full touchpoint surface, and is referenced from `templates/generator/react-component.md`.
3. `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` exists, is generated from a `FieldTypeConfig` TS type by `npm run generate:schema`, and is checked for freshness by `npm run check:schema`.
4. `npm run lint:config` validates field-type YAMLs against `field-type.schema.json` and fails the build on malformed YAMLs.
5. The field-type loader catches parse and schema-validation failures per-file and surfaces them as admin notices on the config-editor admin page (verified via agent-browser by deliberately malforming a YAML).
6. All premium field-type YAMLs live in `wp-component-editor-pro/configs/field-types/` and all free-tier field-type YAMLs live in `wp-component-editor/configs/field-types/`. Phase 5 moved the original 11 misplaced premium YAMLs (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) to pro; Phase 7.5 reclassified 3 of those (link, icon, block-padding) as free and re-migrated them to the free directory. Post-Phase-7.5: 8 premium YAMLs in pro (post-object, taxonomy, user, menu, address, map, location, oembed) plus global-section and shortcode = 10 total pro. 29 free-tier YAMLs in free. Verified via `ls` AND via agent-browser (absent from free picker, present from premium picker).
7. `global-section.yaml` exists in `wp-component-editor-pro/configs/field-types/`, surfacing the field in the premium config-editor picker (verified via agent-browser).
8. Opening a post-object, user, or link dropdown without typing triggers a fetch and shows a loading state followed by a result list (verified via agent-browser on the premium Docker site AND via the Phase 9 spot-check).
9. The kitchen-sink spec suite runs green on both free and premium environments with the new field-type fixtures.
10. The data-refresh spot-check spec runs green on the premium environment.
11. `npm run type-check`, `npm run lint`, `npm test`, `npm run check:schema`, and `npm run lint:config` all run green at spec close.

## Review Triggers

- **Phase boundary reviews** after Phases 4, 5, 7, and 8 (the four substantive surfaces — loader hardening, YAML migration, UX fix, e2e extension). Other phases pair with a lightweight phase review.
- **Assumption-validation review** after Phase 5: A2, A3, A4, A7 should be resolved by then; A1 must be resolved before Phase 7 ships.
- **Full-spec review** before Phase 10 closure — the audit is meaningless if the closing table doesn't match reality, so a holistic review compares the final coverage table against the actual codebase.
- **User request** at any phase boundary.
