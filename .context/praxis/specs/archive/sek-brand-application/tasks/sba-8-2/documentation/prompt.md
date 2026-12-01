# Documentation Prompt — sba-8-2: Closure Audit

You are the documentation step for sba-8-2. Read `.context/praxis/templates/documentation/standard.md` now, in full, and follow it as your base procedure — it owns the session-writing flow, the progress-index two-step update, the task-status fields, Step 3a (Assumption Validation Log audit, with the mandatory `git diff -- spec.md` verification after any narrated row update), the commit-type selector, and the audit_summary block for audit-style tasks. This prompt layers the sba-8-2 specifics. Use the standard variant — this is a clean verification pass expected to record no deviation; if the generator reported a blocker, honour the `task_status_intent` the orchestrator passes.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## This Step Owns The spec.md Closure Writes

The generator and evaluator ran the gates and the sweep and assembled the evidence but deliberately did NOT edit `spec.md`. You write the closure state, driven by `closure-audit.md` and the evaluator's authoritative gate results:

1. **Step 3a — Assumption Validation Log FINAL statuses (A1–A8).** Confirm the AVL section's presence by reading `spec.md` first (it carries A1–A8; do NOT record "no AVL section"). Walk every row as a checklist:
   - A1–A5 and A8 should already be `Confirmed` / `Validated` from earlier phases — confirm each is in its closed state and correct any that drifted, citing the closure evidence.
   - A6 (temperature) and A7 (amber) were closed by sba-8-1 — confirm they carry sba-8-1's final verdicts; do not re-open them.
   The closure contract is that A1–A8 are ALL in a terminal state (Confirmed / Validated / Refined / Challenged / Invalidated) with no row left at `Pending`. After any narrated row edit, run `git diff -- .context/praxis/specs/sek-brand-application/spec.md` and confirm non-empty hunks against the named rows before declaring Step 3a done.

2. **Phases table.** In `spec.md`'s Implementation Phases table, set the Phase 8 row's Status to complete/done (matching the convention the earlier completed rows use). This is a spec.md edit; the same `git diff -- spec.md` verification covers it.

3. **Record spec-completion readiness.** In the session prose, state whether the spec is closure-ready for `sba-final` (all gates green, sweep dry, A1–A8 terminal, acceptance criteria met) or name the blockers that hold closure open. Do NOT move the spec to completed.yaml — that is sba-final's job; you only record the readiness state.

## Overlays

- **Session content.** Record the closure verdict, the gate-set results (from the evaluator's authoritative run), the sweep reconciliation summary, and the A1–A8 final-status table. Populate the `audit_summary` block — this is an audit-style task.
- **Diagrams.** Empty `diagrams` array — skip the diagram step.
- **next_task routing.** On a passed task, the next pending task whose dependencies are satisfied is `sba-8-review` (its dependencies sba-8-1 and sba-8-2 are then both passed) — the phase review is part of Phase 8 and must run before the phase boundary is crossed. On a blocker/failure, follow the template's failure routing.

## Hard Constraints

- No state-changing git commands; the commit message goes in the handoff's `commit_message` field with the `{orchestrator will substitute}` Co-Authored-By placeholder.
- Session `.md` first, then `progress/index.yaml`.
- Commit type: `chore` (a closure-verification pass whose committed artefacts are the deliverable + spec.md status updates — no production code, no tests).

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`, with the `audit_summary` block populated and the spec-completion-readiness statement in the session. Write the process reflection to `handoffs/process-reflection-documentation.md`.
