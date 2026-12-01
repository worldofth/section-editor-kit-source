# Review: dvr-4-review (Phase 4, detection gate)

You are conducting the single-phase review of Phase 4 of the `docs-voice-remediation` spec. This prompt adapts `.context/praxis/templates/review/phase-review.md`: read that template and follow its methodology, its Context Loading Procedure, its analysis dimensions, and above all its Output Format in full. The three-section spine (Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations), the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), and the final `## Recommendation` are the structural contract; honour them verbatim. This prompt adds only the phase-specific focus areas and one phase-specific appendix; it does not re-author the report shape.

Spec: `docs-voice-remediation`. Phase: `4`. Spec path: `.context/praxis/specs/docs-voice-remediation`.

## What Phase 4 is

Phase 4 is a single implementation task (dvr-4-1) plus this review. dvr-4-1 adds `docs-site/src/lib/__checks__/no-emdash.test.ts`: a vitest gate that fails on any U+2014 across BOTH `src/content/**` and `src/lib/field-reference/_generated/**`, plus a scoped four-term banned-term check (`component` / `solution` / `page builder` / `content type`) with an allowlist. It is the downstream *detection* half of the spec's defense-in-depth pair; it rides the existing `docs-test` token by auto-discovery. It lands last, so it is green on arrival. The load-bearing risk here is not typical code correctness but **gate genuineness**: a detection gate that passes vacuously is worse than no gate, because it reads as protection while guaranteeing nothing. Weight your review accordingly.

## Phase-specific focus areas (layer these onto the base methodology)

Fold these into the base template's analysis: findings go into Section 1 at the appropriate severity; the gate-efficacy verification and the assumption-log closure go into the phase-specific appendix (below), which sits after Section 3 and before the Recommendation.

- Gate genuineness (the headline concern). The gate must FAIL on a planted em dash and pass on a clean tree. Do not trust the generator's or evaluator's recorded pass; verify it yourself in Appendix A. A gate that cannot be shown to have teeth is a High finding.
- Dual-tree coverage (the scope trap). Confirm the gate reads BOTH trees and that the `src/content` walk RECURSES into subdirectories (`docs/getting-started/`, `docs/core-concepts/`, etc.), not just the top level. A content-only or non-recursive gate silently misses violations; that is a High finding. The generated tree should be covered via the imported `OUT_DIR`, not a hardcoded path.
- U+2014 specificity. Confirm the em-dash assertion targets U+2014 only and does not flag the ASCII hyphen `-`, the en dash U+2013, or the minus U+2212. An over-matching gate that trips on `--free` flags or `block-padding` handles will be disabled by the next author; that is a finding.
- The self-trip guard. The test module must express U+2014 using its JavaScript Unicode escape (a backslash, then `u`, then `2014`), never the literal em-dash glyph (`rg -n '\x{2014}' docs-site/src/lib/__checks__/no-emdash.test.ts` must be zero). This is dvr-2-1's recorded regression carried forward; a literal glyph in the gate's own source is a finding.
- Banned-term scope and allowlist soundness (assumption A2, this phase reality-tests it). Confirm the check is scoped to the four terms and was NOT widened to `block` or the hype words. Audit the allowlist in both directions: under-suppression (is `\bsolution\b` word-bounded so `resolution` does not trip; is `\bcomponent\b` singular-bounded so plural `components/` import paths do not trip) and over-suppression (does the allowlist exempt ONLY the two genuine A5 code-surface `component` prose sites — `editing/composing-pages.mdx` with one occurrence and `defining-sections/config-and-yaml.mdx` with two occurrences on one line, i.e. two files / three token occurrences — each with a reason and keyed per `(file, line)` rather than to a single context substring that would leave the sibling occurrence on the config-and-yaml line flagged, rather than blanket-exempting files or the term). An allowlist broad enough to swallow a real future banned term is a Medium-or-higher finding.
- Auto-discovery, no new token. Confirm the gate is a `*.test.ts` under `src/` picked up by `vitest run` and that no new token was added to `commands.json`. A new token is scope creep against the plan.
- `content-phase-review.md` was correctly NOT used. This spec's premise is that the human-owned de-AI loop never ran for docs-site; `phase-review.md` (this template) is the correct review shape, consistent with the three prior phase reviews. Do not treat its absence as a gap.

