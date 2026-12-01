# Code Review: docs-site - Phase 6: Defining Sections (developer track)

## Summary

Phase 6 has one implementation task, **ds-6-1**, which authored the full body content
for the seven `defining-sections/*.mdx` developer-track pages in place over ds-2-1's
stubs: `config-and-yaml`, `field-types` (scoped as the dev-track **guide**, not the
43-page catalogue), `render-pipeline`, `sek-yml`, `global-sections-authoring` (Premium),
`cli`, and `config-editor`. The pages consume ds-3-1's `_generated` field-type fragments
via ds-3-2's ESM component-import recipe (four fragments embedded: `select`, `text`,
`children`, `global-section`).

The task ran one iteration: evaluator iter-1 raised a single High finding (a
`global.yaml`-gating clause in `config-editor.mdx` violating the Premium tier-label
discipline); generator iter-2 removed the clause per the evaluator's suggested text and
ran a confirmatory gating-mechanics grep; evaluator iter-2 passed. The docs build is
green, the `_generated/` tree is git-clean, `check:field-reference` passes, and the
diff is scope-contained to the seven pages plus task-folder scaffolding.

This is a first review (no prior `phase-6-review.md` exists), so the diff is scoped to
the full phase range `2042d2b4..HEAD` (the ds-5-review chore through the ds-6-1 commit
`f0ce5e2a`).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `docs-site/src/content/docs/defining-sections/config-and-yaml.mdx` | body authored over stub | PASS |
| `docs-site/src/content/docs/defining-sections/field-types.mdx` | body authored (guide, 3 embedded fragments) | PASS |
| `docs-site/src/content/docs/defining-sections/render-pipeline.mdx` | body authored | PASS |
| `docs-site/src/content/docs/defining-sections/sek-yml.mdx` | body authored | PASS |
| `docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx` | body authored (Premium, 1 embedded fragment) | PASS |
| `docs-site/src/content/docs/defining-sections/cli.mdx` | body authored | PASS (one Low) |
| `docs-site/src/content/docs/defining-sections/config-editor.mdx` | body authored (Premium admin badged) | PASS |
| `.context/praxis/specs/docs-site/progress/**`, `tasks/**` | session-017 + task scaffolding + index updates | PASS (process artifacts) |

No source outside the seven content pages was touched: `astro.config.mjs`, the
`reference/` pages, and the `_generated/` fragments are all untouched (`git diff
--name-status 2042d2b4..HEAD` confirms).

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| docs-build | PASS | `cd docs-site && npm run build` exit 0; all 35 pages built including the seven content pages and all four embedded fragment imports. Only the two pre-existing, diff-unrelated warnings (`docs → 404` sitemap entry; `@astrojs/sitemap` "requires the `site` config option"). |
| Generated-fragment integrity | PASS | `git status --porcelain docs-site/src/lib/field-reference/_generated/` EMPTY; `cd docs-site && npm run check:field-reference` exit 0. No fragment hand-edited. |
| Type-check / Lint / Tests / Build (root) | N/A | No source touched this phase (content-only MDX). |
| docs-test | N/A | No generator unit surface added this phase. |

## What's Good

- **Verify-against-source discipline held and paid off.** The generator read every named
  live source rather than trusting the prompt's paraphrase, and caught the prompt's own
  pointer drift: `field-types.mdx`'s "common base fields" are the schema-derived set
  (`{adornment, description, handle, label, showWhen, triggersPreviewRefresh, type,
  validation}`) computed by `generate.mjs`'s `deriveBaseProperties()`, NOT
  `FieldRenderer.tsx`'s `COMMON_OPTION_HANDLES` (which are editor-form handles). The
  page documents the correct set and explains the `showWhen: {field, value}` YAML vs
  `showWhenField`/`showWhenValue` editor-UI distinction explicitly.
