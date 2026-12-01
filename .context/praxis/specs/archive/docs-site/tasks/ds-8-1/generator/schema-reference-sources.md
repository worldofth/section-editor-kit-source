# Schema-Evolution + Reference sources — staged context for ds-8-1

This file is your map for authoring **Schema Evolution** (four pages) and **Reference** (six
pages) for the SEK docs site. It names the ten stub pages, the live source-of-truth for each
subject, the reusable generated-fragment include recipe (load-bearing for the field-types
catalogue), the content conventions this docs site already follows, and the dev-track pages you
must complement rather than duplicate. Every technical claim you make must be grounded in the
live source named here — read the actual files, not remembered facts. SEK is
config-as-source-of-truth; the docs must be too.

All source paths are repo-relative to `/data/projects/wp-component-editor/`. They were verified
to exist at task-creation time, but read the current state before you rely on any line number —
the app evolves and line references drift.

## The ten pages (author IN PLACE over ds-2-1's stubs)

Two Starlight sidebar groups own these (`docs-site/astro.config.mjs` — do NOT touch it; it owns
sidebar order/labels/badges, and a re-slug orphans the entry). Each leaf is already stubbed by
ds-2-1 with `title` + `description` frontmatter and a single placeholder body line. Edit these
exact files in place — do NOT rename, move, re-slug, or add `sidebar`/order/`template` keys.

### Schema Evolution (group: "Schema Evolution")

| Page file | Subject |
|---|---|
| `docs-site/src/content/docs/schema-evolution/changing-config-safely.mdx` | Which config edits are safe vs breaking, and how to change a section's config without losing saved data |
| `docs-site/src/content/docs/schema-evolution/migration-rules.mdx` | Per-section migration rules and the dotted-path scheme (the `migration-path` field type) |
| `docs-site/src/content/docs/schema-evolution/reconciliation-in-depth.mdx` | The deep mechanics of reconciliation — the DEEPER companion to `core-concepts/reconciliation.mdx` |
| `docs-site/src/content/docs/schema-evolution/mass-migration.mdx` | Running a migration across every instance of a section at once (**Premium**) |

### Reference (group: "Reference")

| Page file | Subject |
|---|---|
| `docs-site/src/content/docs/reference/configuration.mdx` | The consolidated configuration reference (sections, section types, fields, field types) |
| `docs-site/src/content/docs/reference/field-types-catalogue.mdx` | The generated catalogue of every field type + its options — **includes all 43 generated fragments** |
| `docs-site/src/content/docs/reference/json-schema.mdx` | Notes on the JSON Schemas that validate section + field-type config |
| `docs-site/src/content/docs/reference/sek-yml.mdx` | The consolidated `.sek.yml` theme-opt-in reference |
| `docs-site/src/content/docs/reference/cli.mdx` | The `sek` CLI command reference |
| `docs-site/src/content/docs/reference/rest-endpoints.mdx` | The REST endpoints SEK exposes, free + premium (premium rows badged in-content) |

**NOT your pages (do not touch, do not author):** `reference/field-types/select.mdx` (the ds-3-2
include-mechanism proof — an unlinked page whose fate is decided at ds-9-1) and
`premium-badge-demo.mdx` (the ds-2-2 demo — also a ds-9-1 disposition). Both carry an in-page
"unlinked page" note and are explicit ds-9-1 carry-forward debt. Leave them exactly as they are.

## Source-of-truth per subject (verified surface — re-read before relying on a line)

Read the actual code; describe the behaviour and the contract, grounded in what the source does.

### schema-evolution/changing-config-safely
- Grounded in reconciliation behaviour, already documented at
  `docs-site/src/content/docs/core-concepts/reconciliation.mdx` (read it — this page is the
  practical "what edits are safe" companion). The safe/breaking split follows from how
  reconciliation matches: reordering fields or renaming a *label* is safe (matching is by
  **handle**, `src/lib/sectionsDataLayer.ts` `reconcileFields`); changing a field's **handle** or
  removing a field turns its saved value into a lost value (preserved, recoverable), not silent
  loss; changing a `templatePath` re-points the instance. Ground every safe/breaking claim in
  `reconcileFields` / `reconcileSections` in `src/lib/sectionsDataLayer.ts` and the README
  `### Reconciliation` note (~:138-141).

