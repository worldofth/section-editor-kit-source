# Documentation Prompt — e2e-8-1

You are the documentation step for `e2e-8-1`. Follow the canonical flow at `.context/praxis/templates/documentation/standard.md`. This prompt adds task-specific guidance — it does not replace the template.

The working directory is `/data/projects/wp-component-editor/`. Prefix shell commands with `cd /data/projects/wp-component-editor/ && …`.

---

## Template Variant

This task uses `documentation/standard.md` (with deviation autoswitch). The generator may report deviations (case-by-case fold-in vs author-separately decisions, count divergence from briefing's 5–8 expected range, override of defer-recommendation for reference docs). If the generator's handoff Deviations section says anything other than "None.", switch to `documentation/deviation.md` autonomously per the standard template's autoswitch discipline.

---

## Task-Specific Discipline

### Step 3a — Assumption Validation Log Audit (LOAD-BEARING)

This task itself produced the A2 / A8 / A10 audit. Step 3a verifies the audit was applied to `spec.md`:

1. Read the generator's handoff Acceptance Reasoning section. Identify the per-assumption decisions (A2, A8, A10).
2. Read `.context/praxis/specs/automated-e2e-tests/spec.md` lines 61–88 (the Assumption Validation Log table).
3. For each of A2, A8, A10:
   - Confirm the row's Current Status column reflects the generator's documented decision
   - Confirm Validated When + Validation Method + Outcome columns are populated if the status changed
   - If the row was NOT updated despite the generator claiming an update, flag as a Step 3a finding (the audit was not applied to spec.md)

If any row is missing the expected update, the documentation step's task-status update should record the gap and the task should NOT be marked passed solely on Phase A's confirmation — Step 3a is the load-bearing verification that the audit reached spec.md.

### Step 3b — Deviation Meta-Counter

The task's `deviations:` array in `tasks/index.yaml:704` is currently `[]`. If the generator's handoff lists deviations:

- Count entries with `budget_counted: true`
- Increment `meta.deviation_tracking.current_count` (currently `8` per `tasks/index.yaml:42`) by that count
- Append `e2e-8-1` to `meta.deviation_tracking.tasks_with_deviations` if at least one deviation is present

Per project memory: pre-approved planner divergences (`pre_approved: true`) appear in deviations array but do NOT increment the meta-counter. The case-by-case fold-in vs author-separately decisions for candidates 4/6/7 are NOT deviations — they are exercises of generator latitude per the briefing's explicit case-by-case framing.

### Step 4 — Diagram Evaluation

The task's `diagrams:` array is `[architecture/overall-architecture.md]`. The generator may have:

- **Updated the diagram** (added a five-layer testing-ecology row) — the generator handoff's Files Changed section will list `.context/praxis/diagrams/architecture/overall-architecture.md`. Verify the file was modified and the modification is appropriate; document.
- **Decided no-op with rationale** (briefing's recommendation) — the generator handoff's Acceptance Reasoning or Decisions section will document the no-op decision. Record the no-op in the documentation handoff with the cited rationale.

A silent no-op (diagram not updated, no rationale) is a Step 4 finding.

### Status / Index Updates

After verifying the deliverable:

1. Update `tasks/index.yaml`:
   - e2e-8-1 status from `pending` to `passed` (assuming evaluator returned `pass`)
   - `next_task: e2e-8-1` advances to `next_task: e2e-8-review`
   - `current_phase: 8` is unchanged (e2e-8-review is also Phase 8)
   - Append any deviations (with budget_counted flags as appropriate)

2. Increment `meta.total_tasks` count is unchanged (the task already existed in the index).

3. Update `meta.deviation_tracking` per Step 3b discipline.

### Commit Message

Per the standard template's Step 4 (Craft Commit Message), produce a commit message in this shape:

```
[e2e-8-1]: feat - Capture phase 1–7.6 lessons + audit Assumption Validation Log A2/A8/A10

Authored {N} new lesson detail files under .context/praxis/lessons/ and
appended matching index entries (total_lessons: 47 → {47+N}). Audited the
Assumption Validation Log: A2 / A8 / A10 status decisions recorded in
spec.md. Phase 7.6 carry-forward items addressed: pa-8.5-2 (folded /
deferred), A2+A8 audit (applied), review-driven phase carve-out
(authored / no-op). Optional run-e2e reference docs deferred with
rationale per orchestrator decision.

Co-Authored-By: Claude {model-name} <noreply@anthropic.com>
```

Adjust the bracket prefix if a deviation suffix applies (e.g., `[e2e-8-1-2]:` on retries).

---

## Process Reflection

After producing the documentation result handoff, write a brief process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (handoff loading, index.yaml edit-vs-write decisions, diff confusion). Do not describe what you did — that belongs in the result handoff.

---

## Output

Write the documentation result to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`.
