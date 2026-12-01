# Human Decision — Full-Spec Review (discovery-framework-v2)

This step pauses the pipeline so the human can adjudicate the review's findings across three sequential decision gates. This adapts `.context/praxis/templates/review/human-decision.md` for the discovery-framework-v2 closure-phase scale.

The orchestrator reads this prompt in its main conversation thread (no subagent dispatch). Present the findings from `handoffs/review-result.md` verbatim under each decision gate, then ask the human to respond. Wait for the response before moving to the next gate.

---

## Decision 1: Code Findings

Present findings from the full-spec review report here, grouped by severity:

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

Also include a one-line summary of the Closure-Phase Appendix verdicts so the human sees them alongside the Section 1 findings:

- **Appendix A (Dual-Write Sweep)**: [PRESENT count / MISSING count, and if MISSING list which phase numbers]
- **Appendix B (AVL Closure Audit)**: [OK count / THIN count / WRONG count]
- **Appendix C (Spec-Level Acceptance Closure)**: [MET count / PARTIALLY MET count / UNMET count]

### Options

**APPROVE** — No issues need fixing. The spec is coherent, complete, and ready to transition to completed. Use when:

- All ten Acceptance Criteria assessed MET in Appendix C
- AVL fully closed with grounded Outcome cells (Appendix B all OK)
- Dual-write sweep clean — every integer phase has a canonical reviews/phase-{N}-review.md file
- No Live cross-spec residue (the deleted-concept ripgrep at Appendix C bullet 9 produces zero Live hits)
- No Critical or High Section 1 findings, or any present are deferrable to future work

**REQUEST_CHANGES** — Recoverable issues exist. The pipeline continues to the review-fix step for closure-time cleanup. Use when:

- Dual-write sweep names one or more MISSING canonical reviews/phase-{N}-review.md files (Appendix A High findings; mechanical fix is the byte-identical copy review-fix's Boundary 1 will perform)
- One or more AVL Outcome cells are THIN — status appropriate, but the cell gestures rather than quoting evidence (Appendix B Medium findings; review-fix's Boundary 2 re-grounds the Outcome without authoring new substantive content)
- Template-catalogue recommendations from earlier phase reviews were deferred to closure and now need adjudication (Section 3 surfaces them; review-fix applies the approved ones inline)
- Section 1 has High or Medium findings whose fix is contained to one or two files and would not balloon scope

When using REQUEST_CHANGES, specify which findings to address. "Fix all" means every severity level — High, Medium, and Low — plus every approved Section 2 lesson recommendation and every approved Section 3 template catalogue recommendation. Do not skip lows as "cosmetic"; the discipline at the project-wide level (per the `review-fix-all-scope` lesson, weight 5) treats "all" literally.

**BLOCK** — Spec cannot transition to completed in its current state. Use when:

- Appendix C reports any Acceptance Criterion as UNMET (the spec did not deliver what it promised)
- Appendix B reports any AVL row as WRONG (status inappropriate given evidence; spec contract polluted)
- Appendix C bullet 9 reports a Live cross-spec residue hit (the sweep promise was not kept; a deleted concept is still readable in the framework or template surface)
- Section 1 has a Critical finding that undermines the spec's stated goals

A BLOCK verdict marks df2-review-full as failed in the task index. The spec stays at `current_phase: 999` and does not advance to df2-final. Human intervention is required to scope the remediation — typically through a sub-phase via review-fix's task-creation path, or through a follow-up spec if the gap is architectural.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES: <scope>` — naming which findings to address (e.g., "REQUEST_CHANGES: fix all Appendix A High findings and all Medium Section 1 findings")
- `BLOCK: <reason>` — naming the specific blocking finding

---

## Decision 2: Lesson Recommendations

Present lesson recommendations from Section 2 of the review report here:

- [list each recommendation, or "No new lessons recommended."]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

Default expectation for this review: **no new lessons likely**. Phase 6 already promoted `conversational-skill-validation-discipline` (weight 3, process) which captures the main-thread-generator validation discipline that was the novel architectural departure of this spec. Prior phase reviews recommended template-evolution rather than lesson additions. If a cross-phase pattern surfaces here that warrants codification, the reviewer surfaces it and the human adjudicates; otherwise the response is `No lesson recommendations — proceeding.`

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue Recommendations

Present template catalogue recommendations from Section 3 of the review report here:

- [list each recommendation, or "No template catalogue recommendations."]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

Default expectation for this review: **template catalogue recommendations likely surface from deferred phase-review backlog items**. The Phase 1, Phase 2, and Phase 4 reviews each flagged template-evolution backlog items that were marked DEFERRED to full-spec review — the canonical examples include:

- The recurring `rg -E` flag friction in markdown-only and skill-implementation evaluator templates (six occurrences across Phases 1–2)
- The negative-assertion-grep collision pattern requiring per-term `rg` calls (two recurrences)
- The inventory-capture discipline (favouring `rg -c` count over manual transcription) flagged at Phase 4
- The spec-to-prompt cross-check pre-publish reminder flagged at Phase 2
- Any cross-phase template-evolution patterns the reviewer's Section 3 Customisation Frequency analysis surfaces (customisations appearing in 3+ tasks across the spec are template-update candidates)

These are not new recommendations — they are previously-deferred items returning for closure-time adjudication. If the reviewer surfaced them, the human adjudicates whether to apply them now or defer to a future template-evolution cycle.

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, write the human-decision handoff to `handoffs/human-decision-result.md` capturing the verdicts. The orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation (or, for BLOCK, escalation to the human)
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits inline (per the base template's lesson-changes-always-inline discipline)
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates inline

All three decisions feed into a single review-fix step when applicable. "Fix all" in any decision means every item in that category, regardless of severity or scope.

---

## Closure-Phase Sidebar: Live-Regression Closure Verification — N/A for This Spec

The base template's Closure-Phase Sidebar applies when the spec under review contains live-site reproduction work — tasks whose acceptance criterion was "validate against named live-site posts with DO-NOT-REVERT markers" using `agent-browser` as the browser-gate against the live docker site.

**This sidebar is N/A for discovery-framework-v2.** The spec's deliverable was markdown and YAML throughout. The browser-gate at Phase 6 was conversational sessions in the main thread (`df2-6-1`'s Scenario 1 against `test-v2-fresh`, Scenario 2 against `wp-component-editor` post-completion, Scenario 3 against `cx-journey` re-entry) — not `agent-browser` against any docker site. The lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) is named here because the base template names it, but it does not apply: there were no Playwright specs authored against live posts, no DO-NOT-REVERT markers in scope, and no `agent-browser` gate to corroborate or waive.

Record the N/A verdict in the Decision 1 rationale (e.g., "Decision 1 APPROVE — Live-regression closure verification N/A; spec is markdown/YAML; Phase 6 browser-gate was main-thread conversational validation per `conversational-skill-validation-discipline`"). This is the auditable disposition — closing the sidebar with a one-line rationale rather than leaving it unresolved.
