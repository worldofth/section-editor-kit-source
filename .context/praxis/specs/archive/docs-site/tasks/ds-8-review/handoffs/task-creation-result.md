# Task Creation Result — ds-8-review

## Task Overview

ds-8-review is the Phase 8 review for the `docs-site` spec — a single-phase review of ds-8-1's
Schema Evolution (four pages) + Reference (six pages) content. It uses the review-pipeline shape
(review → human-decision → review-fix → documentation), mirroring every prior docs-site phase
review (ds-1..ds-7). The review verifies the ten pages against their live sources, the field-types
catalogue's completeness against the ds-3-1 `_generated` fragment set, the premium tier-label
discipline on the phase's dense premium surface, and the AVL disposition (A2).

## Template Catalogue Patterns Referenced

- **review/prompt.md: `review/phase-review.md`, adapted** for a single-phase review (NOT
  `content-phase-review.md`, which targets the marketing/brand draft-de-ai co-authoring pipeline
  that docs-site does not use). The three-section spine (Section 1 Code Findings / Section 2 Lesson
  Recommendations / Section 3 Template Catalogue Recommendations) is preserved verbatim; the
  Phase-8 focus areas are layered as Section 1 subsections and one appendix (Appendix A) is added
  after Section 3 and before the Recommendation. This matches the layering discipline all prior
  docs-site reviews used.
- **review/human-decision.md: `review/human-decision.md`, adapted** — the canonical three-gate
  structure is intact; Decision 1's "highest-stakes findings" list is tuned to Phase 8 (catalogue
  incompleteness, premium tier-label leak, scope edits to `_generated/` / the out-of-scope unlinked
  pages, the `oneOf`-vs-`anyOf` keyword, an overclaimed A2 close).
- **review/review-fix.md: `review/review-fix.md`, adapted** — minimal change; the human-decision
  step owns scoping and review-fix honours it. Phase-specific guards: content fixes are prose/MDX
  edits; a catalogue-completeness fix is adding the missing fragment import+render (never hand-copy a
  table, never edit `_generated/`); premium tier-label stays product-tier-only; a mis-tiered REST
  endpoint is re-badged, not fixed by editing the plugin; author-in-place; the A2 fix is a `spec.md`
  edit.
- **documentation/prompt.md: `documentation/review.md`, adapted** — the review-pipeline documentation
  variant, the single status/progress writer. It confirms `current_phase` stays 8 and sets
  `next_task: ds-9-1` on a clean review.

Template approach: **adapting** across all four prompts.

## The load-bearing review dimension: catalogue completeness (consumption side)

Phase 8's distinctive review concern is that `reference/field-types-catalogue.mdx` must import AND
render every generated fragment under `docs-site/src/lib/field-reference/_generated/*.mdx` (43 at
authoring). A dropped fragment is invisible to `docs-build` if its import is simply omitted, so the
review does not trust a stated count — it enumerates `_generated/` and diffs against the catalogue's
imports (symmetric difference must be empty), and confirms each import is actually rendered. This is
the CONSUMPTION-side counterpart to ds-3-1's/ds-6-1's generation-side fragment-integrity checks, and
it is the concrete form of the spec acceptance criterion "every field type has a reference page whose
options table is generated from source." It is verified in both the `## Validation Results` table
(catalogue-completeness row) and Appendix A.

## Validations Rationale

`validations: []` (review task — no code deliverable of its own). The review RUNS `docs-build` and
the completeness/prose sweeps as part of populating its Validation Results table, but the review task
itself carries no validation array (consistent with every prior `-review` task). The root suites
(type-check/lint/tests/build) and `docs-test` are marked N/A in the report because Phase 8 touched no
source and added no generator unit surface.

## Prompt Design Choices

- **Appendix A — Reference-Completeness & Schema-Evolution Accuracy Verification** is the one
  phase-specific appendix, placed after Section 3. It verifies the catalogue completeness (enumerate
  + reconcile), each of the ten pages against its named source, the schema `oneOf` keyword, the
  premium tier-label discipline on the two premium-bearing pages, the A2 disposition, and scope
  containment. It is distinct from ds-7-review's Appendix A (editor-track accuracy + screenshot
  deferral — no fragments), ds-6-review's (generation-side fragment-integrity + include-mechanism),
  and ds-5-review's (live agent-browser walkthrough + fixture isolation).
- **AVL (A2) verification** (refined after the phase-review M1 finding): unlike ds-7-review (where
  ds-7-1 closed no AVL row), ds-8-1 may close A2 on real evidence. A2's named artifacts are the
  committed `section.schema.json` + `tokens.generated.css`, READ by the docs build without running
  the main-repo `generate:schema` / `generate:tokens`. Appendix A verifies any A2 close is anchored
  on those two artifacts — NOT on the `_generated/*.mdx` fragments (which ds-3-1's integration
  regenerates on every build per A1, making them the wrong artifact for A2) and NOT citing
  `check:field-reference` (docs-site's own check, not A2's upstream) as the freshness owner. An A2
  close citing the regenerated fragments or the wrong freshness owner is a Medium finding even if A2
  genuinely holds (wrong validation method recorded); a Pending-with-evidence outcome is acceptable;
  an overclaimed Confirmed without a real read-not-regenerated build is a Medium finding.
- **Scope-containment emphasis**: Phase 8's tree neighbours two intentionally-unlinked pages
  (`reference/field-types/select.mdx`, `premium-badge-demo.mdx`) that are standing ds-9-1
  carry-forward. The review confirms ds-8-1 did not author, wire, or edit them, and that their
  disposition is re-carried to ds-9-1.
- **Open-note sweep** expects the ds-9-1 carry-forward of the two unlinked pages, any ds-8-1
  screenshot-wiring deferral, and the correct re-carry of pre-existing open ds-4-2/ds-7-1 notes.

## Predecessor Alignment

ds-8-review depends only on ds-8-1. It also verifies ds-8-1's alignment with its own predecessors:
ds-2-1's stubs/sidebar (author-in-place preserved; `mass-migration` sidebar-badged Premium;
`rest-endpoints` in-content badged), ds-3-1's 43-fragment set (catalogue completeness; the `oneOf`
schema keyword and 43-count corrections), and ds-3-2's include recipe (applied in the catalogue; the
proof page left untouched). No prescribed lessons on ds-8-review itself; it verifies ds-8-1's three
prescribed lessons (`spec-assumption-verification`,
`enumerate-then-reconcile-for-completeness-contracts`, `test-failures-never-out-of-scope`) plus the
applied `schema-generation-invariant` hard rule (the catalogue imported, never edited, `_generated/`).

## Concerns and Risks

- **Completeness verification must be inventory-independent.** If the reviewer merely trusts the
  generator handoff's count, a silently-dropped fragment survives. The prompt requires the reviewer to
  re-run the `ls _generated/*.mdx` vs catalogue-imports symmetric-difference check itself.
- **Premium tier-label is the densest this phase** (Mass Migration + ~14 premium REST routes); the
  review treats any gating/flag/cross-plugin/licensing exposition as High.
- **Schema-keyword drift** (`anyOf` from the stale research doc vs the live `oneOf`) is the most
  likely accuracy slip on the `json-schema` page; called out explicitly in Appendix A.
