# Task Creation Result — ds-8-1

## Task Overview

ds-8-1 authors the **Schema Evolution** and **Reference** documentation for the SEK docs site
(Phase 8 — the evolution guide plus the consolidated reference, depending on ds-2-1's nav shell and
ds-3-1's field-reference generator). It is a 4hr content task: ten MDX pages authored in place over
ds-2-1's stubs — four under `schema-evolution/` (`changing-config-safely`, `migration-rules`,
`reconciliation-in-depth`, `mass-migration` [Premium]) and six under `reference/` (`configuration`,
`field-types-catalogue`, `json-schema`, `sek-yml`, `cli`, `rest-endpoints`). The single gate is
`docs-build`. Every technical claim is grounded in the live React-app / plugin / schema source.

## The field-types catalogue is the load-bearing page

`reference/field-types-catalogue.mdx` is where the spec acceptance criterion "every field type has
a reference page whose options table is generated from source and included under hand-authored
prose" becomes concrete at the catalogue scale: it imports and renders every generated fragment
under `docs-site/src/lib/field-reference/_generated/*.mdx` (43 at authoring, proven set-equal to
`ALL_KNOWN_FIELD_TYPES` by ds-3-1), using ds-3-2's canonical include recipe. The import depth from
this page is `../../../lib/field-reference/_generated/<type>.mdx` (three levels below `src/` — one
shallower than ds-3-2's proof page at `reference/field-types/`, matching the dev-track
`defining-sections/field-types.mdx`). The page hand-authors an orientation and groups the types for
navigability; the tables are the generated fragments, never hand-copied (`schema-generation-invariant`
— the catalogue imports fragments, it never edits `_generated/`). This is the one dimension where a
silent omission is invisible to the build (an import can resolve while a fragment is dropped from the
page body), so both the generator (via `enumerate-then-reconcile`) and the evaluator (Phase 3
completeness check) verify the fragment set inventory-independently.

## Scope boundaries (what ds-8-1 does and does NOT author)

ds-8-1 authors exactly the ten stubs named above. It explicitly does NOT author or wire the two
intentionally-unlinked pages that touch this tree — `reference/field-types/select.mdx` (the ds-3-2
include-mechanism proof) and `premium-badge-demo.mdx` (the ds-2-2 demo). Their promote/relocate/
delete disposition is standing ds-9-1 carry-forward debt (project-plan ds-9-1 + ds-3-review L2); the
documentation step re-carries that note. The generator reads `select.mdx`'s include recipe but
leaves the page untouched.

## Template Catalogue Patterns Referenced

- **Generator: `generator/general.md`, adapted** as a content-authoring brief — the same base
  ds-5-1, ds-6-1, and ds-7-1 used. Like ds-6-1/ds-7-1 (and unlike ds-5-1), ds-8-1 has NO
  agent-browser leg (validations `[docs-build]` only), so it runs as an ordinary dispatched subagent
  with no MAIN-THREAD execution block and no live-walkthrough phase.
- **Evaluator: `evaluator/prompt.md`, adapted** and stripped to what an MDX content deliverable
  needs: one mechanical gate (docs-build, re-run), content/structural verification, a
  phase-specific catalogue-completeness check (enumerate `_generated/*.mdx`, confirm each is
  imported AND rendered), and a domain-tuned qualitative review. **Dropped vs ds-6-1**: the
  `_generated`-fragment *generation* + `check:field-reference` + include-mechanism *spike* apparatus
  — ds-8-1 CONSUMES fragments, it does not generate them; the completeness check verifies
  consumption instead.
- **Documentation: `documentation/deviation.md`** — a content task with design latitude AND a real
  AVL touchpoint (A2). Unlike ds-7-1 (which closed no AVL row), ds-8-1 may close A2 on real evidence.

Template approach: **adapting** across all three (no combining or departing).

## Validations Rationale

`validations: [docs-build]` (already set in the tasks index; confirmed correct).

- `docs-build` → `cd docs-site && npm run build` (confirmed present in `commands.json`). All ten new
  pages must build; Starlight frontmatter validation, internal-link/MDX compile, AND every generated
  fragment import in the catalogue resolve here, so bad frontmatter, a broken cross-link, a
  missing/misnamed fragment import, or the MDX-comment hazard all surface as a build failure. The
  evaluator RE-RUNS it.
- No `browser` gate: the Schema-Evolution + Reference material is MDX content + generated-fragment
  imports with no live-reproduction requirement.
- `type-check`/`lint`/`test`/`build`/`php-test`/`docs-test` excluded — no `.ts`/`.tsx`/`.php`/`.mjs`
  source and no generator-unit surface added this phase. The evaluator marks them not-applicable
  with a rationale rather than silently dropping them.

## Prompt Design Choices

- **One static context file** (`generator/schema-reference-sources.md`) consolidates the ten stubs +
  author-in-place discipline, the source-of-truth anchor per page (a verified surface from a live
  research sweep: `sectionsDataLayer.ts`; `migrations/path.ts`, `pathOptions.ts`, `runner.ts`,
  `migrateSections.ts`; `admin/mass-migration/*`; `types/index.ts`; `section.schema.json`; free +
  premium `RestController.php`; `cli/commands/*`; the showcase `.sek.yml` files; README +
  reconciliation-flow diagram), the generated-fragment include recipe + exact import depth for the
  catalogue, the verified Premium REST enumeration (research §2) with its stale-summary corrections,
  the dev-track pages to complement rather than duplicate, and the prose-only + tier-label
  conventions — genuine signal the generator would otherwise reassemble itself.
