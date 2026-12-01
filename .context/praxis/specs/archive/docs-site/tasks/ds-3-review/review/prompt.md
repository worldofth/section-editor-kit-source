# Review — ds-3-review: Phase 3 (field-types reference generator)

You are conducting the single-phase code review for Phase 3 of the `docs-site` spec. Follow
`.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract —
read it in full and produce the report exactly to its structure. This prompt supplies the placeholder
substitutions, the Phase-3-specific focus areas, and one phase-specific appendix; it does NOT restate
the base template's methodology or output format (doing so would compete with the template the
reviewer already follows).

## Placeholder substitutions

- `{{spec_name}}` = `docs-site`
- `{{phase_number}}` = `3`
- `{{phase_title}}` = `Field-types reference generator`
- `{{spec_path}}` = `.context/praxis/specs/docs-site`
- Save the report to `.context/praxis/specs/docs-site/reviews/phase-3-review.md` (or
  `phase-3-re-review.md` if a prior Phase 3 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`,
`## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the
pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and
the sub-headers inside Sections 2 and 3. The Phase-3 focus areas below are NOT spine peers — each
folds into Section 1 as a finding (or subsection) if it produces a code-level finding, or routes to
Section 2/3 if lesson- or template-flavoured. Phase 3 DOES warrant one phase-specific appendix
(Generator-Pipeline Verification) — place it after Section 3 and before the final `## Recommendation`,
per the base template's Phase-Specific Adaptation guidance.

When you fill the base template's `## Validation Results` section, reshape it to Phase 3's two gates:
a `docs-test` row and a `docs-build` row (pass/fail from the evaluator evidence or your own re-run),
with the base template's Type-check / Lint / Tests / Build rows marked N/A (the root suites do not
cover the isolated `docs-site/` package). Do not emit four irrelevant PASS/FAIL rows.

## Tasks in scope

