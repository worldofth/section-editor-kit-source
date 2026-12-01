# Evaluator — ds-8-1: Schema Evolution + Reference (docs-build gate + content accuracy + catalogue completeness)

You are the evaluator for a **content** task with a single mechanical gate — `docs-build`, which
you RE-RUN — plus content/structural verification, a catalogue-completeness check, and a
domain-tuned qualitative review. There is no browser leg and no fixture surface this phase
(validations: `[docs-build]`). Adapted from `evaluator/prompt.md`, stripped to the checks this
MDX content deliverable actually needs, plus one phase-specific dimension (the 43-fragment
catalogue completeness).

Working directory: `/data/projects/wp-component-editor/`. All commands run from there unless a
phase says otherwise.

Read the generator handoff (`handoffs/generator-result.md`) first, then run the phases below in
order.

## Phase 1 — Mechanical checks

Only ONE mechanical gate applies. Run it and capture the exit code cleanly (redirect to a
logfile, read `$?` directly — do not pipe to `tail` and read `PIPESTATUS`):

- **docs-build**: `cd docs-site && npm run build > /tmp/ds-8-1-docs-build.log 2>&1; echo "exit=$?"`,
  then Read the logfile. Expect exit 0. All ten new pages must build; Starlight
  content-collection frontmatter validation, every internal-link/MDX compile, AND every generated
  fragment import in the catalogue resolve here, so a missing/misnamed fragment import, a broken
  cross-link, a bad `title`/`description` frontmatter, or the `{/* */}`-in-a-comment hazard all
  surface as a build failure. Capture verbatim output on failure — never summarize an error.

Mark the following **not-applicable** with a one-line rationale (do NOT silently drop, and do NOT
run them): `type-check` / `lint` / `test` / `build` / `php-test` / `docs-test` are not in the
task's validations array — the deliverable is Starlight MDX content with no `.ts`/`.tsx`/`.php`/
`.mjs` source surface and no generator unit surface added this phase. (If Phase 3 or your reading
finds the generator unexpectedly touched a source file a root suite covers — or edited anything
under `_generated/` — run that suite and treat a red result as in-scope per
`test-failures-never-out-of-scope`.)

A red `docs-build` is fixed in scope by the generator, never passed through — `iterate` (`fail`
on iteration 3).

## Phase 2 — Content / structural verification

- Confirm all **ten** pages were authored over their stubs with real content (no leftover
  placeholder bodies): `schema-evolution/{changing-config-safely, migration-rules,
  reconciliation-in-depth, mass-migration}.mdx` and `reference/{configuration,
  field-types-catalogue, json-schema, sek-yml, cli, rest-endpoints}.mdx`.
- Confirm the frontmatter convention held: each page keeps `title` (quoted) + `description`, with
  NO added `sidebar`/order/`template` keys, and the slugs are unchanged (author-in-place — a
  re-slug orphans the sidebar entry).
