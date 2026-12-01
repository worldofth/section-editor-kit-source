# Generator — ds-3-2: Field-type page template (include-mechanism spike + one worked page)

You are a generator proving the mechanism by which a hand-authored field-type page includes a
`_generated` fragment beneath its own prose. This is the spec's phase-3 include spike: resolve the
exact Astro/Starlight way to include a generated fragment into a documentation page, build one worked
field-type page (`select`) that uses it, and document the recipe so the content phases can apply it to
every type. This is MDX/content authoring — no React, no JSX, no plugin runtime code, and no changes
to the ds-3-1 generator.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What this task accomplishes

ds-3-1 built the generator that emits one `_generated` fragment per field type. The spec's page
template is "hand-authored intro prose, then the generated options table included beneath" — the
generated fragment is *included*, never copied. This task settles the exact include mechanism (a
medium-confidence unknown the spec flags for a phase-3 spike) and proves it on one page, so ds-6-1
(dev-track field-type pages) and ds-8-1 (reference catalogue) can compose every type without
re-deriving the mechanism. You build one worked page and a short recipe; you do NOT author the
remaining per-type pages (content phases) and you do NOT modify the ds-3-1 generator or its fragments.

## Deliverables

1. **One worked field-type page — `select`.** A hand-authored page with a short intro prose section
   (what the `select` field is and what it means to a section author) followed by the **included**
   generated `select` fragment (the options table), not a copy of it. Choose the page's location per
   the "Slug/sidebar decision" below and record the choice.

2. **The include recipe.** A short, reusable how-to (a doc section or a comment block the content
   phases can follow) describing the exact include mechanism: how a hand-authored page imports and
   renders a `_generated` fragment, the import path convention, and any Astro/Starlight specifics
   (frontmatter, component import, content-collection reference — whichever the spike settles on).
   This is the artefact ds-6-1/ds-8-1 read to apply the pattern to all 43 types.

## The spike — resolve the include mechanism against installed source

