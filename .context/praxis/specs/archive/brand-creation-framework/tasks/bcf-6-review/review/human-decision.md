# Human Decision Prompt — bcf-6-review: Phase 6

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report for Phase 6 of brand-creation-framework is at `.context/praxis/specs/brand-creation-framework/reviews/phase-6-review.md`. Read it before issuing decisions.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity.

**Findings from the review report:**

- **Critical** — [orchestrator: list critical findings, or "None"]
- **High** — [orchestrator: list high findings, or "None"]
- **Medium** — [orchestrator: list medium findings, or "None"]
- **Low** — [orchestrator: list low findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- Phase 6's three SKILL deliverables are structurally sound
- Appendix B cross-source schema parity holds across both surfaces (bcf-6-1 Bundle Schema ↔ spec.md Data Models byte-for-byte; bcf-6-3 Element 1 ↔ bcf-5-2 runner Element 3 producer-consumer contract byte-for-byte with zero underscored variants)
- Appendix C user-initiated-only discipline holds for both ad-hoc routes (bcf-6-2 and bcf-6-3 mirror the orchestrator's anti-clause; both have zero "Wait for user to explicitly approve moving forward" gate sentences; bcf-6-1 has ≥ 3 gate sentences as expected for the phase-gated synthesis route)
- Appendix A per-SKILL structural conformance holds (bcf-6-1's Five-Element Contract with Element 5 Transform-Not-Author present; bcf-6-2's Three-Element Contract; bcf-6-3's Four-Element Contract; per-route frontmatter shapes including bcf-6-1's `[target=wp]` slot and bcf-6-3's `model: opus`)
- Appendix D AC closure: AC2 / AC3 advance to 8/8 routes; AC6 / AC7 / AC8 MET; AVL A6 / A7 / A9 candidates flagged for Pending → Pending (structurally realised)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before Phase 7 dispatches against this Phase 6 work (Phase 7 runs main-thread conversational behavioural validation against all eight brand routes; any unresolved structural drift propagates into validation evidence)
- The review identified: bcf-6-1 Bundle Schema enumeration missing one or more of the nine files but not all; the DTCG v1 or Zeroheight identifier not named verbatim; voice.yaml field shapes drifted from spec.md Data Models on a sub-field; bcf-6-2's relevance heuristic too thin (no concrete idea-type → framework-id mappings); bcf-6-2's Misaligned recovery path present but mentioned only once instead of prominently; bcf-6-3's git-history retrieval method named but the fallback-handling-for-git-unavailable not specified; bcf-6-3's classification rubric (Unchanged / Cosmetically edited / Substantively changed) named but the distinguishing criteria vague

Note: "Fix all" means every severity — high, medium, and low. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant implementation task is marked as `status: failed` in `tasks/index.yaml`. Human intervention is required before the pipeline can continue.

Use when:
- **bcf-6-1 synthesise-system Element 1 bundle file enumeration is incomplete** — missing one or more of the nine required files (index.html, index.md, tokens.json, voice.yaml, rules.json, prompts/system-prompt.md, prompts/{content-type}.md, llms.txt, llms-full.txt) OR theme.json is enabled unconditionally without target=wp flag dependency. The bundle's portability discipline is broken. → BLOCK bcf-6-1.
- **bcf-6-1 voice.yaml / rules.json / tokens.json schema drift from spec.md Data Models** — missing fields / underscored variants / wrong nested shapes. AC6 is broken. → BLOCK bcf-6-1.
- **bcf-6-1 Element 5 Transform-Not-Author absent or folded into Element 1** — the Five-Element Contract collapses to Four-Element. The discipline that the route composes rather than authors is what keeps the bundle idempotent under regeneration; without Element 5, the route's contract has drifted from the spec. → BLOCK bcf-6-1.
- **bcf-6-2 check route is phase-gated** — any `### Phase` H3 sub-section in the SKILL OR any "Wait for user to explicitly approve moving forward" gate sentence. The lightweight no-phase-gates discipline is broken; the route imports workshop-route ceremony unwarrantedly. → BLOCK bcf-6-2.
- **bcf-6-2 Element 2 produces a fourth outcome beyond Aligned/Adjustable/Misaligned** OR **the Misaligned recovery path is buried in a footnote rather than the prose body**. The three-outcome contract is broken; the productive use of Misaligned (routing back to brand-framework for partial workshop rerun) is lost. → BLOCK bcf-6-2.
- **bcf-6-3 foundation-impact Element 1 cited-section comparison consumes a different schema than bcf-5-2 runner emits** — `provenance_citations` with underscore; `foundation_section` with underscore; nested entry shape divergence. The producer-consumer contract is broken; foundation-impact fails YAML parsing at runtime. The cross-source-schema-parity load-bearing surface for Phase 6 is broken. → BLOCK bcf-6-3.
- **bcf-6-3 Element 2 produces a fourth verdict beyond accept-as-is/light-edit/full-workshop-rerun** OR **assigns a verdict to uncitable artefacts** (artefacts with empty/absent provenance-citations should be listed separately with recovery recommendation, not graded). The three-verdict contract is broken. → BLOCK bcf-6-3.
- Multiple cross-source parity failures suggest the discipline failed systematically. → BLOCK the most-affected task.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address
- `BLOCK` — with a brief explanation of what must be resolved AND which task to mark as failed

---

## Decision 2: Lessons

The review report may contain lesson recommendations. Section 2 of the report covers this.

**Lesson recommendations from the review report:**

[orchestrator: list lesson recommendations from Section 2, or "No new lessons recommended"]

### Options

**APPROVE** — All proposed lesson actions are correct. The review-fix step applies them.

Use when:
- The proposed actions reflect genuine learning from Phase 6
- A proposed `cross-source-schema-parity` Validation-paragraph update with the producer-consumer pattern annotation (naming bcf-5-2 + bcf-6-3 as the canonical producer-consumer pair across the runner-emits-schema + consumer-reads-schema axis) is supported by the eighth brand-spec application and lands as a reasonable approval candidate. With eight brand-spec applications spanning init-template parity + question-corpus parity (×3) + runner session-artefact schema + retrospective bi-directional pinning + bundle schema parity + producer-consumer contract, the lesson's Validation paragraph documenting these multiple variants is approval-worthy.
- A "no new lessons recommended" outcome with rationale is correct (the three Phase 6 lessons — cross-source-schema-parity, conversational-skill-validation-discipline, conversational-vs-autonomous — held at structural-realisation level; load-bearing behavioural validation is Phase 7's scope)

**REQUEST_CHANGES** — Some proposed actions need revision. Specify which to keep, drop, or modify.

Use when:
- A proposed Validation-paragraph update needs sharpening before landing (e.g., the producer-consumer pattern annotation should explicitly note that the consumer's structural realisation is necessary-but-not-sufficient — behavioural validation at Phase 7 confirms the producer's emitted schema parses correctly at the consumer; the pattern is structurally realised at authoring time, behaviourally confirmed at validation time)
- A proposed conversational-skill-validation-discipline sub-discipline addition needs sharpening (second brand-spec application via bcf-6-1; combined with bcf-5-2 this is two-instance; codification of a sub-discipline is still defensible but the wording needs tightening)

**SKIP** — Take no action on lesson recommendations.

Use when:
- The proposed actions are speculative
- More applications are needed before codifying (e.g., conversational-skill-validation-discipline at two brand-spec applications is still narrow for a discipline update; wait for Phase 7's behavioural-validation application as the third instance and the load-bearing confirmation)

### Response Format (Decision 2)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES: {specifics}` — naming which lesson actions to keep or modify
- `SKIP` — optionally with rationale

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations. Section 3 of the report covers this.

**Template catalogue recommendations from the review report:**

[orchestrator: list template recommendations from Section 3, or "No template changes recommended"]

### Options

**APPROVE** — All proposed template actions are correct. The review-fix step applies them.

Use when:
- The proposed actions reflect genuine pattern observations from Phase 6
- A proposed `composition-diagram.md` session-skill section selection-guidance update — codifying that `skill-implementation.md` (parent template) should be chosen over `session-skill.md` for non-phase-gated routes (suggestion-driven, ad-hoc, or operation-scoped without phase gates) — is supported by the FOUR-INSTANCE precedent: bcf-5-1 (orchestrator suggestion-driven), bcf-6-2 (check lightweight no-phase-gates ad-hoc), bcf-6-3 (foundation-impact light three-phase non-gated analysis), and discovery's discovery orchestrator. Four instances is well above the typical three-instance threshold for codification.
- A proposed `cross-source-schema-parity-briefing.md` pattern update flagging the producer-consumer variant (single canonical source, consumer-side schema pinning — as seen in bcf-6-3's canonical-sources.md reading bcf-5-2 verbatim) alongside the bi-directional / multi-source variant (Phase 5 precedent) is supported by additional Phase 6 evidence.

**REQUEST_CHANGES** — Some proposed actions need revision. Specify which to keep, drop, or modify.

Use when:
- A proposed template addition does not have enough recurrence evidence
- A proposed modification to `composition-diagram.md` or `cross-source-schema-parity-briefing.md` needs sharpening before landing

**SKIP** — Take no action on template catalogue recommendations.

Use when:
- The proposed actions are speculative
- More phases are needed before codifying

### Response Format (Decision 3)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES: {specifics}` — naming which template actions to keep or modify
- `SKIP` — optionally with rationale

---

## Composite Decision

After all three decisions are recorded, the orchestrator writes the human-decision handoff with the three verdicts and routes:

- All three `APPROVE` and Decision 1 is `APPROVE` → skip review-fix step; documentation step records the clean closure.
- Decision 1 is `REQUEST_CHANGES` → review-fix step runs with the human's specified scope for code findings, plus any APPROVED lesson and template actions from Decisions 2 and 3.
- Decision 1 is `BLOCK` → review-fix step does not run; documentation step marks the relevant implementation task as `status: failed`; pipeline halts.

The composite decision is recorded in `handoffs/human-decision-result.md`. The orchestrator dispatches review-fix or documentation accordingly.