### schema-evolution/migration-rules
- `src/lib/migrations/path.ts` — the **dotted-path scheme**: `pathToDotted(path)` (~:13) and
  `dottedToPath(s)` (~:24) convert between an array path and a dotted string (array indices are
  integer segments). This is the addressing scheme migration rules use to target a value.
- `src/lib/migrations/pathOptions.ts` — `getPathOptions(...)` (~:56) + `walkFields(...)` (~:22)
  enumerate the valid dotted paths for a section config; `type PathOption` (~:4). This is what the
  `migration-path` field type offers as choices.
- `src/lib/migrations/runner.ts` — `migrateAfterReconcile(...)` (~:217): migration runs AFTER
  reconciliation, per section instance. Read it to state the order (reconcile first, then migrate)
  correctly.
- `src/lib/migrations/migrateSections.ts` — `migrateFieldsLevel(...)` (~:59): migrations descend
  the config tree the same way reconciliation does (see the recursive-descent contract — sections
  live inside `sections`/`children`/`tabs` to arbitrary depth). Do not describe migrations as
  operating on a flat top-level list.
- The `migration-path` field type itself is one of the 43 in the catalogue; its generated fragment
  is `docs-site/src/lib/field-reference/_generated/migration-path.mdx` (header-only — it carries no
  options). This is dev-facing config plumbing: a field whose value is a dotted path into the
  section config.

