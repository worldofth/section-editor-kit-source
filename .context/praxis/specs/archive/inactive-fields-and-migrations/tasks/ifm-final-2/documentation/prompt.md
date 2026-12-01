# Documentation Prompt — ifm-final-2

You are the documentation step for `ifm-final-2`. Follow the canonical flow at `.context/praxis/templates/documentation/standard.md`. This prompt adds task-specific guidance — it does not replace the template.

The working directory is `/data/projects/wp-component-editor/`. Prefix shell commands with `cd /data/projects/wp-component-editor/ && …`.

---

## Template Variant

This task uses `documentation/standard.md` (the implementation-task variant). The generator's scope is deterministic (three localised YAML edits per the manifest's acceptance criteria); no deviation is expected. If the generator reports a deviation in the handoff, autoswitch to the deviation-aware framing.

---

## Re-Closure-Specific Discipline

### Final Session of the (Re-Opened) Spec

This is the **second and final** progress session of the `inactive-fields-and-migrations` spec. The spec was closed once via `ifm-final` on 2026-05-19, then reopened the same day for Phases 7.6 and 7.7, and is now being re-closed by `ifm-final-2`. Note explicitly in the session summary that:

- The spec is now re-complete after Phase 7.6 + Phase 7.7 carve-outs
- All ten implementation phases (1, 2, 3, 4, 5, 6, 7, 7.5, 7.6, 7.7) plus the closure phase (999) have closed
- The original full-spec review (`ifm-review-full`) remains authoritative for the eight original phases; the Phase 7.7 review's Recommendation is the authoritative characterisation of the post-reopen carve-outs
- `next_task: null` (no further work scheduled in this spec)
- This is the second closure (the first was via `ifm-final`, now marked `superseded`); no third closure is anticipated

The session prose should be concise — the generator's deliverable is two YAML files (three logical edits), so the session captures the re-closure bookkeeping and the spec's final state, not implementation work.

### Status / Index Updates

After verifying the generator and evaluator outcomes, walk these re-closure-specific updates:

1. Update `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`:
   - **Pass path**: `ifm-final-2` status from `pending` to `passed`. `current_phase` stays at `999` (already advanced by ifm-7.7-review's documentation step). `next_task` advances from `ifm-final-2` to `null` — the spec is re-complete.
   - **Fail path** (rare, only if the generator halted on the sequencing pre-check or the evaluator surfaced a Critical finding): `ifm-final-2` status from `pending` to `failed`; `failure_count` incremented; `last_failure_reason` populated with a brief description (e.g., "ifm-7.7-review not passed at sequencing pre-check" or "completed.yaml NOTE already removed — possible prior partial-success attempt" or "scope-containment violation: third file modified"). `current_phase` and `next_task` remain at `999` / `ifm-final-2` for retry.

2. Verify the spec.md `status:` field if one exists. The inactive-fields-and-migrations spec.md does NOT have a top-level status field; no edit is needed.

3. The active.yaml and completed.yaml edits were performed by the generator — verify they landed correctly:
   ```
   cd /data/projects/wp-component-editor && rg "inactive-fields-and-migrations" .context/praxis/specs/active.yaml
   cd /data/projects/wp-component-editor && rg "^- name: inactive-fields-and-migrations" .context/praxis/specs/completed.yaml
   cd /data/projects/wp-component-editor && rg "inactive-fields-and-migrations entry removed 2026-05-19" .context/praxis/specs/completed.yaml
   ```
   Expected: zero hits in active.yaml; exactly one match for the name field in completed.yaml; zero hits for the NOTE marker text. Mismatch is a Critical post-fix gap — flag in the documentation handoff.

### Step 3a — Assumption Validation Log Audit: SKIPPED

The Assumption Validation Log audit (A1–A7) was completed once at `ifm-review-full`'s documentation step before the spec was reopened. `ifm-final-2` does NOT re-audit A1–A7 — the original closure's audit trail is preserved as-is. The post-reopen Phases 7.6 and 7.7 are tracked via `tasks/index.yaml` (task entries with their own deviations arrays) and `progress/index.yaml` (session entries per task), not via new A-rows in spec.md.

The audit-trail-immutability constraint applies: do NOT edit spec.md from this step. If a defensive verification surfaces a non-final-state A-row, it would only indicate that the original `ifm-final` documentation step failed to enforce closure correctly — and at this point (post-reopen, post-7.7-review) re-opening that audit trail is out of scope. Flag any such state in the documentation handoff for human inspection but do not remediate.

### Step 3b — Deviation Meta-Counter

The task's `deviations:` array in `tasks/index.yaml` is currently `[]`. `ifm-final-2` is unlikely to produce deviations (the scope is deterministic — three localised YAML edits). If the generator handoff reports a deviation:

- Count entries with `budget_counted: true`
- Increment `meta.deviation_tracking.current_count` by that count
- Append `ifm-final-2` to `meta.deviation_tracking.tasks_with_deviations` if at least one deviation is present

Pre-approved planner divergences (`pre_approved: true` with `budget_counted: false`) do not increment the meta-counter — they are descriptive audit trail.

### Step 4 — Diagram Evaluation: SKIPPED

The task's `diagrams:` array is `[]`. `ifm-final-2` does not modify any diagram-relevant code. Skip.

### Commit Message

Per the canonical implementation-step flow:

```
[ifm-final-2]: chore - Re-close inactive-fields-and-migrations spec

Move inactive-fields-and-migrations from active.yaml to completed.yaml (second closure
after the post-original-ifm-final reopen for Phases 7.6 and 7.7). Three edits: remove
the reopened entry from active.yaml; remove the resolved NOTE comment from
completed.yaml; append a new modern-shape entry to completed.yaml with the
post-reopen date and a 4–5 sentence summary distilling the three load-bearing claims
(Inactive Fields visibility + control surface + foundation schema; per-page
auto-migrations + config-editor migrations UI; premium mass-migration admin + per-row
interactive surface + recursive-descent architectural anchor) plus the Phase 7.6/7.7
post-reopen carve-outs (cross-shape × cross-runner e2e coverage matrix +
mass-migration preview layout parity fix; SectionHandleSelect → ScopeHandleSelect
generalisation + content-type mass-migration preview zero-results fix). Mark
ifm-final-2 passed in tasks/index.yaml; set next_task to null. The spec is
re-complete: ten implementation phases (1, 2, 3, 4, 5, 6, 7, 7.5, 7.6, 7.7) plus
closure phase 999 closed.

current_phase: 999 (unchanged)
next_task: ifm-final-2 → null

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

If the task failed (sequencing pre-check halt, NOTE-already-removed halt, or scope-containment violation), the commit message becomes:

```
[ifm-final-2]: chore - Re-close attempt failed: <brief reason>

<Brief description of the failure: which acceptance criterion was unmet, what evidence
the evaluator captured, what resolution path the orchestrator should take next (retry
ifm-final-2 / re-run ifm-7.7-review / human investigation).>

current_phase: 999 (unchanged)
next_task: ifm-final-2 (unchanged; retry expected)

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` per the template's discipline. Keep the first line under 72 characters.

---

## Process Reflection

After producing the documentation result handoff, write a brief process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (multi-handoff loading; sequencing-pre-check verification at documentation time; the `next_task: null` edit; the second-closure framing distinct from first-closure framing). Do not describe what you did — that belongs in the result handoff.

---

## Output

Write the documentation result to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`.
