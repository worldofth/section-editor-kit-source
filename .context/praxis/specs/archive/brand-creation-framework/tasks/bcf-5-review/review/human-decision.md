# Human Decision Prompt — bcf-5-review: Phase 5

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The review report for Phase 5 of brand-creation-framework is at `.context/praxis/specs/brand-creation-framework/reviews/phase-5-review.md`. Read it before issuing decisions.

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
- Phase 5's four SKILL deliverables are structurally sound
- Appendix C NO-category-conditional-branching audit returns 0 hits on all three rg commands (the cornerstone discipline is runtime-asserted clean — bcf-5-2's body contains no `if category` / `category ==` / `switch.*category`)
- Appendix B cross-source schema parity holds across all three surfaces (bcf-5-2 Element 3 ↔ bcf-1-3 File 2 six keys byte-for-byte; bcf-5-3 Element 3 ↔ bcf-1-3 File 3 five sections byte-for-byte; bcf-5-4 Element 3 ↔ bcf-1-3 File 5/6/7 mutation schemas + the provenance marker substring `deliberate corpus work by user via review-questions` verbatim across seven shapes)
- Appendix D brand-extension discipline landed per SKILL (orchestrator's three extensions; runner's three extensions + Future-direction H2; retrospective's two extensions + three-category notes; review-questions' NO-subject-scope discipline holds at argument-shape + Boundaries + What-Route-NOT-Do)
- Appendix E AC closure: AC1 / AC4 / AC5 / AC11 MET; AC2 advances to 5/8; AC3 MET for the 5 routes; AVL A2 / A10 / A3 candidates flagged for Pending → Pending (structurally realised)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before Phase 6 dispatches against this Phase 5 work (Phase 6 authors `synthesise-system` + `check` + `foundation-impact` — all three consume artefacts produced by Phase 5's SKILLs; any unresolved structural drift propagates downstream)
- The review identified pin-sentence absence (Element 3 lacks the "any drift is a finding" anchor against the canonical source); brand-extension prose drift (e.g., orchestrator's multi-directory content-surface excerpt collapses to sessions-only); Logic-Treatment Option A prompt missing or weak; provenance-citations capture missing or weak; visual-artefact authoring permission absent for one of Visual/System; retrospective's Per-Category Facilitator Notes are generic without brand-specific category-flavoured framings; review-questions Per-Operation Facilitator Notes are generic; Future-direction H2 absent from bcf-5-2

Note: "Fix all" means every severity — high, medium, and low. Do not skip low-severity findings unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant implementation task is marked as `status: failed` in `tasks/index.yaml`. Human intervention is required before the pipeline can continue.

Use when:
- **Category-conditional branching detected in bcf-5-2 SKILL body** (Appendix C any-hit on `rg "if category"` / `rg "category =="` / `rg "switch.*category"`). The cornerstone discipline anchored on the discovery v1→v2 collapse lesson is broken. → BLOCK bcf-5-2.
- **Session-artefact schema drift from bcf-1-3 File 2** in bcf-5-2 Element 3 (missing key / extra key / underscored variant / nested subfield shape drift). The cross-source-schema-parity load-bearing surface is broken; every downstream consumer reads a divergent shape. → BLOCK bcf-5-2.
- **Missing logic-treatment-tags or provenance-citations capture** in bcf-5-2 Phase 3. The two brand-specific extensions are load-bearing for AC5 and for the foundation-impact route (Phase 6); their absence breaks both. → BLOCK bcf-5-2.
- **bcf-5-3 Element 3 collapses to discovery's three-section synthesis** (only Tensions held / Cross-session patterns / Session citations, omitting Weight-promotion candidates + Emerging questions). The corpus-mutation propagation surface (retrospective → review-questions) is broken. → BLOCK bcf-5-3.
- **bcf-5-4 argument-hint contamination with [subject-id] slot** OR **positive-scope subject-path reference**. The NO-subject-scope discipline is the route's defining difference; contamination is a scope violation. → BLOCK bcf-5-4.
- **bcf-5-1 orchestrator content-surface excerpt does not span four directories** (collapses to sessions-only matching discovery's vanilla shape). The multi-directory content-surface is one of three documented orchestrator brand-extensions; its absence means brand-specific ad-hoc artefacts (`check/`, `foundation-impact/`) never surface in the orchestrator's state summary. → BLOCK bcf-5-1.
- **Provenance marker substring contamination** between bcf-5-3 retrospective (which carries `retrospective session for subject {subject-id}, category {category}`) and bcf-5-4 review-questions (which carries `deliberate corpus work by user via review-questions`). The two markers must distinguish to support future retrospective audits. → BLOCK bcf-5-3 or bcf-5-4 per the contamination direction.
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
- The proposed actions reflect genuine learning from Phase 5
- A "no new lessons recommended" outcome with rationale is correct (Phase 5's lesson application was clean across the three prescribed lessons; the conversational-skill-validation-discipline lesson — first application via bcf-5-2 — held at structural-realisation level pending Phase 7 behavioural validation; the cross-source-schema-parity lesson now has six brand-spec applications spanning four distinct shape axes, supporting a Validation-paragraph update naming the six-axis brand-spec pattern as a reasonable approval candidate; the conversational-vs-autonomous lesson reinforced across all four SKILLs with no new findings)

**REQUEST_CHANGES** — Some proposed actions need revision. Specify which to keep, drop, or modify.

Use when:
- A proposed cross-source-schema-parity Validation-paragraph update with the six-axis brand-spec pattern annotation needs sharpening (e.g., the annotation should explicitly call out the bi-directional pinning variant from bcf-5-3 — read-from-one-source + mirror-another + mutate-three — as distinct from the unidirectional pinning of the prior four applications)
- A proposed conversational-skill-validation-discipline sub-discipline addition is supported by bcf-5-2's first brand-spec application but the proposed wording needs sharpening before landing (defer to a second application)

**SKIP** — Take no action on lesson recommendations.

Use when:
- The proposed actions are speculative
- More applications are needed before codifying (e.g., conversational-skill-validation-discipline at one brand-spec application is too narrow for a discipline update; wait for Phase 7's behavioural-validation application as the second instance)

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
- The proposed actions reflect genuine pattern observations from Phase 5
- A "no template changes recommended" outcome with rationale is correct
- The proposed `composition-diagram.md` session-skill section selection-guidance update — codifying that `skill-implementation.md` (parent template) should be chosen over `session-skill.md` for non-phased suggestion-driven SKILLs — is supported by bcf-5-1's clean application (one brand-spec instance plus discovery's discovery-orchestrator instance = two-instance precedent) and lands as a reasonable approval candidate
- The proposed `cross-source-schema-parity-briefing.md` static-context pattern update — codifying the bi-directional / multi-source variant from bcf-5-3's `canonical-sources.md` (read-one-source + mirror-another + mutate-three) — is supported by one brand-spec application; a second instance is needed for full codification but flagging the variant in the existing pattern is approval-worthy

**REQUEST_CHANGES** — Some proposed actions need revision. Specify which to keep, drop, or modify.

Use when:
- A proposed template addition does not have enough recurrence evidence (the bi-directional pinning variant has one brand-spec application; the selection-guidance update for skill-implementation.md vs session-skill.md has two precedents — both meet the lower bar for flagging but not the higher bar for adding new templates)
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
