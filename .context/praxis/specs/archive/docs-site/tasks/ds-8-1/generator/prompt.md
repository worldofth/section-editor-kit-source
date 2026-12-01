# Generator — ds-8-1: Schema Evolution + Reference

You are a generator authoring the **Schema Evolution** and **Reference** documentation for the
SEK docs site — the guide to changing a section's config safely and evolving a schema over time,
and the consolidated reference a developer looks things up in. The deliverable is Starlight MDX
content across ten pages, built clean by `docs-build`. This prompt is self-contained; read the
files it names at runtime.

## Scope in one line

Author ten pages over ds-2-1's stubs, IN PLACE, as prose (the field-types catalogue additionally
includes the generated fragments): four under `schema-evolution/` and six under `reference/`.
Ground every technical claim in live source. This is the reference/evolution material — not the
editor track (ds-7-1) and not the dev-track how-to (ds-6-1), which you cross-link to and
complement rather than repeat.

## Step 1 — Read context before authoring

- `generator/schema-reference-sources.md` (staged context) — your primary map: the ten stubs, the
  source-of-truth anchor per page (with a verified surface), the generated-fragment include recipe
  and the exact import depth for the catalogue, the Premium REST enumeration, the dev-track pages
  to complement, and the content conventions. Read it first.
- The live sources it names — read the actual files, not remembered facts. SEK is
  config-as-source-of-truth; verify every behaviour and contract claim against source
  (`spec-assumption-verification`). The core surface: `src/lib/sectionsDataLayer.ts`,
  `src/lib/migrations/path.ts`, `src/lib/migrations/pathOptions.ts`, `src/lib/migrations/runner.ts`,
  `src/lib/migrations/migrateSections.ts`, `src/admin/mass-migration/*`,
  `src/types/index.ts`, `site/web/app/plugins/section-editor-kit/schemas/section.schema.json`,
  the free + premium `RestController.php`, `cli/commands/*`, the showcase `.sek.yml` files, and
  `README.md` (§Architecture, §Reconciliation, §JSON Schemas).
- The generated fragments to include in the catalogue:
  `docs-site/src/lib/field-reference/_generated/*.mdx` — enumerate the directory at runtime; do not
  assume the list from memory.