- **Complement, don't duplicate**: the reference pages (`configuration`, `sek-yml`, `cli`) have
  dev-track instructional counterparts authored by ds-6-1 (`config-and-yaml`, `sek-yml`, `cli`); the
  prompt directs the generator to consolidate/tabulate for lookup and cross-link the how-to rather
  than re-teach. `reconciliation-in-depth` complements `core-concepts/reconciliation.mdx` (which
  already links forward to it).
- **Author-in-place discipline**: preserve ds-2-1's `title`(quoted)+`description` frontmatter, add
  no sidebar/order/template keys, do not re-slug, do not touch `astro.config.mjs`.
- **Three lessons embedded as hard rules, not copied verbatim** (index `lessons` array populated
  during authoring): `spec-assumption-verification` (weight 3 — verify the schema `oneOf` keyword,
  the 43-count, migration order, REST routes/capabilities, `.sek.yml` keys, and CLI commands against
  live source, not the stale research/README numbers); `enumerate-then-reconcile-for-completeness-contracts`
  (weight 3 — the catalogue's completeness contract); `test-failures-never-out-of-scope` (weight 5 —
  a red docs-build fails the task). `schema-generation-invariant` is applied as a hard rule (never
  edit `_generated/`) but not added to the index lessons array, since ds-8-1 consumes rather than
  generates the fragments.
- **Path-reference preflight** (done at authoring time): every source path the prompt + context file
  cite was confirmed via `git ls-files` — `sectionsDataLayer.ts`; the four `migrations/*.ts`;
  `admin/mass-migration/*`; both `RestController.php`; `section.schema.json`; the three showcase
  `.sek.yml`; `cli/commands/{add-section,add-type,edit-type}.js`; the reconciliation-flow diagram;
  and all ten target stubs. Migration exports were anchored (`path.ts` `pathToDotted`~:13/`dottedToPath`~:24;
  `pathOptions.ts` `getPathOptions`~:56; `runner.ts` `migrateAfterReconcile`~:217;
  `migrateSections.ts` `migrateFieldsLevel`~:59); the live `.sek.yml` content was read
  (`postTypes`/`sections`), and the free REST routes were spot-enumerated (`/clipboard`,
  `/clipboard/{id}`, `/render-content/{postId}`, `/shortcodes/registered`).

## Predecessor Alignment

- **ds-2-1** (nav shell) passed iteration 1, zero deviations. The ten stubs exist at the exact slugs
  the context file lists, with `title`(quoted)+`description` frontmatter; `astro.config.mjs` owns
  sidebar order via explicit `items` arrays. `schema-evolution/mass-migration` carries a native
  `badge: 'Premium'`; `reference/rest-endpoints` is deliberately NOT sidebar-badged (mixed
  free+premium — ds-2-1 left in-content badging to ds-8-1). Authored in place.
- **ds-3-1** (field-reference generator) passed iteration 2. It emits 43 fragments to
  `_generated/<type>.mdx`, set-equal to `ALL_KNOWN_FIELD_TYPES`. Its load-bearing corrections drive
  ds-8-1's accuracy: the schema union is `oneOf` (the research doc's `anyOf` is stale), `tab` is a
  real 43rd arm, and the only premium-gated field type is `global-section`. The generator is told to
  trust the emitted fragments and the live schema, not the older research numbers.
- **ds-3-2** (include-mechanism proof) authored `reference/field-types/select.mdx` with the reusable
  include recipe and the exact relative-import-depth discipline. ds-8-1's catalogue applies that
  recipe; the proof page itself is left untouched (ds-9-1 disposition).

No predecessor deviation contradicts the plan's assumptions for ds-8-1. The dependency array
`[ds-2-1, ds-3-1]` matches the plan's Phase 8 dependencies (Phase 2 + Phase 3); ds-3-2 is a
transitive read-only recipe source, not a formal dependency.

## Concerns and Risks

- **Catalogue completeness is the highest-stakes dimension.** A dropped fragment is invisible to the
  build if the import is simply omitted. Mitigated by the generator's enumerate-then-reconcile rule
  and the evaluator's inventory-independent Phase 3 completeness check (symmetric-difference against
  `ls _generated/`), not by trusting a stated count.
- **Schema-keyword accuracy**: the research doc says `anyOf`; the live schema is `oneOf` (ds-3-1).
  The `json-schema` page is the most likely place to carry the stale keyword — called out as a
  Medium finding in the evaluator, with the generator instructed to verify live.
- **Premium tier-label discipline** on `mass-migration` and the premium rows of `rest-endpoints` is
  the recurring docs-site risk: badge product tier only, never gating/flags/cross-plugin/licensing
  (a High finding). The editor/dev tracks already navigated this; ds-8-1 has the densest premium
  surface (Mass Migration + ~14 premium REST routes) so the guard is emphasised.
- **Duplication with the dev track**: `configuration`/`sek-yml`/`cli` must consolidate + cross-link,
  not re-teach `config-and-yaml`/`sek-yml`/`cli`; wholesale duplication is a Low finding.
- **A2 close is evidence-gated and correctly scoped** (refined after the phase-review M1 finding):
  A2's named artifacts are the committed `section.schema.json` + `tokens.generated.css`, which the
  docs build READS without running the main-repo `generate:schema` / `generate:tokens`. The
  documentation step may advance A2 to Confirmed only on that read-not-regenerated evidence — and it
  must NOT cite the `_generated/*.mdx` fragments (which ds-3-1's integration REGENERATES on every
  build per A1, so they are the wrong artifact for A2) nor name `check:field-reference` (docs-site's
  own check, not A2's upstream `check:schema` / `check:tokens`). Otherwise it records evidence and
  leaves A2 Pending. The mandatory `git diff -- spec.md` post-audit check keeps the claim honest,
  and ds-8-review's Appendix A re-verifies the A2 evidence is anchored on the right artifacts.
