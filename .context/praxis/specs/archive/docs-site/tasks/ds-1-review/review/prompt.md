# Review — ds-1-review: Phase 1 (Scaffold + skin + deploy)

You are conducting the single-phase code review for Phase 1 of the `docs-site` spec. Follow `.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract — read it in full and produce the report exactly to its structure. This prompt supplies the placeholder substitutions and the Phase-1-specific focus areas; it does NOT restate the base template's methodology or output format (doing so would compete with the template the reviewer already follows).

## Placeholder substitutions

- `{{spec_name}}` = `docs-site`
- `{{phase_number}}` = `1`
- `{{phase_title}}` = `Scaffold + skin + deploy`
- `{{spec_path}}` = `.context/praxis/specs/docs-site`
- Save the report to `.context/praxis/specs/docs-site/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior Phase 1 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the sub-headers inside Sections 2 and 3. The Phase-1 focus areas below are NOT spine peers — each folds into Section 1 as a finding (or subsection) if it produces a code-level finding, or routes to Section 2/3 if lesson- or template-flavoured. Phase 1 needs no phase-specific appendix.

## Tasks in scope

ds-1-1 (scaffold the isolated Astro + Starlight sub-package + root delegates + commands.json tokens), ds-1-2 (brand skin mapping `--sl-*` onto `--sek-*`), ds-1-3 (Netlify deploy config). Load their task-creation-result handoffs, generator/evaluator/documentation handoffs, progress sessions, manifests, and process reflections per the base template's Context Loading Procedure, and run the open-coordination-note sweep (`COORDINATION-NOTE (open)` across the spec's progress sessions).

This is the first phase of a brand-new sub-package: much of the "diff" is new files under `docs-site/`. Review the scaffold as authored files, not just as a diff, and confirm the build/deploy surface — this is the phase's real risk, not plugin runtime code.

## Phase-1-specific focus areas (fold into the spine)

Validate these against the authored tree and the handoffs; each becomes a Section 1 finding at the appropriate severity if it fails, or a "What's Good" note if it holds:

1. **Isolation mirrors the `cli/` precedent.** `docs-site/` must be a self-contained sub-package: its own `package.json` (`private`, `type: module`, own `dependencies`/`devDependencies` incl. `astro` + `@astrojs/starlight` + `vitest`), its own `node_modules` (gitignored — confirm `docs-site/node_modules/` is NOT committed), and NO `workspaces` field added to the root `package.json`. Confirm the root gained only the `docs:build`/`docs:test` delegate scripts (mirroring `build:cli`/`test:cli`) and that `.context/praxis/config/commands.json` gained the `docs-build`/`docs-test` tokens (valid JSON). A committed `node_modules`, a root-dependency change, or a missing token is a finding.

2. **A5 — Starlight/Astro peer-range resolution is recorded.** The generator's ds-1-1 handoff must record the resolved `@astrojs/starlight` version, the resolved `astro` version, and whether it aligned to `astro@6.4.8` or pinned an isolated version (a `pre_approved: true, budget_counted: false` deviation if isolated). Confirm the ds-1-1 documentation step updated the spec's Assumption Validation Log row A5 accordingly (`Confirmed` if aligned, `Refined` if isolated). An unrecorded A5 outcome is a finding — the spec's whole version story hinges on it.

3. **The docs site builds clean.** `docs-build` (`cd docs-site && npm run build`) must exit 0 across the phase's final state, and `docs-test` (`cd docs-site && npm test`) must run. Verify the evaluator evidence in the ds-1-1/ds-1-2/ds-1-3 handoffs; if in doubt, re-run `cd docs-site && npm run build` yourself. A red build at phase exit is a High finding (lesson `test-failures-never-out-of-scope`, weight 5).

4. **The skin reuses the canonical token source — no mirror, no playground.css.** ds-1-2's `skin.css` must `@import` the committed `src/styles/tokens.generated.css` by relative path and map `--sl-*` onto `--sek-*`. Confirm there is NO committed copy of `tokens.generated.css` inside `docs-site/` (`rg --files docs-site/src/styles/` lists only `skin.css`), NO reuse of `playground.css`/`determinism.css` (`rg -Fn 'playground.css' docs-site/` → zero), that every `--sek-*` token the skin references exists in the committed file, and that the light-scheme-only constraint was handled honestly (no fabricated dark ramp). A committed token mirror defeats the drift-resistance thesis and is a High finding.

5. **Netlify topology + A3 (relative import resolves at build).** ds-1-3's `netlify.toml` must express base directory `docs-site`, build command `npm run build`, and a base-relative `publish = "dist"` (NOT `docs-site/dist`, which double-nests). The base-directory + whole-repo-checkout topology is what makes ds-1-2's relative token `@import` resolve in the Netlify build context (A3). Confirm A3 was NOT overclaimed to `Confirmed` on config-authoring alone (a live Netlify build is its real test) — the ds-1-3 documentation should leave A3 pending/refined with a "pending live Netlify build" note. Confirm no unpurchased custom domain is hardcoded (binding deferred). A double-nested publish path or a hardcoded production domain is a finding.

6. **Underscore-routing guardrail (lesson `astro-underscore-prefix-excludes-pages-routing`, prescribed on ds-1-1).** Confirm no stub/page was placed under a `_`-prefixed segment of `src/pages/` (which would build zero routes silently) and the content root is `src/content/docs/`. Run the three-step lesson-alignment verification for ds-1-1 (prescribed vs self-reported vs code evidence). ds-1-2 and ds-1-3 have no prescribed lessons.

7. **Framework specifics were resolved against live docs, not memory.** All three generators deliberately deferred stale-prone framework details to a runtime WebFetch of the live docs — the exact `astro.config.mjs` integration + content-collection-config shape (ds-1-1), the exact `--sl-*` Starlight theme-variable names (ds-1-2), and the `netlify.toml` keys + base-relative publish nuance (ds-1-3). Because an offline execution session would fall back to (potentially stale) model memory for exactly these details, confirm the *resolved* specifics against the current live docs rather than trusting the scaffold: spot-check that the Starlight integration registration and content-config filename match the resolved Starlight version's docs, that every `--sl-*` name the skin uses exists in that version, and that the netlify.toml keys are current. A specific that does not match the resolved framework version's live docs is a finding — this is the concrete guard against a memory-derived scaffold that builds today but drifts from documented API.

## Lesson alignment

For ds-1-1 (prescribed `astro-underscore-prefix-excludes-pages-routing`), run the three-step lesson-alignment verification (prescribed vs self-reported in the generator handoff vs code evidence in the tree) per the base template. Note in Section 2 whether the light-scheme-only skin decision, the Netlify base-relative-publish nuance, or the docs-site-token-registration pattern are worth capturing as new lessons or catalogue notes (these recur across docs-site phases).

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria.
