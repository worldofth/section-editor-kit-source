# Documentation Prompt — sba-8-1: Live-Render Brand Review

You are the documentation step for sba-8-1. Read `.context/praxis/templates/documentation/deviation.md` now, in full, and follow it as your base procedure — it owns the session-writing flow, the progress-index two-step update, the task-status fields, Step 3a (Assumption Validation Log audit, with the mandatory `git diff -- spec.md` verification after any narrated row update), Step 3b (deviation meta-counter), the diagram step, the commit-type selector, and the audit_summary block for audit-style tasks. This prompt layers the sba-8-1 specifics. Use the deviation variant because this is a design-judgement task that produced verdicts and (conditionally) brand-file write-backs; if the pipeline recorded zero deviations and zero brand edits, the same template still applies — record "no deviation" honestly.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/sek-brand-application`.

## Inputs Specific To This Task

This task's pipeline has five steps, so read all handoffs: `generator-result` (the audit + proposed write-backs), `evaluator-result` (the two-pass audit + scope gate), `human-decision-result` (the maker's per-write-back verdicts), and `write-back-result` (what was actually applied to the brand files). Ground the session in reality with `git status` and `git diff --stat` — the committed diff is the deliverable `brand-verification.md`, the screenshots under `handoffs/screenshots/`, and whatever brand-file edits the maker approved (possibly none).

## Task-Specific Overlays

1. **Session content.** Record the four verdicts (temperature-coordinate reading with its app-scoped partiality, amber-by-absence outcome, the four-principles field-edge verdicts, the one-primary audit), the maker's decision at the gate (which write-backs approved / modified / declined), and what the write-back step actually changed in the brand files. Carry the hand-forwarded Phase 7 observations (the blocking `cannotSaveAlert`, the `scopeHandleErrorMessage` idiom) as noted-and-seen so the audit trail closes them. Populate the `audit_summary` block — this is an audit-style task.

2. **Step 3a — Assumption Validation Log (A6 and A7 are THIS task's rows).** Confirm the AVL section's presence by reading `spec.md` first (it carries A1–A8; do NOT record "no AVL section"). Then close the two rows this phase's live render was scoped to:
   - **A6 (temperature coordinate lands on 40–45)** — currently `Pending`. Set its status from the maker-confirmed temperature verdict: `Confirmed` if the app-scoped reading landed on/near the committed coordinate, `Refined` if the maker accepted a revised app-scoped position, or `Challenged` if it did not land. Set `Validated When` to `Phase 8 (sba-8-1)`, `Validation Method` to the live-render evidence (screenshots + the maker gate), and `Outcome` to a one-sentence app-scoped verdict that preserves the partiality (marketing surfaces re-verify later).
   - **A7 (amber resolves by absence)** — currently `Pending`, accruing evidence. Set to `Confirmed` if no ambient amber appeared (the expected outcome), or `Challenged`/`Invalidated` if the I6 tripwire fired.
   After any narrated A6/A7 edit, run the mandatory `git diff -- .context/praxis/specs/sek-brand-application/spec.md` and confirm non-empty hunks against those rows before declaring Step 3a done. A narrated-but-not-edited row is the known failure mode.

3. **Diagrams.** Empty `diagrams` array — skip the diagram step.

4. **next_task routing.** On a passed task: `next_task` becomes `sba-8-2` (its only dependency, sba-8-1, is then passed). `current_phase` is already 8. On failure, follow the template's failure routing.

## Hard Constraints

- No state-changing git commands; the commit message goes in the handoff's `commit_message` field with the `{orchestrator will substitute}` Co-Authored-By placeholder.
- Session `.md` first, then `progress/index.yaml`.
- Commit type: `feat` if brand write-backs landed (a brand-file capability change) or `docs` if the deliverable is the only change (pure verification document). Pick per the selector against what actually committed.

## Output

Return results per `.context/praxis/templates/handoff/documentation-result.md`, with the `audit_summary` block populated. Write the process reflection to `handoffs/process-reflection-documentation.md`.