### schema-evolution/reconciliation-in-depth
- The DEEPER companion to the already-authored concept page
  `docs-site/src/content/docs/core-concepts/reconciliation.mdx` (which explains the mount-time
  reconcile, handle-matching, and lost-values at a concept level, and links FORWARD to this page
  for "the dotted-path scheme, explicit migration rules, and how large-scale config changes are
  rolled out"). Do NOT repeat the concept intro — cross-link to it and go deep here: the recursive
  descent driven by the field-type discriminator at each level (`reconcileSections` ~:77 and the
  descent through `sections`/`children`/`tabs`), the `lostValues` store
  (`flattenSectionToLostValues` ~:153), how re-adding a handle recovers a value on the next mount,
  and why reconciliation is a data-layer operation whose UI effects drain post-mount. Sources:
  `src/lib/sectionsDataLayer.ts` and the diagram
  `.context/praxis/diagrams/architecture/reconciliation-flow.md` (read it for the flow; the docs
  *describe* the diagram, they do not modify it).

### schema-evolution/mass-migration (Premium)
- The premium admin island: `src/admin/mass-migration/MassMigrationPage.tsx`,
  `MassMigrationPreviewDialog.tsx`, `MassMigrationPendingChangeList.tsx`, `ScopeHandleSelect.tsx`,
  `src/admin/mass-migration/strings.ts` (user-facing copy — a good source for the exact UX
  vocabulary). The flow is preview → apply / apply-all across a chosen scope (a section handle,
  optionally narrowed by content type).
- Premium REST (see the Premium REST enumeration below): `GET /migrations/preview`,
  `POST /migrations/apply`, `POST /migrations/apply-all` (all `manage_options`), in
  `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`.
- **This page is Premium.** The sidebar leaf already carries a native `badge: 'Premium'` (ds-2-1).
  In-content, if you add a tier marker, use the existing `<Premium />` / `<PremiumAside>` from
  `docs-site/src/components/` — badge product tier ONLY. NEVER describe build flags,
  `global.yaml` gating, feature-flag groups, cross-plugin wiring, or the licensing layer.

### reference/configuration
- The consolidated config reference. The DEV-TRACK instructional version is already authored at
  `docs-site/src/content/docs/defining-sections/config-and-yaml.mdx` (read it) — this reference
  page CONSOLIDATES and TABULATES the config surface for lookup and cross-links to the dev-track
  page for the how-to, rather than re-teaching it. The authoritative shapes are in
  `src/types/index.ts` (`SectionConfig`, `SectionTypeConfig`, `BaseFieldConfig`, `FieldType`) and
  the generated `section.schema.json`. Point at `field-types-catalogue` for per-type options and
  at `json-schema` for the schema mechanics.

### reference/field-types-catalogue  ← the load-bearing completeness page
- This is the "every field type has a reference page whose options table is generated from source"
  acceptance criterion made concrete: a single catalogue page that includes ALL generated fragments
  under `docs-site/src/lib/field-reference/_generated/*.mdx`. At task-creation time there are
  **43 fragments** (proven set-equal to `ALL_KNOWN_FIELD_TYPES` in
  `src/components/fields/FieldRenderer.tsx` by ds-3-1 — zero symmetric difference). Re-enumerate the
  directory at authoring time (`ls docs-site/src/lib/field-reference/_generated/`) and include
  every fragment present — do not hard-code a list from memory, and do not trust the research doc's
  older "~40 anyOf" phrasing (ds-3-1 established the live schema is a `oneOf` of 43 arms, with `tab`
  a real arm). Ten fragments are header-only (`text, email, password, url, switch, image, file,
  auto-uuid, migration-path, global-section`); the rest carry an options table. `global-section`
  carries a `**Premium**` label baked into its own fragment.
- **The include recipe (from ds-3-2's `reference/field-types/select.mdx`, the canonical proof):**
  each `_generated/<type>.mdx` is an importable MDX component with a default export (Starlight
  auto-injects `@astrojs/mdx`, so any `.mdx` compiles to a component — no content-collection
  reference is possible because the fragments live outside the `docs` collection's
  `src/content/docs/**` glob). Import each as a relative ESM import directly below the frontmatter,
  bind it `<PascalCase(type)>Options`, and render `<XOptions />` where the table belongs. **From
  `reference/field-types-catalogue.mdx` the relative depth is `../../../lib/field-reference/_generated/<type>.mdx`**
  (the page is three levels below `src/`: `reference/` → up to `content/docs/` → `content/` →
  `src/`). This matches the depth the dev-track `defining-sections/field-types.mdx` uses
  (`../../../lib/...`) and is one level shallower than ds-3-2's proof page
  (`../../../../lib/...`, which sits an extra directory deeper at `reference/field-types/`). Count
  the levels yourself against the recipe before finalising.
- Group the catalogue for navigability (e.g. by category — text/choice/relational/media/structural/
  special — or alphabetically), with a short hand-authored orientation at the top and each fragment
  rendered under a heading. The hand prose is yours; the tables are the generated fragments, never
  hand-copied. Cross-link to `defining-sections/field-types` (how to read a table + the shared base)
  and to `json-schema` (where the tables come from).
- A hand-edited fragment is a `schema-generation-invariant` violation: never edit anything under
  `_generated/`. You only IMPORT them here.

### reference/json-schema
- `site/web/app/plugins/section-editor-kit/schemas/section.schema.json` — the committed schema
  that validates section + field-type config. Produced by `npm run generate:schema`
  (`scripts/generate-schema.js` runs `ts-json-schema-generator` against `src/types/index.ts`);
  freshness enforced upstream by `npm run check:schema` (`scripts/check-schema-freshness.js`).
  **Verify the union keyword against the live file** — ds-3-1 established `SectionConfigField` is a
  `oneOf` discriminated union (each arm pins `type: { const: ... }`), correcting the research doc's
  older `anyOf` phrasing. State what the live schema says. This page is docs-facing notes on the
  schema as a validation + generation artefact; it does NOT expose the docs generator's build
  mechanics beyond the documentation-relevant fact that the field-types catalogue is derived from
  this schema. Cross-link to `field-types-catalogue`.

### reference/sek-yml
- The consolidated `.sek.yml` reference. The DEV-TRACK instructional version is at
  `docs-site/src/content/docs/defining-sections/sek-yml.mdx` (read it and complement, don't
  duplicate). The live opt-in files are tiny — `site/web/app/themes/starterkit-classic/.sek.yml`
  is exactly two keys: `postTypes: config/post-types` and `sections: blocks`; the premium theme's
  `site/web/app/themes/starterkit/.sek.yml` and the sage one are the equivalents. Document each key,
  its meaning (where SEK looks for the theme's post-type config and section definitions), and its
  default, as a reference table. Verify the current keys against the live files.

### reference/cli
- `cli/commands/` has exactly THREE commands at task-creation time: `add-section.js`, `add-type.js`,
  `edit-type.js`. The dev-track instructional version is `docs-site/src/content/docs/defining-sections/cli.mdx`
  (complement, don't duplicate). Document each command's purpose, arguments, and what it writes, as
  a reference. Re-read `cli/commands/` and the CLI entry (`cli/` `package.json` `bin`) to confirm
  the exact command names, flags, and invocation before documenting — do not invent flags.

### reference/rest-endpoints
- Free endpoints in `site/web/app/plugins/section-editor-kit/includes/RestController.php` (namespace
  `sek/v1`): at least `/clipboard` (GET/POST), `/clipboard/{id}` (DELETE), `/render-content/{postId}`
  (GET), `/shortcodes/registered` (GET). Re-read the file to enumerate the full free set and each
  route's capability gate.
- Premium endpoints in `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php` —
  enumerated in the Premium REST section below (verified in research §2). **Badge the premium rows
  in-content** with `<Premium />` (this stub is deliberately NOT sidebar-badged because it is
  mixed free+premium — ds-2-1 left in-content badging to this task). Present as a table
  (Method | Route | Capability | Tier). Do NOT describe cross-plugin registration mechanics or the
  no-licensing-layer fact — badge tier only.

## Premium REST enumeration (verified in research §2 — re-confirm against the pro RestController)

Shared `sek/v1` namespace, in the pro plugin's `includes/RestController.php`:
`POST /usage/rebuild` (`manage_options`); `GET /usage/sections-ranked`,
`GET /usage/content-types-ranked`, `GET /sections/{handle}/usage` (`edit_posts`);
`GET /migrations/preview`, `POST /migrations/apply`, `POST /migrations/apply-all`
(`manage_options`); global-sections CRUD — `GET`/`POST /global-sections`,
`POST /global-sections/resolve`, `GET`/`PATCH /global-sections/{id}`,
`DELETE /global-sections/{id}`, `GET /global-sections/{id}/usage` (all `edit_posts`).

Note the stale-summary corrections from research §2: `GET /shortcodes/registered`,
`/render-content/{postId}`, and `/clipboard*` are **FREE**, not premium. The only premium-gated
field type is `global-section`. Live preview is free. There is no licensing/activation layer in
source — an implementation fact you must NOT surface in the docs.

## Content conventions (match the existing authored pages exactly)

Representative already-authored pages to match for tone and mechanics:
`docs-site/src/content/docs/core-concepts/reconciliation.mdx`,
`docs-site/src/content/docs/defining-sections/field-types.mdx`,
`docs-site/src/content/docs/defining-sections/config-and-yaml.mdx`.

- Files are **`.mdx`**. Frontmatter is exactly two keys: `title` (double-quoted) and `description`
  (one sentence). Preserve ds-2-1's frontmatter; do NOT add `sidebar`/order/`template` keys.
- Headings are `##` / `###`. Register is **docs-deep**: assume the reader already wants to use SEK —
  no marketing/persuasion (that lives on the website).
- Internal links are absolute slug paths with a trailing slash, e.g.
  `[reconciliation](/core-concepts/reconciliation/)`,
  `[config & YAML](/defining-sections/config-and-yaml/)`,
  `[field-types catalogue](/reference/field-types-catalogue/)`. Cross-link to the shared concept
  and dev-track pages rather than re-explaining.
- Starlight asides (`:::tip`, `:::note`, `:::caution`) are available and used elsewhere — use them
  where they help.
- The generated-fragment import goes on its own line directly below the closing frontmatter `---`
  (see the recipe above and ds-3-2's `select.mdx`).

## PROSE-ONLY — do NOT embed screenshots this phase

No authored content page in this docs site embeds a screenshot — the whole tree is prose-first
with cross-links. Match that convention: embed **no** PNGs / `![]()` images / `astro:assets`
imports. (The generated-fragment `<XOptions />` component imports are NOT images — they are the
expected mechanism for the catalogue and are fine.) Any screenshot wiring for these pages is
consolidated into the ds-9-1 consistency/top-up sweep.

## Premium tier-label

Only `mass-migration` (Premium) and the premium rows of `rest-endpoints` need a tier marker. Badge
product tier ONLY, using the existing `docs-site/src/components/Premium.astro` /
`PremiumAside.astro` (count the relative import depth per the page's location, as the recipe
describes). NEVER describe build flags, `global.yaml` gating, feature-flag groups, cross-plugin
wiring, or the licensing layer — the badge answers only "free or premium download."

## Field-type count discipline

The live count is **43 at the time of writing** (ds-3-1, set-equal to `ALL_KNOWN_FIELD_TYPES`).
Cite it as a verified snapshot or point at the catalogue — never README's stale "32". Better still,
let the catalogue speak for itself by rendering all fragments present rather than asserting a bare
number.
