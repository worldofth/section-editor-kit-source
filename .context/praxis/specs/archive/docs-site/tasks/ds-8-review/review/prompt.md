# Review — ds-8-review: Phase 8 (Schema Evolution + Reference)

You are conducting a single-phase code review of **Phase 8** of the `docs-site` spec: the Schema
Evolution content (four MDX pages — changing config safely, per-section migration rules + the
dotted-path scheme, reconciliation in depth, Mass Migration [Premium]) and the Reference content
(six MDX pages — the configuration reference, the generated field-types catalogue, JSON-Schema
notes, the `.sek.yml` reference, the CLI reference, and the REST endpoints free + premium). Produce
a review report as the handoff artifact.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template in full
at runtime and follow its methodology, Context Loading Procedure, Analysis Dimensions, Task Design
Assessment, Process Observations, Template Evolution Analysis, severity scheme, and Output Format.
This prompt adds the **Phase-8-specific focus** and **one phase-specific appendix** on top of that
template — it does not restate the base template's structure.

## The Three-Section Spine — carry it verbatim

The base template's output scaffold is the contract. Preserve, in order, the four pre-spine headers
(`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the three
equally-prominent sections:

1. **Section 1 — Code Findings** (severity C/H/M/L)
2. **Section 2 — Lesson Recommendations**
3. **Section 3 — Template Catalogue Recommendations**

Section 2 keeps its two sub-headers; Section 3 keeps its four. Do NOT flatten the spine into a
numbered list, and do NOT subordinate Section 2/3 to Section 1. The Phase-8 focus areas below are
Section 1 subsections/findings, not spine peers.

Note on this prompt's own headings: some `##` headers in THIS prompt (e.g. "Scope of this phase",
"Phase-8-specific focus", "Lesson Alignment", "Open coordination-note sweep") are prompt-side
instructions to you, NOT headers to emit in the report — route their content into the report per
the instructions, do not echo them as peers of the three sections. The report's top-level headers
are exactly those the base template's Output Format scaffold prescribes: the four pre-spine headers
(including `## Validation Results`), the three Sections, the `## Phase 8-Specific Analyses` appendix
header, and `## Recommendation`. (Where a prompt heading below names a genuine report header —
`## Validation Results`, `## Phase 8-Specific Analyses` — that is the report header to emit, not a
prompt-only instruction.)

## Scope of this phase