## Phase 4-Specific Analyses (appendix, after Section 3, before the Recommendation)

Add a single `## Phase 4-Specific Analyses` header carrying two appendices (the compact two-appendix shape, since this phase's only phase-specific concerns are gate efficacy and assumption closure):

### Appendix A: Gate Efficacy Verdict

Mutation-test the gate yourself (do not trust the recorded pass). All commands run from `/data/projects/wp-component-editor/`:

1. Confirm the suite is green on the current clean tree: `cd docs-site && npm test`.
2. Plant a single U+2014 into a THROWAWAY `.mdx` file inside a `src/content` SUBDIRECTORY (not the top level — this simultaneously proves the walk recurses). Emit the code point by its UTF-8 bytes so no glyph appears on the command line: `printf '\xe2\x80\x94' >> docs-site/src/content/docs/getting-started/__throwaway__.mdx`. Re-run `cd docs-site && npm test` and confirm the em-dash test now FAILS and names that file.
3. Delete the throwaway file and re-run `cd docs-site && npm test` to confirm the suite returns to green. Confirm `git status` shows no residual throwaway file.
4. Optionally repeat the plant for one banned term (e.g. a bare `solution` prose use) to confirm the banned-term half also has teeth, and confirm a `resolution`-bearing line does NOT trip it.

Present a verdict table (check / command / observed / PASS or FAIL). A gate that does not go red on the planted violation, or that does not recurse into subdirectories, is a finding routed to Section 1 at High severity. Never leave a planted violation behind.

### Appendix B: Assumption Validation Log Closure Audit

Per-row audit-verdict table (Row | Status | Validation Method | Audit verdict | Finding) for the row Phase 4 was scoped to close: **A2** (a small allowlist keeps the banned-term gate low-false-positive). Note that dvr-4-1's documentation step is expected to have ALREADY flipped A2 to `Confirmed` on its pass (that is the established pattern: the implementation task's doc step closes the row, and this review re-audits and confirms it against the evidence). Your job here is therefore to CONFIRM that closure against grounded evidence (the word boundaries and the two explicit A5 exemptions, plus any false positive the generator surfaced and resolved), not to re-open it. Treat A2 still at `Pending` — i.e. dvr-4-1's doc step did NOT close it, or closed it without grounded evidence — as a Medium finding (the fix is a small `spec.md` edit); route it and note the cell values the review-fix should write (Current Status, Validated When = `Phase 4 (dvr-4-1)`, Validation Method, Outcome). A1/A3/A4/A5 were closed in earlier phases and are out of scope here; do not re-audit them.

## Coordination-note sweep

Per the base template's Context Loading Procedure, grep the spec's progress sessions and task handoffs for open coordination notes (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/docs-voice-remediation/progress .context/praxis/specs/docs-voice-remediation/tasks`). A likely carry-forward is the dvr-2-review note about docs-site em dashes OUTSIDE the field-reference subsystem (Premium.astro, lightbox, styles, screenshots) that no phase owned. Assess whether the new gate's scope (`src/content` + `_generated` only) leaves those surfaces uncovered by design, and disposition each open note per the base template's (a)/(b)/(c) rules — note that the spec's acceptance criterion is `rg -c '—' docs-site/` = 0 excluding node_modules, which is broader than the gate's two trees, so a surviving em dash in a non-gated docs-site file is worth surfacing even if the gate does not cover it.

## Output

Save the report to `.context/praxis/specs/docs-voice-remediation/reviews/phase-4-review.md`. Recommend APPROVE, REQUEST_CHANGES, or BLOCK per the base template's decision rules. Write a process reflection per the base template's convention.
