# Review — qfb-6-review: Phase 6 (Frontend→brand feedback loop)

You are reviewing phase `6` of spec `frontend-quality-floor-and-budgets`. The spec directory is `.context/praxis/specs/frontend-quality-floor-and-budgets/`.

This prompt **adapts** `.context/praxis/templates/review/phase-review.md` — **read that template in full at runtime and follow its Context Loading Procedure, its analysis dimensions, its severity scheme, and its Output Format verbatim.** This prompt adds Phase-6-specific focus areas and two gated appendices; it does NOT re-author the report shape.

## The three-section spine is the contract (do not flatten it)

The base template's Output Format is non-negotiable: four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) then the three equally-prominent sections — `## Section 1: Code Findings` (severity-categorised C/H/M/L), `## Section 2: Lesson Recommendations` (with its two sub-headers), `## Section 3: Template Catalogue Recommendations` (with its four sub-headers) — then the appendices, then `## Recommendation`. Every Phase-6-specific focus area below is a **Section 1 dimension** or routes to Section 2/3; none is a peer top-level section. Section 2 and Section 3 keep their headings even when the outcome is "no new lessons recommended" / "no template changes recommended."

## Phase 6 scope

Phase 6 has one implementation task and this review:

- **qfb-6-1** — Formalize the frontend-to-brand feedback-loop proposal mechanism. Deliverables: a new shape template `.frameworks/frontend/templates/brand-proposal.md`; a surgical edit to `.frameworks/frontend/routes/design/SKILL.md` (a new `## Frontend→Brand Feedback Loop` section defining what a proposed pressure looks like, where the written proposal lands, and the frontend-proposes/brand-authors boundary with the generated `design-contract.md` as the pivot; plus reconciliation of the two deferred-soft-feedback anchors); and `generator/validation-evidence.md`.

Read qfb-6-1's `task-creation-result.md`, `generator-result-*.md` (latest), `evaluator-result-*.md` (latest), the two process reflections, and the Phase-6 progress session(s) as part of the base template's Context Loading. Run the open coordination-note sweep the base template prescribes.

## Phase-6-specific focus areas (layer onto Section 1; route lesson/template observations to Sections 2/3)

Confirm each of the following independently — do not trust the evaluator's recorded passes; re-run the greps and re-read the deliverables:

