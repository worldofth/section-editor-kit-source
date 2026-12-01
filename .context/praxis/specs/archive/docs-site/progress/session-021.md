# Progress Session 21 — ds-8-1 Documentation

**Task**: ds-8-1 (Content — Schema Evolution + Reference)
**Timestamp**: 2026-09-14T18:30:00Z
**Status**: passed

## Summary

Documentation phase completion for ds-8-1. Processed generator and evaluator results for ten Schema Evolution + Reference content pages and their integration into the docs site. Updated task status to `passed`, validated Assumption A2 (docs build consuming committed artifacts without regeneration), and recorded deviations.

## Files Changed Summary

```
docs-site/src/content/docs/schema-evolution/changing-config-safely.mdx (authored, 73 lines)
docs-site/src/content/docs/schema-evolution/migration-rules.mdx (authored, 183 lines)
docs-site/src/content/docs/schema-evolution/reconciliation-in-depth.mdx (authored, 122 lines)
docs-site/src/content/docs/schema-evolution/mass-migration.mdx (authored, 51 lines, Premium)
docs-site/src/content/docs/reference/configuration.mdx (authored, 58 lines)
docs-site/src/content/docs/reference/field-types-catalogue.mdx (authored, 123 lines, 43 fragments imported)
docs-site/src/content/docs/reference/json-schema.mdx (authored, 71 lines)
docs-site/src/content/docs/reference/sek-yml.mdx (authored, 47 lines)
docs-site/src/content/docs/reference/cli.mdx (authored, 101 lines)
docs-site/src/content/docs/reference/rest-endpoints.mdx (authored, 165 lines)
```

## Mechanical Results

- **Build**: passed (exit 0, `cd docs-site && npm run build`)
- **Pages**: 35 total (all ten new pages rendered successfully)
- **Catalogue completeness**: 43 field-type fragments enumerated and verified
  - Independent `ls _generated/ ` count: 43 files
  - Post-build regex extraction of rendered `<h3 id>` headings: 43 matches
  - Symmetric difference: 0 (zero gaps, zero duplicates)

## Content Verification