The exact Astro/Starlight mechanism for including a generated MDX/Markdown fragment into a
hand-authored page is a medium-confidence unknown (spec: "component import of generated MDX vs
content-collection reference. A phase-3 spike settles it."). Resolve it empirically:

- **Verify against installed source, not WebFetch prose or memory** (lesson
  `verify-framework-specifics-against-installed-source`). The MDX-import and Starlight component
  surfaces drift between versions; the resolved versions are `astro@7.3.2` /
  `@astrojs/starlight@0.42.0`. Read the ground truth under `docs-site/node_modules/@astrojs/starlight`
  and `docs-site/node_modules/astro` (and Starlight's MDX/components surface) for the supported
  include shape. Confirm an ESM subpath's exports with
  `node -e "import('<pkg>/<subpath>').then(m=>console.log(Object.keys(m)))"` if needed.
- **A green `cd docs-site && npm run build` that renders prose + the generated table on the worked
  page is the confirmation** the mechanism works — reserve WebFetch for orientation only (which
  section of the Starlight docs to read), never for the exact import string.
- Consider the fragment file extension ds-3-1 chose (`.md` vs `.mdx`) — read ds-3-1's handoff (see
  Predecessor Output) for the actual emitted shape; the include mechanism must match it. If the
  emitted extension makes the cleanest include awkward, prefer adapting the include over asking
  ds-3-1 to change its output — but record the friction in your handoff for the phase review.

## Slug/sidebar decision — resolve and record

The plan names `docs-site/src/content/docs/reference/field-types/select.mdx` as the worked page, but
the ds-2-1 sidebar has **no** `reference/field-types/select` leaf (its field-type reference leaves are
`defining-sections/field-types` and `reference/field-types-catalogue`, both currently stubs). You must
resolve this and record the choice in your handoff. Two acceptable options:

- **(a) Wire the worked page into an existing stub** — replace the `defining-sections/field-types.mdx`
  stub's placeholder with the worked `select` example (intro prose + included fragment), keeping it on
  the existing sidebar leaf. Cleanest for navigability; but note the content phases (ds-6-1) own that
  page's full authoring, so keep the worked example minimal and clearly a mechanism proof, and flag
  the overlap so ds-6-1 knows the page already carries a worked pattern.
- **(b) Build an unlinked worked page at the plan's path** (`reference/field-types/select.mdx`) as a
  standalone mechanism proof. Starlight will build it as a routable page even without a sidebar entry;
  record that it is intentionally unlinked (its fate — keep, move, or prune — deferred to ds-6-1/
  ds-8-1 and the ds-9-1 consistency sweep), mirroring how ds-2-2's demo page is an intentionally
  unlinked reference.

Either is fine; pick one, keep the diff small, and state the decision + rationale in the handoff so
the phase review and the content phases understand it. Do NOT add a new sidebar leaf in
`astro.config.mjs` (that is content-phase/nav territory) unless option (a)'s existing leaf already
covers it.

## Tier discipline (if a premium fragment is shown)

The worked page is `select` (free), so tiering should not arise. If your worked example or recipe
references `global-section` or any premium type, its premium marker is a **product-tier label only** —
no exposition of build flags, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, or a
licensing layer (spec Requirements). Reuse the ds-2-2 in-content Premium marker convention rather than
hand-rolling a tier label.

## Predecessor Output — read the ds-3-1 handoff at runtime

ds-3-1 (the generator) ran immediately before this task. **Read its generator-result handoff at
runtime** — `.context/praxis/specs/docs-site/tasks/ds-3-1/handoffs/generator-result-*.md` (the latest
iteration) — to learn the ground truth you build on (lesson
`cross-category-schema-parity-via-predecessor-read`): the actual `_generated` directory path, the
fragment file-naming convention, the fragment file extension (`.md`/`.mdx`), the fragment's internal
shape (does it carry its own heading, or just a table?), and the do-not-edit header. Then read the
actual `select` fragment file it emitted. Do not assume the plan's predicted path — the handoff and the
emitted file are authoritative. Also read the live `docs-site/astro.config.mjs` and the target stub
(`defining-sections/field-types.mdx`) if you take option (a).

## How to work

- **Read before writing.** Read ds-3-1's generator-result handoff, the emitted `select` fragment, the
  target stub (if option (a)), and the live `astro.config.mjs`.
- **Verify the include mechanism against installed Starlight/Astro source**, then build to confirm.
- **Build to verify** before handoff: `cd docs-site && npm install` (if `node_modules` absent), then
  `cd docs-site && npm run build`. Confirm the worked page renders the intro prose AND the generated
  options table (inspect the built HTML under `docs-site/dist/` for the worked page's route — confirm
  both the prose and the table rows are present). A build that emits the fragment but does not render
  it on the page is not a passing spike.
- **Keep the diff single-purpose.** The one worked page + the recipe (+ minimal edits to reach the
  include). No changes to the ds-3-1 generator/fragments, no new sidebar leaves, no other per-type
  pages, no skin/`site` changes.
- `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg`.

## Acceptance-gate self-checks (run before declaring done)

1. `cd docs-site && npm run build` exits 0.
2. The worked `select` page renders BOTH the hand-authored intro prose AND the included generated
   options table (verify in the built HTML, not just that the file exists) — and the table is
   *included* from the `_generated` fragment, not copied inline.
3. The include recipe is present and specific enough that a content-phase author can apply it to
   another type (names the import path convention and the exact include shape).
4. The slug/sidebar decision (option a or b) is made, the diff reflects it, and it is recorded in the
   handoff.
5. `git status` shows only the worked page + recipe (+ any minimal include-enabling edit) — no
   generator/fragment changes, no new sidebar leaves, nothing under `docs-site/node_modules/` or
   `docs-site/dist/`.

## Boundaries

You do not modify the ds-3-1 generator, its integration, its freshness check, or the emitted
`_generated` fragments. You do not author the remaining per-type pages (ds-6-1/ds-8-1) or add sidebar
leaves. You do not touch the skin or add a `site` key. You do not run the root project's
type-check/lint/test/php-test/build/browser gates — none cover the isolated docs package. You do not
write progress entries, update task status, or run git staging/commit commands. You do not spawn
sub-agents.

## Process reflection

After completing the work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (include-
mechanism discovery against installed source, build/render verification, reading the ds-3-1 handoff),
not on what you built.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the worked `select` page, the resolved include mechanism, and the recipe.
2. **Files changed** — paths with a one-line description each.
3. **Deviations** — the resolved include mechanism (which of component-import vs content-collection
   reference the spike settled on, an A-include mechanism decision), the slug/sidebar option chosen
   (a or b) and why, and any fragment-extension friction with ds-3-1. "None" only if it matched the
   plan exactly (unlikely — the mechanism is a spike outcome).
4. **Lessons applied** — enumerate any load-bearing lesson by id verbatim
   (`verify-framework-specifics-against-installed-source`,
   `cross-category-schema-parity-via-predecessor-read`, `test-failures-never-out-of-scope`) with
   concrete evidence (the installed-source verification, reading the ds-3-1 handoff, the green build).
   The task's prescribed `lessons` array is empty — state that explicitly, then list the universals
   that were load-bearing.
