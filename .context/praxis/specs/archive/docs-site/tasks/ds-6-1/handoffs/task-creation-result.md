# Task Creation Result — ds-6-1

## Task Overview

ds-6-1 authors the **Defining Sections** developer-track documentation for the SEK docs
site (Phase 6 — the developer reference that forks from the shared Core Concepts). It is the
spec's largest content task (8hr): seven MDX pages under
`docs-site/src/content/docs/defining-sections/` authored over ds-2-1's stubs in place —
`config-and-yaml`, `field-types`, `render-pipeline`, `sek-yml`, `global-sections-authoring`
(Premium), `cli`, and `config-editor`. It consumes ds-3-1's `_generated` field-type
fragments via ds-3-2's include recipe, and grounds every technical claim in live plugin/CLI/
theme source. The single gate is `docs-build`.

## Scope decision (human-confirmed) — interpretation B

The spec's acceptance criterion ("every field type has a reference page whose options table
is generated from source and included under hand prose") is a 43-type completeness contract
that Phase 6 ("field-type pages that include generated tables") and Phase 8 ("the generated
field-types catalogue") both appear to touch. The human confirmed **interpretation B**:
ds-6-1 authors the seven dev-track narrative pages only, with `field-types.mdx` as the
dev-track GUIDE (concepts, the common base fields, how to read a generated table, plus a few
worked examples that include their real fragment). The exhaustive 43-page catalogue and its
enumerate-then-reconcile completeness contract are ds-8-1's Reference deliverable. This
matches ds-3-2's own note that its `reference/field-types/select.mdx` proof page's fate is
deferred to ds-8-1 and the ds-9-1 sweep, and keeps the 8hr estimate proportionate to seven
substantial dev pages rather than ~49 pages.

## Template Catalogue Patterns Referenced

- **Generator: `generator/general.md`, adapted** as a content-authoring brief — the same base
  ds-5-1 used. The key departure from ds-5-1 is that ds-6-1 has NO agent-browser leg
  (validations `[docs-build]` only), so it runs as an ordinary dispatched subagent with no
  MAIN-THREAD execution block and no live-walkthrough phase. general.md already carries the
  content disciplines this task needs (MDX-comment hazard, build-before-done,
  verify-against-installed-source).
- **Evaluator: `evaluator/prompt.md`, adapted** and stripped to the checks an MDX content
  deliverable needs: one mechanical gate (docs-build, re-run), content/structural
  verification, and a domain-tuned qualitative review. Added a load-bearing generated-fragment
  integrity check (`_generated` dir git-clean + `check:field-reference` passes) for
  `schema-generation-invariant`. No browser or fixture-isolation phases.
- **Documentation: `documentation/deviation.md`** — a large authoring task with real design
  latitude and likely scope calls/deferrals; the deviation variant's deviation-recording +
  AVL-audit flow fits.

Template approach: **adapting** across all three (no combining or departing).

## Validations Rationale

`validations: [docs-build]` (already set in the tasks index; confirmed correct).

- `docs-build` → `cd docs-site && npm run build` (confirmed present in `commands.json`). The
  seven new MDX pages must build; Starlight content-collection frontmatter validation AND
  every generated-fragment import compile here, so bad frontmatter, a wrong relative-import
  depth, or the MDX-comment hazard all surface as a build failure. The evaluator RE-RUNS it.
- No `browser` gate: the dev track is pure MDX content with no live-reproduction requirement
  (contrast ds-5-1, whose "your first section" walkthrough needed agent-browser).
- `type-check`/`lint`/`test`/`build`/`php-test`/`docs-test` excluded — no `.ts`/`.tsx`/`.php`/
  `.mjs` source and no generator unit surface added this phase. The evaluator marks them
  not-applicable with a rationale rather than silently dropping them.

## Prompt Design Choices

- **One static context file** (`generator/dev-track-sources.md`) consolidates the seven stubs
  + author-in-place discipline, the source anchor per topic, the include recipe recomputed for
  the `defining-sections/` depth (three `../`, not ds-3-2's four), the Premium tier-label rule
  + component paths, and the 43-not-32 count discipline — genuine signal assembled from the
  plan + three predecessor handoffs + scattered plugin/CLI/theme source.
- **Author-in-place discipline**: preserve ds-2-1's `title`(quoted)+`description` frontmatter,
  add no sidebar/order/template keys, do not re-slug, do not touch `astro.config.mjs` (it owns
  sidebar order — a re-slug orphans the entry).
- **Three lessons embedded as hard rules, not copied verbatim** (index `lessons` array
  populated during authoring): `schema-generation-invariant` (weight 3) → never hand-edit the
  script-emitted `_generated` fragments; INCLUDE them via ESM import, and the evaluator audits
  the fragments dir is git-clean + `check:field-reference` passes.
  `spec-assumption-verification` (weight 3) → verify every technical claim against live source
  (README §sections, SectionRenderer.php, live-preview-theme-guide.md, cli/*, AdminPages.php),
  not remembered facts or README's stale "32". `test-failures-never-out-of-scope` (weight 5) →
  a red docs-build fails the task, fixed in scope.
- **Include-mechanism correctness** is checked at both authoring and evaluator time: the
  recipe uses an ESM component import of `../../../lib/field-reference/_generated/<type>.mdx`
  (three `../` for a `defining-sections/` page — the recipe explicitly contrasts ds-3-2's
  four-dot prefix so the depth is recomputed, not copied).
- **Path-reference preflight** (done at authoring time): every source path the generator +
  context file cite was confirmed via `git ls-files` — the seven stubs, the 43 `_generated`
  fragments (count verified = 43), the ds-3-2 `select.mdx` recipe page, both `Premium.astro`
  and `PremiumAside.astro`, `SectionRenderer.php`, `live-preview-theme-guide.md`, `cli/bin.js`
  + the three command files, both free/pro `AdminPages.php`, `global-section.yaml`, and
  `starterkit-classic/.sek.yml`. README section headings were confirmed by grep.

## Predecessor Alignment

- **ds-2-1** passed iteration 1, zero deviations. The seven `defining-sections/*.mdx` stubs
  exist at the exact slugs the context file lists, with `title`(quoted)+`description`
  frontmatter; `astro.config.mjs` owns sidebar order via explicit `items` arrays (group
  "Defining Sections · For developers"), `global-sections-authoring` carries a `badge:
  'Premium'` sidebar entry. Authored in place.
- **ds-3-1** passed iteration 2 (iteration 1 failed only on a docs-site type-check surface,
  since fixed at source + a first-class type-check script stood up). 43 `_generated/*.mdx`
  fragments; `global-section` the single premium type; ten optionless types; the null→tab
  completeness correction means the live fragments dir is authoritative. Fragments are
  guarded by `check:field-reference` — included, never edited.
- **ds-3-2** passed iteration 1. Resolved the include mechanism to a component import (not a
  content-collection reference — fragments live outside the `docs` collection glob) and left
  the reusable recipe on `reference/field-types/select.mdx`; its own page is deliberately
  unlinked with fate deferred to ds-8-1/ds-9-1 (do not delete or re-home here).

No predecessor deviation contradicts the plan's assumptions for ds-6-1; the deviations feed
the include recipe (mechanism + `.mdx` extension), the "43 types" framing (null→tab), and the
do-not-edit-fragments rule.

## Concerns and Risks

- **Scope-boundary discipline with ds-8-1** is the load-bearing risk: `field-types.mdx` must
  stay the dev-track guide and not drift into authoring the 43-page catalogue that ds-8-1
  owns. The generator prompt states the boundary explicitly and the evaluator flags both
  under-delivery (missing guide-level material) and over-reach (attempting the full catalogue).
- **Premium tier-label discipline** in `global-sections-authoring.mdx` and the premium
  mentions in `config-editor.mdx`: the spec forbids any build/flag/gating/licensing exposition;
  the evaluator's Phase 3 flags a leak as High.
- **Generated-fragment integrity**: the risk that the generator "fixes" a table by editing a
  `_generated` fragment instead of including it. Guarded by the evaluator's fragment-dir
  git-clean + `check:field-reference` check (High finding on any hand edit).
- **Accuracy against a broad source surface**: seven topics span plugin PHP, the CLI, theme
  config, and admin UI. Quality rests on the docs-build gate plus the evaluator's qualitative
  spot-check against live source — inherent to a content phase (spec §Testing Strategy:
  "content phases carry a lightweight editorial/consistency check").
- **Downstream carry-forward**: the ds-3-2 `select.mdx` proof page and the full field-type
  catalogue are explicitly routed to ds-8-1 (+ the ds-9-1 sweep) via an **unconditional**
  coordination note the documentation step emits (phase-review fix #1 — the guide/catalogue
  split is standing scope, not a runtime deferral, so the note fires even on a clean "no
  deviations" ds-6-1 run). The note asserts ds-8-1 must deliver **a per-type reference page
  for every field type**, not a single consolidated "catalogue" page (phase-review fix #2),
  so the spec's "every field type has a reference page" acceptance criterion is tracked, not
  silently dropped in the split. ds-6-review's open-note sweep flags the note's absence as a
  Medium finding.
