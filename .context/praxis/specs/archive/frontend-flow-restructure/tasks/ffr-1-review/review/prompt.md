# Review — ffr-1-review: Phase 1 (Astro Playground Foundation) go/no-go gate

You are the reviewer for Phase 1 of the `frontend-flow-restructure` spec. Phase 1 migrated `playground/` to an Astro build-then-serve project (ffr-1-1) and reworked the three gate scripts and their Vitest specs for the built model (ffr-1-2 nav, ffr-1-3 floor, ffr-1-4 motion). This phase boundary is the spec's explicit **go/no-go gate**.

Spec directory: `.context/praxis/specs/frontend-flow-restructure/`. Phase number: 1.

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` in full and follow it exactly for the review methodology (Context Loading Procedure, analysis dimensions, lesson-alignment verification, open coordination-note sweep, validation runs) and for the **Output Format**. The three-section spine is non-negotiable and must appear verbatim: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, preceded by the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and followed by the `## Recommendation` decision. Do not re-state or restructure that scaffold — this prompt only adds Phase-1-specific focus areas and one appendix on top of it.

Tasks in scope: `ffr-1-1`, `ffr-1-2`, `ffr-1-3`, `ffr-1-4` (read each task's `task-creation-result.md`, generator/evaluator/documentation handoffs, and progress sessions).

## Phase-1-specific focus areas (layer onto the base methodology)

Prioritise these when populating Section 1 and the appendix:

- **Build-then-serve fidelity.** Confirm the Astro project genuinely uses build-then-serve, not dev-server-direct: no `client:*` islands, no HMR client script in the captured output, the served output is static built HTML, and the port is pinned to 5173 in config rather than by editing the gate scripts' URL constants.
- **Determinism byte-identity.** Confirm ffr-1-1's determinism proof is real: two byte-identical (`md5sum`-equal) captures of the same unchanged built page, with freshness confirmed on the built artefact (per `bundle-rebuild-precondition-for-typescript-regressions`). A determinism claim without the md5 equality evidence is a finding.
- **The four motion-script risk surfaces (ffr-1-4).** Verify each resolved and is evidenced by a live motion-manifest run against a built page: `urlToLocalPath`'s base retargets the built tree; dot-prefixed sibling temp files are served (not filtered); the Vite-dev `?direct` CSS-fetch workaround was removed/gated for real static `text/css`; `STYLESHEET_LINK_RE`/`resolveStylesheetHref` matches the built page's actual stylesheet link; and `DETERMINISM_RULE_RE` still matches the built CSS.
- **Gate-script coherence across tasks.** ffr-1-2/1-3/1-4 depend on ffr-1-1's built-output path shape; confirm each worked from ffr-1-1's actual handoff (not the plan's predicted shape) and that the built route shape is consistent across the nav scan, the floor navigation, and the motion path math.
- **DRIFT-GUARD coordination note.** The four playground infra files carry DRIFT-GUARD comments mirrored inline in `.frameworks/frontend/routes/init/SKILL.md`; the Astro migration deliberately left those mirrors stale until Phase 7 (ffr-7-1). Run the open coordination-note sweep per the base template and confirm the `COORDINATION-NOTE (open)` for `init/SKILL.md` is recorded and correctly carried forward (route it as re-carried, not resolved — Phase 7 owns it).
- **A1 assumption disposition.** `spec.md`'s Assumption Validation Log row A1 ("Astro's static output + clean routes preserve the gate's guarantees with acceptable rework to the nav/floor/motion scripts") is the phase's load-bearing assumption. Confirm the documentation steps recorded grounded partial evidence across ffr-1-1..1-4 and that A1's final status is honestly dispositioned — this review's go/no-go verdict is the authoritative moment to close A1 to `Confirmed` (or `Challenged`/`Refined`) based on the aggregate evidence.

## Required appendix — Astro Playground Go/No-Go Verdict

After Section 3 and before the `## Recommendation`, add a `## Phase 1-Specific Analyses` header with a single appendix:

**Appendix A — Astro Playground Go/No-Go Verdict.** State plainly whether the visual gate survives Astro's served model at acceptable cost. Ground the verdict in: the determinism byte-identity evidence, the live floor and motion runs against built pages, and the four motion risk surfaces. Give an explicit GO or NO-GO recommendation with rationale. A NO-GO means the Astro migration cannot be made to work at acceptable cost and the spec should stop and rethink before Phase 2 — surface this as a BLOCK-level signal into the Recommendation. A GO with residual risks names them and routes them as findings.

## Output

Save the report to `.context/praxis/specs/frontend-flow-restructure/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior Phase 1 review already exists). Write the review-result handoff for the pipeline. The `## Recommendation` is one of APPROVE / REQUEST_CHANGES / BLOCK, informed by Appendix A's GO/NO-GO verdict.
