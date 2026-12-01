# Review: dvr-3-review (Phase 3, content voice remediation)

You are conducting the single-phase review of Phase 3 of the `docs-voice-remediation` spec. This prompt adapts `.context/praxis/templates/review/phase-review.md`: read that template and follow its methodology, its Context Loading Procedure, its analysis dimensions, and above all its Output Format in full. The three-section spine (Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations), the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), and the final `## Recommendation` are the structural contract; honour them verbatim. This prompt adds only the phase-specific focus areas and one phase-specific appendix; it does not re-author the report shape.

Spec: `docs-voice-remediation`. Phase: `3`. Spec path: `.context/praxis/specs/docs-voice-remediation`.

## What Phase 3 is

Phase 3 is a construction-aware voice-remediation of the 31 authored docs-site pages, across seven tasks (dvr-3-1 through dvr-3-7): em-dash (U+2014) elimination, the `content type` to `post type` and retired-`component` terminology fixes, the heading policy (A4), and the two frontmatter descriptions and two `index.mdx` JSX card titles. It is a line-edit under a truthfulness pin, not a rewrite. The load-bearing risk is not typical code correctness but meaning preservation (assumption A1) and completeness (every U+2014 gone from the content tree). Weight your review accordingly.

## Phase-specific focus areas (layer these onto the base methodology)

Fold these into the base template's analysis: findings go into Section 1 at the appropriate severity; assumption-log and completeness verifications go into the phase-specific appendix (below), which sits after Section 3 and before the Recommendation.

- Meaning preservation (A1), the assumption this phase reality-tests. The one thing no grep can verify. Read the seven generator handoffs' Deviations sections (the restructure-forced conversions are the A1 evidence) and independently spot-check a sample of converted lines across the tree against `git diff`; confirm no comma-splices, run-ons, dropped information, or shifted emphasis were introduced. A meaning drift is a High finding.
- Truthfulness pin. Confirm the edits changed punctuation and word choice only, never documented facts (config keys, CLI flags, JSON-schema fields, defaults, behaviours). Scrutinise the `reference/` pages (dvr-3-7) most closely, since they are the most fact-dense.
- Completeness (enumerate-then-reconcile). The per-page em-dash sweep each task ran is the inventory-independent check; verify it holds tree-wide independently (see the appendix). Confirm no content task edited a `_generated/*.mdx` fragment (that would fail `check:field-reference` and belongs to Phase 2).
- Terminology and heading policy (A4/A5). Confirm `content type` to `post type` is exhaustive in prose, the retired-`component` sites (`index.mdx:3`, `changelog.mdx:21`) are reworded, the borderline React-ref `component` sites (`config-and-yaml.mdx:140`, `composing-pages.mdx:74`) carry a reasoned A5 disposition, and genuine UI/product labels (`Mass Migration`, `Apply All`, `Rebuild Index`, `Inactive Fields`, `Post Types`, `Config Editor`) stayed capitalized while other headings are sentence-case.
- Evaluator-override soundness. Every content task composed `docs-build` as evaluator Phase 0 (a documented override of the markdown-only variant's precondition, which routes a build gate to the standard evaluator). Assess in Section 3 whether that override was the right call or whether it should be codified as a catalogue pattern.
- `content-phase-review.md` was correctly NOT used. This spec's premise is that the human-owned de-AI loop never ran for docs-site; `phase-review.md` (this template) is the correct review shape. Do not treat the absence of a content-phase-review as a gap.

## Phase 3-Specific Analyses (appendix, after Section 3, before the Recommendation)

Add a single `## Phase 3-Specific Analyses` header carrying two appendices (the compact two-appendix shape, not the four-appendix pattern, since this phase's only phase-specific concerns are content completeness and assumption closure):

### Appendix A: Content-Remediation Completeness Verdict

Run the acceptance-criterion sweep independently (do not trust the task evaluators' recorded passes). The patterns match U+2014 by codepoint escape so this prompt carries no live glyph:

```
rg -c '\x{2014}' docs-site/src/content/
rg -c '\x{2014}' docs-site/src/lib/field-reference/_generated/
```

Both must be clean (the content tree is Phase 3's; the generated tree is Phase 2's; confirm both, since the spec's acceptance criterion is a zero em-dash count across `docs-site/` excluding `node_modules`). Also run the terminology residue sweep (`rg -n 'content type' docs-site/src/content/` should be zero in prose; disposition any hit). Present a per-tree verdict (tree / command / count / MET or UNMET). A surviving U+2014 anywhere in either tree is a finding routed to Section 1. Include a brief meaning-preservation spot-check summary (which converted lines you sampled and that meaning held).

### Appendix B: Assumption Validation Log Closure Audit

Per-row audit-verdict table (Row | Status | Validation Method | Audit verdict | Finding) for the rows Phase 3 was scoped to close: A1 (construction-aware conversion preserves meaning), A4 (heading policy), and A5 (borderline `component` React-ref judgment). For each, confirm the documentation steps recorded grounded evidence and decide whether this review can flip it to `Confirmed` now that all 31 pages are done. A1 is the phase's headline assumption; confirm the first-batch reality-test (dvr-3-1) happened and that the tree-wide evidence supports closure. A row still at `Pending` after the phase that was scoped to close it is a Medium finding (the fix is a small `spec.md` edit); route it and, if this review closes it, note the cell values the review-fix should write.

## Coordination-note sweep

Per the base template's Context Loading Procedure, grep the spec's progress sessions and task handoffs for open coordination notes (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/docs-voice-remediation/progress .context/praxis/specs/docs-voice-remediation/tasks`). The likely shape here is an em dash observed in an imported `_generated` fragment that a content task correctly did not edit. Disposition each per the base template's (a)/(b)/(c) rules.

## Output

Save the report to `.context/praxis/specs/docs-voice-remediation/reviews/phase-3-review.md`. Recommend APPROVE, REQUEST_CHANGES, or BLOCK per the base template's decision rules. Write a process reflection per the base template's convention.
