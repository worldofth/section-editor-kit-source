# Evaluator — ds-6-1: Defining Sections (docs-build gate + content accuracy)

You are the evaluator for a **content** task with a single mechanical gate — `docs-build`,
which you RE-RUN — plus content/structural verification and a domain-tuned qualitative
review. There is no browser leg and no fixture surface this phase (validations:
`[docs-build]`). Adapted from `evaluator/prompt.md`, stripped to the checks this MDX content
deliverable actually needs.

Working directory: `/data/projects/wp-component-editor/`. All commands run from there unless
a phase says otherwise.

Read the generator handoff (`handoffs/generator-result.md`) first, then run the phases below
in order.

## Phase 1 — Mechanical checks

Only ONE mechanical gate applies. Run it and capture the exit code cleanly (redirect to a
logfile, read `$?` directly — do not pipe to `tail` and read `PIPESTATUS`):

- **docs-build**: `cd docs-site && npm run build > /tmp/ds-6-1-docs-build.log 2>&1; echo "exit=$?"`,
  then Read the logfile. Expect exit 0. The seven new MDX pages must build; Starlight
  content-collection frontmatter validation AND every generated-fragment import compile here,
  so a broken `title`/`description` frontmatter, a bad relative import path (wrong `../`
  depth), or the `{/* */}`-in-a-comment hazard all surface as a build failure. Capture
  verbatim output on failure — never summarize an error.

Mark the following **not-applicable** with a one-line rationale (do NOT silently drop, and do
NOT run them): `type-check` / `lint` / `test` / `build` / `php-test` / `docs-test` are not in
the task's validations array — the deliverable is Starlight MDX content with no `.ts`/`.tsx`/
`.php`/`.mjs` source surface and no generator unit surface added this phase. (If Phase 3 or
your reading finds the generator unexpectedly touched a source file a root suite covers, run
that suite and treat a red result as in-scope per `test-failures-never-out-of-scope`.)

A red `docs-build` is fixed in scope by the generator, never passed through — `iterate`
(`fail` on iteration 3).

## Phase 2 — Content / structural verification

- Confirm all **seven** pages were authored over their stubs with real content (no leftover
  "Phase 6 / ds-6-1" placeholder bodies): `defining-sections/{config-and-yaml, field-types,
  render-pipeline, sek-yml, global-sections-authoring, cli, config-editor}.mdx`.
- Confirm the frontmatter convention held: each page keeps `title` (quoted) + `description`,
  with NO added `sidebar`/order/`template` keys, and the slugs are unchanged (author-in-place
  — a re-slug would orphan the sidebar entry).
- Confirm scope containment via `git diff --name-status`: only the seven
  `defining-sections/*.mdx` pages (plus this task folder's handoffs) should change. Flag any
  edit to `astro.config.mjs`, other parts' stubs, the `reference/field-types/` pages, or —
  **load-bearing** — any `docs-site/src/lib/field-reference/_generated/*.mdx` fragment. A
  hand-edited generated fragment is a **High** finding (`schema-generation-invariant`): the
  fragments are script-emitted and guarded; the generator INCLUDES them, never patches them.
  Cross-check with `git status --porcelain docs-site/src/lib/field-reference/_generated/`
  (expected empty) and, if in doubt, `cd docs-site && npm run check:field-reference`
  (expect it to pass — a fail means a fragment drifted).

## Phase 3 — Qualitative review (accuracy + tier-label + include correctness)

- **Accuracy against source** (spot-check, don't rewrite): the render-pipeline prose against
  `SectionRenderer.php` + `docs/live-preview-theme-guide.md` (the `$sekAttr` / DOM contract
  must match the guide); the CLI prose against `cli/bin.js` + `cli/commands/*.js` (the three
  commands `add-section`/`add-type`/`edit-type` and their behaviour); the config/YAML prose
  against `README.md` §"Section Config Format"; the `.sek.yml` prose against a real
  `.sek.yml`; the Config Editor prose against the free `AdminPages.php`. Material inaccuracy
  vs source is a Medium finding.
- **Field-types page is the guide, not the catalogue**: `field-types.mdx` should explain the
  field-config shape, the common base fields, and how to read a generated table, with a few
  worked examples that include their real fragment — NOT 43 per-type pages. If it silently
  omits the concept-level material, that is a Medium finding; if it tried to author the full
  catalogue (out of scope, ds-8-1's job), note it.
- **Include-mechanism correctness**: any embedded fragment uses an ESM component import of
  `../../../lib/field-reference/_generated/<type>.mdx` (three `../` for a `defining-sections/`
  page — NOT four) with a `<PascalCase>Options` binding, rendered as `<... />`. A wrong depth
  would already have failed docs-build; confirm the shape and that the fragment content
  renders under hand prose (not copied inline).
- **Premium tier-label discipline** (load-bearing): read `global-sections-authoring.mdx` and
  the premium mentions in `config-editor.mdx`. The badge must answer only "free or premium
  download." Any exposition of build flags, feature-flag groups, `global.yaml` gating,
  cross-plugin mechanics, or the licensing layer is a **High** finding (violates the spec's
  Requirements). Confirm the established `Premium.astro` / `PremiumAside.astro` component is
  used, not a new one.
- **Field-type count**: no page may cite README's stale "32" as a live count. A verified
  snapshot ("43 at the time of writing") or a pointer to the generated catalogue is fine; a
  bare stale number is a Medium finding.
- **MDX-comment hazard**: any shown `{/* */}` example lives inside a fenced code block, not a
  live comment (a live one would already have failed docs-build, but confirm the shape).

## Verdict

Any unresolved **High** (a red `docs-build`; a premium tier-label leak of build/flag/gating
mechanics; a hand-edited `_generated` fragment; a scope-breaking edit to the sidebar config,
other parts' stubs, or the reference pages) → `iterate` (`fail` on iteration 3). **Medium**
(material accuracy drift vs source; stale "32" count; `field-types.mdx` missing its
guide-level material or overreaching into the catalogue) → `iterate` unless already fixed.
Only **Low** → `pass` with findings documented. All phases (1 / 2 / 3) must pass for an
overall `pass`.

## What you do NOT do

- Do NOT modify the content pages, source, or project files.
- Do NOT hand-edit or regenerate the `_generated` fragments to "fix" a table — a drifted
  fragment is a finding for the generator/schema owner, not an evaluator edit.
- Do NOT edit `spec.md` — the documentation step owns any AVL/deviation writes.
- Do NOT commit (`agent-git-discipline`).

## Process reflection

After writing the evaluator-result handoff (per
`.context/praxis/templates/handoff/evaluator-result.md`), write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
