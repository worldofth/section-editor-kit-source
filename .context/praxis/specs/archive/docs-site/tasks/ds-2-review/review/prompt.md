# Review — ds-2-review: Phase 2 (IA + navigation shell)

You are conducting the single-phase code review for Phase 2 of the `docs-site` spec. Follow `.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract — read it in full and produce the report exactly to its structure. This prompt supplies the placeholder substitutions and the Phase-2-specific focus areas; it does NOT restate the base template's methodology or output format (doing so would compete with the template the reviewer already follows).

## Placeholder substitutions

- `{{spec_name}}` = `docs-site`
- `{{phase_number}}` = `2`
- `{{phase_title}}` = `IA + navigation shell`
- `{{spec_path}}` = `.context/praxis/specs/docs-site`
- Save the report to `.context/praxis/specs/docs-site/reviews/phase-2-review.md` (or `phase-2-re-review.md` if a prior Phase 2 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the sub-headers inside Sections 2 and 3. The Phase-2 focus areas below are NOT spine peers — each folds into Section 1 as a finding (or subsection) if it produces a code-level finding, or routes to Section 2/3 if lesson- or template-flavoured. Phase 2 needs no phase-specific appendix.

## Tasks in scope

ds-2-1 (Starlight sidebar for the seven-part spine with the dev/editor fork + a stub page for every sidebar leaf) and ds-2-2 (a reusable in-content Premium badge/aside marker, product-tier label only). Load their task-creation-result handoffs, generator/evaluator/documentation handoffs, progress sessions, manifests, and process reflections per the base template's Context Loading Procedure, and run the open-coordination-note sweep (`COORDINATION-NOTE (open)` across the spec's progress sessions).

Note ds-2-1 and ds-2-2 are independent siblings (both depend on ds-1-1, not on each other): ds-2-1 owns the sidebar (including Starlight's native per-item badge) and the stub tree; ds-2-2 owns the in-content Premium component and a demo page. Confirm they did not collide — neither should have edited the other's files. This is a content/config phase; review the authored files, and confirm the navigation shell actually builds and navigates.

## Phase-2-specific focus areas (fold into the spine)

Validate these against the authored tree and the handoffs; each becomes a Section 1 finding at the appropriate severity if it fails, or a "What's Good" note if it holds:

1. **The shell builds clean.** `docs-build` (`cd docs-site && npm run build`) must exit 0 at the phase's final state. A Starlight sidebar entry pointing at a slug with no page is a hard build error, so a red build most often means a sidebar/stub mismatch. Verify the evaluator evidence in the ds-2-1 / ds-2-2 handoffs; if in doubt, re-run `cd docs-site && npm run build` yourself (run `cd docs-site && npm install` first if `node_modules` is absent — the package is isolated). A red build at phase exit is a High finding (lesson `test-failures-never-out-of-scope`, weight 5). The non-blocking `[WARN] [@astrojs/sitemap] … requires the site` warning is expected (the `site` key is deferred) and is not a finding. When you fill the base template's `## Validation Results` section, reshape it to Phase 2's single gate: one `docs-build` row (pass/fail from the evaluator evidence or your own re-run), with the base template's Type-check / Lint / Tests / Build rows marked N/A (the root suites do not cover the isolated docs package, and this phase ships no unit-testable logic) — do not emit four irrelevant PASS/FAIL rows.

2. **Every sidebar entry resolves — no silent broken links.** Read `docs-site/astro.config.mjs`, extract every leaf `slug`/`link` in the `sidebar`, and confirm each produced a route under `docs-site/dist/`. Cross-count sidebar leaves against the stub `.mdx` files under `docs-site/src/content/docs/`: every leaf must have a backing stub. A sidebar entry with no route is a finding — the whole point of the phase is a navigable shell with no dead links. For the reverse direction (orphan stubs that nothing links to), EXEMPT two files: the pre-existing home page `index.mdx` (the `slug: index` landing route), and ds-2-2's Premium-marker demo/reference page, which is *intentionally* not wired into the sidebar (its fate — survive or prune — is deferred to the ds-9-1 consistency sweep; identify it from ds-2-2's handoff). Any OTHER routed page under `src/content/docs/` that no sidebar entry links to is an orphan finding (Medium).

3. **The dev/editor fork is visible.** The sidebar must make the two audience tracks unambiguous — Defining Sections reads as "for developers" and Editing as "for content editors" (in the group labels, not merely implied by order). A missing fork signal is a Medium finding; the fork is a stated Phase 2 acceptance criterion.