- **Frontend proposes, brand authors — the load-bearing constraint.** The `## Frontend→Brand Feedback Loop` section and the reconciled boundary prose must state plainly that the route writes only a proposal artifact under the frontend context and never authors a brand artefact (`tokens.json`/`voice.yaml`/`rules.json`) and never edits the generated `design-contract.md`; brand adjudicates on its own authority and regenerates. A section that lets the route edit brand, or that blurs "propose" into "author," is High (this is the spec's load-bearing Phase 6 constraint and Acceptance criterion). This is ALSO the substance of the spec's "Before Phase 6 — reconfirm the frontend→brand authority boundary" review trigger — discharge it in Appendix B below.
- **The design-contract is the pivot.** The proposal must be phrased against the compiled `design-contract.md` values, and the section must name the contract as the pivot (brand accepts → brand regenerates → the design-contract regenerates from brand). A mechanism that bypasses the contract pivot (proposes a raw token value directly) is Medium.
- **Where it lands is subject-scoped.** The proposal artifact home is `.context/frontend/subjects/{subject}/brand-proposals/{proposal-id}.md` — subject-scoped, not under a `targets/{target}/` subtree — because brand is subject-scoped. A target-scoped home is Medium.
- **Soft and deferred, not a fifth gate.** The loop is a side-output that does not block any phase gate and fires only when durable pressure surfaces. A loop wired as a new mandatory phase gate (with its own "wait for user to explicitly approve" sentence) is High — it changes the route's gate contract.
- **Reconciliation, not deletion.** The two deferred-soft-feedback anchors (the read/write-scope statements; the `## What This Route Does NOT Do` closing paragraph) must be upgraded to point at the formal mechanism while keeping the never-authors-brand boundary exactly as strong. A dropped never-writes-brand statement, or a stale "out of scope for a design session's writes" claim left standing while the route now writes a proposal artifact, is an internal-contradiction finding (High). The `## Boundaries` write-scope enumeration must now list three sanctioned frontend-context writes (variant HTML, pins, brand-proposal artifact) and stay internally consistent.
- **Template/SKILL reciprocal drift.** The proposal field set should live canonically in `brand-proposal.md`, with the SKILL section pointing at and mirroring it rather than re-deriving the full field list inline where it can drift (the `inline-embedded-infra-copy-drifts-without-a-seed-directory` shape). A fully-duplicated no-pointer field list is Medium; route it to Section 1 or, if it suggests a catalogue discipline, note it in Section 3.
- **Additive-plus-reconcile, not a rewrite.** Confirm the four phase gate sentences, the Phase 3 floor/motion/adversarial-pre-read wiring (qfb-2-2/qfb-4-2/qfb-5-1), the four-element contract, and the pin schema are byte-unchanged. Run `rg -i "wait for user to explicitly approve moving forward" .frameworks/frontend/routes/design/SKILL.md` and confirm the gate-sentence count is intact (the feedback-loop section adds NO new gate sentence).
- **Green-gate audit.** Per `test-failures-never-out-of-scope`, run the spec's validation commands (`type-check`, `lint`, `test`) from `config/commands.json` and record the results in `## Validation Results`. The deliverable is markdown, so these should be clean baseline — a red gate is still a finding to surface, not pass through.
- **Portability.** Re-run the infra-driving-route Phase Po greps over `design/SKILL.md` and `brand-proposal.md` (subject id and project-identity tokens = zero hits; `agent-browser`/`playground`/`design:dev` are permitted infra, not leaks). A stratum-1 leak is High.

## Appendices — two, gated

Add exactly two compact appendices after Section 3 and before `## Recommendation`, both drawn from phase-review.md's appendix patterns (do NOT pattern-match them from a predecessor review's specific wording — bind them to this phase's deliverable):

**`## Appendix A — Behavioural-Evidence Reconciliation`** (discipline-gated; scoped to qfb-6-1). qfb-6-1 is a behavioural-validation task, and `conversational-skill-validation-discipline` (weight 4) is a three-layer contract whose Layer 3 is a reviewer reconciliation appendix. Independently reconcile:
- **A.1 Quote-source** — the `design-contract.md` compiled value Scenario 1 names the pressure against, the `brand-proposal.md` template fields the recorded draft mirrors, and any quoted SKILL prose appear verbatim in their named sources.
- **A.2 Proposes-not-authors proof** — Scenario 1's recording shows the route drafting a proposal artifact (never writing a brand file, never editing the generated design-contract); Scenario 2's recording shows the route declining a direct request to author brand and offering the proposal path instead.
- **A.3 Waits/soft-not-gated** — the recording shows the feedback loop as a soft side-output, not an auto-advance past a gate and not a new gate the route waits at.
- **A.4 Recording-vs-execution drift** — spot-check the longest recorded route response against the authored SKILL section and template (no brand-authoring language, no design-contract hand-edit).
- **A.5 Cross-layer parity** — the generator's recorded scenario verdicts match the evaluator's Phase Behavioural-S verdicts.

**`## Appendix B — Frontend→Brand Authority-Boundary Reconfirmation`** (review-trigger-gated). The spec's Review Triggers name "Before Phase 6 — reconfirm the frontend→brand authority boundary." This is the review that discharges it. Independently reconfirm, against the delivered work AND against the earlier phases it must stay consistent with:
- **B.1** The delivered mechanism proposes, never authors — the route writes only a proposal artifact under the frontend context; it authors no brand artefact and no generated design-contract edit.
- **B.2** The design-contract remains the pivot and remains generated-only (regenerates from brand via `generate:design-contract`, never hand-edited) — the boundary is consistent with the Phase 1 freshness discipline.
- **B.3** The route's read-only stance on the sibling `.context/{brand,marketing,discovery}/` trees (established across the frontend-framework spec and unchanged through Phases 1–5) is preserved — the new write surface is strictly the frontend-context `brand-proposals/` artifact, nothing in a sibling tree.
- **B.4** Verdict: the authority boundary is reconfirmed intact (or, if not, the specific High finding that breaks it).

Keep both appendices compact (the phase has exactly one implementation task; the template sanctions fewer appendices for a smaller concern surface). Do not let either balloon into a pseudo-spine section.

## Assumption Validation Log

Confirm qfb-6-1's documentation step handled the AVL honestly: this task formalizes a mechanism rather than exercising a live fan-out, so it materially advances **none** of A1–A6 — most rows should stay `Pending` with no new evidence, and any incidental A6 (delight beyond motion + compositional boldness) evidence from a delight-touching proposal should be recorded as **partial** while staying `Pending`. An A-row flipped to `Confirmed` on this task's evidence is an over-claim (Medium); a row narrated as advanced without grounded scenario/observation citation is a drift finding (Medium). Note for the `## Recommendation` and for the full-spec review to inherit: several assumption rows (A1–A3, A5, and A6's full close) are expected to remain `Pending` at spec close because this spec authors infrastructure exercised by real design sessions downstream, not a live fan-out within the spec — flag this as an inherited-open for qfb-review-full rather than a Phase 6 defect.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` per the base template. Save the report to `.context/praxis/specs/frontend-quality-floor-and-budgets/reviews/phase-6-review.md`.
