# Documentation: audit-4-2 (deviation variant)

You are the documentation agent for `audit-4-2` (Phase 4 of the `audit-route` spec). Generator and evaluator have completed. This task uses the **deviation template** (NOT standard) because:

1. `requires_human_review: true` on this task
2. Three assumption-validation log row updates (A1, A2, A10) are load-bearing
3. The reality-test outcome is recorded as a Deviation note regardless of whether it surfaced issues

This prompt **adapts** `.context/praxis/templates/documentation/deviation.md`. Read the base template first; everything below is task-specific identity injection.

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-4-2
- `spec`: audit-route
- `phase_number`: 4
- `diagrams`: []
- `prescribed_lessons`: [handoff-runtime-read, test-failures-never-out-of-scope, cross-source-schema-parity]
- `next_task_on_passed`: audit-4-review
- `current_phase_after_completion`: 4 (do NOT advance — Phase 4 review is the next task)
- `commit_type`: feat
- `requires_human_review`: true

## Step 3a — Assumption Validation Log Update (LOAD-BEARING — THREE ROWS)

Unlike audit-3-3 which updated one row (A5), **audit-4-2 must update three rows: A1, A2, and A10** in `.context/praxis/specs/audit-route/spec.md`.

1. Read the generator handoff's `## Reality-Test Execution Notes` section. Extract each verdict (Confirmed / Refined / Invalidated) and the rationale.

2. Edit `.context/praxis/specs/audit-route/spec.md`'s § Assumption Validation Log table. Find each row:

   ```
   | A1 | Verifier role meaningfully improves precision over finder-only output | Assumed (medium confidence) | Pending | After Phase 4 reality-test | Compare verifier-passed findings against finder-raw findings on a single area; assess false-positive reduction qualitatively | - |
   | A2 | Deterministic-pre-filter pattern delivers signal-to-noise gains here as in Semgrep/IRIS | Assumed (medium confidence) | Pending | After Phase 4 reality-test | Run a category with pre-filter and a category without; compare finding-volume and verifier-pass-rate | - |
   | A10 | Per-area-per-category finder dispatch parallelises better than per-category-across-areas | Assumed (medium confidence) | Pending | After Phase 4 reality-test | Implementation choice; review whether the agent count is manageable and whether finders complete cleanly | - |
   ```

3. For each row, update the `Current Status` column (Pending → Confirmed / Refined / Invalidated per the handoff verdict) AND the `Outcome` column (one-to-two-sentence summary cited from the handoff).

   **Outcome guidance per row**:
   - **A1 Outcome**: cite verifier-vs-finder precision observation. Example Confirmed: "Verifier dropped N contradicted findings and downgraded M to uncertain across the react-editor-fields area; verified findings preserve full evidence chain." Example Refined: "Verifier behaviour mostly aligned with expectations but deterministic-check re-execution surfaced cases where the catalogue's pre-filter command needs tightening."
   - **A2 Outcome**: cite pre-filter vs no-pre-filter comparison. Example: "Pre-filter category (dead-code) produced N findings at M% verifier-pass-rate; no-pre-filter category (comments) produced P findings at Q% verifier-pass-rate, supporting the signal-to-noise hypothesis at this codebase."
   - **A10 Outcome**: cite dispatch-shape observation. Example: "Single-area dispatch produced N finder + N verifier subagents in two waves; both completed cleanly within Task-tool parallel-dispatch capacity, supporting per-area batching at v1 scale."

4. Use the Edit tool with each row's verbatim text as `old_string`. Three separate Edits (one per row) are clearer than one combined Edit. Preserve all other columns and rows.

This is the canonical exception to the "documentation does not modify spec" pattern — the deviation template's Step 3a is the load-bearing reason this task uses deviation.md.

## Progress Session

Write progress session at `.context/praxis/specs/audit-route/progress/{NNN}-audit-4-2.md` where NNN is the next sequence number. Use the deviation template's session format — include the reality-test outcome, the three A-verdicts, and any in-scope fixes from generator Deviations.

Edit `progress/index.yaml` to register the new session.

## Status Update

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Find audit-4-2's entry. Set `status`:

- `verdict: pass` → `status: passed`
- `verdict: iterate` → keep `status: pending` and append `last_failure_reason`
- `verdict: fail` → `status: failed` and append `last_failure_reason`

If `status: passed`, set `next_task: audit-4-review` at the top of the file. Do NOT change `current_phase`; remains 4 (Phase 4 review is the next task).

If the generator handoff names `deviations` array entries (in-scope fixes, A-verdicts, audit-folder reuse/creation decision), update the audit-4-2 task entry's `deviations: []` array with brief deviation summaries.

## Commit

The orchestrator runs the commit. Format:

```
[audit-4-2]: feat - Phase 4 (verifier pass) procedure + reality-test

Expands the Phase 4 stub into the full procedure in .frameworks/praxis/
routes/audit/SKILL.md. Phase 4 dispatches one verifier subagent per
completed finder using templates/generator/audit-verifier.md; verifier
prefers deterministic checks where catalogue supplies them, falls back
to source re-reading; marks findings verified|contradicted|uncertain;
drops contradicted; verifier output replaces finder raw as the area's
authoritative findings. Includes single-area reality-test against
.context/praxis/audit/<date>-<n>/ producing finder + verifier handoff
pairs; A1 (verifier precision) → <verdict>, A2 (deterministic-pre-
filter signal-to-noise) → <verdict>, A10 (per-area-per-category
dispatch) → <verdict>. <In-scope fix line if applicable>.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

Three `<verdict>` placeholders get the actual verdicts from the generator handoff. The "In-scope fix line" is added only if any fix was applied.

## Boundaries

- You do not modify SKILL.md or any other generator-produced files.
- You DO modify spec.md (the A1, A2, A10 rows) — deviation template's documented exception.
- You DO modify tasks/index.yaml (status, next_task, deviations array for audit-4-2 entry).
- You DO write progress/index.yaml and the per-session .md file.
- You do not run validations. The evaluator handled that.

## Human Review Notice

This task has `requires_human_review: true`. After your documentation step completes, the work-next orchestrator should pause and present the audit-4-2 outcome to the human BEFORE advancing to audit-4-review. The pause is the orchestrator's responsibility, not yours.

## Output Format

Write `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`. Use the deviation template's section structure (include the three A-row updates and any deviation summary).