4. **Spine coverage + the path convention.** Confirm all seven parts are present with the expected leaf counts (Getting Started 2, Core Concepts 6, Defining Sections 7, Editing 5, Schema Evolution 4, Reference 6, Changelog 1) per the spine in ds-2-1's generator prompt and `plans/docs-site/plan.md:67-107`. ds-2-1 is the canonical path-setter: the slugs it defines are inherited by ds-5-1 / ds-6-1 / ds-7-1 / ds-8-1 / ds-9-1. Assess whether the slug tree is coherent and stable enough for those phases to build on; an undocumented departure from the recommended tree is a Low finding, but a structurally confusing tree (e.g. a part's leaves scattered across mismatched directories) is a Medium finding because every content phase inherits it.

5. **The Premium marker is a product-tier label ONLY (ds-2-2).** This is the phase's sharpest correctness gate. The in-content marker (and its demo page) must carry a bare product-tier label — the reader learns only "this feature is in the premium download." Confirm there is NO exposition of build flags/profiles, feature-flag groups, `global.yaml` gating, cross-plugin mechanics, or a licensing/activation layer, in either the component or the demo page. Re-run the leakage grep over ds-2-2's own files:
   ```
   cd /data/projects/wp-component-editor/ && rg -in 'build-profile|build profile|feature.flag|global\.yaml|licen|activation|section-editor-kit-pro|cross-plugin' docs-site/src/components docs-site/src/content/docs
   ```
   restricted to the files ds-2-2 created. Any tier-mechanics leak is a High finding (spec Requirements). Also confirm the marker reuses Starlight's built-in `<Badge>`/`<Aside>` (inheriting the ds-1-2 skin) rather than hand-rolling styling or fabricating a dark ramp, and that it is a single reusable source of truth rather than copy-paste-per-page.

6. **Sidebar Premium badges (ds-2-1) are tier labels too.** Confirm ds-2-1 applied Starlight's native `Premium` sidebar badge to the three wholly-premium entries (Global sections in Core Concepts, Global sections authoring in Defining Sections, Mass Migration in Schema Evolution) and that these carry no tier-mechanics wording. Confirm the REST endpoints entry (Reference) does NOT carry a whole-entry sidebar badge: it is a mixed free+premium page (spec `spec.md:151` / plan `plan.md:106` describe it as "free + premium, badged" — meaning the premium *endpoints* are badged in-content by Phase 8, not the whole nav entry), so a whole-entry `Premium` badge overclaims tier and is a Medium finding. A missing badge on one of the three wholly-premium entries is a Low finding; leaked mechanics wording in any badge is a Medium finding.

7. **Underscore-routing guardrail (lesson `astro-underscore-prefix-excludes-pages-routing`, prescribed on ds-2-1).** Confirm all stub pages and the ds-2-2 demo page live at routed locations (under `src/content/docs/`, no `_`-prefixed routed segment) and that the ds-2-2 component sits under `src/components/` (non-routed) rather than in routed content space. Run the three-step lesson-alignment verification for ds-2-1 (prescribed vs self-reported in the generator handoff vs code evidence in the tree). ds-2-2 has no prescribed lessons.

8. **Framework specifics resolved against live docs, not memory.** Both generators deliberately deferred stale-prone Starlight details to a runtime WebFetch of the resolved version's docs — the exact sidebar item/group/badge API (ds-2-1) and the `<Badge>`/`<Aside>` component-import API and variants (ds-2-2), against `@astrojs/starlight@0.42.0`. Because an offline execution session would fall back to (potentially stale) model memory for exactly these details, spot-check the *resolved* specifics against the current 0.42 docs rather than trusting the output: confirm the sidebar config keys used exist in 0.42, and that the component import path and props ds-2-2 used are current. A specific that does not match the resolved version's live docs is a finding — the concrete guard against a memory-derived config that builds today but drifts from documented API.

## Lesson alignment

For ds-2-1 (prescribed `astro-underscore-prefix-excludes-pages-routing`), run the three-step lesson-alignment verification (prescribed vs self-reported in the generator handoff vs code evidence in the tree) per the base template. ds-2-2 has no prescribed lessons. In Section 2, consider whether any Phase-2 pattern is worth capturing as a new lesson or catalogue note — candidates: the "sidebar-entry-implies-a-stub-or-the-build-fails" navigation-shell discipline, the product-tier-label-only badge discipline (a reusable content-docs constraint), or the path-convention-setter pattern where one nav task fixes the tree the content phases inherit. Recommend only if it will recur; "None" is a valid Section 2 outcome but the section still appears.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria.
