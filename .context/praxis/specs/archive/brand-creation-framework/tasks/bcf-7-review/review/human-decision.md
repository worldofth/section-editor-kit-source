# Human Decision Prompt — bcf-7-review (Phase 7 review)

This step pauses the pipeline for human review of the Phase 7 review report. The orchestrator presents the review findings across three sequential decision points. Complete all three before the orchestrator proceeds.

Working directory: `/data/projects/wp-component-editor/`. Review report at `.context/praxis/specs/brand-creation-framework/reviews/phase-7-review.md`.

---

## Decision 1: Code Findings

The Phase 7 review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from review report's Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Phase 7-Specific BLOCK Criteria

The following conditions warrant **BLOCK** rather than REQUEST_CHANGES because they undermine the validation chain or pollute the spec's contract:

- **AVL row Confirmed without grounded rationale** — the spec's Assumption Validation Log contract requires Refined/Invalidated/Confirmed to be evidence-grounded. A Confirmed row with boilerplate Validation Method or vacuous Outcome pollutes the contract for the spec's full-spec review and any future reader.
- **SKILL fix landed without failure observation recorded** — the test-failures-never-out-of-scope discipline requires the failure-fix-rerun chain to be auditable. A fix without a recorded failure breaks the chain.
- **test-brand-fresh subject not cleaned up** — `.context/brand/subjects/test-brand-fresh/` lingering after task close pollutes the subjects/ tree for downstream reads and the cleanup discipline failed.
- **validation-evidence.md fabricates a quote** — a quoted excerpt attributed to a SKILL file that does not appear in that file. The recording cannot be trusted, and the entire three-layer cross-check chain collapses.

### Phase 7-Specific REQUEST_CHANGES Criteria

The following are remediable findings that warrant **REQUEST_CHANGES**:

- **Boilerplate AVL Validation Method entries** — the Validation Method column should cite specific scenarios and observations, not "all scenarios passed" or "confirmed by observation"
- **Refined or Invalidated outcomes lacking counterexamples** — the AVL substantiveness contract requires Refined/Invalidated outcomes to quote the SKILL's response or session-artefact prose as evidence
- **Observation checklist verdicts that gesture rather than quote evidence** — each observation should have a verdict + concrete evidence cell, not a generic "PASS" with no supporting quote
- **Non-advanced AVL rows missing explicit deferral rationale** — if A4 (or any other row) was not advanced, the Outcome column should explain why Phase 7 did not advance it
- **Missing scenarios or sub-scenarios in validation-evidence.md** — all three scenarios (and all 2A-2D sub-scenarios) must be recorded with verbatim observations
- **Recording-vs-execution drift caught in Appendix A.4** — the recorded response is inconsistent with the SKILL's prose contract (e.g., the orchestrator recorded an acknowledge-gate where the SKILL forbids them)
- **Schema-parity drift caught in spot-check** — a session artefact's YAML appendix carries five keys instead of six; the synthesise-system bundle is missing one of the nine required files; voice.yaml drifts from spec.md Data Models

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No Critical or High findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards
- The AVL is appropriately closed (terminal states or explicit deferral)
- The validation chain is intact across all three layers

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- AVL Validation Method or Outcome columns need grounding strengthened
- The validation-evidence.md needs corrections (paraphrased quotes, missing observations)
- A SKILL prose ambiguity surfaced that should be fixed before phase close

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. bcf-7-1 is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Any Critical finding per the Phase 7-specific criteria above exists
- The validation chain has collapsed (recording-vs-source mismatch unaddressable by re-recording)
- An architectural concern surfaced that requires a v2-scale fix (a follow-up spec, not a review-fix)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, all mediums; skip L1")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The Phase 7 review report contains lesson recommendations.

**Present lesson recommendations from the review report's Section 2 here:**

- [list each recommendation, or "None"]

### Phase 7-Specific Default Expectation

The **most likely Phase 7 lesson recommendation** is the **weight 3 → 4 promotion of `conversational-skill-validation-discipline`**. The lesson body explicitly names this trigger:

> "Brand-spec applications added at bcf Phase 6 review: two structural-realisation instances (bcf-5-2 runner SKILL + bcf-6-1 synthesise-system SKILL) manifest the discipline at the artefact-authoring level; Phase 7 of bcf will provide the load-bearing behavioural validation as the third application instance (after df2 Phase 6's first instance). Weight 3 → 4 promotion candidate after Phase 7 close based on three demonstrated applications across two specs."

The three application instances are:
1. **df2-6-1** — first behavioural validation application (discovery-framework-v2 Phase 6)
2. **bcf-5-2 + bcf-6-1** — structural-realisation instances (brand framework Phase 5 + Phase 6)
3. **bcf-7-1** — second behavioural validation application (brand framework Phase 7) — THIS PHASE

Evaluate whether the three applications meet the promotion bar. The criteria for weight promotion are: (a) repeated successful application across distinct task shapes; (b) the discipline is load-bearing for the deliverable's correctness; (c) violations would be visible in review findings. If the bar is met, approve the promotion. If not, modify the recommendation (e.g., approve weight promotion only after a fourth application) or skip with rationale.

### Response Format (Decision 2)

List each recommendation by identifier or short description and your verdict:

```
L1: Approve — conversational-skill-validation-discipline weight 3 → 4
L2: Skip — ... rationale
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The Phase 7 review report contains template catalogue recommendations.

**Present template catalogue recommendations from the review report's Section 3 here:**

- [list each recommendation, or "None"]

### Phase 7-Specific Default Expectation

The four-appendix pattern for behavioural-validation phases is **already captured** in `.context/praxis/templates/review/phase-review.md`'s "Worked Example: Four-Appendix Pattern for Behavioural-Validation Phases" section (codified after df2-6-review). Phase 7's bcf-7-review applied the pattern without adaptation other than scope (10 AVL rows vs 6 in df2-6-review). **No new template patterns are likely to surface from Phase 7** because:

- The Conversational-vs-Autonomous generator departure is captured in `generator/general.md` precedent (df2-6-1)
- The Phase Behavioural-S evaluator extension is captured in `evaluator/prompt-markdown-only.md` precedent (df2-6-1)
- The four-appendix pattern is canonical in `review/phase-review.md`
- The two-static-context-file scaffolding is captured in `generator/skill-implementation.md`

If a template catalogue recommendation does surface, it is likely a refinement (e.g., updating phase-review.md's worked example to include bcf-7-review as the second instance demonstrating 10-AVL-row scale; updating evaluator/prompt-markdown-only.md's Phase Behavioural-S worked example to include bcf-7-1).

### Response Format (Decision 3)

List each recommendation by identifier or short description and your verdict:

```
T1: Approve — update phase-review.md worked example to name bcf-7-review at 10-row AVL scale
T2: Skip — ...
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits (weight bump, summary rewrite, etc.)
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates (worked-example additions)

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

---

## Closure-Phase Sidebar — Does Not Apply

The closure-phase Live-Regression Closure Verification sidebar in the base human-decision template does NOT apply to bcf-7-review. bcf-7-1 is **main-thread conversational SKILL behavioural validation**, NOT a live-site post reproduction with DO-NOT-REVERT markers. The `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4) does NOT invert here — agent-browser is not the correct tool for conversational SKILL validation; main-thread execution of the SKILLs IS the validation per `conversational-skill-validation-discipline`.

No deferred live verification exists; no closure-phase resolution is needed before Decision 1.
