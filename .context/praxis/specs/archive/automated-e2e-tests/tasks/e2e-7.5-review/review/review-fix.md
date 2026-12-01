# Review Fix Prompt — e2e-7.5-review

This prompt adapts `templates/review/review-fix.md` minimally for the Phase 7.5 review-fix step. The parent template is generic and covers the inline-fix vs task-creation paths; Phase 7.5's adaptations are scope-specific notes layered on top.

The semantic-drift between this prompt and the human-decision step is documented in `create-next-task`'s SKILL.md: this prompt was written assuming it handles its own scoping, but the human-decision step now runs the scoping dialogue separately. The orchestrator passes the human-decision handoff to this step at dispatch time as additional dynamic context. **Honour the recorded decisions in the human-decision handoff rather than re-asking the human.**

## Your Task

Read the Phase 7.5 review report, read the human-decision handoff (which contains the human's scoping decisions for Decision 1 / 2 / 3), then execute the approved remediation. You are both an executor (inline fixes for code findings, lesson edits, template catalogue edits) and a planner (task creation for complex fixes that the human wants deferred).

## Context

The review report is at `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.5-review.md`. The human-decision handoff is at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-review/handoffs/human-decision-result-{N}.md` (latest iteration).

### Context Loading Procedure

Per the parent template:

1. **Review report** — Read the phase-7.5 review report. Parse all findings by severity prefix (C{n}, H{n}, M{n}, L{n}). Parse Sections 2 and 3 for lesson and template catalogue recommendations.

2. **Human-decision handoff** — Read the human-decision handoff. Identify:
   - Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK) and which findings the human approved for remediation
   - Decision 2 per-recommendation verdicts (Approve / Modify / Skip)
   - Decision 3 per-recommendation verdicts (Approve / Modify / Skip)
   
   The human's scoping is FINAL. Do not re-ask. If the handoff is ambiguous, fall back to "Fix all" semantics and apply every approved recommendation.

3. **Lessons index** — Read `.context/praxis/lessons/index.yaml` for current lesson state.

4. **Task index** — Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` for current task state and `meta.total_tasks`.

5. **Config** — Read `.context/praxis/config/commands.json` for validation commands.

6. **Phase 7.5-specific context** — Read `tests/e2e/shared/regression-test-evidence-rerun.md` (the load-bearing audit deliverable). Some review-fix paths may need to consult the audit's findings + recommendations for Phase 8 routing decisions.

## How to Work

Follow the parent template's structure (Steps 1–4: present findings → get scoping decisions → assess complexity → execute) but with the modification that the human-decision handoff has already captured the scoping decisions. So:

- **Skip Step 1 (present findings)** — the human-decision step has already done this.
- **Skip Step 2 (get scoping decisions)** — the human-decision handoff IS the scoping.
- **Step 3 (assess complexity)** — apply the parent's thresholds (inline fix vs task creation vs sub-phase creation) to determine the right execution path for the approved findings.
- **Step 4 (execute)** — apply the inline fixes, the lesson changes, and the template catalogue updates per the human-decision handoff.

### Phase 7.5-Specific Adaptations

If the human's Decision 1 included findings related to:

- **A10 PARTIALLY CAUGHT or MISSED**: this likely warrants either a Phase 7.6 sub-phase OR a Phase 8 follow-up task. The decision between the two depends on whether the residual closure is interdependent (sub-phase) or single-task scope (Phase 8 task). Default to Phase 8 task if the gap is well-bounded; default to sub-phase if multiple interdependent tasks would be needed.

- **Cross-task coordination failures**: if the cross-task coordination audit (in the report's appendix) flagged a failed dependency assumption, the fix is typically a small clarification or runtime check in the relevant task's handoff or code. Inline fix is usually right.

- **Kitchen-sink growth analysis findings**: if the wall-clock or test-count analysis flagged a significant regression, the fix is typically a chain split or chain-body optimisation. This is task-creation-path work (a new sub-phase task, e.g., `e2e-7.55-1` or routed to Phase 8 via `e2e-8-2-kitchen-sink-tuning`).

### Apply Lesson Catalogue Changes

Per the human's Decision 2 verdicts:

- **Weight adjustments**: edit `lessons/index.yaml` to update the `weight` field on the relevant entry.
- **Summary rewrites**: edit `lessons/index.yaml`'s `summary` field; edit `lessons/{id}.md` if the summary section needs updating.
- **New lessons**: write `lessons/{id}.md` first, then edit `lessons/index.yaml` to append the entry and increment `total_lessons` (two-step pattern).
- **Deprecation**: remove the entry from `lessons/index.yaml`, delete `lessons/{id}.md`, decrement `total_lessons`.

### Apply Template Catalogue Changes

Per the human's Decision 3 verdicts:

- **Pattern additions**: write the new pattern description to the relevant template file or create a new section in the catalogue.
- **Pattern modifications**: edit the existing pattern description; replace old description entirely.
- **Pattern deprecations**: remove the pattern from the catalogue with a brief note.

After applying each change, **update `templates/composition-diagram.md`** for any template file change per the parent template's "Update composition-diagram.md for any template file change" subsection. New templates need subsections + Template Reference list entries; renamed/moved templates need path updates; removed templates need section deletion + Template Reference list updates.

### Validation

Run validation commands from `commands.json`:
- `npm run type-check`
- `npm run lint`
- `npm run test --`

If validation fails, fix the errors. Per `lessons/fix-all-errors`, fix all validation errors encountered, including pre-existing ones not caused by the current fixes.

### Progress Documentation

Record a progress session documenting what was fixed. Use `type: review-fix`. (The documentation step at the end of the review pipeline writes the formal progress session; this step's progress documentation is a supplementary mid-pipeline record.)

## Recommend Re-Review

After review-fix completes, recommend re-running the phase review (`e2e-7.5-re-review.md`) to verify the remediation.

## Output Format

Write your handoff to `handoffs/review-fix-result.md` per `templates/review/review-fix.md`'s Output Format section. The Inline Execution Output shape:

```markdown
# Review Fix: Phase 7.5

## Findings Addressed
| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|

## Deferred Findings
| Finding | Severity | Reason |
|---------|----------|--------|

## Lesson Changes Applied
- [list]

## Template Catalogue Changes Applied
- [list]
- Composition diagram sync: [describe how composition-diagram.md was updated, or state "reviewed, no changes needed"]

## Validation
[type-check, lint, test results]
```

The Task Creation Output shape (if any findings deferred to tasks):
- Number of tasks created
- Task IDs and titles
- Phase assignment
- Whether sub-phases were created
- Lesson + template catalogue changes applied (these happen inline regardless)
