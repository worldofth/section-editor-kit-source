# Human Decision Prompt — e2e-8-review

This step pauses the pipeline for human review. The orchestrator presents the Phase 8 review report's findings across three sequential decision points (per `templates/review/human-decision.md`). The three decision gates correspond to the report's three-section spine.

---

## Decision 1: Code Findings (Lesson-Content Findings)

The Phase 8 review report contains code findings organised by severity, with Phase 8-specific concerns:

- **Lesson-quality audit** — each new lesson follows the six-section structure, carries handoff-path citations in its Origin story section, and is meaningfully distinct from existing lessons.
- **Assumption Validation Log audit verification** — A2 / A8 / A10 in spec.md reflect e2e-8-1's audit decisions, with Validated When + Validation Method + Outcome populated where status changed.
- **Phase 7.6 carry-forward closure** — the three carry-forwards (pa-8.5-2 verify-or-retire, A2+A8 audit, review-driven phase carve-out lesson candidate) explicitly addressed.
- **Defer-with-rationale audit** — optional run-e2e reference docs decision documented (defer with rationale OR authored with override rationale).
- **Diagram no-op vs update audit** — `architecture/overall-architecture.md` decision documented (no-op with rationale OR updated).

Note: Phase 8's deliverable is markdown/YAML only, so "Code Findings" really means "lesson-content findings" — there is no source code to find bugs in. The base template's spine is preserved structurally.

Review the report's findings. Then respond with one of three options:

- **APPROVE** — all findings acceptable as-is. Proceed to Decision 2.
- **REQUEST_CHANGES** — one or more findings need remediation. Identify which ones and indicate scope (inline fix is the expected scope; new task scaffolding is forbidden by Phase 7.6 review-fix precedent — see below).
- **BLOCK** — Phase 8 cannot close in its current state. Reserve for genuine architectural questions (e.g., A10/C5 surfaces a deeper issue Phase 8's documentation cannot address). BLOCK should escalate to Phase 9 full-spec review, which has its own human-decision step.

### Phase 8-specific framing

If all acceptance criteria are met (lessons authored cleanly, A2/A8/A10 audited, carry-forwards addressed, defers and diagram decisions documented):
- Default verdict: APPROVE.

If 1–2 acceptance criteria have inline-fixable findings (missing six-section content; cross-source-schema-parity drift; A2/A8/A10 row not updated; carry-forward not addressed; silent defer/diagram decision):
- Default verdict: REQUEST_CHANGES with inline scope.

If the review surfaces an architectural question that Phase 8's documentation scope cannot address (e.g., A10/C5 root cause is deeper than carry-forward documentation can capture):
- Verdict could be BLOCK, escalating the question to Phase 9 full-spec review's human-decision step.
- Verdict could remain REQUEST_CHANGES if the question is documentable as a Phase 9 carry-forward note in spec.md without scaffolding new work.

### Specific scope choices for REQUEST_CHANGES

If the human chooses REQUEST_CHANGES, the orchestrator will dispatch the review-fix step. Indicate:

- Which findings are approved for inline remediation (review-fix executes them — section additions to lesson detail files, parity fixes between detail and index, A2/A8/A10 row updates, carry-forward documentation additions, defer/diagram decision documentation)
- Which findings are explicitly deferred (defer to where? Phase 9 carry-forward note? Off-spec follow-up?)

The review-fix step will honour the recorded decisions. It will NOT re-ask the human.

**MUST NOT scaffold a Phase 8.5 carve-out**. Phase 7.6 review-fix codified this prohibition (see `tasks/e2e-7.6-review/handoffs/review-fix-result-1.md` lines 153–163). Any architectural questions surface as Phase 9 carry-forwards in spec.md or Phase 9 review scope, not as new task scaffolding.

**MUST NOT autonomously invoke create-tasks for Phase 9**. Phase 9 is conversational task creation (per project-memory's "Conversational Task Delegation" rule). If Phase 8 review surfaces work that warrants Phase 9 task authoring, flag to the human via the BLOCK recommendation or a Phase 9 carry-forward note in spec.md.

---

## Decision 2: Lesson Recommendations

Phase 8 was the lesson-capture phase, so the most likely Section 2 outcome is "No new lessons recommended — Phase 8 e2e-8-1 was the lesson-capture phase". A valid Section 2 is "No new lessons recommended" with that rationale.

If the review surfaces an unexpected new lesson candidate (e.g., a meta-pattern about lesson authoring itself that wasn't in the candidate briefing), review the recommendation. For each candidate:

- **Approve and author NOW** — review-fix authors the lesson detail file + appends to lessons/index.yaml during this phase's review-fix scope.
- **Approve and defer to Phase 9** — Phase 9 full-spec review can author retroactively if it surfaces additional supporting evidence.
- **Reject with rationale** — the candidate doesn't meet the lesson-quality bar (insufficient evidence; too narrow; duplicates existing lesson).

Default if no candidates surfaced: "No new lessons recommended" — proceed to Decision 3.

---

## Decision 3: Template Catalogue Recommendations

Phase 8 may have surfaced template-catalogue insights worth recording:

- The orchestrator-supplied research briefing pattern (`generator/lessons-candidate-briefing.md`) — if it worked well, propose codifying as a template-catalogue pattern for future lessons-capture tasks.
- The defer-with-rationale discipline for optional deliverables — if the generator's Files Changed section made it auditable, propose a catalogue note.

For each recommendation:

- **Approve and apply** — review-fix updates the named template file with the recommendation.
- **Approve and defer to Phase 9** — Phase 9 full-spec review applies retroactively.
- **Reject with rationale** — the recommendation is too speculative or duplicates existing template guidance.

Default if no recommendations surfaced: "No template catalogue recommendations" — proceed to Recommendation.

---

## Final Recommendation

After working through all three decisions, the human's recommendation governs review-fix scope and post-review status:

- **APPROVE all three decisions** → review-fix is skipped; documentation step records the APPROVE outcome and advances `current_phase: 999, next_task: e2e-review-full`.
- **REQUEST_CHANGES on any decision** → review-fix executes the approved remediations; documentation step verifies and advances.
- **BLOCK on Decision 1** → documentation step records the BLOCK outcome with the resolution path; current_phase advances to 999 (Phase 9) and next_task may be e2e-review-full or a flagged-for-human Phase 9 conversational task creation.

## What the orchestrator does after this step

1. Read this handoff to discover the three decisions and the final recommendation.
2. If REQUEST_CHANGES on any decision, dispatch the review-fix step with the recorded scope.
3. If APPROVE or BLOCK, skip review-fix and dispatch documentation directly.
4. The documentation step's `task_status_intent` is determined by the human's recommendation here (passed for APPROVE, passed-with-fix for REQUEST_CHANGES once review-fix completes, blocked for BLOCK).
