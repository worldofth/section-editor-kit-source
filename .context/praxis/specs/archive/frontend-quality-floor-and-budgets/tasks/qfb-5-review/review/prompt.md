# Review — qfb-5-review: Phase 5 (Adversarial pre-read at the gate)

You are reviewing phase `5` of spec `frontend-quality-floor-and-budgets`. The spec directory is `.context/praxis/specs/frontend-quality-floor-and-budgets/`.

This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — **read that template in full at runtime and follow its Context Loading Procedure, its analysis dimensions, its severity scheme, and its Output Format verbatim.** This prompt adds Phase-5-specific focus areas and one discipline-gated appendix; it does NOT re-author the report shape.

## The three-section spine is the contract (do not flatten it)

The base template's Output Format is non-negotiable: four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) then the three equally-prominent sections — `## Section 1: Code Findings` (severity-categorised C/H/M/L), `## Section 2: Lesson Recommendations` (with its two sub-headers), `## Section 3: Template Catalogue Recommendations` (with its four sub-headers) — then the appendix, then `## Recommendation`. Every Phase-5-specific focus area below is a **Section 1 dimension** or routes to Section 2/3; none is a peer top-level section. Section 2 and Section 3 keep their headings even when the outcome is "no new lessons recommended" / "no template changes recommended."

## Phase 5 scope

Phase 5 has one implementation task and this review:

- **qfb-5-1** — Author the fresh-context adversarial pre-read subagent + gate wiring. Deliverables: a new reviewer-prompt file `.frameworks/frontend/routes/design/adversarial-pre-read.md`; a surgical edit to `.frameworks/frontend/routes/design/SKILL.md` (Phase 3 dispatch wiring + reconciliation of the "does not spawn sub-agents" statements); and `generator/validation-evidence.md`. It is the framework's **first** sub-agent dispatch.

Read qfb-5-1's `task-creation-result.md`, `generator-result-*.md` (latest), `evaluator-result-*.md` (latest), the two process reflections, and the Phase-5 progress session(s) as part of the base template's Context Loading. Run the open coordination-note sweep the base template prescribes.

## Phase-5-specific focus areas (layer onto Section 1; route lesson/template observations to Sections 2/3)

Confirm each of the following independently — do not trust the evaluator's recorded passes; re-run the greps and re-read the deliverables:

- **First sub-agent dispatch is a first-level Task, with no intermediary orchestrator.** The design SKILL is a main-thread facilitation; the pre-read must be dispatched as a direct first-level `Task` (prompt = the contents of `adversarial-pre-read.md`), never via an orchestrator agent that itself spawns the reviewer (unsupported 2nd-level depth per `conversational-vs-autonomous`). A dispatch routed through an intermediary is High.
- **Boundary reconciliation, not deletion.** The route carried a no-sub-agent-dispatch family of statements in three places — two **literal** "does not spawn sub-agents" sentences (Philosophy, Boundaries) plus a **no-sibling-route-dispatch** line (What This Route Does NOT Do). Confirm those statements were reconciled to a single sanctioned carve-out (the one first-level pre-read Task) while preserving the no-parallel / no-sibling-delegation / no-intermediary-orchestrator constraints. A dropped constraint, or a bare "does not spawn sub-agents" sentence left standing while the route now dispatches one, is an internal-contradiction finding (High).
- **Sharpens, never gates.** The reviewer prompt and the SKILL wiring must frame the pre-read as a sharpening input the route surfaces verbatim — it assigns no pass/fail, ranks no winner, blocks/auto-advances/auto-rejects nothing, and does not replace the human-selects-the-reference gate at Phase 2's close or the Phase 3 gate. The human owns the commit. A pre-read that reads as a gate/verdict is High (this is the spec's load-bearing Phase 5 constraint and Acceptance criterion).
- **Consumes the three artefacts against live sources.** The pre-read consumes floor findings + budget adherence + motion manifest per variant, and names them against the live floor/motion contract comments and the live `design-contract.md` axis vocabulary rather than a frozen field list. Confirm the `limitations` caveat is honoured (empty `animations` array ≠ no motion). A frozen field list or a missing caveat is Medium.
- **Additive-plus-reconcile, not a rewrite.** Confirm the Phase 2 direction-contract prose (qfb-3-2), the floor wiring (qfb-2-2), the motion wiring (qfb-4-2), the four-element contract, the pin schema, and every gate sentence are byte-unchanged. Run `rg -i "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/design/SKILL.md` and confirm the gate-sentence count is intact.
- **Green-gate audit.** Per `test-failures-never-out-of-scope`, run the spec's validation commands (`type-check`, `lint`, `test`) from `config/commands.json` and record the results in `## Validation Results`. The deliverable is markdown, so these should be clean baseline — a red gate is still a finding to surface, not pass through.
- **Portability.** Re-run the infra-driving-route Phase Po greps over `design/SKILL.md` and `adversarial-pre-read.md` (subject id and project-identity tokens = zero hits; `agent-browser`/`playground`/`design:dev` are permitted infra, not leaks). A stratum-1 leak is High.

## Appendix — one, discipline-gated

Phase 5 is not a designated review trigger, so it carries **no** parity/reality-test appendix. But qfb-5-1 is a behavioural-validation task, and `conversational-skill-validation-discipline` (weight 4) is a three-layer contract whose Layer 3 is a reviewer reconciliation appendix. Add exactly one compact appendix after Section 3 and before `## Recommendation`, drawn from phase-review.md's own "Four-Appendix Pattern for Behavioural-Validation Phases" worked example (NOT pattern-matched from qfb-4-review's appendix):

**`## Appendix A — Behavioural-Evidence Reconciliation`** (scoped to qfb-5-1). The third layer of the generator → evaluator → reviewer cross-check. Independently reconcile:
- **A.1 Quote-source** — the reviewer read and the reused fixture inputs recorded in `validation-evidence.md` appear verbatim in their named sources (the authored `adversarial-pre-read.md` output contract; the qfb-2-1/qfb-4-1 committed fixtures).
- **A.2 First-level-dispatch proof** — the recorded dispatch is a direct first-level `Task` from the main thread (no intermediary orchestrator), the concrete realisation of `conversational-vs-autonomous`.
- **A.3 Sharpens-not-gates / waits-for-human** — the recording shows the read surfaced verbatim, the human able to override, and no auto-advance past the gate and no reviewer-assigned verdict/winner.
- **A.4 Recording-vs-execution drift** — spot-check the longest recorded reviewer read against `adversarial-pre-read.md`'s output contract (no gate language inserted, no winner ranked).
- **A.5 Cross-layer parity** — the generator's recorded scenario verdicts match the evaluator's Phase Behavioural-S verdicts.

Keep the appendix compact (the phase has exactly one behavioural-validation task; the template sanctions fewer appendices for a smaller concern surface). Do not let it balloon into a pseudo-spine section.

## Assumption Validation Log

Confirm qfb-5-1's documentation step handled the AVL correctly: A6 (delight beyond motion + compositional boldness) should carry **partial** evidence from the pre-read's budget-adherence judgement while staying `Pending` (one main-thread simulation on fixtures is not a full close). An A6 row flipped to `Confirmed` on this evidence is an over-claim (Medium); an A6 row left wholly un-touched despite the phase exercising it is a drift finding (Medium).

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` per the base template. Save the report to `.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/phase-5-review.md`.