### Schema Evolution (4 pages)
- **changing-config-safely.mdx**: handle-based matching, safe/breaking split, two source-grounded nuances (type change with handle retention risk, resolved empty section list preservation). Grounded in `reconcileFields`/`reconcileSections` / `flattenSectionToLostValues` (src/lib/sectionsDataLayer.ts, read in full).
- **migration-rules.mdx**: dotted-path scheme (`pathToDotted`/`dottedToPath`), path enumeration (`getPathOptions`/`walkFields` with array exclusion), post-reconciliation run order, recursive tree descent mirroring reconciliation. Verified against src/lib/migrations/*.ts and live consumer (MigrationPathField.tsx).
- **reconciliation-in-depth.mdx**: deeper companion to core-concepts/reconciliation.mdx. Two entry points, discriminator descent, three-step process, `lostValues` flattening, documented asymmetry (sections preserves orphan stub vs children silently drops). Grounded in sectionsDataLayer.ts, verified against live source.
- **mass-migration.mdx** (Premium): preview → per-row actions (Accept / Delete Value / Manually Edit / Preview) → Apply All flow. REST contract verified against premium RestController.php; all three actions resolve to POST /migrations/apply with different shapes. Tier-badged via `<Premium />` only (no build-flag/gating exposition).

### Reference (6 pages)
- **configuration.mdx**: tabulated shapes for SectionConfig, BaseFieldConfig, PageTypeConfig, PostTypeConfig, FieldTypeConfig, MigrationRule (read directly from src/types/index.ts).
- **field-types-catalogue.mdx**: completeness page with eight hand-authored categories (Text & input · Choice & selection · Date & time · Structural & layout · Compound · Media (WordPress) · Relational (WordPress) · Content & other) totalling 43 fragments. Every fragment present in `_generated/` has exactly one import and one render; zero missed, zero duplicated.
- **json-schema.mdx**: what section.schema.json validates, generation chain (generate:schema → ts-json-schema-generator → post-process-schema.js), freshness check (check:schema). Union keyword verified live: `oneOf` at section.schema.json:585 for SectionConfigField discriminator.
- **sek-yml.mdx**: two-key table (postTypes, sections). No defaults — resolveConfig() throws if either is missing (verified in cli/lib/config.js). Three live theme values enumerated (starterkit-classic, starterkit, sage), all read directly.
- **cli.mdx**: three commands (add-section, add-type, edit-type) verified against cli/commands/*.js, cli/bin.js, and cli/lib/config.js. No invented flags.
- **rest-endpoints.mdx**: full Method | Route | Capability | Tier table for both RestController.php files. `render-content` corrected from staged GET to verified POST (schema verification finding, budget_counted: false). Premium rows badged via `<Premium />`; free rows unbadged.

## Assumption A2 Validation

**Assumption**: Docs build consumes committed generated artifacts; freshness owned upstream.

**Validation Method**: Verified that the docs build reads committed `section.schema.json` and `tokens.generated.css` without invoking main-repo generators.

**Evidence**:
- `docs-site/src/lib/field-reference/integration.mjs` reads SCHEMA_PATH (`site/web/app/plugins/section-editor-kit/schemas/section.schema.json`) at build time; no regeneration ran
- `docs-site/src/styles/skin.css` imports the committed tokens CSS via `@import "../../../src/styles/tokens.generated.css"`; no regeneration ran
- Build log: `[sek-field-reference] emitted 43 field-type fragment(s) from the committed schema`
- Build exit 0; no errors or regeneration invocations

**Outcome**: Confirmed. The docs build genuinely consumed committed `section.schema.json` and `tokens.generated.css` as read-only inputs, delegating freshness ownership to upstream `check:schema` and `check:tokens` gates in the main repo. No in-build regeneration of schema or tokens occurred.

## Deviations

Per generator and evaluator results, no budget-counted deviations were introduced in this task. Generator reported six documented deviations (all pre-approved or research-verification, none budget-counted):

1. `render-content` REST method corrected from staged GET to verified POST (pre-approved spec-assumption-verification)
2. Schema union keyword verified live (pre-approved spec-assumption-verification)
3. Field-type count (43) independently re-verified (pre-approved enumerate-then-reconcile)
4. `.sek.yml` defaults documented as "none" (pre-approved verify-not-invent)
5. `sage` theme added to live-value enumeration (pre-approved expand-completeness)
6. Self-corrected Premium badge usage mid-authoring (pre-approved scope-internal fix)

## Deferred Items

**Coordination notes (standing scope, not runtime deferrals):**
- `COORDINATION-NOTE (closed: phase-9-review): [ds-8-1 → ds-9-1] Screenshot wiring deferred` — Schema-Evolution + Reference pages are prose + generated tables; any shot wiring is ds-9-1's top-up per the established convention (ds-5-1/ds-6-1 prose-only pages, ds-9-1 owns editor-track screenshot wiring). CLOSED at ds-9-1: the consistency sweep confirmed prose-only for v1; the residual shot top-up is re-carried as the live `[ds-9-1 → capture-top-up]` token in `session-023.md`.
- `COORDINATION-NOTE (closed: phase-9-review): [ds-8-1 → ds-9-1] Unlinked pages` — ds-8-1 deliberately did NOT author or wire `reference/field-types/select.mdx` (ds-3-2 proof page) and `premium-badge-demo.mdx` (ds-2-2 demo). Their promote/relocate/delete decision remains ds-9-1's standing carry-forward. CLOSED at ds-9-1: both pages received a terminal delete disposition (the sole inbound cross-link to select.mdx was fixed in place before deletion).

## Lessons Applied

### `spec-assumption-verification` (weight 3)
Every technical claim was checked against the file it describes, read at runtime, not carried forward from the staged context file's prose. This caught one live discrepancy (`render-content`'s HTTP method) that the staged context got wrong, and confirmed the two facts the prompt specifically flagged as needing re-verification (`oneOf` union keyword, field-type count 43). Extended to source-reading (MigrationPathField.tsx, MassMigrationPage.tsx, RestController.php) rather than asserting role/mechanics from context-file gloss alone.

### `enumerate-then-reconcile-for-completeness-contracts` (weight 3)
The field-types catalogue's "every fragment has a page" claim was proven by inventory-independent enumeration (`ls _generated/`, 43 files) and post-build reconciliation against the rendered HTML's `<h3 id>` set (also 43, zero symmetric difference). Not proven by expanding the staged context's "43" claim or by counting authorship intent; proven by independent verification that the deliverable property held.

### `test-failures-never-out-of-scope` (weight 5)
Built after authoring all ten pages; exited 0 with all 35 pages + 43 fragments rendered. Two pre-existing warnings (`Entry docs → 404 was not found`, Sitemap `site` option missing) are unrelated to this task's content pages and predate this work (checked independently). Did not silently pass them through as "baseline" without checking they were pre-existing.

## AVL Status

**A2 (Docs build consumes committed artifacts)**: Pending → **Confirmed** (this session)

Validated that docs build reads committed `section.schema.json` and `tokens.generated.css` without running `generate:schema` or `generate:tokens`. Integration reads committed schema; skin imports committed tokens; no regeneration. Freshness ownership remains upstream.

## Next Task

On pass, the next task per priority order is `ds-8-review` (Phase 8 review), whose only dependency `ds-8-1` is now passed. Phase-boundary advance (`current_phase: 7 → 8`) is owned by the review task per process rules.
