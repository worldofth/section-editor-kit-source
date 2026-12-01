# Task Creation Result — ds-9.5-5

## Task overview

ds-9.5-5 wires the captured screenshots into the pages that consume them across the
editor track (`editing/*`), `getting-started/*`, and `core-concepts/*`. The content
phases authored prose-only pages and deferred image wiring (ds-7-1 explicitly carried
this forward); ds-4-2 and ds-9.5-4 captured the shots. This task embeds each in-scope
shot into its `consumedBy` page(s) with explanatory prose and reconciles the manifest's
`consumedBy` two-way index to what is actually wired. It fills the gap between "shots
exist" and "shots appear in the docs".

## Template catalogue patterns referenced

Backbone: `generator/general.md` reshaped as a product-docs/content brief (embed images
+ explanatory prose). Load-bearing lesson `enumerate-then-reconcile-for-completeness-
contracts` — the manifest `consumedBy` is a two-way index the generator enumerates and
reconciles shot-by-shot. `capture-evidence-verified-not-re-run-for-asset-gates` governs
the browser gate (a recorded agent-browser render road-test the evaluator verifies), and
`live-user-reproductions-belong-to-agent-browser-not-playwright` keeps the render check
on agent-browser. The evaluator uses the Isolated Sub-Package Profile for docs-build plus
a render evidence-verify and a completeness audit.

## Validations rationale

`validations: [docs-build, browser]`. `docs-build` catches broken image paths/embeds and
is the build gate (root tokens N/A). `browser` is the real render check — a page can
build with an image reference that 404s at runtime, so the recorded render road-test
(images actually load, naturalWidth > 0) is the acceptance surface, verified not re-run.

## Prompt design choices

The prompt makes the manifest, not the prompt, the authoritative wiring list (the shot
table is a verification aid, reconciled against the live manifest) so the completeness
contract is real. It fixes a clean manifest-ownership rule (this task edits consumedBy
only for its three tracks; ds-9.5-6 owns dev/reference/premium and runs after) so the two
wiring tasks never fight over the same manifest entries. It requires reading the ds-9.5-4
handoff to confirm the deferred shots exist before wiring them, and the ds-9.5-3 handoff
+ live pages so the embeds land around the new `<Tabs>` structure. The image-embed
mechanism is verified against a green build rather than assumed, since no page embeds an
image yet. Context is declined (empty `context[]`) — manifest, pages, and predecessor
handoffs are read live.

## Concerns and risks

- Ordering dependency: this task must run after ds-9.5-4 (the shots must exist). The
  prompt has the generator confirm each shot on disk and STOP if a needed shot is
  missing rather than embedding a broken reference.
- Shared-file coordination with ds-9.5-3 (handles-and-blade, your-first-section) and
  ds-9.5-6 (shots with cross-track consumedBy). The ownership rule + read-live discipline
  contain this, but the generator must not disturb the tab components or wire into
  another track's pages.
- The render road-test depends on agent-browser on the MAIN thread (subagent auto-deny);
  the prompt routes the gate to evidence-verification and the evaluator verifies rather
  than re-runs.
