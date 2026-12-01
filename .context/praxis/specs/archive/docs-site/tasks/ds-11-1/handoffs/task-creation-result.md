# Task Creation Result — ds-11-1

## Task overview

ds-11-1 is the first standard task of Phase 11 ("post-closure content polish") of the
`docs-site` spec. Its deliverable is a small, self-contained content edit to a single
core-concepts page plus a screenshot-manifest reconcile. The page
`core-concepts/handles-and-blade.mdx` currently embeds two live frontend-render screenshots —
one from the free plain-PHP showcase (`frontend-render-free-hero`) and one from the premium
Sage/Blade showcase (`frontend-render-premium-cta`) — placed there to show that the render
contract yields the same markup in either theme kind. But both shots depict the *same rendered
output*, which is precisely the page's thesis: the output is identical and only the template
code differs. The second image is therefore redundant, and the point it was carrying visually
is better carried in prose. The task removes the premium-cta embed on this page only, rewords
the surrounding paragraph to make the identical-output point in words, keeps the free-hero
shot as the single sufficient example, and reconciles the manifest so the dropped embed no
longer claims `core-concepts/handles-and-blade` in its `consumedBy`. The PNG asset itself is
explicitly preserved because `render-pipeline.mdx` still embeds it.

The task fills a content-polish gap surfaced after the Phase-10 close: a duplicated visual that
weakens rather than strengthens the page's argument. It builds no new capability; it is a
truthfulness/consistency pass in the same family as ds-10-2, closing out the docs' visual
redundancy before the full-spec review.

## Template catalogue patterns referenced

The prompt is built from `generator/general.md` reshaped as a product-docs content-edit brief,
using ds-10-2 (the Phase-10 opt-in prose reconcile) as the near-exact structural precedent:
the same shape of a single-file MDX edit governed by an inventory-independent
enumerate-then-reconcile completeness contract, gated on docs-build alone, with a
finding-corrects-assumption deviation posture. The evaluator adapts
`templates/evaluator/prompt.md` under its Isolated Sub-Package Profile (docs-build only, TS/PHP
checks N/A), with a manifest two-way reconcile audit layered on — the same audit ds-10-5 used
for its capture manifest, narrowed here to the two frontend-render records. The documentation
step uses `templates/documentation/deviation.md`, consistent with every Phase-10 docs task.
No combining across template families was needed; this is a straightforward adaptation of the
content-edit shape.

## Validations rationale

`validations: [docs-build]`. The deliverable is MDX prose plus a YAML manifest edit; the only
automated gate that applies is the docs-site Starlight build (`cd docs-site && npm run build`,
confirmed present in `commands.json` as `docs-build`). Starlight validates internal links and
image paths at build time, so a botched embed removal or a broken reference is caught by this
gate. No `browser` validation is included — the task creates no captures and drives no live
UI; it only removes an existing embed. TypeScript and PHP checks are not applicable (no source
touched). This matches the array already recorded in `tasks/index.yaml`.

## Prompt design choices

The generator prompt is optimised for two things: making the identical-output point survive in
prose (not merely deleting an image and leaving a weaker paragraph), and keeping the screenshot
manifest a clean two-way index after the embed is dropped. The prompt names the exact records
and the exact `consumedBy` transition (premium-cta loses `core-concepts/handles-and-blade`,
retains `defining-sections/render-pipeline`; free-hero untouched) but instructs the agent to
reconcile inventory-independently via `rg` rather than trusting the brief's stated shape — the
enumerate-then-reconcile discipline. The spec-assumption-verification section is load-bearing
because the entire justification for keeping the PNG rests on render-pipeline.mdx still
embedding it; the prompt forces a runtime check of that claim (and of the absence of any other
consumer) before the consumedBy edit lands. The prompt carries a blunt "do NOT delete the PNG"
instruction because the natural reading of "remove the image" is to delete the asset, which
would orphan render-pipeline's embed.

Context files: none. The prompt uses an empty `context[]` with an in-prompt runtime-read list
(handles-and-blade.mdx, render-pipeline.mdx, manifest.yaml). All three are short, live,
and better read fresh than snapshotted — a static context file would risk stale line numbers
for a task whose whole discipline is reading the current file state.

## Concerns and risks

Low risk overall — this is a bounded single-page edit with a mechanical completeness check. The
main way it could go wrong is prose quality: an agent that deletes the second image but leaves
the paragraph's "here's the hero… and a further-down section…" scaffolding half-reworded would
produce a dangling lead-in. The evaluator's Phase 2 explicitly checks for that. A secondary
risk is the agent over-reaching and deleting the PNG or editing render-pipeline.mdx; the
Boundaries section and the evaluator's no-collateral-edits check guard both. There are no
predecessor dependencies (Phase 11 tasks are dependency-free), so there is no stale-handoff or
predecessor-drift risk. The validation suite is thin relative to nothing — a docs-only edit has
no richer gate than the build, and the manifest reconcile is verified structurally by the
evaluator rather than by a test.