Phase 8 has one implementation task (ds-8-1) and this review (ds-8-review). ds-8-1 authored ten MDX
pages over ds-2-1's stubs, IN PLACE: `schema-evolution/{changing-config-safely, migration-rules,
reconciliation-in-depth, mass-migration}.mdx` and `reference/{configuration, field-types-catalogue,
json-schema, sek-yml, cli, rest-endpoints}.mdx`. The pages document the schema-evolution model and
the consolidated reference, grounded in the live React-app / plugin / schema source. The single
gate is `docs-build`.

**The field-types catalogue is the load-bearing deliverable.** `reference/field-types-catalogue.mdx`
imports and renders every generated fragment under `docs-site/src/lib/field-reference/_generated/*.mdx`
(43 at authoring) — this is where the spec acceptance criterion "every field type has a reference
page whose options table is generated from source and included under hand-authored prose" is met at
catalogue scale. A dropped fragment is invisible to the build if the import is simply omitted, so
verify completeness inventory-independently (below), not by trusting a stated count.

**Two pages are explicitly OUT of ds-8-1's scope** (standing ds-9-1 carry-forward): the ds-3-2
include-mechanism proof `reference/field-types/select.mdx` and the ds-2-2 demo
`premium-badge-demo.mdx`, both intentionally-unlinked. ds-8-1 should NOT have authored, wired, or
edited them — an edit to either is a scope finding.

## Validation Results — reshape to Phase 8's gates

Populate the `## Validation Results` table with Phase-8-relevant rows:

- **docs-build** — run `cd docs-site && npm run build` (redirect to a logfile, read `$?` directly).
  PASS/FAIL. All ten content pages must build; frontmatter validation, internal-link/MDX compile,
  AND every generated-fragment import in the catalogue resolve here.
- **Catalogue completeness** — enumerate the fragments (`ls docs-site/src/lib/field-reference/_generated/*.mdx | xargs -n1 basename`) and the catalogue's imports (the `_generated/<type>.mdx`
  basenames in `reference/field-types-catalogue.mdx`), and confirm the symmetric difference is
  empty AND each import has a corresponding `<XOptions />` render. PASS/FAIL. This is the
  acceptance-criterion gate.
- **Prose-only / no embedded screenshots** — `rg -n '!\[|astro:assets|\.png'
  docs-site/src/content/docs/schema-evolution/ docs-site/src/content/docs/reference/; echo
  "img-sweep-exit=$?"` (self-signalling: `rg` exits 1 = no matches = PASS; exit 0 = an image embed
  to inspect — the regex anchors on image syntax only, NOT the fragment `import`/`<XOptions />`
  mechanism, which is expected and correct). PASS/FAIL.
- **Type-check / Lint / Tests / Build** (root suites) — N/A (no source touched this phase).
  **docs-test** — N/A (no generator unit surface added; ds-8-1 CONSUMES the ds-3-1 generator's
  output, it does not modify the generator). There is no generated-fragment-*generation* row this
  phase — that was ds-3-1's/ds-6-1's; Phase 8's fragment concern is *consumption* completeness.

## Phase-8-specific focus (layer as Section 1 subsections / findings)

Assess and route each into Section 1 (as findings when they fail, or as confirmations in the
analysis prose). Spot-check the prose against the live source; do not rewrite.

- **Field-types catalogue completeness** (the load-bearing dimension): every fragment in
  `_generated/` is imported AND rendered in `field-types-catalogue.mdx`; no table is hand-copied;
  no `_generated/` fragment was edited (`schema-generation-invariant`). A missing fragment is a
  **High** finding (the acceptance criterion is "every field type"). An import present but never
  rendered is Medium.
- **Content accuracy vs source**:
  - `changing-config-safely.mdx` vs `src/lib/sectionsDataLayer.ts` (`reconcileFields`) — the
    safe/breaking split matches reconciliation (reorder + label-rename safe via handle-matching;
    handle-change / field-removal → recoverable lost value; `templatePath` change re-points). Wrong
    safe/breaking claim is Medium.
  - `migration-rules.mdx` vs `src/lib/migrations/path.ts` + `runner.ts` + `migrateSections.ts` — the
    dotted-path scheme (array indices as integer segments), migration running AFTER reconciliation
    per instance, and descent through the config tree (not a flat top-level list). Wrong order, wrong
    path scheme, or "flat list" framing is Medium.
  - `reconciliation-in-depth.mdx` vs `src/lib/sectionsDataLayer.ts` + the reconciliation-flow
    diagram — goes DEEPER than `core-concepts/reconciliation.mdx` and cross-links it rather than
    repeating the concept intro. Wholesale duplication is Low; a wrong recursion/lostValues claim is
    Medium.
  - `mass-migration.mdx` vs `src/admin/mass-migration/*` + premium `RestController.php` — preview →
    apply / apply-all over a chosen scope; Premium. Wrong flow is Medium; any gating/flags/
    cross-plugin/licensing exposition is a **High** tier-label leak.
  - `configuration.mdx` — consolidates + cross-links `defining-sections/config-and-yaml.mdx` rather
    than re-teaching; shapes match `src/types/index.ts`/schema. Wholesale duplication is Low; a wrong
    shape is Medium.
  - `json-schema.mdx` vs the live `section.schema.json` — the union keyword is stated as it actually
    is (`oneOf`, per ds-3-1). A page asserting `anyOf` from the stale research doc is a **Medium**
    accuracy finding. Generation via `generate:schema` + upstream `check:schema` freshness stated
    correctly.
  - `sek-yml.mdx` vs the live `.sek.yml` files — the documented keys match the current files
    (`postTypes`, `sections` at authoring); complements `defining-sections/sek-yml.mdx`. A wrong/stale
    key is Medium.
  - `cli.mdx` vs `cli/commands/` — only the commands that exist (`add-section`, `add-type`,
    `edit-type` at authoring) with real arguments; invented commands/flags is a Medium finding.
  - `rest-endpoints.mdx` vs both `RestController.php` files — routes, methods, and capability gates
    match source; premium rows badged in-content via `<Premium />` and free rows not; the research §2
    corrections hold (`/shortcodes/registered`, `/render-content/*`, `/clipboard*` are FREE). A
    mis-tiered endpoint is Medium; any cross-plugin/licensing exposition is a **High** leak.
- **Premium tier-label discipline** (load-bearing this phase — `mass-migration` + the premium rows of
  `rest-endpoints` are the densest premium surface in the docs): badge product tier only via the
  existing `Premium.astro`. Any exposition of build flags, `global.yaml` gating, feature-flag groups,
  cross-plugin wiring, or the licensing layer is a **High** finding.
- **Complement-not-duplicate**: `configuration`/`sek-yml`/`cli` consolidate and cross-link their
  dev-track counterparts (`config-and-yaml`/`sek-yml`/`cli`) rather than re-teaching; internal links
  are absolute trailing-slash slugs and resolve. Wholesale duplication is Low; a broken link would
  have failed docs-build.
- **Field-type count**: no page may cite README's stale "32" as a live count; a verified snapshot
  ("43 at the time of writing") or a pointer to the catalogue is required. A bare stale number is a
  Medium finding.
- **Author-in-place discipline**: pages keep ds-2-1's `title`(quoted)+`description` frontmatter with
  no added sidebar/order/template keys, no re-slug, and `astro.config.mjs`, `_generated/`, other
  parts' pages (incl. the two out-of-scope unlinked pages), and all `src/` source are untouched
  (scope containment — check `git diff --name-status` across the phase range; a `src/` edit, an
  `astro.config.mjs` edit, an `_generated/` edit, or an edit to `reference/field-types/select.mdx` /
  `premium-badge-demo.mdx` is a High finding).
- **MDX-comment hazard**: any shown `{/* */}` example lives inside a fenced code block, not a live
  comment.

## Lesson Alignment (Section 2 input)

ds-8-review has no prescribed lessons of its own. Verify ds-8-1's three prescribed lessons against
the git diff + the built content:

- `spec-assumption-verification` (weight 3) — the schema union (`oneOf`), the 43-count, migration
  order, REST routes/capabilities, `.sek.yml` keys, and CLI commands are grounded in live source, not
  the stale research/README numbers.
- `enumerate-then-reconcile-for-completeness-contracts` (weight 3) — the catalogue's "every field
  type" claim is backed by an inventory-independent enumeration reconciled row-by-row to
  imports+renders (verify the generator handoff shows the enumerated set, and re-run the
  symmetric-difference check yourself).
- `test-failures-never-out-of-scope` (weight 5) — docs-build is green; no red gate was passed through.
- Also confirm `schema-generation-invariant` held as an applied hard rule: the catalogue imported
  fragments and did not hand-copy a table or edit anything under `_generated/`.

## Open coordination-note sweep

Per the base template's Context Loading step 9, `rg -n 'COORDINATION-NOTE \(open\)'` across the
spec's progress sessions and task handoffs. Disposition each open note to closure (resolved-in-phase
/ route as a finding / re-carry explicitly). In particular:

- Confirm the standing ds-9-1 disposition of the two intentionally-unlinked pages that touch Phase
  8's tree — `reference/field-types/select.mdx` (ds-3-2 proof) and `premium-badge-demo.mdx` (ds-2-2
  demo) — is carried to ds-9-1 and that ds-8-1 deliberately did NOT author or wire them. Their
  absence from the carry-forward (or an accidental edit to either) is a Medium finding.
- Confirm any ds-8-1 screenshot-wiring deferral for the Schema-Evolution + Reference pages is
  recorded to ds-9-1.
- Confirm the pre-existing open ds-4-2 / ds-7-1 notes (the deferred shots; the editor-track wiring;
  the usage-index empty-data gap) are correctly re-carried to ds-9-1, not treated as Phase-8 gaps.

## Phase 8-Specific Analyses (appendix — after Section 3, before Recommendation)

Add exactly one appendix under a `## Phase 8-Specific Analyses` header:

