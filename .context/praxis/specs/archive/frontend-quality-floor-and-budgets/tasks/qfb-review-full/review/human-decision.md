# Human Decision — qfb-review-full (Full-spec review)

This step pauses the pipeline for human review of the closure full-spec review. It runs in the **main conversation thread**, not a subagent — the orchestrator reads `handoffs/review-result.md` (the full-spec review report at `reviews/full-spec-review.md`), presents the findings across three sequential decision points, and records the human's responses. This prompt **adapts** `.context/praxis/templates/review/human-decision.md` — follow its three-gate structure and response formats verbatim; the notes below are the qfb-closure bindings.

Complete all three decisions before the orchestrator routes.

---

## Decision 1: Code Findings

Present Section 1's findings grouped by severity (Critical / High / Medium / Low). Because this is a closure review with five Phase-999-specific appendices, surface the appendix verdicts alongside the findings, with provenance:

- **Appendix A — Dual-Write Retroactive Sweep**: all six `reviews/phase-{1..6}-review.md` present? (expected PASS).
- **Appendix B — Framework/Script Schema Self-Consistency**: the four-source `budget-profile` pin-parity, the design-contract generate<->check<->freshness pipeline, the floor/motion/pre-read wiring, and the `brand-proposal.md`<->SKILL mirror.
- **Appendix C — Acceptance-Criteria Closure Re-Affirmation**: present the AC table verdicts verbatim even when all MET; distinguish ACs proven now by shipped-and-tested infrastructure from ACs whose full behavioural proof is deferred to a live design-session fan-out.
- **Appendix D — Cross-Spec Portability Residue**: zero stratum-1/2 leaks inside `.frameworks/frontend/` (with the infra-driving-route carve-out for agent-browser/playground/design:dev); the node `scripts/` and generated `design-contract.md` are project-bound-by-design, not portable surface.
- **Appendix E — AVL Closure Disposition**: present verbatim — **A4 Confirmed; A1/A2/A3/A5/A6 remain Pending by design**. Frame the five Pending rows as the EXPECTED, CORRECT closure outcome — this spec authored infrastructure exercised by downstream real design-session fan-outs, so those rows carry only partial/illustrative evidence and are deferred to the first lived multi-variant descent per the spec's Review Triggers. This is NOT a REQUEST_CHANGES trigger. A closure record that silently flipped any of A1/A2/A3/A5/A6 to Confirmed WOULD be a finding — that inversion, not the Pending status, is what to watch for.

Also surface the **diagram-flip warrant**: whether the review found `architecture/frontend-quality-floor-flow.md` accurate enough to flip `prescriptive -> implemented` (the documentation step performs the flip on an APPROVE + accurate-diagram warrant; if the review found it inaccurate, the flip is withheld pending a review-fix). And call out the **green-gate closure evidence** (type-check / lint / test / build at HEAD) and the **deviation-budget overrun** process observation (current_count 10 vs expected 3-4) so the human can weigh whether any budget-counted deviation was actually silent scope drift.

**Closure-Phase Sidebar (Live-Regression Closure Verification): NOT APPLICABLE.** The base human-decision template carries a closure-phase sidebar for specs containing live-site reproduction work (named posts with DO-NOT-REVERT markers, agent-browser against the live docker site as the browser-gate). This spec has NO such work — its browser-gate was `agent-browser` against throwaway playground fixtures, not live-site posts. Mark the sidebar NOT APPLICABLE explicitly so the closure audit trail records the decision rather than leaving an unresolved deferral.

Respond with `APPROVE`, `REQUEST_CHANGES` (optionally scoping which findings), or `BLOCK`. "Fix all" means every severity — high, medium, and low.

---

## Decision 2: Lessons

Present Section 2's lesson recommendations (or "None"). This spec is the framework's first executable-script surface and its first cross-framework (frontend->brand) contract, and it heavily exercised `schema-generation-invariant`, `cross-source-schema-parity`, `subprocess-injection-via-args-array`, `conversational-skill-validation-discipline`, `handoff-runtime-read`, and `test-failures-never-out-of-scope` across phases — the review may recommend a weight adjustment, a summary sharpening, or a new lesson candidate (e.g. on the borrow-and-flatten detector pattern, the determinism-envelope segregation discipline, or the frontend->brand propose-never-author contract). For each recommendation, respond `Approve` / `Modify` / `Skip`. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present Section 3's template catalogue recommendations (or "None"). Candidates the closure view may surface: whether the generator+freshness-test triad (cloned twice now — tokens and design-contract) warrants a first-class catalogue pattern; whether the `brand-proposal.md` cross-framework proposal shape is a reusable artefact class; and any customisation that recurred across 3+ tasks in this spec (from the Manifest Summary / Customisation Frequency analysis) that should be folded into a base template. For each recommendation, respond `Approve` / `Modify` / `Skip`. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 `REQUEST_CHANGES`/`BLOCK` -> review-fix (code remediation); `APPROVE` -> straight to documentation. Decision 2/3 `Approve`/`Modify` entries -> review-fix applies the lesson-index and template-catalogue edits inline (these happen even on the APPROVE code path). All three decisions feed a single review-fix step; "fix all" in any decision means every item in that category. On `BLOCK`, the documentation step marks the most relevant task `failed` and records the blocked state, and the diagram flip and the advance of `next_task` to `qfb-final` are withheld. On `APPROVE` (or successful REQUEST_CHANGES remediation), the documentation step advances `current_phase` 6 -> 999, sets `next_task` -> `qfb-final`, and — on an accurate-diagram warrant — performs the `prescriptive -> implemented` flip.
