# Human Decision — Phase 7 Review (inactive-fields-and-migrations)

This script is read by the orchestrator in the main conversation thread (NOT a subagent) when the human-decision step fires. It walks the human through three sequential decision gates corresponding to the review report's three-section spine. Adapts `templates/review/human-decision.md` for Phase 7.

The orchestrator should:

1. Read `tasks/ifm-7-review/handoffs/review-result.md` (the review step's handoff).
2. Read `reviews/phase-7-review.md` (the full report).
3. Populate the placeholders below with the findings from the report, verbatim where possible.
4. Present each decision gate to the human in sequence; do not move to the next gate until the human has responded.
5. Capture the human's responses to all three gates in `handoffs/human-decision-result.md` for review-fix and documentation to consume.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Phase 7's review also produced four Phase-Specific Analyses appendices (A: Assumption A5 Closure Verdict; B: Per-Row Action Coherence Audit; C: Multi-Layer Assertion Discipline Verification; D: Cross-Task Contract-Shift Cleanup Verification). Findings raised in those appendices feed into Section 1 (they are not separately gated).

**Findings from the review report**:

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

**Appendix verdicts** (referenced above as Section 1 findings where actionable):

- Appendix A — Assumption A5 verdict: [Confirmed | Refined | Invalidated | Pending]
- Appendix B — Per-Row Action Coherence: [count of inconsistencies surfaced, summarised]
- Appendix C — Multi-Layer Assertion Discipline: [count of fallthroughs surviving, or "clean"]
- Appendix D — Cross-Task Contract-Shift Cleanup: [count of surviving scaffold hits, or "clean"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code. Use when:
- No critical or high-severity findings exist.
- All findings are minor and can be addressed in future work.
- The four appendix verdicts are clean (A has a defensible decision; B, C, D have no surviving issues).

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step. Use when:
- High-severity findings exist that should be addressed now.
- Pattern inconsistencies need correction before they propagate (e.g., the multi-layer assertion fallthroughs in Appendix C).
- Cross-task scaffold cleanup didn't complete (Appendix D surviving hits).
- The A5 verdict is "Invalidated" and the spec triggers a cut recommendation (this routes through review-fix to update spec.md and possibly mark manually-edit affordance as deprecated).

"Fix all" means every severity (high, medium, AND low) plus all appendix-derived findings. Do not skip lows unless explicitly scoped.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Use when:
- Critical security findings (e.g., the iframe sandbox / XSS surface review surfaced a real vulnerability).
- Data corruption findings (e.g., the proposedValues mutation discipline review found a real leak into _wce_data).
- Architectural problems undermining Phase 7's goals.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally scoping (e.g., "REQUEST_CHANGES: fix H1, H2, all mediums, and Appendix C fallthroughs")
- `BLOCK` — with a brief explanation

---

## Decision 2: Lesson Recommendations

The review report's Section 2 may contain lesson recommendations: new lessons, weight adjustments, summary rewrites, deprecations, or merges.

**Recommendations from the review report**:

- [list each recommendation by ID, or "None"]

Common Phase 7 candidates:
- L1: New lesson `iframe-in-dialog-rendering-strategy` (weight 1-2) — codifying ifm-7-2's iframe rendering decision tree.
- L2: New lesson `pre-pinned-server-side-resolution-for-cross-boundary-fields` (weight 2-3) — codifying ifm-7-2's task-creation decision.
- L3: Weight adjustment for `playwright-spec-multi-layer-assertion-shape` (current weight 4) — if Phase 7 reinforced its value enough to consider weight 5.
- L4: Weight adjustment for `portal-container-radix` (current weight 2) — if Phase 7's Radix Dialog consumer surfaced its importance enough to consider weight 3.
- L5+: any others surfaced by the review.

### Response Format (Decision 2)

List each recommendation by its ID and your verdict:

```
L1: Approve
L2: Modify — adjust the description to focus on "when the data flow requires the React component to be pure" rather than "when the PHP side already has the data"
L3: Skip — weight 4 is sufficient; the reinforcement is descriptive, not weight-changing
```

If no recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 may contain template catalogue recommendations: new patterns, modifications, or deprecations.

**Recommendations from the review report**:

- [list each recommendation by ID, or "None"]

Common Phase 7 candidates:
- T1: New template `generator/iframe-in-dialog.md` — for similar dialog-with-iframe tasks (preview surfaces in other admin contexts).
- T2: New template `generator/cross-boundary-pre-pin.md` (or composition-diagram entry) — for tasks where data flows across the PHP / React boundary.
- T3: Modification to `react-component.md` — codifying the "primitive availability check" discipline as a first-class step (Phase 7-2 exercised it explicitly for the Radix Dialog check).
- T4: Modification to `evaluator/prompt.md` — codifying the portal-container audit as a first-class qualitative check.

### Response Format (Decision 3)

List each recommendation by ID and verdict:

```
T1: Approve
T2: Modify — scope it to only the PendingChange-extension shape, not all cross-boundary tasks
T3: Skip — the discipline is in react-component.md's "Confirm primitive availability" section already
```

If no recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three gates, the orchestrator:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix for code remediation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates.

All three feed into the single review-fix step. "Fix all" in any gate means every item in that category.

For Decision 1 APPROVE with no Decision 2 or Decision 3 approved changes, the review-fix step is SKIPPED. The pipeline proceeds directly to the documentation step.

For Decision 1 BLOCK, the review-fix step is also skipped (documentation records the blocked state and marks the most relevant task failed).

The orchestrator writes `handoffs/human-decision-result.md` capturing:
- Decision 1 verdict + scope
- Decision 2 verdicts per item
- Decision 3 verdicts per item
- The most relevant task to fail (for BLOCK), if applicable
- Whether review-fix will run

The documentation step consumes this handoff alongside the review handoff and the (conditional) review-fix handoff.

---

## Phase 7-Specific Anchors

Two anchors specific to Phase 7 the orchestrator should NOT skip:

1. **Assumption A5**: the review's Appendix A verdict is the canonical Phase-7-closure record. The documentation step's review.md template will validate the A5 status in spec.md against this verdict and the ifm-7-2 documentation step's decision. If the review's verdict disagrees with the documentation step's prior decision, surface the disagreement during Decision 1 so the human can scope the review-fix to reconcile (typically: review-fix updates spec.md's A5 row to match the reviewer's verdict).

2. **Refactors-replace cleanup**: the review's Appendix D verifies cross-task scaffold cleanup. Surviving scaffold (anything `rowApplyStates` / `handleApplyRow` / `RowApplyStatus` in MassMigrationPage.tsx) should be raised in Decision 1 as a Medium-or-higher finding and addressed via review-fix (the cleanup is straightforward — relocate or delete).