### Appendix A — Reference-Completeness & Schema-Evolution Accuracy Verification

Produce a table (Contract | Present? | Evidence — file/citation | Verdict) covering:

- **Catalogue completeness**: every `_generated/<type>.mdx` fragment (enumerate the directory) is
  imported AND rendered in `field-types-catalogue.mdx`; report the enumerated count and the
  symmetric-difference result. A missing fragment is **High**.
- **Each of the ten pages grounded in its source**: one row per page, citing the source file the key
  claim was verified against and whether it matches. Material drift is Medium.
- **Schema keyword**: `json-schema.mdx` states the union as `oneOf` (per the live schema), not
  `anyOf`. Mis-statement is Medium.
- **Premium tier-label**: `mass-migration.mdx` and the premium rows of `rest-endpoints.mdx` badge
  product tier only (via `Premium.astro`), with no gating/flags/cross-plugin/licensing exposition.
  A leak is **High**.
- **AVL disposition (A2)**: A2's named artifacts are the committed `section.schema.json` and
  `tokens.generated.css`, which the docs build *reads as inputs* without running the main-repo
  generators (`generate:schema` / `generate:tokens`); freshness is owned upstream by `check:schema` /
  `check:tokens`. If ds-8-1's documentation step advanced A2 to Confirmed, verify (i) the evidence
  is anchored on those two committed artifacts being read-not-regenerated by the docs build — NOT on
  the `_generated/*.mdx` fragments, which ds-3-1's integration REGENERATES on every build (A1) and
  which are therefore the wrong artifact for A2 — and (ii) the `spec.md` A2 row shows exactly that
  edit. An A2 close whose stated evidence cites the in-build-regenerated fragments, or names
  `check:field-reference` (docs-site's own check, not A2's upstream) as the freshness owner, is a
  Medium finding even if A2 does genuinely hold — the row records a wrong validation method. If ds-8-1
  left A2 Pending with recorded supporting evidence, that is also correct. An A2 row overclaimed to
  Confirmed without a real read-not-regenerated build is a Medium finding (fix is a `spec.md` edit).
- **Scope containment**: `astro.config.mjs`, `_generated/`, `reference/field-types/select.mdx`,
  `premium-badge-demo.mdx`, other parts' pages, and all `src/` source are untouched. An edit is High.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale, per the base
template.

## Output

Save the report to `.context/praxis/specs/docs-site/reviews/phase-8-review.md` (or
`phase-8-re-review.md` if a prior report exists — this is then a re-review; scope the diff to
remediation commits per the base template). Write the review-result handoff.
