# Human Decision — ftc-2-review: Phase 2 review (Prevention Diagram + Template Update)

This step pauses the pipeline for human review of the `ftc-2-review` report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-2-review.md` (or `phase-2-re-review.md` on a re-review pass). The orchestrator presents the review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This template adapts `templates/review/human-decision.md` for Phase 2 of the `field-type-coverage-audit` spec. Phase 2 is not a closure phase, so the Closure-Phase Sidebar from the base template is omitted.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from the review report's Section 1, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

If Appendix A (Diagram + Template Pointer Coherence Audit) surfaced findings that map to Section 1 severities, those are included above. The reviewer should highlight any of these Phase 2-specific concerns explicitly:

- The diagram file is missing or has fewer than ten H2 step sections (Critical — the touchpoint contract is broken).
- A load-bearing rule (Step 5 premium-YAML rule or Step 8 admin-notice rule) is missing verbatim from the diagram (Critical — the spec's structural-correction layer is gone).
- A cross-source-schema-parity drift between the diagram and the coverage table or react-component.md's five touchpoints (High — Phase 10's audit closure inherits the drift).
- The template pointer in `templates/generator/react-component.md` dangles or has a typo (High — Spec AC #2 silently broken).
- The summary in react-component.md misses 3+ of the ten diagram steps (High — readers of the template skip the diagram and consult the broken summary).
- A KEEP region (wrapper-bridging, type-check-lint-test, feature-flag-constants, component-file-export-hygiene) was accidentally removed from react-component.md (High — load-bearing template guidance lost).
- Conditional branches described in prose but not rendered as forks in the mermaid chart (Medium — "decision tree" framing weakened).
- Frontmatter shape drift from `reconciliation-flow.md` (Medium).

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards
- Appendix A's coherence audit found the diagram and pointer accurate against canonical sources

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now (cross-source-parity drift, dangling pointer, summary missing steps, KEEP region removed — all directly affect Phase 10's audit close and Spec AC #2)
- Pattern inconsistencies need correction before they propagate (frontmatter shape drift compounds across the architecture-diagrams directory)
- The review identified issues that would compound in later phases (a drifted diagram costs Phase 10 time; a dangling pointer breaks every future React-component generator task that reads react-component.md)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task (`ftc-2-1` for diagram-content failures or `ftc-2-2` for template-edit failures) is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- The diagram file is missing or structurally broken
- A load-bearing rule is missing verbatim from the diagram
- The template pointer dangles to a missing file
- Multiple Critical findings co-occur and the phase needs a from-scratch redo

### Your Response

Choose one: `APPROVE`, `REQUEST_CHANGES`, or `BLOCK`. If `REQUEST_CHANGES`, specify which severity levels to address (default: all). If `BLOCK`, name the task to mark as failed.

---

## Decision 2: Lesson Recommendations

The review report's Section 2 contains analysis of how the prescribed lesson (`cross-source-schema-parity` on ftc-2-1) was applied and any suggested lesson evolution.

**Present Section 2's "Prescribed vs Applied Analysis" and "Suggested Actions" here:**

- **Prescribed vs Applied**: [summary of whether cross-source-schema-parity's three-layer defence held byte-for-byte on ftc-2-1's diagram. Cite the handoff's Acceptance Reasoning sub-block (c) substantiveness and the actual identifier audit results.]

- **Suggested Actions** (from Section 2):
  - New lessons: [any patterns observed that warrant a new lesson — e.g., "mermaid-chart-conditional-fork-rendering" if conditional branches kept degrading to prose-only across multiple tasks]
  - Weight adjustments: [cross-source-schema-parity is already weight 5 (fundamental); no further change expected]
  - Other: [summary rewrites, deprecations, merges, etc.]

### Options

**APPROVE** — Accept the lesson recommendations as proposed. Any new lessons will be written; any weight adjustments will be applied to `.context/praxis/lessons/index.yaml` during the review-fix step.

**MODIFY** — Accept some recommendations, reject others. Specify which to apply and which to skip.

**SKIP** — Take no lesson actions this phase. The recommendations are noted but not applied.

### Your Response

Choose one: `APPROVE`, `MODIFY`, or `SKIP`. If `MODIFY`, specify which recommendations to apply and which to drop.

---

## Decision 3: Template Catalogue Recommendations

The review report's Section 3 contains task design assessment and template catalogue evolution recommendations.

**Present Section 3's "Specific Recommendations" here:**

- [List each recommendation: priority, template path, change description, evidence.]

Likely Phase 2 candidates (the reviewer will populate from actual observations):
- If both ftc-2-1's evaluator added a Phase X (cross-source-parity audit) and a similar pattern recurs in a future task, propose a new evaluator variant `evaluator/cross-source-parity-audit.md`.
- If ftc-2-2's evaluator added a Phase E (Edit-Scope Containment) and similar surgical-edit tasks recur, propose a new evaluator variant or a section in the existing markdown-only template.
- If both tasks declined static context and the runtime-read discipline worked cleanly, consider amplifying that discipline in `generator/skill-implementation.md`'s "Static Context File Strategy" section.

### Options

**APPROVE** — Accept the template catalogue recommendations as proposed. Template edits will be applied during the review-fix step.

**MODIFY** — Accept some recommendations, reject others. Specify which to apply.

**SKIP** — Take no template-catalogue actions this phase.

### Your Response

Choose one: `APPROVE`, `MODIFY`, or `SKIP`. If `MODIFY`, specify which recommendations to apply.

---

## Post-Decision Routing

Based on the three decisions:

- If Decision 1 is **APPROVE** AND Decisions 2 and 3 are either `APPROVE` (with no recommended actions) or `SKIP`: the orchestrator skips the review-fix step and proceeds directly to the documentation step. The phase is closed.

- If Decision 1 is **REQUEST_CHANGES** OR Decisions 2/3 recommend actions (lessons to write, templates to edit): the orchestrator dispatches the review-fix step with the human's scoping decisions. After review-fix completes, the documentation step records the outcome.

- If Decision 1 is **BLOCK**: the orchestrator marks the named task as `status: failed` and pauses the pipeline. No review-fix runs; the human resolves the blocker manually before re-dispatching the review.

The human-decision handoff records each of the three decisions plus any scoping notes the orchestrator should pass to review-fix.

## Output Format

Write the handoff to `tasks/ftc-2-review/handoffs/human-decision-result.md` using `.context/praxis/templates/handoff/human-decision-result.md`. Include:

- Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK) + scoping notes
- Decision 2 verdict (APPROVE / MODIFY / SKIP) + actions to apply
- Decision 3 verdict (APPROVE / MODIFY / SKIP) + recommendations to apply
- Overall routing decision (skip review-fix / dispatch review-fix / pause for human)
