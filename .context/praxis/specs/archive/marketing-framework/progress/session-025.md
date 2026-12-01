# Session 025 — mf-6-review: Phase 6 review documentation

**Task**: mf-6-review  
**Type**: review  
**Status**: passed  
**Date**: 2026-07-22  

## Summary

Phase 6 review closed with REQUEST_CHANGES after the review-fix step landed L1 (a cosmetic routes.md catalogue-consistency reconciliation). The remediation verified clean: the routes.md trigger phrases for `synthesise-plan` and `check` were reconciled against their SKILL `description` runtime surface, two open coordination notes were closed, and three template recommendations (T1, T2, T3) were applied to the evaluator and generator templates. All three cycle routes (`new-cycle`, `synthesise-plan`, `check`) pass every load-bearing audit independently re-run. The Decisions seam closed successfully, exercising mf-5-review's "reasoned, not exercised" verdict that the `new-cycle` consumer would inherit. The phase boundary advances to Phase 7.

## Review Findings

The phase produced no Critical, High, or Medium findings, and no changes to the Assumption Validation Log.

**L1 (Low)** — `routes.md` catalogue trigger phrases drift from two SKILL frontmatter descriptions. The `synthesise-plan` route listed 5 trigger phrases in `routes.md:51` while its SKILL `description` (synthesise-plan/SKILL.md:3) contained 6; the `check` route listed 6 phrases in `routes.md:57` while its SKILL `description` (check/SKILL.md:3) contained 8; the `new-cycle` route matched byte-for-byte. Purely cosmetic — the dispatch skill matches against the SKILL `description` (the runtime surface), so all routes dispatch correctly; this is documentation-consistency only, not a schema-parity finding. Coordination notes mf-6-2 and mf-6-3 documented the trigger-phrase drift concern and a secondary anti-grep gotcha, both routed as low-priority and addressed by review-fix.

