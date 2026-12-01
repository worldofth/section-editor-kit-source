# Review — ds-6-review: Phase 6 (Defining Sections, developer track)

You are conducting a single-phase code review of **Phase 6** of the `docs-site` spec: the
Defining Sections developer-track content (seven MDX pages) that documents the config/YAML
reference, field types, the Blade/PHP render pipeline, the `.sek.yml` opt-in, global-sections
authoring (Premium), the CLI, and the Config Editor admin UI. Produce a review report as the
handoff artifact.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. Read that template in
full at runtime and follow its methodology, Context Loading Procedure, Analysis Dimensions,
Task Design Assessment, Process Observations, Template Evolution Analysis, severity scheme,
and Output Format. This prompt adds the **Phase-6-specific focus** and **one phase-specific
appendix** on top of that template — it does not restate the base template's structure.

## The Three-Section Spine — carry it verbatim

The base template's output scaffold is the contract. Preserve, in order, the four pre-spine
headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and
the three equally-prominent sections:

1. **Section 1 — Code Findings** (severity C/H/M/L)
2. **Section 2 — Lesson Recommendations**
3. **Section 3 — Template Catalogue Recommendations**

Section 2 keeps its two sub-headers; Section 3 keeps its four. Do NOT flatten the spine into
a numbered list, and do NOT subordinate Section 2/3 to Section 1. The Phase-6 focus areas
below are Section 1 subsections/findings, not spine peers.

Note on this prompt's own headings: some `##` headers in THIS prompt (e.g. "Scope of this
phase", "Phase-6-specific focus", "Lesson Alignment", "Open coordination-note sweep") are
prompt-side instructions to you, NOT headers to emit in the report — route their content into
the report per the instructions, do not echo them as peers of the three sections. The report's
top-level headers are exactly those the base template's Output Format scaffold prescribes: the
four pre-spine headers (including `## Validation Results`), the three Sections, the `## Phase
6-Specific Analyses` appendix header, and `## Recommendation`. (Where a prompt heading below
names a genuine report header — `## Validation Results`, `## Phase 6-Specific Analyses` — that
is the report header to emit, not a prompt-only instruction.)

## Scope of this phase

Phase 6 has one implementation task (ds-6-1) and this review (ds-6-review). ds-6-1 authored
seven MDX pages over ds-2-1's stubs, IN PLACE: `defining-sections/{config-and-yaml,
field-types, render-pipeline, sek-yml, global-sections-authoring, cli, config-editor}.mdx`. It
consumes ds-3-1's `_generated` field-type fragments via ds-3-2's component-import include
recipe.

**Scope boundary that governs the field-types page** (human-confirmed at task creation,
"interpretation B"): `defining-sections/field-types.mdx` is the dev-track GUIDE to field types
(concepts, the common base fields, how to read a generated table, plus a few worked examples
that include their real fragment) — NOT the exhaustive 43-page catalogue, which is ds-8-1's
Reference deliverable. Judge the page against that boundary: neither missing its guide-level
material (under-delivery) nor authoring the full catalogue (over-reach into ds-8-1) is
correct.

## Validation Results — reshape to Phase 6's gates

Populate the `## Validation Results` table with Phase-6-relevant rows:

- **docs-build** — run `cd docs-site && npm run build` (redirect to a logfile, read `$?`
  directly). PASS/FAIL. The seven content pages plus every generated-fragment import must
  build.
- **Generated-fragment integrity** — `git status --porcelain
  docs-site/src/lib/field-reference/_generated/` (expected EMPTY) and `cd docs-site && npm run
  check:field-reference` (expect pass). PASS/FAIL. A hand-edited fragment fails this row.
- **Type-check / Lint / Tests / Build** (root suites) — N/A (no source touched this phase).
  **docs-test** — N/A (no generator unit surface added this phase).

## Phase-6-specific focus (layer as Section 1 subsections / findings)

Assess and route each into Section 1 (as findings when they fail, or as confirmations in the
analysis prose):

- **Content accuracy vs source** (spot-check): render-pipeline prose against
  `site/web/app/plugins/section-editor-kit/includes/SectionRenderer.php` +
  `site/web/app/plugins/section-editor-kit/docs/live-preview-theme-guide.md` (the `$sekAttr` /
  DOM contract must match the guide); CLI prose against `cli/bin.js` + `cli/commands/*.js` (the
  three commands `add-section`/`add-type`/`edit-type`); config/YAML prose against `README.md`
  §"Section Config Format"; `.sek.yml` prose against a real `.sek.yml`; Config Editor prose
  against the free `section-editor-kit/includes/AdminPages.php`. Material inaccuracy vs source
  is a Medium finding.
- **Generated-fragment discipline** (load-bearing): no `_generated/*.mdx` fragment was
  hand-edited (`schema-generation-invariant`); fragments are INCLUDED via ESM import, not
  copied inline. A hand-edited fragment is a High finding.
- **Field-types page is the guide, not the catalogue**: `field-types.mdx` explains the
  field-config shape, the common base fields, and how to read a generated table, with a few
  worked examples that include their real fragment. Missing that concept-level material is a
  Medium finding; an attempt at the full 43-page catalogue (out of scope) is a finding too.