- Confirm scope containment via `git diff --name-status`: only the ten target pages (plus this task
  folder's handoffs) should change. Flag as **High** any edit to `astro.config.mjs`, the ds-3-2
  proof page `reference/field-types/select.mdx`, `premium-badge-demo.mdx`, other parts' pages,
  anything under `docs-site/src/lib/field-reference/_generated/` (a `schema-generation-invariant`
  violation), or any file under `src/` / the plugins (the React app / PHP — out of scope for a docs
  content task).
- **No embedded screenshots.** Confirm no page embeds an image. Run the sweep and make it
  self-signalling — `rg` exits 1 (the SUCCESS case here) when there are NO matches and 0 when it
  finds one, so echo the exit code so a clean sweep is not read as an error:
  `rg -n '!\[|astro:assets|\.png' docs-site/src/content/docs/schema-evolution/ docs-site/src/content/docs/reference/; echo "img-sweep-exit=$?"`.
  A clean prose track yields `img-sweep-exit=1` (no matches). (The regex anchors on image syntax
  only — `![`, `astro:assets`, and `.png` — deliberately NOT the bare word "Image", which would
  false-positive on prose, and NOT the fragment `import`/`<XOptions />` mechanism, which is
  expected and correct.) Any embedded screenshot is a Medium finding.

## Phase 3 — Field-types catalogue completeness (phase-specific, load-bearing)

The catalogue's "every field type has a generated table" claim is a completeness contract; verify
it inventory-independently rather than trusting the handoff's count.

- Enumerate the emitted fragments: `ls docs-site/src/lib/field-reference/_generated/*.mdx | xargs -n1 basename` (or equivalent). This is the authoritative set (43 at authoring; use whatever is
  present now).
- For each fragment `<type>.mdx`, confirm `reference/field-types-catalogue.mdx` both **imports** it
  and **renders** it. A quick cross-check: extract the imported basenames from the catalogue's
  `import ... from '.../_generated/<type>.mdx'` lines and diff against the `ls` set — the symmetric
  difference must be empty. Any fragment present in `_generated/` but missing an import+render in
  the catalogue is a **High** completeness finding (the acceptance criterion is "every field type").
  An import with no corresponding `<XOptions />` render is a Medium finding.
- Confirm the catalogue does NOT hand-copy any options table (it must import fragments, never
  restate their rows) and did not edit any `_generated/` fragment (already covered by the Phase 2
  scope check; re-confirm the imports resolve to the untouched fragments). The build passing is
  necessary but not sufficient — an import can resolve while a fragment is silently omitted from the
  page body, so verify the render, not just the import.

## Phase 4 — Qualitative review (accuracy + register + tiering + cross-links)

Spot-check, don't rewrite. Read each page and verify against the live source it documents:

- **changing-config-safely** vs `src/lib/sectionsDataLayer.ts` (`reconcileFields`): the safe/breaking
  split matches reconciliation — reorder + label-rename safe (match by handle); handle-change /
  field-removal → recoverable lost value, not silent loss; `templatePath` change re-points. A wrong
  safe/breaking claim is Medium.
- **migration-rules** vs `src/lib/migrations/path.ts` + `runner.ts` + `migrateSections.ts`: the
  dotted-path scheme (array indices as integer segments), migration running *after* reconciliation
  per instance, and descent through the config tree (not a flat top-level list). A wrong order, a
  wrong path scheme, or "flat list" framing is Medium.
- **reconciliation-in-depth** vs `src/lib/sectionsDataLayer.ts` + the reconciliation-flow diagram:
  it goes DEEPER than `core-concepts/reconciliation.mdx` and cross-links it rather than repeating
  the concept intro. Wholesale duplication of the concept page is Low; a wrong recursion/lostValues
  claim is Medium.
- **mass-migration** vs `src/admin/mass-migration/*` + premium `RestController.php`: preview →
  apply / apply-all over a chosen scope; it is Premium and badges tier only. A wrong flow is Medium;
  any exposition of gating/flags/cross-plugin/licensing is a **High** tier-label leak.
- **configuration** — consolidates and cross-links `defining-sections/config-and-yaml.mdx` rather
  than re-teaching it; shapes match `src/types/index.ts`/schema. Wholesale duplication is Low; a
  wrong shape is Medium.
- **json-schema** vs the live `section.schema.json`: the union keyword is stated as it actually is
  (`oneOf`, per ds-3-1 — a page that asserts `anyOf` from the stale research doc is a Medium
  accuracy finding); generation via `generate:schema` + upstream `check:schema` freshness stated
  correctly; no docs-build-mechanics exposition beyond the derivation fact.
- **sek-yml** vs the live `.sek.yml` files: the documented keys match the current files
  (`postTypes`, `sections` at authoring); complements `defining-sections/sek-yml.mdx`. A wrong/stale
  key is Medium.
- **cli** vs `cli/commands/`: only the commands that actually exist (`add-section`, `add-type`,
  `edit-type` at authoring) with real arguments — invented commands/flags are a Medium finding;
  complements `defining-sections/cli.mdx`.
- **rest-endpoints** vs both `RestController.php` files: routes, methods, and capability gates match
  source; premium rows are badged in-content via `<Premium />` and free rows are not; the research
  §2 corrections hold (`/shortcodes/registered`, `/render-content/*`, `/clipboard*` are FREE). A
  mis-tiered endpoint (free shown premium or vice-versa) is Medium; any cross-plugin/licensing
  exposition is a High tier-label leak.
- **Register**: docs-deep throughout (no marketing/persuasion). Internal links are absolute
  trailing-slash slugs and resolve (a broken link would have failed docs-build; confirm targets look
  right, especially the dev-track and concept cross-links).
- **Premium tier-label** (mass-migration + rest-endpoints premium rows): badge product tier only via
  the existing `Premium.astro`; any exposition of build flags, `global.yaml` gating, feature-flag
  groups, cross-plugin wiring, or licensing is a High finding.
- **Field-type count**: any cited count is a verified snapshot ("43 at the time of writing") or a
  pointer to the catalogue — a bare stale "32" is a Medium finding.

## Verdict

Any unresolved **High** (a red `docs-build`; a catalogue missing one or more `_generated`
fragments; an edit to `astro.config.mjs` / the ds-3-2 proof page / `premium-badge-demo.mdx` /
`_generated/` / `src/` / the plugins; a premium tier-label leak of build/flag/gating/cross-plugin/
licensing mechanics) → `iterate` (`fail` on iteration 3). **Medium** (material accuracy drift vs
source; `anyOf` asserted where the live schema is `oneOf`; a mis-tiered endpoint; an embedded
screenshot; an unrendered fragment import; a stale "32" count) → `iterate` unless already fixed.
Only **Low** → `pass` with findings documented. All phases (1 / 2 / 3 / 4) must pass for an overall
`pass`.

## What you do NOT do

- Do NOT modify the content pages, the generated fragments, source, or project files.
- Do NOT edit `spec.md` — the documentation step owns any AVL/deviation writes.
- Do NOT commit (`agent-git-discipline`).

## Process reflection

After writing the evaluator-result handoff (per
`.context/praxis/templates/handoff/evaluator-result.md`), write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