**Resolution**: Review-fix landed L1 as a single-wave reconciliation, reconciling both `routes.md` catalogue entries to match their SKILL `description` surface (synthesise-plan → 6 phrases in SKILL order; check → 8 phrases in SKILL order). The `new-cycle` entry already matched byte-for-byte and was left untouched. Route SKILL bodies were NOT modified (trigger phrases are not a governed schema surface; the catalogue's drift was documentation only).

## Human Decisions

From the human-decision handoff (2026-07-22):

**Decision 1: Code Findings** — REQUEST_CHANGES [L1], reconcile the two drifting `routes.md` catalogue entries against their SKILL `description` runtime surface. Coordination notes mf-6-2 (routes.md trigger-phrase drift) and mf-6-3 (literal-negation anti-grep gotcha): flip both open mirror tokens to `(closed: phase-6-review)` — mf-6-2 paired with the L1 fix, mf-6-3 as a no-code-change closure (deliverable already clean; concern carried to template recommendation T3).

**Decision 2: Lessons** — No lesson recommendations; the review recommended no new lessons and no weight change to `cross-source-schema-parity` (weight 5, applied effectively in mf-6-1 and mf-6-2). Human disposition: approve (no lesson changes).

**Decision 3: Template Catalogue** — Approve all three Section 3 recommendations.
- T1 (medium): Evaluator prompt — compose expected-failure Bash probes (`ls .context/marketing/`) standalone, not `&&`-chained.
- T2 (medium): Evaluator no-gate check — mandate `-i` on the literal gate-phrase grep (case-insensitive).
- T3 (low): Generator skill-implementation guidance — describe anti-grep targets indirectly; never quote forbidden words inside a negation sentence.

**AVL**: No AVL movement recommended by the review. A6 remains Pending (authoring ≠ exercising); closure deferred to Phase 8 scenario (e) + SEK's first cycle. A1 stays Confirmed.

## Remediation Applied

**Code fixes:**

The review-fix step landing L1 (single-wave remediation on the Phase 6 catalogue surface):

- **routes.md:51** (`synthesise-plan`) — Reconciled from 5 phrases in `routes.md` to 6 phrases matching SKILL `description` order and inventory exactly.
- **routes.md:57** (`check`) — Reconciled from 6 phrases in `routes.md` to 8 phrases matching SKILL `description` order and inventory exactly.
- **routes.md:45** (`new-cycle`, control) — Already byte-identical to SKILL `description`; left untouched.

Route SKILL bodies (`new-cycle/SKILL.md`, `synthesise-plan/SKILL.md`, `check/SKILL.md`) were not modified — the three routes' delivery surfaces (gate counts, refusal inventory, producer-consumer seam contracts) remain unchanged.

**Coordination note closure:**

- **mf-6-2** — `progress/session-022.md:54` flipped from `(open)` to `(closed: phase-6-review)` with disposition (L1 fix paired with this note). Mirror flip: `tasks/mf-6-2/handoffs/documentation-result-1.md:70` also updated.
- **mf-6-3** — `progress/session-023.md:23` flipped from `(open)` to `(closed: phase-6-review)` with disposition (no-code-change closure; deliverable already clean, concern carried into T3). Mirror flip: `tasks/mf-6-3/handoffs/documentation-result-1.md:32` also updated.

Post-flip sweep: **0** live `COORDINATION-NOTE (open): [mf-6...` tokens remain across `progress/` + `tasks/`. All Phase 6 coordination notes are now dispositioned.

**Template catalogue:**

- **T1** — Evaluator prompt: new `### Expected-Failure Probes Must Be Standalone, Never &&-Chained` subsection added to `.context/praxis/templates/evaluator/prompt-markdown-only.md` under Phase S. Directs that an absence probe (e.g. `ls .context/marketing/`, expected non-zero exit) be composed standalone, never `&&`-chained ahead of subsequent checks (the correctly-failing probe short-circuits and silently swallows the rest of the chain). Names the mf-6-2 + mf-6-3 origin.

- **T2** — Evaluator no-gate check: amended the Two-pattern check in `.context/praxis/templates/evaluator/prompt-markdown-only.md` so the positive-half literal grep MUST be case-insensitive (`rg -i` / `rg -Fi`), because a deliverable may lowercase the gate phrase inside its negation prose and a capital-`W` `rg -F` under-counts into a false "zero gates" reading. Directs task-authored prompts to mandate `-i` explicitly; names the mf-6-3 origin.

- **T3** — Generator skill-implementation guidance: extended the existing "Negative-assertion-grep collision" reminder in `.context/praxis/templates/generator/skill-implementation.md` with a donor-vocabulary-rename resolution bullet (describe the retired verdict/status vocabulary indirectly, never quote the forbidden words verbatim inside the negation sentence) + added the mf-6-3 origin to the detection paragraph. Companion pointer added in `generator/session-skill.md`'s "What This Route Does NOT Do" section. Closing cross-reference added in the evaluator template's Negation-Prose Disambiguation section (authoring-end prevention; evaluator rubric is the backstop).

**Validation of fixes:**

All gate-contract (0/3/0), refusal-closing-sentence, anti-grep, producer-consumer seam, and coordination-note sweeps re-passed post-fix. No escalation triggered (no Phase 4 orchestrator or Phase 5 route changes required). Review-fix confirmed no re-review was necessary; the fix was a contained catalogue reconciliation with all delivery surfaces re-verified. Trigger-phrase reconciliation verified via byte-check and set-equal matching on extracted phrase sets. Portability grep on `.frameworks/marketing/routes.md` returned 0 hits (no donorship vocabulary remained). Scope containment confirmed the three route SKILL bodies are absent from the diff.

## Human-Decision Outcomes

- **L1**: Fixed (routes.md reconciliation).
- **Coordination notes**: Both mf-6-2 and mf-6-3 closed.
- **Lessons**: No changes; `cross-source-schema-parity` (weight 5) remains at current weight and scope.
- **Templates**: T1, T2, T3 approved and applied.
- **AVL**: No AVL row moved (expected outcome — A6 accumulates evidence for Phase 8 closure, A1 stays Confirmed).

## Deferrals

None. L1 was the sole code finding. Review-fix landed all planned remediation in a single wave.

## Follow-On Tasks

None. The phase completed cleanly with no follow-on sub-phases or downstream task creations.

## Lessons Applied

No lessons were applied by review-fix (Decision 2 recommended no changes). The prescribed lesson `cross-source-schema-parity` (weight 5) remains at its current weight and scope, confirmed effective for the third phase in a row (mf-6-1, mf-6-2, mf-6-review).

## Validation

The review's independent verification surface (grep-and-reconcile appendices) was re-run post-fix:

- Gate-contract: `new-cycle` 0 gates ✓, `synthesise-plan` exactly 3 (two "then proceed to Phase N" + one standalone close) ✓, `check` 0 live gates (3 case-insensitive hits all negation-prose) ✓
- Refusal-inventory: All three routes carry closing sentences ✓
- Anti-grep (underscored, donor-residue, portability, SIT-input, brand-vocabulary): All return 0 hits across all three routes ✓
- Producer-consumer seam walk (Appendix B): All seams reconcile cleanly across both surfaces ✓
- Ratified decisions (Appendix C item 4): All three routes carry ratified decisions cleanly (pointer-plus-surface pre-seed, sessions-required/syntheses-enrichment, verdict-vocabulary rename) ✓
- Coordination-note sweep: Both mf-6-2 and mf-6-3 markers now `(closed: phase-6-review)`; no open-note tokens emitted ✓
- Trigger-phrase reconciliation: Extracted quoted phrases from `routes.md:51`/`:57`, diffed against SKILL `description` phrase sets — `synthesise-plan: MATCH (set-equal)`, `check: MATCH (set-equal)`, `new-cycle: MATCH (set-equal)` ✓

## Phase 6 Boundary Specifics

**Decisions seam verdict (producer-consumer, quoted verbatim from review report):**

The Decisions seam resolved the "reasoned, not exercised" verdict mf-5-review carried: "the line grammar `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}` is byte-identical across `new-cycle:152`, `review:158`/`:190`, and init File 12 (`:738`). Consumer logic reads only surfaces the producer writes (quarterly-tier `## Decisions` only, non-empty `completed:` filter, no assumed ordering). **Seam: exercised — clean.** This closes the producer-consumer contract originally "reasoned, not exercised" at Phase 5; Phase 7's `category-retrospective` and Phase 8's scenario (e) now have the full state machinery in place for first-cycle operation.

**A6 evidence (non-binding, Phase 8 closure):**

A6 carries its strongest structural evidence yet: the cycle-scoped writer (`new-cycle` creates the cycle skeleton and decision pre-seed), the first cycle-scoped synthesis consumer (`synthesise-plan` derives the plan.md from sessions within a cycle), and deliberately cycle-agnostic check notes (`check` does not assume cycle context). The granularity cut held cleanly across all three routes. However, authoring is not exercising — the routes are authored and tested; their integration into SEK's first live cycle is the acceptance test. A6 remains Pending; closure deferred to Phase 8 scenario (e) + SEK's first cycle, where the cycle machinery will be exercised end-to-end.

**A1 evidence (confirmation):**

A1 stays Confirmed (consumed unremarkably). The instance grammar continues to parse cleanly across both the orchestrator's completeness model and the runner's argument contract / globs / filename surfaces.

**Coordination Notes:**

Two coordination notes carried forward from mf-6-2 and mf-6-3, both now closed:
- `[mf-6-2] .frameworks/marketing/routes.md, lines 51 and 57 — trigger-phrase drift from two SKILL descriptions (synthesise-plan and check)` — Routed to review-fix as L1, fixed, `(closed: phase-6-review)`.
- `[mf-6-3] .frameworks/marketing/routes/check/SKILL.md — anti-grep gotcha: literal negation prose with capital-W rg -F under-counts lowercase quoted phrases` — Routed to review-fix as a no-code-change closure (deliverable already clean; concern carried to T2 + T3), `(closed: phase-6-review)`.

## Phase Status

**Phase 6 review: PASSED**

The phase produced no Critical, High, or Medium findings. L1 was identified as a coordination-note escalation (documentation-consistency reconciliation), remediated by reconciling the routes.md catalogue entries, and verified clean. The Decisions seam closed successfully (Phase 5's "reasoned, not exercised" verdict now exercised by Phase 6's full delivery). All three byte-level producer-consumer seams reconcile. A6 carries strongest evidence yet but remains Pending for Phase 8 closure. Template recommendations T1, T2, T3 applied. Current phase advances to 7; next task is mf-7-1.
