# Human Decision Result — mf-4-review (Phase 4 review)

Recorded from live dialogue in the orchestrator's main conversation thread, 2026-07-21.

## Decision 1: Code Findings

**Verdict: REQUEST_CHANGES — fix all (L1, L2, L3, L4).**

Human response (verbatim): `code: fix all`

Per the base template's semantics, "fix all" means every severity including Low. There are no Critical/High/Medium findings, so review-fix scope is exactly the four Low findings:

- **L1** — Pin the numeric-suffix "latest version" sort in the orchestrator's completeness model (`.frameworks/marketing/routes/marketing/SKILL.md:151`) to match the runner's Element 1 rule (add "compared numerically on `{n}`" phrasing, mirroring the runner's sort statement).
- **L2** — State an instance-id vocabulary constraint (lowercase kebab; no embedded `--`; must not match `-v\d+$` shape) as a one-sentence addition to the runner's argument contract (the id-authoring surface, `.frameworks/marketing/routes/marketing-framework/SKILL.md` step 7 area), referenced from the orchestrator's parse rule.
- **L3** — Give the runner's unknown-framework refusal (Context Loading step 6) the standard refusal contract: either lift it into the Pre-init Refusal set or append the "No session artefact was written." closing assertion so the contract is applied uniformly across all refusal-shaped exits.
- **L4** — Rephrase the runner's gate-posture citation of `.context/marketing/frameworks/conversion-hub.md` ("the live" file) to avoid naming a pre-`init`-absent absolute path — e.g. "verified against the `conversion-hub` definition's Consumes section".

L1 and L2 are one shared-grammar wave touching both SKILLs together where the grammar is shared; keep the wording byte-consistent across both surfaces.

**A1 ratification: ratified — `A1 → Confirmed`.**

Human response (verbatim): `confirm` (given in reply to the orchestrator's explicit A1 ratification request quoting Appendix C's disposition recommendation and evidence summary verbatim). This is an explicit ratification of the reviewer's recommended disposition, not an inference from the Decision 1 verdict. No override; no rationale required.

AVL row guidance for the documentation step: write A1 → Confirmed into spec.md's Assumption Validation Log with this review (phase-4-review, Appendix C) as the validation event — two-surface grammar walk + four seam tests; the sole recorded awkwardness attributed to the A5 source layer, not the A1 grammar. A5 remains Pending; Phase 4's A5 evidence is non-binding and carries to Phase 8.

## Decision 2: Lessons

Human response (verbatim): `lessons: approve`

The report made **no lesson recommendations** (no new lessons, no weight adjustments, no rewrites/deprecations/merges). No lesson recommendations — proceeding. Nothing routes to review-fix from this decision.

## Decision 3: Template Catalogue

Human response (verbatim): `templates: approve`

- **T1: Approve — apply as written.** In `.context/praxis/templates/evaluator/prompt-markdown-only.md` (and any spec-local adaptation inheriting the grammar parity-grep list), swap the bare `{framework-id}--{instance-id}-v{n}.md` parity-grep for the bracketed `{framework-id}[--{instance-id}]-v{n}.md` form (or a form-agnostic substring such as `-instance-id}-v`).
- **T2: Approve — apply as written.** In `.context/praxis/templates/generator/session-skill.md` and `.context/praxis/templates/generator/skill-implementation.md`, add a one-line authoring warning that natural routing prose ("switch framework", "switch to a different framework") collides with the `switch.*framework` zero-branching audit pattern; steer authors to "move/change" vocabulary from the start.

## Standing-note confirmation

The human was shown, and did not contest, the review's disposition of the standing mf-2-review L1 coordination note (conversion-hub no-hard-gate): **CLOSED** against the runner's per-entry gate-posture prose. Not re-carried into Phase 5.

## Routing

All approved items feed ONE review-fix dispatch:
1. Code: fix L1 + L2 (shared-grammar wave across both SKILLs), L3 (refusal-contract uniformity), L4 (cosmetic path rephrasing).
2. Lessons: none.
3. Templates: implement T1 and T2 as written.

The ratified A1 disposition routes to the DOCUMENTATION step (spec.md AVL row A1), not to review-fix.

Review-fix must honour this scoping verbatim and must not re-ask.
