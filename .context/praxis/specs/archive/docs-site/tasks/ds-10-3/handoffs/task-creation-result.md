# Task Creation Result — ds-10-3

## Task overview

ds-10-3 adds depth to the global-sections documentation. A human review found the docs
describe the `global-section` field type and where instances are authored but never document
how an author enables global sections (the `global.yaml` file in the theme's
`config/post-types/` folder), and show only the admin list screen — not the global-section
edit experience or the field in a page edit. The task authors the net-new enablement prose
and captures two new seeded screenshots (a global-section edit screen with ≥2 nested
sections; the global-section field in action in a page edit), embedding both with explanatory
prose and adding manifest records.

## Template catalogue patterns referenced

`generator/general.md` reshaped as a global-sections content-depth + capture brief. The
evaluator adapts `prompt-markdown-with-browser-roadtest.md`'s PNG / captured-asset adaptation
(the ds-4-2/ds-9.5-4 precedent for this spec) — the browser gate is a VERIFY-recorded capture
pass with a two-way manifest↔on-disk reconcile, and the mechanical gate is bound to
`docs-build` rather than the template's default `npm run test` regression guard because the
deliverable includes MDX that must build. Documentation is `deviation.md` (net-new prose +
finding-corrects-assumption records expected).

## Validations rationale

`[docs-build, browser]`. `docs-build` (`cd docs-site && npm run build`) gates the prose +
embeds (broken embed path or dangling link fails the build). `browser` gates the two new
captures — they can only be produced live against the premium showcase, and per
`capture-evidence-verified-not-re-run-for-asset-gates` the evaluator verifies the recorded
evidence rather than re-running. Both commands are present in `commands.json`. No unit
surface changes (docs-test omitted).

## Prompt design choices

The prompt is optimised for a truthful, tier-safe enablement story plus two clean captures.
Load-bearing instructions: (1) `config-enablement` — verify the `global.yaml` mechanism
against the premium plugin's `getGlobalContentTypeConfig` (which does NOT fall back to `main`)
and against ds-9.5-4's capture handoff (which added a temporary `global.yaml` to open the
gate), so the enablement coordinate resolves to a real runtime handle; (2) the PRODUCT-TIER
PIN — document `global.yaml` as theme-author authoring enablement, never as premium
build/feature-flag gating, with a post-write anti-grep, because a tier-mechanics leak is this
task's primary failure mode (the ds-4-2/ds-6-1 review precedent); (3) fixture isolation on all
seeding, mirroring ds-9.5-4's temporary-global.yaml removal; (4) manifest two-way-index
discipline for the new records. Context files: none — the premium plugin source +
ds-9.5-4 handoff + RECIPE.md are runtime reads, more reliable than a snapshot.

## Concerns and risks

The product-tier tension is genuine: `global.yaml` IS the enablement file, and describing it
honestly (what it turns on) sits close to the forbidden "how the premium split is gated"
exposition. The pin + anti-grep manage it, but a reviewer should sanity-check the framing.
The captures require premium-showcase seeding (a `global.yaml`, a two-nested-section global
instance, a page using the field) — non-trivial setup that must be fully reverted; a sloppy
revert corrupts the committed showcase, so the git-clean check is load-bearing. The
enablement mechanism is currently undocumented, so there is no prior prose to anchor against —
the generator must ground entirely in source + the ds-9.5-4 handoff, which is why both reads
are mandatory in the prompt.