- **Content accuracy verified independently in this review.** Spot-checks all matched
  source: `render-pipeline.mdx`'s two entry points (`renderSection($templatePath,
  $values, $sekAttr='')` / `render($postId, $valuesRecord)`), the `sek-preview-error`
  inline decoration, the orphan-skip mirroring `SectionDescent`, the `sek/render_mode`
  filter (`'sage'` default / `'classic'` override), the `blocks.`/`sections.` allowlist,
  and the `sek()`/`sek_text()` helpers (`do_shortcode` → `apply_filters('sek_text_value',
  …)`) all match `SectionRenderService.php`, `SectionRenderer.php`, and `helpers.php`. The
  `$sekAttr` empty-on-live guarantee, `data-sek-sections`, and the optional
  `sekInit`/`sekDestroy` idempotent lifecycle match `live-preview-theme-guide.md`. The
  CLI's three commands and the `add-section` classic-theme `templatePath` caveat match
  `bin.js` (`COMMANDS = ['add-section','add-type','edit-type']`) and
  `add-section.js`'s `toTemplatePath()` (`relative()` against `{themeRoot}/resources/views`).
  The Config Editor surfaces match `AdminPages.php` (`dashicons-editor-code`,
  `manage_options`, `admin-post.php`, the `migrations` repeater).
- **The stale README "32" was correctly not propagated.** README still says "32 field
  types"; every page uses a verified "43 at the time of writing" (or "42 other" in
  `global-sections-authoring.mdx`), independently confirmed against the 43 `_generated`
  fragments.
- **The iter-1 High was a genuine catch and cleanly resolved.** The tier-label leak was
  removed exactly per the evaluator's suggested text, and a confirmatory
  `global.yaml|feature.?flag|SEK_PRO|isPremiumActive|licens` grep (re-run in this review)
  returns zero hits across all seven pages.
- **Cross-linking is dense and correct** — every page threads to its neighbours, its
  Reference-track successor, and the relevant Core Concepts page, giving the dev track a
  coherent spine without duplicating already-covered material (e.g. `render-pipeline.mdx`
  deliberately links to `core-concepts/handles-and-blade` rather than re-deriving `$data`/
  `$sekAttr`).

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The one High raised in-phase (evaluator iter-1: `global.yaml`-gating exposure in
`config-editor.mdx`) was resolved in iter-2 and independently re-verified clean here.

### Medium (M)

None. Each of the prompt's Medium triggers was checked and none fired:

- **Content accuracy vs source** — spot-checks against `SectionRenderService.php`,
  `SectionRenderer.php`, `helpers.php`, `live-preview-theme-guide.md`, `cli/bin.js` +
  `cli/commands/*.js`, `AdminPages.php`, and README all matched. No material inaccuracy.
- **Field-types page is the guide, not the catalogue** — present in full: the field-config
  shape, the schema-derived common base, the three type-specific config shapes plus the
  optionless case, "how to read a generated table", and three worked examples each
  including their real fragment. Neither under-delivered nor over-reached into ds-8-1's
  catalogue.
- **Field-type count** — no page cites the stale "32"; "43 at the time of writing" is used
  with a pointer to the generated catalogue.
- **Carry-forward note** — the unconditional ds-6-1 → ds-8-1 note is present and asserts a
  per-type reference page for EVERY field type (see the coordination-note sweep below).
- **A2 not overclaimed** — the documentation step recorded A2 supporting evidence without
  forcing it to Confirmed; A2 remains Pending in `spec.md` (no spec edit this phase),
  exactly as the prompt prescribes.

### Low (L)

**L1 — `cli.mdx` cites a bundle path that does not literally exist.** The "Build and test
the CLI" block reads `npm run build:cli       # bundles to plugin/cli/sek.js`
(`docs-site/src/content/docs/defining-sections/cli.mdx:33`). `cli/vite.config.js` writes
the bundle to `outDir: '../site/web/app/plugins/section-editor-kit/cli'` with
`fileName: () => 'sek.js'` — i.e. the real artifact is
`site/web/app/plugins/section-editor-kit/cli/sek.js`. "plugin/cli/sek.js" is a reasonable
shorthand for "the plugin's `cli/` directory", but a developer taking the comment
literally would not find that path. A one-word tweak ("the plugin's `cli/sek.js`") removes
the ambiguity. Documentation-precision only; no functional impact.

**L2 — `field-types.mdx` frontmatter `description` reads catalogue-like while the page is
scoped as the guide.** The preserved ds-2-1 stub description is "Every built-in field type
and its config options, generated from the JSON Schemas."
(`docs-site/src/content/docs/defining-sections/field-types.mdx:3`), yet the body opens "This
page is a developer's guide to **how field types work** … It is not the catalogue." The
mismatch is inherited from the stub, and the author-in-place discipline correctly told the
generator to keep the two-key frontmatter — so this is a genuine tension, not a discipline
breach. A description-value tweak (not a re-slug, not a new key) would align the page's
metadata with its actual guide scope; flagged for the review-fix step's judgement rather
than as a required change.

### Process Observations

#### Common Friction Points

None. All three process reflections (generator, evaluator, documentation) report
`tool_friction: []` and clean runs. The iter-2 generator, evaluator, and documentation
steps each recorded first-try successes (surgical Edit, clean grep, clean build
re-run; the `> logfile 2>&1; echo exit=$?` capture pattern worked first try for the
evaluator).

#### Effective Patterns

- **Static context consolidation.** `generator/dev-track-sources.md` pre-assembled the
  per-topic source anchors, the include recipe recomputed for `defining-sections/` depth
  (three `../`, not ds-3-2's four), the Premium component paths, and the 43-not-32 count
  discipline. The generator produced accurate, correctly-scoped content in one authoring
  pass with only one iter (a tier-label discipline slip, not a source-accuracy slip),
  which is strong evidence the consolidated brief carried real signal.
- **The deviation template's "research finding corrects upstream assumption" vs "scope
  expansion" framing** (documentation reflection) cleanly classified the
  `COMMON_OPTION_HANDLES` correction as a requirement-change deviation without
  over-counting it as a scope expansion.

#### Prompt Improvement Recommendations

- The documentation reflection suggests the documentation prompt state more explicitly
  that `current_phase` stays put until phase-review tasks complete (not at first-task-pass
  time). This is a minor clarity note routed to Section 3 Recommendation 1; it caused no
  actual error this phase.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

ds-6-1's `lessons` array (populated during authoring): `schema-generation-invariant` (w3),
`spec-assumption-verification` (w3), `test-failures-never-out-of-scope` (w5). ds-6-review
has no prescribed lessons of its own; the task is to verify ds-6-1's against diff + built
content.

- **`schema-generation-invariant` (w3) — CONFIRMED.** Every `_generated/*.mdx` reference
  (`select`, `text`, `children`, `global-section`) is an ESM component import + JSX render
  at the correct depth; no fragment was opened for editing. Independently verified: `git
  status --porcelain docs-site/src/lib/field-reference/_generated/` is EMPTY and
  `check:field-reference` passes. The generator read a fragment only to *verify* a prose
  claim (that `global-section` has zero type-specific options), never to change it.
- **`spec-assumption-verification` (w3) — CONFIRMED, and effective.** The lesson
  demonstrably prevented a real error: verifying against `generate.mjs` rather than the
  prompt's pointer caught the `COMMON_OPTION_HANDLES` drift, and verifying against README
  vs the schema caught the stale "32". Both corrections are visible in the built pages.
  The generator also caught and removed a fabricated GitHub URL for the theme-author
  guide (the repo is "License: Private"), replacing it with the in-repo path — a second
  concrete save.
- **`test-failures-never-out-of-scope` (w5) — CONFIRMED.** The docs-build gate was run
  after authoring (iter-1) and after the fix (iter-2), green both times; the two warnings
  were correctly triaged as pre-existing and diff-unrelated, not passed through as errors.

No discrepancies: every prescribed lesson is both self-reported and code-confirmed.

### Suggested Actions

- **No new lessons recommended.** This phase is a clean application of existing lessons
  over already-built machinery; it surfaced no novel, reusable pattern not already
  captured. The `spec-assumption-verification` "verify the prompt's own pointer against
  live source" behaviour is already the lesson's core.
- **No weight adjustments.** All three lessons applied as intended at their current
  weights. `spec-assumption-verification` was notably effective (two concrete catches),
  but a single strong phase is not grounds for a +1 on its own.
- **No deprecations or merges.** All three remain live and non-overlapping.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ds-6-1** (`task-creation-result.md` present):

- **Prompt effectiveness.** High. The task-creation reasoning (manifest `customisations`)
  set interpretation-B scope (guide, not catalogue), staged the consolidated
  `dev-track-sources.md`, recomputed the include depth for `defining-sections/`, and
  embedded the three lessons as hard rules audited by the evaluator. The generator
  produced exactly that: seven correctly-scoped pages, three worked fragment examples in
  `field-types.mdx`, the correct three-`../` include depth, and Premium badging via the
  existing components. The only deviation (the `COMMON_OPTION_HANDLES` correction) was a
  *desirable* one the prompt's own verify-against-source instruction induced.
- **Prompt issues.** One minor prompt imprecision: the generator/`dev-track-sources.md`
  pointer to `COMMON_OPTION_HANDLES` as "the base props the generator subtracts" was
  wrong (the generator derives its base set from the schema). The generator caught it, so
  it cost no rework, but the static-context file carried an inaccurate anchor.
- **Template catalogue usage.** `generator/general.md` (content-authoring adaptation, no
  agent-browser leg), `evaluator/prompt.md` (stripped to one mechanical gate + domain
  qualitative review + the load-bearing fragment-integrity check),
  `documentation/deviation.md`. All three fit the task shape well; the evaluator's
  domain-tuned qualitative review caught the one real slip (tier-label leak) that a
  build-only gate would have missed.
- **Validations accuracy.** `[docs-build]` was correct and complete for a content-only
  MDX phase. The evaluator's fragment-integrity + tier-label + count + include-mechanism
  checks were the right qualitative surface; not too strict, not too loose (it iterated
  exactly once, on a real finding).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-6-1 | `templates/base/standard-pipeline.yaml` | 10 (content-authoring adaptation of general.md; interpretation-B scope; stripped evaluator + load-bearing fragment-integrity gate; deviation-doc variant; `[docs-build]`-only validations; staged dev-track-sources.md; predecessor fold-in; lessons; models) | None structural — all three step handoffs matched their template's expected format; the customisations are prompt-content adaptations, not structural template breaks. |
| ds-6-review | `templates/base/*` (review) | phase-review adaptation with Phase-6 focus + one appendix | Report follows the canonical scaffold (this document). |

### Pattern Observations

- **Customisation candidates:** None yet at the 2+-task threshold *for this specific
  shape within Phase 6* — ds-6-1 is the phase's only implementation task. However, the
  content-authoring adaptation of `generator/general.md` has now recurred across ds-5-1
  and ds-6-1 (the manifest explicitly notes "same base as ds-5-1"); if a third
  content-authoring task adapts `general.md` the same way, a dedicated
  `generator/content-authoring.md` variant becomes a real candidate (see Recommendation 2).
- **Context removal candidates:** None. The single staged static context
  (`dev-track-sources.md`) was heavily used by the generator.
- **Optional step candidates:** None — no pipeline step was skipped (the no-browser,
  no-fixture-isolation shape was a deliberate task-design choice, not a skipped default).
- **Handoff format candidates:** None. All downstream steps parsed their predecessors'
  handoffs cleanly; the two-iteration story was reconstructed without friction.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/documentation/deviation.md` § the phase-boundary /
  `current_phase` handling guidance (the section describing when phase advancement occurs).
- **Change**: State explicitly that `current_phase` stays put until the phase's
  review tasks complete — it does not advance at first-task-pass time.
- **Evidence**: ds-6-1's documentation process reflection (`suggestions[0]`) notes the
  prompt "implies this but could be stated more explicitly to avoid premature
  phase-advancement." No error occurred this phase; this is a clarity hardening.
- **Rationale**: Removes an implicit-behaviour ambiguity that a future documentation step
  could misread into a premature phase flip.

**Recommendation 2** (priority: low)
- **Template**: new `templates/generator/content-authoring.md` (variant of
  `templates/generator/general.md`), OR a `## Content-Authoring Adaptation` section within
  `general.md`.
- **Change**: Factor out the recurring content-authoring adaptation — no MAIN-THREAD
  execution block, no walkthrough phase when there is no agent-browser leg, plus the
  standing content disciplines (the MDX-comment-inside-a-comment hazard, build-before-done,
  verify-framework-specifics-against-installed-source).
- **Evidence**: ds-5-1 and ds-6-1 both adapted `general.md` into a content-authoring brief
  with near-identical customisations (ds-6-1's manifest states it is the "same base as
  ds-5-1", differing only by dropping the agent-browser leg).
- **Rationale**: Two occurrences is the watch-threshold; a third would make the ad-hoc
  per-task adaptation wasteful. Codifying it removes repeated bespoke prompt engineering
  and reduces the risk of the two adaptations drifting apart. Filed as low (efficiency,
  not correctness) — the ad-hoc adaptations have worked correctly so far.

---

## Phase 6-Specific Analyses

### Appendix A — Field-Types Guide, Fragment-Integrity & Include-Mechanism Verification

| Contract | Present? | Evidence — file/citation | Verdict |
|----------|----------|--------------------------|---------|
| Field-types page scoped as the **guide** (concept-level material + a few worked examples that include their real fragment; NOT the 43-page catalogue) | Yes | `field-types.mdx`: "The field-config shape" (schema-derived common base), the three type-specific config shapes + the optionless case (L18–52), "Three worked examples" embedding `select`/`text`/`children` fragments (L54–115), "Reading a generated table" (L116–128); explicit "It is not the catalogue … see the [field-types catalogue]" (L10–16) pointing at ds-8-1's deliverable. No per-type enumeration attempted. | PASS |
| **Generated-fragment integrity** — `_generated/` git-clean and `check:field-reference` passes; no fragment hand-edited | Yes | `git status --porcelain docs-site/src/lib/field-reference/_generated/` → EMPTY; `cd docs-site && npm run check:field-reference` → exit 0. Diff (`2042d2b4..HEAD`) touches no `_generated/*` file. | PASS (`schema-generation-invariant` held) |
| **Include-mechanism correctness** — ESM component import at the correct `defining-sections/` depth (`../../../lib/field-reference/_generated/<type>.mdx`, three `../`) with a `<PascalCase>Options` binding, rendered under hand prose | Yes | `field-types.mdx:6-8` imports `SelectOptions`/`TextOptions`/`ChildrenOptions`; `global-sections-authoring.mdx:8` imports `GlobalSectionOptions` — all four use exactly three `../` and PascalCase bindings, rendered as `<…Options />` beneath hand prose (`field-types.mdx:64,80,95`; `global-sections-authoring.mdx:26`). No copied-inline table anywhere. | PASS |
| **Premium tier-label discipline** — `global-sections-authoring.mdx` and premium mentions in `config-editor.mdx` badge tier only via the existing `Premium.astro`/`PremiumAside.astro`; no build/flag/gating/licensing exposition | Yes | Both pages import the established `../../../components/Premium.astro` / `PremiumAside.astro` (no new component). Re-run gating sweep `rg -ni 'global\.yaml\|feature.?flag\|SEK_PRO\|isPremiumActive\|licens'` over all seven pages → **0 hits** (the iter-1 `global.yaml` clause is gone). `config-editor.mdx:80-82` states the split is "a product-tier distinction only … nothing about how that split is built." | PASS |

**AVL / A2 note:** ds-6-1 closes no AVL row by design (a content phase over already-built
machinery). The documentation step recorded A2 ("Docs build consumes committed generated
artifacts; freshness owned upstream") as receiving *supporting-but-not-closing* evidence
(clean build consumed committed `_generated/` without re-generating) and left A2 **Pending**
in `spec.md` — no `spec.md` edit this phase. This is exactly the prompt-prescribed handling;
A2 was **not** overclaimed to Confirmed. No finding.

### Open coordination-note sweep — disposition

- **ds-6-1 → ds-8-1 (field-type reference scope)** — `session-017.md:88`. **Re-carry
  (correct).** The note is present, unconditional, and asserts that ds-8-1 MUST deliver "a
  per-type reference page for EVERY field type (a page per type, each including its own
  `_generated/<type>.mdx` fragment under hand prose — NOT a single consolidated 'catalogue'
  page)", so the spec Acceptance-Criteria line "every field type has a reference page"
  survives the guide/catalogue split. It also carries the ds-3-2 `reference/field-types/
  select.mdx` proof-page disposition (promote/relocate/delete) to ds-8-1 and re-confirmed
  in the ds-9-1 sweep. Both are legitimately still deferred (ds-8-1 has not run); they
  remain open. The prompt's condition (its *absence* would be a Medium finding) is
  satisfied — the note is present, so no finding.
- **ds-4-2 open notes** (`session-013.md`: two deferred admin captures + UsageIndexer
  format mismatch; the L2 `WP_DEBUG_DISPLAY` re-shoot added by ds-4-review) — **Re-carry
  (correct).** These belong to the ds-9-1 screenshot top-up, are outside Phase 6's edit
  boundary, and remain open for the next review's sweep. Not a Phase-6 gap.

No open note was left un-dispositioned.

---

## Recommendation: APPROVE

Phase 6 is sound. Both validation gates are green (docs-build exit 0; `_generated/`
git-clean + `check:field-reference` pass), the diff is scope-contained to the seven
content pages, content accuracy was independently verified against live source with no
material discrepancy, the include mechanism and Premium tier-label discipline are correct,
the stale README "32" was correctly not propagated, and the ds-6-1 → ds-8-1 carry-forward
note is present and correctly asserts the per-type-page requirement. All three prescribed
lessons are code-confirmed, one of them (`spec-assumption-verification`) with two concrete
error-prevention catches.

No Critical, High, or Medium findings. The two Low findings (L1: `cli.mdx`'s loose
`plugin/cli/sek.js` bundle-path shorthand; L2: `field-types.mdx`'s catalogue-like
frontmatter description vs its guide scope) are documentation-precision nits that can be
addressed in an optional review-fix pass or deferred to the ds-9-1 polish sweep. Neither
blocks approval.
