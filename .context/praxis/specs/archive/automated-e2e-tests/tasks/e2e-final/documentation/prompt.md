# Documentation Prompt — e2e-final

You are the documentation step for `e2e-final`. Follow the canonical flow at `.context/praxis/templates/documentation/standard.md`. This prompt adds task-specific guidance — it does not replace the template.

The working directory is `/data/projects/wp-component-editor/`. Prefix shell commands with `cd /data/projects/wp-component-editor/ && …`.

---

## Template Variant

This task uses `documentation/standard.md` (the implementation-task variant). The generator's scope is deterministic (two YAML edits per the manifest's acceptance criteria); no deviation is expected. If the generator reports a deviation in the handoff, autoswitch to the deviation-aware framing.

---

## Closure-Specific Discipline

### Final Session of the Spec

This is the final progress session of the `automated-e2e-tests` spec. Note explicitly in the session summary that:

- The spec is now complete
- All ten implementation phases (1, 2, 3, 4, 5, 6, 7, 7.5, 7.6, 8) plus the closure phase (999) have closed
- The full-spec review's D2 verdict (retire / redesign / accept-Invalidated) and any closure note from review-fix is the authoritative characterisation of the regression-net function outcome
- `next_task: null` (no further work scheduled in this spec)

The session prose should be concise — the generator's deliverable is two YAML edits, so the session captures the closure bookkeeping and the spec's final state, not implementation work.

### Status / Index Updates

After verifying the generator and evaluator outcomes, walk these closure-specific updates:

1. Update `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`:
   - **Pass path**: `e2e-final` status from `pending` to `passed`. `current_phase` stays at `999` (already advanced by e2e-review-full's documentation step). `next_task` advances from `e2e-final` to `null` — the spec is complete.
   - **Fail path** (rare, only if the generator halted on the sequencing pre-check or the evaluator surfaced a Critical finding): `e2e-final` status from `pending` to `failed`; `failure_count` incremented; `last_failure_reason` populated with a brief description (e.g., "e2e-review-full not passed at sequencing pre-check" or "scope-containment violation: third file modified"). `current_phase` and `next_task` remain at `999` / `e2e-final` for retry.

2. Verify the spec.md `status:` field if one exists (some specs carry an explicit status field at the top of spec.md). The automated-e2e-tests spec.md does NOT have a top-level status field; no edit is needed.

3. The active.yaml and completed.yaml edits were performed by the generator — verify they landed correctly:
   ```
   cd /data/projects/wp-component-editor && rg "automated-e2e-tests" .context/praxis/specs/active.yaml
   cd /data/projects/wp-component-editor && rg "^- name: automated-e2e-tests" .context/praxis/specs/completed.yaml
   ```
   Expected: zero hits in active.yaml; exactly one match in completed.yaml. Mismatch is a Critical post-fix gap — flag in the documentation handoff.

### Step 3a — Assumption Validation Log Audit: VERIFICATION ONLY (no edits)

The Assumption Validation Log audit was completed at e2e-review-full's documentation step (closure of A1–A10 final statuses per the human-decision verdict and review-fix amendments). e2e-final is closure bookkeeping only; no further A1–A10 edits are expected.

However, if e2e-review-full's human-decision verdict was clean APPROVE, review-fix did NOT run, and the e2e-review-full documentation step's mandate to update A-rows depends on review-fix having applied them — which it didn't. In that path, A-rows may still be in intermediate state (e.g., A2 still bare Pending from spec.md pre-Phase-9; A8 the same). Verify before concluding the spec is closeable:

1. Read `.context/praxis/specs/automated-e2e-tests/spec.md` lines ~62–88 (the Assumption Validation Log table).
2. For each row A1–A10, check that its Current Status is in a final state — one of `Confirmed`, `Refined` (with explicit qualifier text), `Invalidated` (with explicit qualifier text), `Carried-forward-to-successor-spec` (with explicit successor-spec reference), or otherwise non-`Pending`.
3. If any row is at bare `Pending` without explicit carry-forward rationale, that is a Critical post-fix gap. Document in the documentation handoff the specific row(s) at fault with verbatim quotes of the row's Current Status, and flag for the orchestrator to re-run e2e-review-full's review-fix with the missing closure as approved scope.
4. Do NOT edit spec.md from this step regardless of what you find — the audit-trail-immutability constraint applies (spec.md amendments at this point are review-fix's exclusive scope, and editing here would silently retroactively change the audit trail). The defensive verification's purpose is to surface the gap, not to remediate it.

Pre-Phase-9 baseline (the rows you're verifying against): A1, A3, A4, A5, A6, A7, A9 were Confirmed; A2 and A8 were Pending — carry forward to Phase 9; A10 was "Invalidated — Phase 9 architectural review required". Each of A2 / A8 / A10 should now reflect a final closure (either Refined/Invalidated/Confirmed with qualifier OR an explicit Carry-forward-to-successor-spec annotation). A bare `Pending` status on any of these three is the silent-omission failure mode this verification catches.

Document the post-verification A1–A10 final-status state in the documentation handoff as a brief table with one row per assumption.

### Step 3b — Deviation Meta-Counter

The task's `deviations:` array in `tasks/index.yaml` is currently `[]`. e2e-final is unlikely to produce deviations (the scope is deterministic). If the generator handoff reports a deviation:

- Count entries with `budget_counted: true`
- Increment `meta.deviation_tracking.current_count` by that count
- Append `e2e-final` to `meta.deviation_tracking.tasks_with_deviations` if at least one deviation is present

Pre-approved planner divergences (`pre_approved: true` with `budget_counted: false`) do not increment the meta-counter — they are descriptive audit trail.

### Step 4 — Diagram Evaluation: SKIPPED

The task's `diagrams:` array is `[]`. e2e-final does not modify any diagram-relevant code. Skip.

### Commit Message

Per the canonical implementation-step flow:

```
[e2e-final]: chore - Close automated-e2e-tests spec

Move automated-e2e-tests from active.yaml to completed.yaml with the modern-shape
entry (name, path, status: completed, completed: <YYYY-MM-DD>, summary distilling
the three load-bearing claims). Mark e2e-final passed in tasks/index.yaml; set
next_task to null. The spec is complete: ten implementation phases (1, 2, 3, 4,
5, 6, 7, 7.5, 7.6, 8) plus closure phase 999 closed.

current_phase: 999 (unchanged)
next_task: e2e-final → null

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

If the task failed (sequencing pre-check halt or scope-containment violation), the commit message becomes:

```
[e2e-final]: chore - Close attempt failed: <brief reason>

<Brief description of the failure: which acceptance criterion was unmet, what
evidence the evaluator captured, what resolution path the orchestrator should
take next (retry e2e-final / re-run e2e-review-full / human investigation).>

current_phase: 999 (unchanged)
next_task: e2e-final (unchanged; retry expected)

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

---

## Process Reflection

After producing the documentation result handoff, write a brief process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (multi-handoff loading, sequencing-pre-check verification at documentation time, the `next_task: null` edit). Do not describe what you did — that belongs in the result handoff.

---

## Output

Write the documentation result to `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`.
