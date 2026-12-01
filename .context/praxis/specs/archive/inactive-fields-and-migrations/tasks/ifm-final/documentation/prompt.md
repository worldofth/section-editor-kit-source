# Documentation Prompt — ifm-final

You are the documentation step for `ifm-final`. Follow the canonical flow at `.context/praxis/templates/documentation/standard.md`. This prompt adds task-specific guidance — it does not replace the template.

The working directory is `/data/projects/wp-component-editor/`. Prefix shell commands with `cd /data/projects/wp-component-editor/ && …`.

---

## Template Variant

This task uses `documentation/standard.md` (the implementation-task variant). The generator's scope is deterministic (two YAML edits per the manifest's acceptance criteria); no deviation is expected. If the generator reports a deviation in the handoff, autoswitch to the deviation-aware framing.

---

## Closure-Specific Discipline

### Final Session of the Spec

This is the final progress session of the `inactive-fields-and-migrations` spec. Note explicitly in the session summary that:

- The spec is now complete
- All eight implementation phases (1, 2, 3, 4, 5, 6, 7, 7.5) plus the closure phase (999) have closed
- The full-spec review's Recommendation (APPROVE) and any closure note from review-fix is the authoritative characterisation of the spec's outcome
- `next_task: null` (no further work scheduled in this spec)

The session prose should be concise — the generator's deliverable is two YAML edits, so the session captures the closure bookkeeping and the spec's final state, not implementation work.

### Status / Index Updates

After verifying the generator and evaluator outcomes, walk these closure-specific updates:

1. Update `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`:
   - **Pass path**: `ifm-final` status from `pending` to `passed`. `current_phase` stays at `999` (already advanced by ifm-review-full's documentation step). `next_task` advances from `ifm-final` to `null` — the spec is complete.
   - **Fail path** (rare, only if the generator halted on the sequencing pre-check or the evaluator surfaced a Critical finding): `ifm-final` status from `pending` to `failed`; `failure_count` incremented; `last_failure_reason` populated with a brief description (e.g., "ifm-review-full not passed at sequencing pre-check" or "scope-containment violation: third file modified"). `current_phase` and `next_task` remain at `999` / `ifm-final` for retry.

2. Verify the spec.md `status:` field if one exists (some specs carry an explicit status field at the top of spec.md). The inactive-fields-and-migrations spec.md does NOT have a top-level status field; no edit is needed.

3. The active.yaml and completed.yaml edits were performed by the generator — verify they landed correctly:
   ```
   cd /data/projects/wp-component-editor && rg "inactive-fields-and-migrations" .context/praxis/specs/active.yaml
   cd /data/projects/wp-component-editor && rg "^- name: inactive-fields-and-migrations" .context/praxis/specs/completed.yaml
   ```
   Expected: zero hits in active.yaml; exactly one match in completed.yaml. Mismatch is a Critical post-fix gap — flag in the documentation handoff.

### Step 3a — Assumption Validation Log Audit: VERIFICATION ONLY (no edits)

The Assumption Validation Log audit was completed at ifm-review-full's documentation step (closure of A1–A7 final statuses per the human-decision verdict and review-fix amendments). ifm-final is closure bookkeeping only; no further A1–A7 edits are expected.

However, if ifm-review-full's human-decision verdict was clean APPROVE, review-fix did NOT run, and the ifm-review-full documentation step's mandate to update A-rows depends on review-fix having applied them — which it didn't. In that path, A-rows may still be in intermediate state (e.g., A5 still bare "Confirmed" from the ifm-7-2 documentation step's incorrect framing, requiring "Refined" per Phase 7 review's correction). Verify before concluding the spec is closeable:

1. Read `.context/praxis/specs/inactive-fields-and-migrations/spec.md` lines ~56–66 (the Assumption Validation Log table).
2. For each row A1–A7, check that its Current Status is in a final state — one of `Confirmed`, `Refined` (with explicit qualifier text), `Invalidated` (with explicit qualifier text), `Carried-forward-to-successor-spec` (with explicit successor-spec reference), or otherwise non-`Pending`.
3. If any row is at bare `Pending` without explicit carry-forward rationale, that is a Critical post-fix gap. Document in the documentation handoff the specific row(s) at fault with verbatim quotes of the row's Current Status, and flag for the orchestrator to re-run ifm-review-full's review-fix with the missing closure as approved scope.
4. Do NOT edit spec.md from this step regardless of what you find — the audit-trail-immutability constraint applies (spec.md amendments at this point are review-fix's exclusive scope, and editing here would silently retroactively change the audit trail). The defensive verification's purpose is to surface the gap, not to remediate it.

Pre-Phase-999 baseline (the rows you're verifying against): A1 (handle pattern) Confirmed, A2 (save_post bypass) Confirmed, A3 (dropdown picker) Confirmed, A4 (premium reads free) Confirmed, A5 (manually-edit "used in practice") Refined per Phase 7 review correction, A6 (TS/PHP runner parity) Confirmed both sides, A7 (post-mount buffer drain) Confirmed. Each row should reflect its final state at HEAD. A bare `Pending` status on any row or A5 still reading "Confirmed" (not "Refined") is the silent-omission failure mode this verification catches.

Document the post-verification A1–A7 final-status state in the documentation handoff as a brief table with one row per assumption.

### Step 3b — Deviation Meta-Counter

The task's `deviations:` array in `tasks/index.yaml` is currently `[]`. ifm-final is unlikely to produce deviations (the scope is deterministic). If the generator handoff reports a deviation:

- Count entries with `budget_counted: true`
- Increment `meta.deviation_tracking.current_count` by that count
- Append `ifm-final` to `meta.deviation_tracking.tasks_with_deviations` if at least one deviation is present

Pre-approved planner divergences (`pre_approved: true` with `budget_counted: false`) do not increment the meta-counter — they are descriptive audit trail.

### Step 4 — Diagram Evaluation: SKIPPED

The task's `diagrams:` array is `[]`. ifm-final does not modify any diagram-relevant code. Skip.

### Commit Message

Per the canonical implementation-step flow:

```
[ifm-final]: chore - Close inactive-fields-and-migrations spec

Move inactive-fields-and-migrations from active.yaml to completed.yaml with the
modern-shape entry (name, path, status: completed, completed: <YYYY-MM-DD>, summary
distilling the three load-bearing claims: Inactive Fields visibility + control surface
+ foundation schema; per-page auto-migrations + config-editor migrations UI; premium
mass-migration admin + per-row interactive surface + recursive-descent architectural
anchor). Mark ifm-final passed in tasks/index.yaml; set next_task to null. The spec is
complete: eight implementation phases (1, 2, 3, 4, 5, 6, 7, 7.5) plus closure phase 999
closed.

current_phase: 999 (unchanged)
next_task: ifm-final → null

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

If the task failed (sequencing pre-check halt or scope-containment violation), the commit message becomes:

```
[ifm-final]: chore - Close attempt failed: <brief reason>

<Brief description of the failure: which acceptance criterion was unmet, what evidence
the evaluator captured, what resolution path the orchestrator should take next (retry
ifm-final / re-run ifm-review-full / human investigation).>

current_phase: 999 (unchanged)
next_task: ifm-final (unchanged; retry expected)

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` per the template's discipline. Keep the first line under 72 characters.

---

## Process Reflection

After producing the documentation result handoff, write a brief process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (multi-handoff loading, sequencing-pre-check verification at documentation time, the `next_task: null` edit). Do not describe what you did — that belongs in the result handoff.

---

## Output

Write the documentation result to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`.
