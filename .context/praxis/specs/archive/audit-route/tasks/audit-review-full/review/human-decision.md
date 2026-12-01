# Human Decision Prompt — audit-review-full

This step pauses the pipeline for human review. The orchestrator presents the full-spec review report's findings across three sequential decision points (per `templates/review/human-decision.md`). The three decision gates correspond to the report's three-section spine; the appendix's eight dimensions feed back into the spine by severity.

The orchestrator runs this step in the main conversation thread (no subagent), reads the prompt below, presents the findings inline, walks through the three gates with the human, and writes the handoff artifact at `handoffs/human-decision-result-{N}.md` based on the human's responses.

**IMPORTANT — scope of auto-accept directives**: this review pipeline's three human-decision gates (Decision 1 / 2 / 3 below) run **normally with the human in the loop**. The auto-accept directives configured in `review/prompt.md` apply ONLY to the audit route's TWO internal gates (Phase 2 step2-decision and Phase 7 synthesis-review) dispatched inside the D8 subagent. Do not confuse the two scopes — this step is interactive human dialogue.

---

## Decision 1: Code Findings

The full-spec review report contains code findings organised by severity (Critical, High, Medium, Low) with the standard base-template subsections (End-to-End Data Flow Analysis, Cross-Phase Consistency, Completeness Check, Component Boundary Analysis, Previous Review Integration, Spec Fidelity, Process Observations) plus the eight appendix dimensions:

