# Task Creation Result — ds-9.5-6

## Task overview

ds-9.5-6 wires the captured screenshots into the dev-track (`defining-sections/*`),
reference (`reference/*`), and premium/schema-evolution pages with explanatory prose, and
reconciles the manifest `consumedBy` two-way index — including a known stale-route fix:
the `field-ux-{post-object,wysiwyg,select}` shots list `consumedBy` routes
(`reference/field-types/<type>`) that do not exist, so they are reconciled onto the real
`reference/field-types-catalogue` page. It also wires `premium-section-usage-list`
(currently `consumedBy: []`) into the page that documents Section Usage. This is the
dev/reference/premium half of the screenshot-wiring debt ds-7-1 carried forward; ds-9.5-5
is the editor/getting-started/core-concepts half.

## Template catalogue patterns referenced

Backbone: `generator/general.md` reshaped as a product-docs/content brief (embed images +
prose). Load-bearing lesson `enumerate-then-reconcile-for-completeness-contracts` — the
generator enumerates the manifest and reconciles each shot, with the field-ux stale-route
fix and the usage-list consumedBy assignment as pinned reconciliations.
`capture-evidence-verified-not-re-run-for-asset-gates` governs the browser gate (recorded
render road-test verified, not re-run). The evaluator uses the Isolated Sub-Package
Profile for docs-build plus render evidence-verify and a reconciliation audit.

## Validations rationale

`validations: [docs-build, browser]`. `docs-build` catches broken embeds (root tokens
N/A); `browser` is the render check (images actually load, no 404), recorded and
verified. Same rationale as ds-9.5-5.

## Prompt design choices

The prompt pins the two named reconciliations concretely — the stale field-ux routes
(verified against the live page tree: only `reference/field-types-catalogue.mdx` exists)
and the empty `premium-section-usage-list` consumedBy — so the generator does not have to
rediscover them, while still driving the overall wiring set from the live manifest. It
fixes the manifest-ownership rule (this task edits consumedBy only for its tracks;
ds-9.5-5 owns the other three and runs first, so this task reads the live post-9.5-5
manifest). It keeps premium prose product-tier-label-only (the docs-site tier discipline).
It requires confirming ds-9.5-4's shots exist before wiring. Context is declined (empty
`context[]`); manifest, pages, and the ds-9.5-4 handoff are read live.

## Concerns and risks

- Ordering: this task now `depends on ds-9.5-3, ds-9.5-4, ds-9.5-5` — the ds-9.5-5 edge
  was added at phase-review remediation (M1) so the shared `manifest.yaml` `consumedBy`
  edits are serialised explicitly (ds-9.5-5 first) rather than by index-order alone. The
  prompt still has the generator confirm shots on disk and STOP if a needed shot is
  missing.
- The `premium-section-usage-list` home is now pinned (phase-review remediation, L3) to
  `defining-sections/config-editor.mdx` — the narrative home for the Section Usage admin
  surface (it already documents "Section Usage <Premium/> — rebuild-index button + ranked
  table") — rather than left to generator judgement; explicitly NOT
  `reference/rest-endpoints` (endpoint table row only).
- Render road-test depends on agent-browser on the MAIN thread (subagent auto-deny);
  routed to evidence-verification.
- Scope coordination with ds-9.5-5 on cross-track shots (frontend-render-premium-cta,
  premium-global-sections-list) — the ownership rule assigns each page to exactly one
  task so the two never double-wire or fight over consumedBy.
