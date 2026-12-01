# Task Creation Result — ds-10-7

## Task overview

ds-10-7 removes the app-internal REST endpoints reference page from the docs site and
reconciles every reference to it so nothing dangles. A human review decided the page
documents an app-internal surface that should not be public documentation; the actual
security hardening of those endpoints is deferred to a future spec via the already-existing
`plans/rest-security-hardening.md`. The task deletes the page, removes its sidebar entry,
relinks/removes the two in-page cross-links, rewords the home LinkCard blurb, and verifies
the deferral target.

## Template catalogue patterns referenced

`generator/general.md` reshaped as a page-removal + link-reconcile brief, with the
enumerate-then-reconcile completeness discipline as the backbone (the "nothing dangles" claim
is a completeness contract). The evaluator adapts `evaluator/prompt.md` under the Isolated
Sub-Package Profile (docs-build only) with a zero-residue slug sweep and a scope/deferral
check. Documentation is `deviation.md` (link-reconcile judgements + deferral verification are
finding-corrects-assumption records).

## Validations rationale

`[docs-build]`. The deliverable is a page deletion + prose/config reconciliation; the only
automated gate is the Astro/Starlight build, which validates internal links — a surviving
`/reference/rest-endpoints/` link fails the build, making docs-build the literal "nothing
dangles" gate. `docs-build` is present in `commands.json`. No unit surface (docs-test
omitted); no browser/capture work.

## Prompt design choices

Optimised for a clean removal with no dangling references and no scope creep. Load-bearing
instructions: (1) the inventory-independent slug sweep + reconcile table so completeness is
auditable, with Starlight's build link-validation as the backstop; (2) explicit disposition
guidance for each known reference (delete the page + sidebar entry; relink-or-remove the two
cross-links; reword the index.mdx blurb whose href already points elsewhere); (3)
spec-assumption-verification on the deferral target — `plans/rest-security-hardening.md`
already exists, so verify/point rather than create a competitor; (4) a firm scope pin — this
removes the DOCS page only, not the product REST endpoints, and does not do the hardening.
Context files: none — the page, astro.config.mjs, the two cross-linking pages, index.mdx, and
the plans file are runtime reads.

## Concerns and risks

The judgement call is per-dangling-link: relink to where the fact now lives vs remove the
bullet entirely — the generator must decide based on whether the linked information survived
the page's removal, and a wrong choice leaves either a dangling link (caught by the build) or
a lost cross-reference (not caught by the build). The evaluator confirms zero slug residue but
cannot judge whether a removed bullet lost useful information — the full-spec review should
sanity-check that. There is a latent spec-consistency note: the spec's Reference section
originally enumerated the REST endpoints page; the documentation step flags that as a
coordination note for the full-spec review rather than editing the spec here. Scope discipline
(not touching product REST code) is the other guard, checked by the evaluator.