- **Include-mechanism correctness**: embedded fragments use an ESM component import of
  `../../../lib/field-reference/_generated/<type>.mdx` (three `../` for a `defining-sections/`
  page — NOT four) with a `<PascalCase>Options` binding, rendered under hand prose.
- **Premium tier-label discipline** (load-bearing): `global-sections-authoring.mdx` and the
  premium mentions in `config-editor.mdx` must badge product tier only — any exposition of
  build flags, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, or the
  licensing layer is a High finding. Confirm the established `Premium.astro` /
  `PremiumAside.astro` component is used, not a new one.
- **Field-type count**: no page may cite README's stale "32" as a live count; a verified
  snapshot ("43 at the time of writing") or a pointer to the generated catalogue is required.
  A bare stale number is a Medium finding.
- **Author-in-place discipline**: pages keep ds-2-1's `title`(quoted)+`description`
  frontmatter with no added sidebar/order/template keys, no re-slug, and `astro.config.mjs` +
  other parts' stubs are untouched (scope containment — check `git diff --name-status` across
  the phase range).
- **MDX-comment hazard**: any shown `{/* */}` example lives inside a fenced code block, not a
  live comment.

## Lesson Alignment (Section 2 input)

ds-6-review has no prescribed lessons of its own. Verify ds-6-1's three prescribed lessons
against the git diff + the built content:

- `schema-generation-invariant` (weight 3) — the `_generated` fragments were included, never
  hand-edited; the fragments dir is git-clean and `check:field-reference` passes.
- `spec-assumption-verification` (weight 3) — technical claims are grounded in live source
  (SectionRenderer.php, live-preview-theme-guide.md, cli/*, AdminPages.php, README), not
  remembered facts or the stale README "32".
- `test-failures-never-out-of-scope` (weight 5) — docs-build is green; no red gate was passed
  through.

## Open coordination-note sweep

Per the base template's Context Loading step 9, `rg -n 'COORDINATION-NOTE \(open\)'` across
the spec's progress sessions and task handoffs. Disposition each open note to closure
(resolved-in-phase / route as a finding / re-carry explicitly). In particular, confirm the
ds-6-1 documentation step emitted the **unconditional** carry-forward note routing the
exhaustive field-type reference to ds-8-1 — and that the note asserts ds-8-1 must deliver **a
per-type reference page for EVERY field type** (not a single consolidated "catalogue" page),
so the spec Acceptance-Criteria line "every field type has a reference page" is not lost in
the guide/catalogue split. Its absence is a Medium finding (the carry-forward is standing
scope, not a runtime deferral, so it must be recorded even on a clean ds-6-1 run). Also
confirm the ds-3-2 `select.mdx` proof-page disposition is carried to ds-8-1 / the ds-9-1
sweep. Both are correctly a re-carry, not a Phase-6 gap.

## Phase 6-Specific Analyses (appendix — after Section 3, before Recommendation)

Add exactly one appendix under a `## Phase 6-Specific Analyses` header:

### Appendix A — Field-Types Guide, Fragment-Integrity & Include-Mechanism Verification

Produce a table (Contract | Present? | Evidence — file/citation | Verdict) covering:

- **Field-types page scoped as the guide**: `field-types.mdx` carries the concept-level
  material (field-config shape, common base fields, how to read a generated table) and a few
  worked examples that include their real fragment — not the 43-page catalogue. Under-delivery
  is Medium; over-reach into ds-8-1's catalogue is a finding.
- **Generated-fragment integrity**: `git status --porcelain
  docs-site/src/lib/field-reference/_generated/` is EMPTY and `npm run check:field-reference`
  passes — no fragment was hand-edited. A hand-edited fragment is a **High** finding
  (`schema-generation-invariant`).
- **Include-mechanism correctness**: each embedded fragment is an ESM component import at the
  correct `defining-sections/` depth (`../../../lib/field-reference/_generated/<type>.mdx`,
  three `../`), rendered under hand prose. A copied-inline table (rather than an import) is a
  High finding.
- **Premium tier-label discipline**: `global-sections-authoring.mdx` (and premium mentions in
  `config-editor.mdx`) badge tier only, via the existing `Premium.astro`/`PremiumAside.astro`
  component. Any build/flag/gating/licensing exposition is a **High** finding.

Note: ds-6-1 closes no AVL row by design (a content phase over already-built machinery). If
ds-6-1's documentation step noted supporting evidence toward **A2** ("Docs build consumes
committed generated artifacts; freshness owned upstream") without forcing it to Confirmed,
that is correct — A2's full close belongs to a later phase that exercises the build/freshness
mechanism directly. An A2 overclaimed to Confirmed by ds-6-1 is a Medium finding (the fix is a
`spec.md` edit).

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale, per the
base template.

## Output

Save the report to `.context/praxis/specs/docs-site/reviews/phase-6-review.md` (or
`phase-6-re-review.md` if a prior report exists — this is then a re-review; scope the diff to
remediation commits per the base template). Write the review-result handoff.
