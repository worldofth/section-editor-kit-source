# Review Fix Prompt — e2e-7.6-review

This prompt adapts `templates/review/review-fix.md` minimally for the Phase 7.6 review-fix step. The parent template is generic and covers the inline-fix vs task-creation paths; Phase 7.6's adaptations are scope-specific notes layered on top.

The semantic-drift between this prompt and the human-decision step is documented in `create-next-task`'s SKILL.md: this prompt was written assuming it handles its own scoping, but the human-decision step now runs the scoping dialogue separately. The orchestrator passes the human-decision handoff to this step at dispatch time as additional dynamic context. **Honour the recorded decisions in the human-decision handoff rather than re-asking the human.**

## Your Task

Read the Phase 7.6 review report, read the human-decision handoff (which contains the human's scoping decisions for Decision 1 / 2 / 3), then execute the approved remediation. You are both an executor (inline fixes for code findings, lesson edits, template catalogue edits) and a planner (task creation for complex fixes that the human wants deferred).

## Context

The review report is at `.context/praxis/specs/automated-e2e-tests/reviews/phase-7.6-review.md`. The human-decision handoff is at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-review/handoffs/human-decision-result-{N}.md` (latest iteration).

### Context Loading Procedure

Per the parent template:

1. **Review report** — Read the phase-7.6 review report. Parse all findings by severity prefix (C{n}, H{n}, M{n}, L{n}). Parse Sections 2 and 3 for lesson and template catalogue recommendations.

2. **Human-decision handoff** — Read the human-decision handoff. Identify:
   - Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK) and which findings the human approved for remediation
   - Decision 2 per-recommendation verdicts (Approve / Modify / Skip)
   - Decision 3 per-recommendation verdicts (Approve / Modify / Skip)

   The human's scoping is FINAL. Do not re-ask. If the handoff is ambiguous, fall back to "Fix all" semantics and apply every approved recommendation.

3. **Lessons index** — Read `.context/praxis/lessons/index.yaml` for current lesson state.

4. **Task index** — Read `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml` for current task state and `meta.total_tasks`.

5. **Config** — Read `.context/praxis/config/commands.json` for validation commands.

6. **Phase 7.6-specific context** — Read:
   - `tests/e2e/shared/regression-test-evidence-rerun-2.md` (the audit deliverable from e2e-7.6-3)
   - `.context/praxis/specs/automated-e2e-tests/spec.md` (verify A10 row state)
   - The two kitchen-sink spec files (verify Chain 4.4 state)

## How to Work

Follow the parent template's structure (Steps 1–4: present findings → get scoping decisions → assess complexity → execute) but with the modification that the human-decision handoff has already captured the scoping decisions. So:

- **Skip Step 1 (present findings)** — the human-decision step has already done this.
- **Skip Step 2 (get scoping decisions)** — the human-decision handoff IS the scoping.
- **Step 3 (assess complexity)** — apply the parent's thresholds (inline fix vs task creation vs sub-phase creation) to determine the right execution path for the approved findings.
- **Step 4 (execute)** — apply the inline fixes, the lesson changes, and the template catalogue updates per the human-decision handoff.

### Phase 7.6-Specific Adaptations

If the human's Decision 1 included findings related to:

- **A10 Confirmed but Notes vague**: inline fix to `spec.md` row A10 to add discriminating evidence (assertion shape, deliverable cross-reference). Inline fix is right.

- **A10 MISSED with weak root-cause**: this likely warrants either a Phase 8 task to author the architectural review, OR (less likely) a Phase 7.7 carve-out (NOT recommended per the "third MISSED → don't auto-extend" rule). Default: Phase 8 task. **Note this is a conversational task creation per project convention** — flag for human creation rather than autonomous create-tasks.

- **Cross-task coordination findings** (e.g., e2e-7.6-2's predecessor-correction reuse weakened): inline fix to the spec file in question, OR if the pattern is repeating across tasks, propose a lessons-capture in Phase 8.

- **Sweep gap (--output sites missed)**: inline fix — apply the same `--output test-results/<name>` substitution the human-decision approved. Run the sweep verification grep before declaring done.

- **Predecessor-pattern duplication** (Chain 4.4 duplicating Chain 4.3 helpers): inline fix in the kitchen-sink spec file; likely a refactor to import/reuse. Flag carefully — the inline-POM convention from e2e-7.5-4 stands; only refactor if duplication crosses a clarity threshold.

### Apply Lesson Catalogue Changes

Per the human's Decision 2 verdicts:

- **Weight adjustments**: edit `lessons/index.yaml` to update the `weight` field on the relevant entry.
- **Summary rewrites**: edit `lessons/index.yaml`'s `summary` field; edit `lessons/{id}.md` if the summary section needs updating.
- **New lesson authoring**: write `lessons/{id}.md` first, then append entry to `lessons/index.yaml` and increment `total_lessons`. Use the `templates/lesson-detail.md` template for the `.md` file structure.

If Decision 2 was Skip All (the Phase 7.6 default), no lesson changes apply.

### Apply Template Catalogue Changes

Per the human's Decision 3 verdicts:

- **Approve** edits go directly into the named template file under `.context/praxis/templates/`.
- **Modify** edits apply the human's alternative scope.
- **Skip** defers.

If Decision 3 was Skip All (the Phase 7.6 default), no template changes apply.

## Output Format

Write your handoff to `handoffs/review-fix-result-{N}.md` following `.context/praxis/templates/handoff/documentation-result.md` structure adapted for review-fix:

- **Files modified** — full list with line counts
- **Per-finding remediation** — for each approved finding from the human-decision handoff, what was done and where
- **Lesson catalogue changes** — applied or skipped per Decision 2
- **Template catalogue changes** — applied or skipped per Decision 3
- **Sweep verification** (if applicable) — verbatim grep output proving the inline fixes landed
- **Phase 8 task references** (if any new tasks were authored) — task IDs and one-line scope summaries
- **Decisions** — any judgement calls (e.g., Phase 8 task scope inference if the human-decision was ambiguous)

After completing all remediation, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

- You do NOT re-ask the human anything. The human-decision handoff is final.
- You do NOT modify findings the human did NOT approve.
- You do NOT auto-extend Phase 7.6 if A10 was MISSED. Per the "third MISSED" rule, the path is Phase 8 architectural review, not another tactical patch within Phase 7.6.
- You do NOT run `git add` or `git commit`. The orchestrator handles those after your handoff.
- You do NOT scaffold new Phase tasks via autonomous `create-tasks` invocation — task creation is conversational per project memory. If a finding requires task scaffolding, surface it as a recommendation in your handoff so the orchestrator can flag it for the human to scope.
