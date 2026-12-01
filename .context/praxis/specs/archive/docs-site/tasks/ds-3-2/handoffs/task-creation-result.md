# Task Creation Result — ds-3-2

## Task overview

ds-3-2 is the second task of Phase 3 and the include-mechanism spike the spec's "How We'll Learn"
names. ds-3-1 built the generator that emits one `_generated` fragment per field type; ds-3-2 proves
the page template — hand-authored intro prose with the generated options table *included* beneath (not
copied) — by resolving the exact Astro/Starlight include mechanism and building one worked `select`
page plus a reusable recipe. Its output is inherited by the content phases ds-6-1 (dev-track field-type
pages) and ds-8-1 (reference catalogue), which apply the recipe to every type. It depends on ds-3-1
(the fragments) and ds-2-1 (the sidebar/stub tree).

## Template catalogue patterns referenced

The generator adapts `generator/general.md` as an MDX/content + include-spike brief (no React/JSX). The
evaluator adapts `evaluator/prompt.md` reduced to a `docs-build`-only Isolated Sub-Package Phase Profile
(no Phase T — this task consumes ds-3-1's freshness-gated artefact, it emits none), with an added Phase
2b include-render verification against the built HTML. The documentation step uses
`documentation/deviation.md` because the include mechanism and the slug placement are spike outcomes.

## Validations rationale

The validations array is `[docs-build]`, confirmed in `.context/praxis/config/commands.json`. Root
`type-check`/`lint`/`test`/`php-test`/`build`/`browser` and `docs-test` are marked not-applicable — the
root suites do not cover the isolated docs package, and this task ships MDX content plus an include
recipe, not unit-testable logic. `docs-build` alone is insufficient to certify the spike, so the
evaluator adds a Phase 2b step: read the built HTML and confirm the worked page renders BOTH the intro
prose AND the included generated table, and that the table is *included* (not copied inline). A build
that emits the fragment but does not render it on the page is the failure mode the render check catches.

## Prompt design choices

The prompt is optimised for a transferable spike outcome. The include mechanism is resolved against the
**installed** `@astrojs/starlight@0.42.0` / `astro@7.3.2` source (not WebFetch prose or memory, per
`verify-framework-specifics-against-installed-source`), with a green render build as the confirmation.
The Predecessor Output section is deliberately runtime-resolved: the generator reads ds-3-1's
generator-result handoff for the actual `_generated` path, fragment naming, extension, and internal
shape, then reads the emitted `select` fragment (`cross-category-schema-parity-via-predecessor-read`) —
no frozen static context is staged because ds-3-1's output only exists after it executes and is
authoritative over the plan's prediction. The slug/sidebar mismatch is surfaced as a recorded decision:
the plan names `reference/field-types/select.mdx`, but ds-2-1's sidebar has no such leaf, so the prompt
offers two acceptable options — wire the worked page into the existing `defining-sections/field-types.mdx`
stub (option a), or build an unlinked worked page at the plan's path (option b, mirroring ds-2-2's
intentionally-unlinked demo page) — and requires the choice to be made and recorded rather than left as
a silent orphan. The recipe is required to be specific enough (import-path convention + include shape)
that a content-phase author can apply it without re-deriving the mechanism.

## Concerns and risks

The main risk is a **render-but-not-included** false pass — a build that compiles while the table is
copied inline (drifting from source) or not rendered at all; the Phase 2b render check plus the
"included, not copied" review item guard it. The second is **predecessor path drift** — if the worked
page hardcodes the plan's predicted `_generated` path instead of ds-3-1's actual output, it breaks on
regeneration; the runtime-read discipline and the evaluator's predecessor-path check guard it. The third
is **scope bleed into content-phase territory** — the worked page must stay a minimal mechanism proof
(especially under option a, where ds-6-1 owns the full page), and no new sidebar leaves should be added;
the boundaries and the single-purpose-diff check hold this. Tiering should not arise for a free `select`
page, but the prompt carries the product-tier-label-only discipline in case a premium type is referenced.
