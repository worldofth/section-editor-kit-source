# Code Review: docs-site - Phase 2: IA + navigation shell

## Summary

Phase 2 stands up the navigable shell for the docs site. Two independent sibling tasks landed:

- **ds-2-1** replaced the Phase 1 placeholder Starlight sidebar (a lone `Start Here → Introduction` group) with the real seven-part information-architecture spine — seven top-level groups, 31 leaf link items in the `{ label, slug }` shape, the dev/editor audience fork carried in two group labels, and three native `badge: 'Premium'` sidebar markers — plus one `.mdx` stub page for every one of the 31 leaves.
- **ds-2-2** delivered a reusable in-content Premium product-tier marker as two thin `.astro` wrappers over Starlight's built-in `<Badge>` and `<Aside>` (`Premium.astro` inline + `PremiumAside.astro` block), plus a self-standing demo/reference page (`premium-badge-demo.mdx`) that is intentionally not wired into the sidebar.

The two tasks are `ds-1-1`-rooted siblings (neither depends on the other). Commit inspection confirms they did not collide: `ds-2-1` (933c2d0a) touched `astro.config.mjs` + the 31 stub `.mdx` files; `ds-2-2` (98429f51) touched only `src/components/*.astro` + `premium-badge-demo.mdx`. No shared source file was edited by both.