- **D1 — Acceptance Criteria coverage** (per-criterion verdict against spec.md's ~10 criteria)
- **D2 — Assumption Validation Log final-status sweep** (A1–A10 closure proposals, especially A9)
- **D3 — Cumulative artefact inventory verification** (~28 shipped artefacts)
- **D4 — Reality-test outputs preservation** (2026-05-12-1/ and 2026-05-12-2/ folder integrity)
- **D5 — Three-section spine portability of audit overview** (overview.md parse-check)
- **D6 — Read-only-on-source invariant verification** (git history inspection)
- **D7 — Predecessor-deviations review** (5 deviations across audit-3-3 and audit-5-3)
- **D8 — Audit Route Closure-Time Reality-Test** (subagent dispatch outcome — LOAD-BEARING)

Review the report's findings. Then respond with one of three options:

- **APPROVE** — all findings acceptable as-is. Proceed to Decision 2.
- **REQUEST_CHANGES** — one or more findings need remediation. Identify which ones and indicate scope. Inline fix is the expected scope; new task scaffolding (Phase 999.5 carve-out) is FORBIDDEN per project-memory.
- **BLOCK** — spec cannot close in its current state. Reserve for the case where D8's subagent reality-test failed (route broken at closure), mechanical verification at HEAD fails, or D3 reveals a Critical missing-artefact gap.

### Specific framing for the LOAD-BEARING D8 verdict

D8 is the binding closure-time-reality-test step. The subagent dispatched the audit route against a focused scope and reported back. Possible outcomes:

- **D8 clean run** — focused-scope audit completed all nine phases, produced a well-formed audit folder under `.context/praxis/audit/{today}-{n}/`, gates auto-accepted as directed, overview.md has three-section spine intact. Closure verdict: APPROVE-eligible (combined with D1–D7 findings).
- **D8 phase failure** — subagent hit a route-mechanic error mid-pipeline (e.g., missing template, malformed handoff, undefined behaviour at a phase boundary). Closure verdict: typically BLOCK; the route is not closeable in its current state and a successor spec is needed for remediation. If the failure is trivially inline-fixable (e.g., a typo in a prompt template), REQUEST_CHANGES with explicit scope is acceptable.
- **D8 anomaly** — run completed but with anomalies (e.g., subagent reported wall-clock substantially over Phase 5's baseline; gate-file integrity check found rationale text missing; overview spine drifted). Closure verdict: REQUEST_CHANGES with targeted scope, or APPROVE-with-deferral-to-post-v1 review if the anomaly is non-blocking.

Your verdict on D8 governs the closure path. If D8 failed, default to BLOCK unless the fix is trivially inline-applicable.

### Specific framing for the A9 closure (D2)

A9 (Audit's lesson-candidates reach a high enough quality bar to promote into lessons corpus) is the only Pending row in the Assumption Validation Log. The review's D2 should have proposed one of three closures:

- **(a) Keep as Pending with explicit Carried-forward-to-post-v1 annotation** — the Outcome column updated to "Carried forward: validation requires multi-run experience the v1 ship doesn't have. Re-evaluate at /review-spec after 1–2 real audits." Inline-fixable by review-fix.
- **(b) Close as Refined-with-deferred-validation** — synthetic-lesson-candidates-section shape Confirmed (the 2026-05-12-2 overview.md contains a Section 2 with lesson-candidates content); semantic quality unverified at closure. Inline-fixable by review-fix.
- **(c) Close as Confirmed** — only if the 2026-05-12-2 overview's lesson-candidates section clearly meets the lessons-quality bar (subjective judgement; check what the section actually contains before approving (c)). Inline-fixable by review-fix.

Your verdict on A9 must be recorded explicitly. The review-fix step honours your choice verbatim.

### Specific scope choices for REQUEST_CHANGES

If you choose REQUEST_CHANGES, the orchestrator dispatches the review-fix step. Indicate:

- Which findings are approved for inline remediation (review-fix executes them — A9 closure, follow-up.md authoring, lesson detail file edits, template catalogue file edits)
- Which findings are explicitly deferred (defer to where? Carry-forward to post-v1 review-spec? Capture in follow-up.md?)

For the **A1–A10 final-status sweep** (D2) specifically, walk each row whose status review proposed to change as a per-row verdict. This is structurally distinct from the C/H/M/L code-findings list because each A-row is its own independent decision. Use this template:

```
A1: Skip (already Confirmed; no change proposed)
A2: Skip (already Confirmed; no change proposed)
A3: Skip (already Confirmed; no change proposed)
A4: Skip (already Refined with Outcome appended at Phase 6 review-fix; no change proposed)
A5: Skip (already Confirmed; no change proposed)
A6: Skip (already Confirmed; no change proposed)
A7: Skip (already Confirmed; no change proposed)
A8: Skip (already Confirmed; no change proposed)
A9: [Approve as proposed | Modify (specify new status / Validated-When / Validation-Method / Outcome) | Skip (leave at bare Pending — NOT recommended)]
A10: Skip (already Confirmed; no change proposed)
```

Rows that the review's D2 did not propose changing (A1, A2, A3, A4, A5, A6, A7, A8, A10) can be skipped silently with no per-row entry. Only A9 requires an explicit verdict.

The review-fix step honours the recorded per-row decisions verbatim; it will NOT re-ask the human.

**MUST NOT scaffold a Phase 999.5 carve-out**. Project-memory codifies this prohibition. Any architectural questions surface as either a follow-up.md note OR a flag-for-human to invoke create-spec for a successor spec — never autonomous task scaffolding.

**MUST NOT autonomously invoke create-spec for a successor spec**. Conversational Task Delegation rule (project-memory). If the review surfaces work that warrants a successor spec, flag via the BLOCK recommendation or include the proposed successor-spec scope in this handoff for the human to invoke create-spec manually.

---

## Decision 2: Lesson Recommendations

The audit-route spec was relatively light on lesson capture (no new lessons authored during the spec; existing lessons were applied — `cross-source-schema-parity`, `cross-category-schema-parity-via-predecessor-read` weight-bumped at Phase 1 review, `handoff-runtime-read`, `test-failures-never-out-of-scope`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`). The most likely Section 2 outcome is **"No new lessons recommended — proceeding."**

If the review surfaces an unexpected new lesson candidate (e.g., "Auto-accept directives for subagent-dispatched human gates" from this review's D8 pattern; "Reality-test-as-acceptance-criterion" flagged at three-instance recurrence in Phase 5 review M3), review the recommendation. For each candidate:

- **Approve and author NOW** — review-fix authors the lesson detail file + appends to lessons/index.yaml during this phase's review-fix scope.
- **Approve and defer to post-v1** — capture in follow-up.md; let post-v1 real-audit usage accumulate evidence.
- **Reject with rationale** — the candidate doesn't meet the lesson-quality bar (insufficient evidence; too narrow; duplicates existing lesson).

Default if no candidates surfaced: "No new lessons recommended" — proceed to Decision 3.

---

## Decision 3: Template Catalogue Recommendations

The full-spec review may surface template-catalogue insights worth recording. Likely candidates:

- **Paired-phase Edit pattern in `skill-implementation.md`** — codified at Phase 5 review-fix; verify the addition held and the example references audit-5-1 + audit-5-2. Decision options: confirm landed correctly (no further action); propose refinement if the addition is incomplete or could be generalised beyond the paired-phase case.
- **Per-agent manifest-append checklist for in-generator path in `skill-implementation.md`** — codified at Phase 5 review-fix; verify the addition held and the example references audit-3-3 + audit-4-2 + audit-5-3 (three-instance recurrence). Decision options: confirm landed; propose extracting to a standalone audit-pipeline-specific pattern.
- **Audit-pipeline-specific template patterns** that emerged during reality-tests but weren't codified — e.g., the recon plan's evidence-backed reasoning shape, the verifier prompt's deterministic-check vs source-re-read decision rubric. Decision options: codify as new audit-template-specific subsections in composition-diagram.md; document as customisation patterns; reject as too narrow.

For each recommendation:

- **Approve and apply** — review-fix updates the named template file with the recommendation. Composition-diagram.md sync is mandatory if the change adds/removes/renames a template file.
- **Approve and defer to post-v1** — capture in follow-up.md.
- **Reject with rationale** — the recommendation is too speculative or duplicates existing template guidance.

Default if no recommendations surfaced: "No template recommendations" — proceed to Final Recommendation.

---

## Final Recommendation

After working through all three decisions, your recommendation governs review-fix scope and post-review status:

- **APPROVE all three decisions** → review-fix is skipped; documentation step records the APPROVE outcome. Status path: audit-review-full → passed; current_phase stays 999; next_task advances from audit-review-full to audit-final.
- **REQUEST_CHANGES on any decision** → review-fix executes the approved remediations; documentation step verifies and advances per the same path above (assuming review-fix succeeds).
- **BLOCK on Decision 1** → documentation step records BLOCK outcome with the resolution path. Status: audit-review-full → failed/blocked. Next steps: human invokes create-spec for the successor spec OR resolves the BLOCK condition (e.g., re-runs validation gates, repairs the route's broken phase per D8) before continuing. The spec does NOT close to completed.yaml until BLOCK is resolved.

## What the orchestrator does after this step

1. Read this handoff to discover the three decisions and the final recommendation.
2. If REQUEST_CHANGES on any decision, dispatch the review-fix step with the recorded scope.
3. If APPROVE or BLOCK, skip review-fix and dispatch documentation directly.
4. The documentation step's `task_status_intent` is determined by the human's recommendation here:
   - APPROVE → status: passed
   - REQUEST_CHANGES with successful review-fix → status: passed
   - REQUEST_CHANGES with unresolved findings (review-fix could not close all approved findings) → status: failed
   - BLOCK → status: failed (or blocked, per orchestrator distinction)
