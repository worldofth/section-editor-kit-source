# Review: Phase 1 — Prevention foundations

You are conducting a single-phase code review of Phase 1 of the `docs-voice-remediation` spec. Produce a structured review report as your handoff artifact.

This prompt adapts `.context/praxis/templates/review/phase-review.md`. That template carries the full review methodology, the Context Loading Procedure, the analysis dimensions, the severity scheme, and — critically — the three-section spine and its output-format scaffold. Read it and follow it. This prompt adds Phase-1-specific focus areas; it does NOT restate or replace the base template's report shape.

Spec name: `docs-voice-remediation`. Spec path: `.context/praxis/specs/docs-voice-remediation`. Phase: 1 ("Prevention foundations").

## The three-section spine is non-negotiable

Follow the base template's output-format scaffold verbatim: the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), then the three equally-prominent sections in order — `## Section 1: Code Findings` (severity-categorised C/H/M/L), `## Section 2: Lesson Recommendations` (with its `### Prescribed vs Applied Analysis` and `### Suggested Actions` sub-headers), `## Section 3: Template Catalogue Recommendations` (with its four sub-headers) — then the Phase-1-Specific appendix (below), then `## Recommendation`. Do not collapse the spine into a flat findings list. Empty sections keep their headings ("no new lessons recommended" is a valid Section 2 outcome, stated under the Section 2 heading). Save the report to `.context/praxis/specs/docs-voice-remediation/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a previous report exists).

## What Phase 1 delivered (scope of this review)

Two implementation tasks and this review. The deliverables are markdown/YAML only — there is no product code, no TypeScript, no PHP, no build artefact in this phase.

- `dvr-1-1` authored `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`, a condensed digest of `voice.yaml` (requirement R6).
- `dvr-1-2` made surgical edits wiring `voice.yaml` + the rulebook into three praxis templates: `generator/product-docs-content.md`, `generator/skill-implementation.md`, and `evaluator/prompt-markdown-only.md` (requirement R7).

## Validation Results table — mark N/A honestly

There is no type-check / lint / test / build for this phase's deliverables. In the `## Validation Results` table, record each row as N/A with a one-line reason ("markdown/YAML deliverable, no code gate"), rather than fabricating a pass or omitting the table. The real verification for this phase is the greppable-conformance evidence in the Phase-1-Specific appendix, not a code-gate run. (Do not run `docs-build` / `docs-test` — those gate Phases 2-4, not Phase 1.)

## Phase-specific focus areas

Layer these onto the base template's analysis dimensions. Route findings that are code/content-level into Section 1; route lesson-flavored observations into Section 2 and template-catalogue-flavored ones into Section 3; put the greppable pass/fail verifications into the appendix.

1. **Rulebook fidelity (R6).** Independently reconcile `voice-rulebook.md` against `voice.yaml`: are all hard mechanical rules, the persona/register, the voice signature, the full terminology bank (preferred + verbs + banned, including the `component` code-exemption and `content type` → `post type` nuances), and all 13 `ddp-` pairs present and faithful? A dropped or drifted rule is a Section 1 finding. Confirm the provenance header cites `voice.yaml` and its sessions.
2. **Prevention wiring (R7).** Confirm each of the three edited templates carries a greppable `voice.yaml`/`voice-rulebook` reference; that `product-docs-content.md`'s "not a voice pin" disclaimer is resolved while its truthfulness pin survives undisplaced; that Discipline 1 now cites `voice.yaml` + rulebook for register (siblings scoped to mechanics/structure/depth); that the fifth voice-conformance discipline and the extended Acceptance Reasoning line are present; that `skill-implementation.md`'s Content-Authoring Adaptation records the convention; and that `prompt-markdown-only.md` carries the anti-pattern-grep discipline.
3. **Two-level `spec-assumption-verification` (dvr-1-2's prescribed lesson).** Verify the load-bearing second level: the voice-authority bullet in `product-docs-content.md` instructs its future executing agent to re-read live `voice.yaml`/rulebook and let the live file win, not bake a frozen snapshot. A wiring that only names the files (level one only) is a finding. Cover this in the Lesson Alignment Verification (Section 2) and confirm the greppable evidence in the appendix.
4. **Negative assertion: `content-phase-review.md` untouched.** Confirm via the git diff that `review/content-phase-review.md` was not modified (its human-de-AI-loop premise never ran for docs-site; the prevention wiring must not route through it).
5. **Self-conformance.** The rulebook is brand prose about the brand voice and must obey its own rules — confirm `rg -c '—'` over `voice-rulebook.md` returns 0.

## Assumption Validation Log

The spec has an Assumption Validation Log (A1–A5). Phase 1 closes no A-row on its own (A1–A5 are exercised by Phases 2-4). Confirm the phase's documentation recorded the explicit "no row closes this phase" disposition rather than silently skipping; an incorrectly-flipped or a silently-skipped row is a Medium finding per the base template's assumption-validation dimension.

## Open coordination-note sweep

Run the base template's Context Loading open-note sweep (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/docs-voice-remediation/progress .context/praxis/specs/docs-voice-remediation/tasks`) and disposition every open note per the template (resolved-in-phase / route-as-finding / re-carry-explicitly). Flip tokens for any note this review resolves.

## Phase-1-Specific appendix

After Section 3 and before `## Recommendation`, add a single appendix under `## Phase 1-Specific Analyses`:

**Appendix A — Prevention-Wiring Verification.** Replayable greppable evidence (show the command and result for each):
- `voice-rulebook.md` exists at the `system/` path with a provenance header; `rg -c '—'` returns 0.
- Each of the three edited templates returns ≥1 hit for `rg -n 'voice.yaml|voice-rulebook'`.
- The `product-docs-content.md` truthfulness pin still present; the "not a voice pin" clause resolved; the runtime re-read instruction present in the voice-authority bullet.
- `review/content-phase-review.md` shows no diff in the phase.
- A per-file PASS/FAIL verdict for R6 and R7 acceptance.

Keep the appendix subordinate to the spine (it supports, it does not compete). The spine remains the contract.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale, per the base template.