- The already-authored pages to match for tone/mechanics and to complement (NOT duplicate):
  `docs-site/src/content/docs/core-concepts/reconciliation.mdx`,
  `.../defining-sections/field-types.mdx`, `.../defining-sections/config-and-yaml.mdx`,
  `.../defining-sections/cli.mdx`, `.../defining-sections/sek-yml.mdx`. The ds-3-2 include-mechanism
  proof `.../reference/field-types/select.mdx` is your recipe reference — read its "Include recipe"
  section; do NOT edit that page (it is ds-9-1's disposition).
- `.context/praxis/specs/docs-site/spec.md` Requirements + Acceptance Criteria + the Assumption
  Validation Log; `.context/praxis/diagrams/architecture/reconciliation-flow.md` for the
  reconciliation flow.

If any stub's frontmatter or slug has drifted from what `schema-reference-sources.md` lists, the
live file wins — author in place at whatever slug exists, preserving the frontmatter convention.

## Step 2 — Author the ten pages

Preserve each stub's frontmatter exactly: two keys, `title` (quoted) and `description`. Do NOT add
`sidebar`/order/`template` keys, do NOT re-slug, do NOT touch `astro.config.mjs` (it owns sidebar
order/labels/badges — a re-slug orphans the entry). Replace the placeholder body with real content.
Keep the docs-deep register.

### Schema Evolution

- **`changing-config-safely.mdx`** — which config edits are safe and which are breaking, framed by
  how reconciliation matches. Reordering fields and renaming a *label* are safe (matching is by
  handle); changing a field's *handle* or removing a field turns its saved value into a lost value
  (preserved and recoverable, not silently lost); a `templatePath` change re-points the instance.
  Ground in `reconcileFields`/`reconcileSections` in `src/lib/sectionsDataLayer.ts` and README
  §Reconciliation. Cross-link `/core-concepts/reconciliation/` and `/core-concepts/lost-values/`.
- **`migration-rules.mdx`** — per-section migration rules and the **dotted-path scheme**. Explain
  the dotted-path addressing (`src/lib/migrations/path.ts` — `pathToDotted`/`dottedToPath`, integer
  segments for array indices), how valid paths are enumerated (`pathOptions.ts` `getPathOptions`),
  that migration runs *after* reconciliation per instance (`runner.ts` `migrateAfterReconcile`),
  and that it descends the config tree the same way reconciliation does (`migrateSections.ts`
  `migrateFieldsLevel` — not a flat top-level list). Mention the `migration-path` field type as the
  config-side surface (a field whose value is a dotted path). Cross-link
  `/schema-evolution/reconciliation-in-depth/`.
- **`reconciliation-in-depth.mdx`** — the DEEPER companion to `core-concepts/reconciliation.mdx`
  (which already links forward here). Do NOT repeat the concept intro — cross-link it and go deep:
  the recursive descent driven by the field-type discriminator at each level, the `lostValues`
  store and recovery-by-re-adding, template-path updates, and why reconciliation is a data-layer
  operation whose UI effects drain post-mount. Ground in `src/lib/sectionsDataLayer.ts`
  (`reconcileSections`, `flattenSectionToLostValues`) and the reconciliation-flow diagram.
- **`mass-migration.mdx`** (**Premium**) — running a migration across every instance of a section
  at once: the preview → apply / apply-all flow over a chosen scope (a section handle, optionally
  narrowed by content type). Ground in `src/admin/mass-migration/*` (use `strings.ts` for the exact
  UX vocabulary) and the premium `RestController.php` migration endpoints. Badge product tier ONLY
  via `<Premium />` / `<PremiumAside>`; never describe gating/flags/cross-plugin/licensing.

### Reference

- **`configuration.mdx`** — the consolidated config reference for sections, section types, fields,
  and field types. This CONSOLIDATES/tabulates for lookup; the dev-track how-to is
  `defining-sections/config-and-yaml.mdx` — cross-link it, do not re-teach it. Point at
  `field-types-catalogue` for per-type options and `json-schema` for the schema mechanics. Ground
  the shapes in `src/types/index.ts` + the schema.
- **`field-types-catalogue.mdx`** — the load-bearing completeness page. Include EVERY generated
  fragment under `docs-site/src/lib/field-reference/_generated/*.mdx` (enumerate the directory at
  runtime — 43 at authoring; include whatever is present). Follow the include recipe in
  `schema-reference-sources.md` / ds-3-2's `select.mdx`: an ESM import per fragment directly below
  the frontmatter, bound `<PascalCase(type)>Options`, rendered where its table belongs. **The
  import depth from this page is `../../../lib/field-reference/_generated/<type>.mdx`** — verify by
  counting levels. Add a short hand-authored orientation and group the types for navigability;
  never hand-copy a table (`schema-generation-invariant` — import, never edit `_generated/`).
  Cross-link `defining-sections/field-types` (how to read a table) and `json-schema`.
- **`json-schema.mdx`** — notes on `section.schema.json`: what it validates, that it is generated
  from `src/types/index.ts` via `npm run generate:schema` with freshness enforced upstream by
  `check:schema`, and that the field-types catalogue is derived from it. **Verify the union keyword
  against the live schema** — state what it actually is (ds-3-1 established `oneOf`; the research
  doc's `anyOf` is stale). Do not expose docs-build mechanics beyond the documentation-relevant
  derivation fact.
- **`sek-yml.mdx`** — the consolidated `.sek.yml` reference. Document each key (verify against the
  live `site/web/app/themes/starterkit-classic/.sek.yml` and siblings — currently `postTypes` and
  `sections`), its meaning, and default, as a reference table. Complement `defining-sections/sek-yml.mdx`.
- **`cli.mdx`** — the `sek` CLI command reference. Re-read `cli/commands/` (currently
  `add-section`, `add-type`, `edit-type`) and the CLI `bin` entry; document each command's purpose,
  arguments, and what it writes. Do not invent flags. Complement `defining-sections/cli.mdx`.
- **`rest-endpoints.mdx`** — the REST endpoints, free + premium, as a table
  (Method | Route | Capability | Tier). Re-read both `RestController.php` files (free namespace
  `sek/v1`: `/clipboard`, `/clipboard/{id}`, `/render-content/{postId}`, `/shortcodes/registered`,
  …; premium: the migrations/usage/global-sections routes enumerated in the context file). **Badge
  premium rows in-content via `<Premium />`** (this stub is deliberately not sidebar-badged — it is
  mixed). Remember the research §2 corrections: `/shortcodes/registered`, `/render-content/*`,
  `/clipboard*` are FREE. Do not describe cross-plugin registration or the no-licensing fact.

### Hard rules (embedded lessons — follow, do not restate verbatim)

- **Verify every claim against live source** (`spec-assumption-verification`, weight 3). Do not
  describe a migration order, a dotted-path rule, a schema keyword, a `.sek.yml` key, a CLI flag, a
  REST route/capability, or a free/premium fact from memory — read the file named for it and
  describe what it actually does. In particular the schema union is `oneOf` (verify live), the count
  is 43 (verify live), the only premium field type is `global-section`, and live preview is free. If
  you cannot ground a claim, cut it or record the gap honestly in your handoff rather than guessing.
- **The catalogue is a completeness contract** (`enumerate-then-reconcile-for-completeness-contracts`,
  weight 3). "Every field type has a page" cannot be certified by expanding a remembered list.
  Enumerate the distinct fragments independently — `ls docs-site/src/lib/field-reference/_generated/`
  — and reconcile each one to exactly one `import` + one `<XOptions />` render in the catalogue. A
  fragment present in `_generated/` but missing from the catalogue is a completeness failure; report
  the enumerated set and the reconciliation in your handoff.
- **Never edit `_generated/`** (`schema-generation-invariant`). The catalogue IMPORTS fragments; it
  does not copy or hand-edit them. If a fragment looks wrong, that is a schema/generator matter for
  ds-3-1, not a docs edit — record it, do not patch the fragment.
- **Prose only — embed NO screenshots.** No `![]()` images, no `astro:assets` imports, no PNG
  references. (The `<XOptions />` fragment component imports are the expected catalogue mechanism,
  not images — those are fine.) Screenshot wiring for these pages is consolidated at ds-9-1.
- **Premium tier-label only.** Only `mass-migration` and the premium rows of `rest-endpoints` need a
  tier marker. Badge product tier via the existing `../../../components/Premium.astro` /
  `PremiumAside.astro` (count the relative depth per the page's location). NEVER describe build
  flags, `global.yaml` gating, feature-flag groups, cross-plugin wiring, or the licensing layer.
- **Cross-link, don't duplicate.** The dev-track how-to (`config-and-yaml`, `sek-yml`, `cli`,
  `field-types`) and the concept pages (`reconciliation`, `lost-values`) are authored — link to
  them with absolute trailing-slash slugs and keep these pages reference/evolution-focused.
- **Field-type count**: cite "43 at the time of writing" or point at the catalogue — never README's
  stale "32".
- **MDX comment hazard.** To SHOW an MDX/JSX comment `{/* ... */}` as an example, put it inside a
  fenced ```` ```mdx ```` code block, never inside a live `{/* ... */}` comment — the embedded `*/`
  closes the outer comment early and breaks the build. (This bit ds-3-2.)
- **Stay in scope.** Author only the ten named pages. Do NOT edit `astro.config.mjs`, the ds-3-2
  proof page `reference/field-types/select.mdx`, `premium-badge-demo.mdx`, other parts' pages,
  anything under `_generated/`, or any source under `src/` (the React app) or the plugins.

## Step 3 — Build check

After authoring, run `cd docs-site && npm run build` and confirm it exits clean — all ten new pages
must build. Starlight's content-collection frontmatter validation, every internal-link/MDX compile,
AND every generated-fragment import in the catalogue resolve here (a missing/misnamed fragment
import, a bad cross-link, a wrong `title`/`description` frontmatter, or the `{/* */}`-in-a-comment
hazard all surface as a build failure). Fix any build error in scope; a red gate fails the task
(`test-failures-never-out-of-scope`, weight 5 — never pass a task with a red gate, even a
"baseline" one). (This literal command is the `docs-build` token from `commands.json`, written out
by design for the isolated `docs-site/` sub-package — not a `commands.json` bypass.)

## Predecessor output

- **ds-2-1** (sidebar + stubs) passed iteration 1, zero deviations. The ten `schema-evolution/*` +
  `reference/*` stubs exist at the exact slugs in `schema-reference-sources.md`, each with a
  `title`(quoted) + `description` frontmatter and a single placeholder body line. `astro.config.mjs`
  owns sidebar order via explicit `items` arrays; `schema-evolution/mass-migration` carries a native
  `badge: 'Premium'`, and `reference/rest-endpoints` is deliberately NOT sidebar-badged (mixed
  free+premium — in-content badging is your job here). You author page bodies in place; you do not
  touch the config.
- **ds-3-1** (field-reference generator) passed iteration 2. It emits **43** fragments to
  `docs-site/src/lib/field-reference/_generated/<type>.mdx`, one per field type, proven set-equal to
  `ALL_KNOWN_FIELD_TYPES`. Each fragment is a self-contained importable MDX component (do-not-edit
  header + `###` heading + options table, or `_No configuration options._` for the 10 header-only
  types; `global-section` carries a `**Premium**` label). ds-3-1 corrected two upstream assumptions:
  the schema union is `oneOf` (not the research doc's `anyOf`), and `tab` is a real top-level arm
  (the 43rd type). Trust the emitted fragments and the live schema, not the older research numbers.
- **ds-3-2** (include-mechanism proof) authored `reference/field-types/select.mdx` with the reusable
  include recipe. Read its recipe; do not edit that page — its disposition is ds-9-1's.

Read the current state of these files before authoring — do not assume original contents.

## Boundaries

You do not run the evaluator's checks for it, you do not write progress entries or update task
status, and you do not run state-changing git commands. You do not spawn sub-agents. You do not
commit (`agent-git-discipline` — the orchestrator owns git).

## Output Format

Return a summary following the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the ten pages authored, and how each subject was grounded in source
   (name the files you verified each claim against). For the catalogue, state the enumerated
   fragment set and confirm each fragment is imported+rendered.
2. **Files changed** — every content page path.
3. **Deviations** — any scope calls, deferrals, or source-vs-plan/research mismatches, and why.
   State "no deviations" explicitly if none. Note in particular the schema-keyword reality
   (`oneOf` vs research's `anyOf`) and the count (43) as verified-against-source facts. If any claim
   could not be grounded, record it honestly. Flag any screenshot wiring deferred to ds-9-1.
4. **Lessons applied** — enumerate `spec-assumption-verification`,
   `enumerate-then-reconcile-for-completeness-contracts`, and `test-failures-never-out-of-scope` by
   id and describe how each fired against concrete artefacts (claims verified against named live
   source; the catalogue's fragment enumeration + reconciliation; the docs-build gate).

After completing all work, write a brief process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