ds-3-1 (the field-reference generator: pure `generate.mjs` module + thin Astro `integration.mjs` +
`check-field-reference.mjs` freshness guard + `generate.test.ts` + the emitted `_generated` tree +
the additive `astro.config.mjs` integration wiring) and ds-3-2 (the include-mechanism spike + one
worked `select` page + the reusable include recipe). Load their task-creation-result handoffs,
generator/evaluator/documentation handoffs, progress sessions, manifests, and process reflections per
the base template's Context Loading Procedure, and run the open-coordination-note sweep
(`COORDINATION-NOTE (open)` across the spec's progress sessions).

ds-3-2 depends on ds-3-1 (it imports the emitted fragments); confirm ds-3-2 built against ds-3-1's
**actual** `_generated` output (path/extension/shape from ds-3-1's handoff), not the plan's predicted
path. This is the phase's riskiest machinery (spec Review Triggers: "the field-types generator is the
riskiest machinery — reality-test the parse-and-emit path and the MDX-include mechanism before content
depends on it"), so review the generator's correctness, not just that it builds.

## Phase-3-specific focus areas (fold into the spine)

Validate these against the authored code and the handoffs; each becomes a Section 1 finding at the
appropriate severity if it fails, or a "What's Good" note if it holds:

1. **The generator parses the right shape.** Confirm the generator keys on
   `SectionConfigField.oneOf` (NOT `anyOf` — the plan's headline gotcha; an `anyOf`-keyed generator
   finds nothing), keyed by `type.const` per arm. Confirm it subtracts the common base properties by
   **schema property names** (`handle,label,description,type,showWhen,adornment,triggersPreviewRefresh,
   validation`) and NOT by `FieldRenderer.tsx`'s `COMMON_OPTION_HANDLES` (which are editor-form handles
   — `showWhenField`/`showWhenValue`/… — that do not match the schema property names; the plan's
   citation of that list "for props to subtract" is the imperfect part of the brief). A base-prop leak
   into an options table, or subtraction driven by the wrong list, is a High finding. Confirm it
   captures non-`options` inline config props (`children.sections`/`multiple`, and the other
   inline-config arms) rather than following `options.$ref` alone.

2. **Completeness — every field type has a fragment (lesson `enumerate-then-reconcile`).** This is a
   completeness contract; do not trust the generator's own count. Re-enumerate the arms
   inventory-independently yourself and reconcile each to exactly one emitted fragment:
   ```
   cd /data/projects/wp-component-editor/ && jq -r '.definitions.SectionConfigField.oneOf[] | .properties.type.const' site/web/app/plugins/section-editor-kit/schemas/section.schema.json | sort -u
   ```
   Cross-check that set against the emitted `_generated` fragment files (options-bearing OR header-only
   OR a documented exclusion), and against ds-3-1's handoff reconciliation table. A distinct arm with
   no fragment and no documented exclusion is a High finding (the "every field type has a page" claim
   is false). Reconcile the `tab`-vs-`tabs` difference explicitly (nested layout sub-type vs top-level
   arm). Optionless types emitting header-only fragments is correct, not missing.

3. **schema-generation-invariant holds (lesson `schema-generation-invariant`, prescribed on ds-3-1).**
   Re-run the generator yourself and confirm **idempotence** (a second run leaves the `_generated` tree
   byte-identical — zero `git status` changes). Confirm each fragment carries a do-not-edit header.
   Confirm the freshness check exists and its exit-code contract is right (exit 1 on drift with a
   re-run message; exit 2 on generation failure). See the appendix for the mechanical re-runs. A
   non-idempotent generator (re-stamped timestamp, unstable ordering) or a hand-edited fragment is a
   High finding.

4. **Freshness semantics are scoped correctly.** Confirm `check-field-reference.mjs` guards the docs
   generator's OWN output against its committed input (`section.schema.json`) — it must NOT re-run
   upstream `generate:schema` or attempt to re-verify the schema itself (schema freshness is owned
   upstream by `npm run check:schema`). A freshness check coupled to the upstream schema-generation
   toolchain is a Medium finding (wrong ownership boundary).

5. **The include mechanism actually renders (ds-3-2, spec Review Trigger).** Confirm ds-3-2's worked
   `select` page renders BOTH hand-authored intro prose AND the *included* generated options table
   (verify in the built HTML under `docs-site/dist/`, or re-run `cd docs-site && npm run build` and
   inspect), and that the table is *included* from the `_generated` fragment, not copied inline (a
   copied table silently drifts from source and defeats the spec's page template). Confirm the include
   recipe is specific enough for the content phases (ds-6-1/ds-8-1) to apply to every type. A worked
   page that copies the table inline, or a recipe too vague to transfer, is a High finding. Confirm the
   slug/sidebar decision (wire-into-stub vs unlinked worked page) is recorded and coherent.

6. **The integration is thin and additive; the isolated build is green.** Confirm the Astro
   integration wraps the pure module and was **added** to `integrations:` alongside `starlight(...)`
   with `starlight`'s `customCss`/`sidebar`/`title` untouched, and that the integration hook is a real
   Astro 7 hook (verified against `docs-site/node_modules/astro`, not memory). `docs-build` and
   `docs-test` must be green at phase exit — re-run them yourself if the handoff evidence is thin (run
   `cd docs-site && npm install` first if `node_modules` is absent; the package is isolated). A red gate
   at phase exit is a High finding (`test-failures-never-out-of-scope`, weight 5). The non-blocking
   `[WARN] [@astrojs/sitemap] … requires the site` warning is expected and is not a finding.

7. **Premium is a product-tier label only.** If the `global-section` fragment (or any premium marker in
   ds-3-2's worked page/recipe) exists, confirm it carries a bare product-tier label with NO exposition
   of build flags/profiles, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, or a
   licensing/activation layer. Sweep the emitted fragments + ds-3-2's authored files:
   ```
   cd /data/projects/wp-component-editor/ && rg -in 'build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin' <the _generated dir> docs-site/src/content/docs docs-site/src/components; echo "SWEEP_DONE exit=$?"
   ```
   A clean zero-match prints `SWEEP_DONE exit=1`. Any tier-mechanics leak is a High finding (spec
   Requirements).

8. **Placement + underscore-routing guardrail.** Confirm the `_generated` tree lives outside routed
   content space (not under `src/content/docs/` where fragments would become or shadow pages), at a
   stable importable path, and that no `_`-prefixed routed page was introduced under a (non-existent)
   `src/pages/` tree. A fragment tree inside the routed collection is a Medium finding.

9. **Framework specifics resolved against live/installed source, not memory.** Both generators
   deferred version-critical details to the installed source (ds-3-1 the Astro integration-hook API;
   ds-3-2 the MDX-include mechanism), against `astro@7.3.2` / `@astrojs/starlight@0.42.0`. Spot-check
   the resolved specifics against the installed `node_modules` source (the integration hook name
   exists in the installed Astro; the include shape ds-3-2 used is current) rather than trusting the
   output — a specific that does not match the installed version is a finding (the guard against a
   memory-derived config that builds today but drifts from the documented API).

## Lesson alignment

For ds-3-1 (prescribed `schema-generation-invariant` and
`enumerate-then-reconcile-for-completeness-contracts`), run the three-step lesson-alignment
verification (prescribed vs self-reported in the generator handoff/progress narrative vs code evidence
— the idempotence re-run, the do-not-edit headers, and your independent completeness reconciliation).
ds-3-2 has no prescribed lessons; verify the load-bearing universals it applied
(`verify-framework-specifics-against-installed-source`, `cross-category-schema-parity-via-predecessor-read`)
show up in its handoff and code. In Section 2, consider whether any Phase-3 pattern is worth a new
lesson or catalogue note — candidates: the schema-`oneOf`-parse-plus-base-prop-subtraction discipline,
the freshness-check-guards-docs-output-not-upstream-schema boundary, or the include-render-not-just-
build verification shape. Recommend only if it will recur; "None" is a valid Section 2 outcome but the
section still appears.

## Assumption Validation Log

Phase 3 produces the first real evidence for **A1** ("An Astro integration is the better mechanism for
the field-types generator versus a standalone prebuild script"). Confirm ds-3-1's documentation step
dispositioned A1 honestly in `spec.md` (Confirmed if the integration emitted fragments cleanly on
`astro build`/`astro dev` without fighting the build; partial-evidence-stays-Pending if the evidence is
thinner) — an unchanged "Pending/Assumed" A1 after clean phase evidence is a Medium finding, and an
overclaimed "Confirmed" on thin evidence is equally a finding. The MDX-include-mechanism unknown (spec
§"What We Don't Know") is settled by ds-3-2 but has no dedicated AVL row; note it as settled-in-prose,
not an AVL gap. Rows A2–A5 are other-phase concerns.

## Section 3 — Template Catalogue note

ds-3-1's evaluator is the first use in this spec of the `generative-artefact-pipeline-verification.md`
overlay composed onto `evaluator/prompt.md`. Assess in Section 3 whether that composition worked as
intended (did Phase T's idempotence/freshness/completeness checks catch what a plain evaluator would
miss?), and whether the `INNER_GATE=none` skip-T2-by-contract shape was applied correctly — this is
useful catalogue-evolution signal for future generator tasks.

## Phase 3-Specific Analyses — Appendix: Generator-Pipeline Verification

After Section 3 and before the final `## Recommendation`, add one appendix that operationalises the
phase's load-bearing verification surface (the generator pipeline), re-run independently at review time
(post-commit — the deliverable is committed, so `git checkout -- <file>` is the correct restore for any
perturbation, unlike the evaluator's pre-commit `cp` discipline):

**Appendix A — Generator-Pipeline Verification.** Record, with commands shown and PASS/FAIL per line:
- **Idempotence**: `git diff | sha1sum`; run the generator; `git diff | sha1sum` — the two match (zero
  `_generated` drift on re-run).
- **Freshness tripwire**: perturb one committed fragment, run `check-field-reference.mjs` → exit 1 with
  a re-run message; `git checkout -- <fragment>`; re-run → exit 0. Confirm side-effect-freeness (the
  failing run modified nothing beyond your perturbation).
- **Completeness**: the inventory-independent `jq` arm enumeration reconciled to the emitted fragment
  set (every distinct arm → options / header-only / documented exclusion), reproduced from focus area 2.
- **Include render**: the worked `select` page renders prose + the included table in built HTML, table
  included (not copied).
Close the appendix by restoring any perturbation and confirming `git status` is clean of stray files.
Keep it a compact appendix — it does not compete with the spine.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria.
