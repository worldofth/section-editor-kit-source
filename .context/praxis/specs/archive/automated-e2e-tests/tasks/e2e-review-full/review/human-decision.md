# Human Decision Prompt — e2e-review-full

This step pauses the pipeline for human review. The orchestrator presents the full-spec review report's findings across three sequential decision points (per `templates/review/human-decision.md`). The three decision gates correspond to the report's three-section spine; the appendix's nine dimensions feed back into the spine by severity.

The orchestrator runs this step in the main conversation thread (no subagent), reads the prompt below, presents the findings inline, walks through the three gates with the human, and writes the handoff artifact at `handoffs/human-decision-result-{N}.md` based on the human's responses.

---

## Decision 1: Code Findings

The full-spec review report contains code findings organised by severity (Critical, High, Medium, Low) with the standard base-template subsections (End-to-End Data Flow Analysis, Cross-Phase Consistency, Completeness Check, Component Boundary Analysis, Previous Review Integration, Spec Fidelity, Process Observations) plus the nine appendix dimensions:

- **D1 — Acceptance Criteria coverage** (per-criterion verdict against spec.md's 10 criteria)
- **D2 — A10 / C5 architectural verdict** (the LOAD-BEARING decision: retire pa-8.5-2 / redesign chain / accept-Invalidated)
- **D3 — Assumption Validation Log final-status sweep** (A1–A10 closure proposals)
- **D4 — Deliberate-regression catch outcome** (three MISSED verdicts characterised)
- **D5 — Fixture-isolation invariant verification** (tests-never-commit grep results)
- **D6 — Dependency-risk audit** (`pwtrace`, `@wordpress/e2e-test-utils-playwright`, filter-as-API)
- **D7 — Spec-fidelity audit** (Phase 7.5 / 7.6 carve-out alignment)
- **D8 — Predecessor-deviations review** (8 budget-counted deviations across 6 tasks)
- **D9 — Deferred-work capture into reviews/follow-up.md**

Review the report's findings. Then respond with one of three options:

- **APPROVE** — all findings acceptable as-is. Proceed to Decision 2.
- **REQUEST_CHANGES** — one or more findings need remediation. Identify which ones and indicate scope. Inline fix is the expected scope; new task scaffolding (Phase 9.5 carve-out) is FORBIDDEN per project-memory.
- **BLOCK** — spec cannot close in its current state. Reserve for the case where D2's architectural verdict requires a successor spec rather than inline closure (verdict (b) "redesign chain"), or where mechanical verification at HEAD fails (criterion 10 indirectly blocked by red gates).

### Specific framing for the LOAD-BEARING D2 verdict

D2 is the binding architectural-verdict step. The review report should propose ONE of:

- **(a) Retire pa-8.5-2 as a regression candidate** — closure verdict APPROVE with retirement rationale captured as a follow-up.md note OR an A10 row update closing the assumption as Invalidated-with-architectural-finding-confirmed. Inline-fixable by review-fix.
- **(b) Redesign chain to reach a different code path** — closure verdict BLOCK. Criterion 10 remains Unmet. The architectural question is real (the regression class still exists; the candidate is wrong). Successor spec scope is to introduce a different deliberate-regression candidate that IS reachable from the browser and demonstrate the kitchen-sink catches it within one run. NOT inline-fixable; flag-to-human for create-spec invocation.
- **(c) Accept Invalidated with rationale** — closure verdict APPROVE with partial-match qualifier captured in the closure note. Criterion 10 is Partially Met (Layer 2 production bugs caught per `regression-net-layer-2-surfaces-real-production-bugs` lesson; pa-8.5-2 specifically uncatchable due to PHP pre-resolution). Inline-fixable by review-fix.

Your verdict on D2 governs the closure path. If you choose verdict (b), the orchestrator routes to BLOCK and the documentation step records BLOCK with successor-spec recommendation. If you choose (a) or (c), the orchestrator routes to APPROVE-or-REQUEST_CHANGES per other findings.

### Phase-9-specific framing

If all 10 acceptance criteria are met (or rerouted via D2's verdict), all A1–A10 final statuses proposed, all 8 deviations assessed, fixture-isolation invariant clean at HEAD, mechanical verification gates green, and dependency-risk audits clean:
- Default verdict: APPROVE.

If 1–3 acceptance criteria have inline-fixable findings (A1–A10 row updates needed; follow-up.md authoring; lesson catalogue updates per Decision 2; template catalogue updates per Decision 3):
- Default verdict: REQUEST_CHANGES with inline scope.

If D2's verdict is (b) "redesign chain", or if mechanical verification gates are red, or if fixture-isolation invariant is broken at HEAD:
- Default verdict: BLOCK.

### Specific scope choices for REQUEST_CHANGES

If you choose REQUEST_CHANGES, the orchestrator dispatches the review-fix step. Indicate:

- Which findings are approved for inline remediation (review-fix executes them — A1–A10 row updates, follow-up.md authoring, lesson detail file edits, template catalogue file edits)
- Which findings are explicitly deferred (defer to where? Carry-forward to a successor spec? Off-spec follow-up? Capture in follow-up.md?)

For the **A1–A10 final-status sweep** (D3) specifically, walk each row whose status review proposed to change as a per-row verdict. This is structurally distinct from the C/H/M/L code-findings list because each A-row is its own independent decision. Use this template:

```
A1: [Approve as proposed | Modify (specify new status / Validated-When / Validation-Method / Outcome) | Skip (leave at current state with rationale)]
A2: [Approve as proposed | Modify (...) | Skip (...)]
A3: ...
A4: ...
A5: ...
A6: ...
A7: ...
A8: ...
A9: ...
A10: [Approve as proposed | Modify (...) | Skip (...)]  — note: A10's verdict is interlocked with the D2 architectural verdict above
```

Rows that the review's D3 did not propose changing (most likely A1, A3, A4, A5, A6, A7, A9 — already Confirmed pre-Phase-9) can be skipped silently with no per-row entry. Only rows whose status was proposed to change require an explicit verdict here. The A10 verdict MUST agree with the D2 verdict you recorded above — D2 chose (a) retire / (b) redesign / (c) accept-Invalidated, and A10's closure text reflects that choice; if the per-row A10 verdict here disagrees with D2, flag the inconsistency and resolve before proceeding to Decision 2.

The review-fix step honours the recorded per-row decisions verbatim; it will NOT re-ask the human.

**MUST NOT scaffold a Phase 9.5 carve-out**. Project-memory codifies this prohibition. Any architectural questions surface as either a follow-up.md note OR a flag-for-human to invoke create-spec for a successor spec — never autonomous task scaffolding.

**MUST NOT autonomously invoke create-spec for a successor spec**. Conversational Task Delegation rule (project-memory). If the review surfaces work that warrants a successor spec, flag via the BLOCK recommendation or include the proposed successor-spec scope in this handoff for the human to invoke create-spec manually.

---

## Decision 2: Lesson Recommendations

Phase 8 was the lesson-capture phase. The most likely Section 2 outcome is **"No new lessons recommended — Phase 8 e2e-8-1 was the lesson-capture phase"** with rationale that the spec-arc patterns are codified. A valid Section 2 is "No new lessons recommended" with that rationale.

If the review surfaces an unexpected new lesson candidate, review the recommendation. For each candidate:

- **Approve and author NOW** — review-fix authors the lesson detail file + appends to lessons/index.yaml during this phase's review-fix scope.
- **Approve and defer to successor spec** — capture in follow-up.md; let a future spec accumulate the second/third evidence point before authoring.
- **Reject with rationale** — the candidate doesn't meet the lesson-quality bar (insufficient evidence; too narrow; duplicates existing lesson).

Default if no candidates surfaced: "No new lessons recommended" — proceed to Decision 3.

---

## Decision 3: Template Catalogue Recommendations

The full-spec review may surface template-catalogue insights worth recording. Likely candidates:

- **Orchestrator-research-briefing pattern** (`generator/lessons-candidate-briefing.md`) — Phase 8's task-creation-result already proposed codifying this. Decision options: codify as a sibling generator template (`generator/lessons-capture.md`); document as a customisation pattern in `composition-diagram.md`; reject as too narrow.
- **Dual-write discipline for review reports** (reviews/ + handoffs/) — Phase 7.6 review codified the discipline; Phase 8 review followed it; this review must follow it. Decision options: codify in the review pipeline base template (`templates/base/review-pipeline.yaml` documentation); leave as per-task customisation; reject.
- **Bundle-rebuild precondition for TypeScript-layer regression audits** — Phase 7.6 e2e-7.6-1 already added this to `templates/generator/playwright-deliberate-regression-audit.md`. Verify the addition held; decision options: confirm landed correctly (no further action); propose refinement if the addition is incomplete; propose extracting to a shared Preconditions appendix usable by other audit templates.

For each recommendation:

- **Approve and apply** — review-fix updates the named template file with the recommendation. Composition-diagram.md sync is mandatory if the change adds/removes/renames a template file.
- **Approve and defer to successor spec** — capture in follow-up.md.
- **Reject with rationale** — the recommendation is too speculative or duplicates existing template guidance.

Default if no recommendations surfaced: "No template recommendations" — proceed to Final Recommendation.

---

## Final Recommendation

After working through all three decisions, your recommendation governs review-fix scope and post-review status:

- **APPROVE all three decisions** → review-fix is skipped; documentation step records the APPROVE outcome. Status path: e2e-review-full → passed; current_phase stays 999; next_task advances from e2e-review-full to e2e-final.
- **REQUEST_CHANGES on any decision** → review-fix executes the approved remediations; documentation step verifies and advances per the same path above (assuming review-fix succeeds).
- **BLOCK on Decision 1** → documentation step records BLOCK outcome with the resolution path. Status: e2e-review-full → failed/blocked. Next steps: human invokes create-spec for the successor spec OR resolves the BLOCK condition (e.g., re-runs validation gates) before continuing. The spec does NOT close to completed.yaml until BLOCK is resolved.

## What the orchestrator does after this step

1. Read this handoff to discover the three decisions and the final recommendation.
2. If REQUEST_CHANGES on any decision, dispatch the review-fix step with the recorded scope.
3. If APPROVE or BLOCK, skip review-fix and dispatch documentation directly.
4. The documentation step's `task_status_intent` is determined by the human's recommendation here:
   - APPROVE → status: passed
   - REQUEST_CHANGES with successful review-fix → status: passed
   - REQUEST_CHANGES with unresolved findings (review-fix could not close all approved findings) → status: failed
   - BLOCK → status: failed (or blocked, per orchestrator distinction)