This is a content/config phase with no unit-testable logic; its single gate is a clean `docs-build`. That gate is green at phase exit (re-run independently by the reviewer, exit 0), every sidebar slug resolves to a built route, and the product-tier-label discipline holds. No findings at any severity.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| docs-site/astro.config.mjs | +68/-8 | PASS — 7 groups, 31 leaf slugs, 3 Premium badges; `customCss`/`title` untouched; sidebar keys valid against installed 0.42.0 schema |
| docs-site/src/content/docs/{7 parts}/*.mdx (31 stubs) | +6 each (new) | PASS — one honest placeholder per leaf; real `title` + `description` + phase-attribution body line |
| docs-site/src/components/Premium.astro | +18 (new) | PASS — thin `<Badge>` wrapper, fixed props, tier-label only |
| docs-site/src/components/PremiumAside.astro | +23 (new) | PASS — thin `<Aside type="note" title="Premium">` wrapper, slotted body |
| docs-site/src/content/docs/premium-badge-demo.mdx | +31 (new) | PASS — intentional non-sidebar orphan; exempt per prompt (fate deferred to ds-9-1) |

## Validation Results

Phase 2's acceptance reduces to a single gate — `docs-build`. The root Type-check / Lint / Tests / Build suites do not cover the isolated `docs-site` package and this phase ships no unit-testable logic, so those rows are N/A rather than four irrelevant PASS rows.

| Check | Status | Notes |
|-------|--------|-------|
| docs-build (`cd docs-site && npm run build`) | PASS | Reviewer re-ran independently: exit 0, 33 pages built. `node_modules` already present (Starlight 0.42.0 confirmed). Only the expected non-blocking `[WARN] [@astrojs/sitemap] … requires the site` (deferred `site` key) and a pre-existing `[WARN] [content] Entry docs → 404` (Starlight's own 404 content warning) — neither is a finding. |
| Type-check | N/A | Root suite does not cover the isolated docs package; phase ships no typed logic. |
| Lint | N/A | Same. |
| Tests | N/A | `docs-test` is out of this phase's scope (no unit-testable logic). |
| Build (root) | N/A | Superseded by the `docs-build` gate above. |

## What's Good

- **The shell builds clean and navigates with zero dead links.** All 31 sidebar `slug` values extracted from `astro.config.mjs` map 1:1 to a built `dist/{slug}/index.html` route (independently enumerated: 33 route dirs = 31 stubs + `index.mdx` home + `premium-badge-demo`). Stub count parity is exact — 31 sidebar leaves, 31 stub `.mdx` files. No orphan sidebar entry, and the only two routed pages not linked from the sidebar are the exempt pair (`index.mdx` landing route and ds-2-2's deliberately-unwired demo page).
- **Spine coverage is exact.** Getting Started 2, Core Concepts 6, Defining Sections 7, Editing 5, Schema Evolution 4, Reference 6, Changelog 1 — all seven parts present with the prescribed leaf counts. The path convention (`{part-slug}/{leaf-slug}.mdx` kebab-case, with `changelog.mdx` correctly flat) is coherent and stable; ds-5-1/6-1/7-1/8-1/9-1 can edit these files in place.
- **The dev/editor fork is unambiguous in the labels themselves**, not merely implied by order: `Defining Sections · For developers` and `Editing · For content editors`. Both render in `dist/index.html`.
- **The Premium marker is a genuine single source of truth.** `Premium.astro` and `PremiumAside.astro` fix every prop, so every inline badge and every callout is byte-identical; both wrap Starlight's own `<Badge>`/`<Aside>`, inheriting the ds-1-2 skin with no hand-rolled colour or fabricated dark ramp. No copy-paste-per-page styling.
- **Framework specifics were resolved against installed source, not memory.** Both generators read the installed `@astrojs/starlight@0.42.0` package (zod schemas + `components.ts`) rather than WebFetching prose — the exact discipline `verify-framework-specifics-against-installed-source` prescribes. The reviewer independently confirmed against `node_modules/@astrojs/starlight/dist/schemas/sidebar.d.ts` that `slug`, `label`, `badge`, and group `items` are all current 0.42 keys, and that `@astrojs/starlight/components` is the live export path — no memory-derived drift.

---

## Section 1: Code Findings

Issues found in the code changes, categorized by severity and numbered sequentially. All eight Phase-2-specific focus areas were validated against the authored tree and the build output; each held. No finding was raised at any severity.

### Critical (C)

None.

### High (H)

None. The two High-eligible gates both passed:

- **Build-at-phase-exit (lesson `test-failures-never-out-of-scope`, weight 5).** `docs-build` exits 0, re-run independently by the reviewer. A red build would have been a High finding; it is green.
- **Premium tier-mechanics leakage (spec Requirements).** The leakage grep over ds-2-2's files —
  `rg -in 'build-profile|build profile|feature.flag|global\.yaml|licen|activation|section-editor-kit-pro|cross-plugin' docs-site/src/components docs-site/src/content/docs` —
  returns four hits, **all inside developer-facing code-comment guardrail blocks** in `Premium.astro` and `PremiumAside.astro` that restate the constraint ("Do not add build-flag, feature-flag, gating, cross-plugin, or licensing wording") for future maintainers. Zero hits in any rendered string, prop value, slot content, or in `premium-badge-demo.mdx`. The visible copy is exactly `Premium` (badge and aside title) plus the tier-label-safe body "This feature ships in the premium download." — a bare product-tier label and nothing more. Compliant.

### Medium (M)

None. Three Medium-eligible gates all passed:

- **Orphan routed pages.** The only routed pages with no sidebar entry are the two exempt files (`index.mdx` landing route; `premium-badge-demo.mdx`, whose survive-or-prune fate is explicitly deferred to the ds-9-1 consistency sweep and documented as an intentional, not silent, orphan). No other orphan exists.
- **`REST endpoints` whole-entry badge.** `reference/rest-endpoints` correctly carries **no** sidebar `badge` key — it is a mixed free+premium page whose premium endpoints are to be badged in-content by Phase 8. A whole-entry `Premium` badge here would have overclaimed tier; it is absent.
- **Structural path coherence.** No part's leaves are scattered across mismatched directories; the tree is a clean per-part kebab-case hierarchy.

### Low (L)

None. Two Low-eligible gates passed:

- **Wholly-premium sidebar badges.** All three wholly-premium entries carry `badge: 'Premium'` — `core-concepts/global-sections`, `defining-sections/global-sections-authoring`, `schema-evolution/mass-migration` (verified in source and rendered: each stub page's built HTML shows three `>Premium<` badge spans). None missing; none carry tier-mechanics wording (bare `'Premium'` string only).
- **Path-convention departure.** The stub tree matches the recommended slugs (plan.md:67-107) exactly; no undocumented departure.

### Process Observations

#### Common Friction Points

None. Both generator process-reflection files record empty `tool_friction: []` and empty `suggestions: []`. Each task built on the first attempt with no retries. This is the expected profile for a well-specified content/config phase whose framework unknowns were pre-resolved against installed source.

#### Effective Patterns

- **Installed-source verification generalised cleanly across two surfaces.** ds-2-1 confirmed the sidebar/badge zod schema by reading `dist/schemas/sidebar.d.ts` + `badge.js`; ds-2-2 confirmed the component-import API by reading `dist/user-components/{Badge,Aside}.astro` + `components.ts`. Both reflections cite this as a clean first-read resolution with no WebFetch and no prop-shape retries — a direct payoff of the `verify-framework-specifics-against-installed-source` precedent set in ds-1-review.
- **Batched parallel stub writes with a defensive quoting convention.** ds-2-1 wrote all 31 stub `.mdx` files in parallel groups with zero YAML-parse retries by double-quoting every `title`/`description` (pre-empting apostrophe/period breakage on labels like "Changing a section's config safely" and ".sek.yml reference").
- **Manual directory-walk before writing a relative import.** ds-2-2 resolved `../../components/...` first try by walking the tree rather than trial-and-error.

#### Prompt Improvement Recommendations

None traceable to friction — both reflections are empty on friction and suggestions. See Section 3 for a forward-looking template note derived from what went *well* (the path-convention-setter framing).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ds-2-1 — prescribed `astro-underscore-prefix-excludes-pages-routing` (weight 3).** Three-step verification:

1. **Prescribed**: the task's `lessons: [astro-underscore-prefix-excludes-pages-routing]`.
2. **Self-reported**: session-006 and the generator handoff both report the lesson held *trivially* — no `src/pages/` directory exists (Starlight routes entirely through the `docs` content collection), all 31 stubs live under `src/content/docs/` where the `_`-prefix exclusion does not apply, and no `_`-prefixed routed page was introduced.
3. **Code evidence**: confirmed. `find` shows all stubs under `src/content/docs/`; there is no `src/pages/` tree; the ds-2-2 component correctly sits in the non-routed `src/components/`, and the ds-2-2 demo page sits at a routed `src/content/docs/` location with no `_`-prefixed segment. No discrepancy — the lesson functioned as a forward-looking guardrail that held. It was a low-cost preventive prescription for a phase that creates 32 routed files; keeping it prescribed on the content phases (5–9) remains sensible.

**ds-2-2 — no prescribed lessons.** The generator nonetheless applied `verify-framework-specifics-against-installed-source` as good practice; the code evidence (fixed props matching the installed `<Badge>`/`<Aside>` signatures, correct `@astrojs/starlight/components` import) confirms it. No discrepancy.

No lesson was claimed-but-contradicted, and no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons recommended.** The two candidate patterns flagged in the review prompt — (a) the "a sidebar entry implies a backing stub or the build fails" navigation-shell discipline, and (b) the product-tier-label-only badge discipline — are both real and were followed cleanly, but neither is under-specified enough to warrant a new lesson right now. Discipline (a) is *self-enforcing*: Starlight makes a slug-without-a-page a hard build error, so the existing `test-failures-never-out-of-scope` gate already catches it with no separate lesson needed. Discipline (b) is already carried explicitly and effectively as a per-task prompt customisation (the load-bearing product-tier-label constraint named verbatim in ds-2-2's manifest and both its generator and evaluator prompts); promoting it to a corpus lesson would duplicate guidance that is already landing. If a *later* content phase (ds-6-1/ds-8-1, which author the real premium pages) shows tier-mechanics leakage despite the prompt-level guardrail, that recurrence would justify capturing (b) as a lesson — flag for the ds-6/ds-8 reviews, do not pre-capture here.
- **No weight adjustments, summary rewrites, deprecations, or merges.** `astro-underscore-prefix-excludes-pages-routing` at weight 3 remains correctly calibrated (cheap, forward-looking, held trivially — no evidence for a change either direction). `verify-framework-specifics-against-installed-source` continues to demonstrate value across ds-1-2 → ds-2-1 → ds-2-2 but is already at an appropriate weight; a bump can wait until a phase where it *prevents* an observed failure rather than confirming a match.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ds-2-1** (base `generator/general.md`, 6 manifest customisations):
- **Prompt effectiveness**: high. The generator produced exactly the intended seven-part spine with explicit `items` arrays (not `autogenerate`), the fork in the labels, three badges, and 31 stubs — matching the task-creation intent with `deviations: None`. The prompt embedding the IA spine verbatim (rather than expecting it to be discoverable from code) was the right call; the spine is the deliverable's specification.
- **Prompt issues**: none. Empty friction/suggestions in the reflection.
- **Template catalogue usage**: `generator/general.md` adapted cleanly to a Starlight sidebar-config + MDX-scaffolding brief with no React/JSX; the "static context declined for canonical versioned files" convention worked (config read live at runtime).
- **Validations accuracy**: the evaluator's reduced single-gate (docs-build only, root tokens stripped as N/A) plus the scaffold follow-ups (every entry resolves, fork present, stub-per-leaf, no `_`-prefixed routed page) were correct and complete — they map exactly onto the phase's real acceptance surface, and the reviewer's independent re-runs reproduced every one.

**ds-2-2** (base `generator/general.md`, 6 manifest customisations):
- **Prompt effectiveness**: high. The generator picked recommended shape (b) — two thin components — and produced tier-label-only output. The primary gate (no tier-mechanics exposition) was met.
- **Prompt issues**: none.
- **Template catalogue usage**: `generator/general.md` fit the single-`.astro`-component brief; the product-tier-label discipline embedded verbatim in the prompt was the load-bearing customisation and it landed.
- **Validations accuracy**: the evaluator's tier-mechanics-leakage gate + reuse-Starlight-primitives check + render-on-demo-page check were the correct qualitative gates; the leakage grep the reviewer re-ran matched the evaluator's disposition (hits confined to guardrail comments).

Cross-task: both tasks used the same base pipeline with parallel single-gate evaluator reductions, and both succeeded first-try. The sibling-independence framing (ds-2-2 depends on ds-1-1 not ds-2-1; the two share no code) was stated in both manifests and held in the commit graph.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-2-1 | templates/base/standard-pipeline.yaml | 6 customisations | None — general.md adapted to sidebar-config + MDX-stub brief; evaluator reduced to docs-build single gate + scaffold follow-ups; documentation/standard.md (no deviation template) |
| ds-2-2 | templates/base/standard-pipeline.yaml | 6 customisations | None — general.md adapted to single `.astro`-component brief; evaluator reduced to docs-build + tier-label leakage gate; documentation/standard.md |

### Pattern Observations

- **Customisation candidates**: The isolated-docs-package evaluator reduction (docs-build only; root type-check/lint/test/php-test/build/browser tokens stripped as N/A) now appears across every docs-site task (ds-1-1 through ds-2-2). It is a stable, repeated shape — a candidate for a named docs-package evaluator variant so each task need not re-derive the token-stripping in prose. This is a *nice-to-have* consolidation, not a friction fix (the per-task customisation is landing correctly).
- **Context removal candidates**: None. Both generators declined static context for canonical versioned files and read them live — this worked; no unused context files to prune.
- **Optional step candidates**: None — no pipeline step was skipped in a way that recurs.
- **Handoff format candidates**: None — all handoffs parsed cleanly downstream (ds-2-2 read ds-2-1's session-006 without friction).

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/evaluator/prompt.md` § the mechanical-checks / validation-token section
- **Change**: Add a short named "isolated sub-package" note documenting the docs-site reduction pattern — when a task's deliverable lives in an isolated sub-package with its own build, reduce the mechanical gate to that package's build/test tokens and mark the root type-check/lint/test/build tokens N/A rather than emitting them as PASS/FAIL. Reference the docs-site tasks as the worked example.
- **Evidence**: ds-1-1, ds-1-2, ds-1-3, ds-2-1, ds-2-2 each re-expressed this same reduction as a bespoke manifest customisation; five repetitions of an identical shape.
- **Rationale**: Codifying it once removes the per-task re-derivation and prevents a future docs-site task from accidentally emitting four irrelevant root PASS/FAIL rows. Low priority because the per-task customisation is currently landing correctly — this is efficiency, not correctness.

**Recommendation 2** (priority: low)
- **Change**: None beyond Recommendation 1. The path-convention-SETTER framing in ds-2-1's manifest ("ds-2-1 fixes the tree that ds-5-1/6-1/7-1/8-1/9-1 inherit; a later slug change is a spec-wide coordination edit, not a local rename") is an exemplary customisation and is worth *preserving as-is* as a reference example for future navigation-shell tasks, but it does not need a template edit — it is already doing its job in the manifest.

---

## Recommendation: APPROVE

Phase 2 delivers a clean, navigable shell. The single acceptance gate (`docs-build`) is green — re-run independently by the reviewer to exit 0 — every one of the 31 sidebar slugs resolves to a built route with exact stub parity, the dev/editor fork is explicit in the group labels, the seven-part spine matches the prescribed leaf counts, the three wholly-premium entries are badged while the mixed `REST endpoints` entry correctly is not, and the in-content Premium marker is a genuine single-source-of-truth product-tier label wrapping Starlight's skinned primitives with zero tier-mechanics leakage in any rendered surface. Framework specifics were resolved against the installed 0.42.0 source and independently re-confirmed against the live schema. The two sibling tasks did not collide. No open coordination notes exist across the spec's progress sessions or task handoffs (the sweep returned only the sweep instructions themselves). No findings at any severity, and no lesson or template change is required before merge (the two template notes above are low-priority efficiency consolidations for later). The path tree ds-2-1 set is coherent and stable for the content phases to build on.

- **APPROVE**: Changes are sound; the two low-priority template consolidations can be addressed later and block nothing.
