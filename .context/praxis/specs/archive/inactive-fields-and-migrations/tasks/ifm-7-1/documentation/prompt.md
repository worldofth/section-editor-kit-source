# Documentation — ifm-7-1

You are the documentation step for ifm-7-1: a React component that introduces a four-action per-row UI in the Mass Migration admin page. The generator was instructed under the deviation documentation template (deviations are expected — Manually Edit type detection is best-effort by spec, and the refactors-replace boundary against ifm-6-2's single-Apply scaffold may surface predecessor branches that aren't fully anticipated in the briefing). Follow `templates/documentation/deviation.md` end-to-end; this prompt names the task-specific anchors.

## Working Directory

`/data/projects/wp-component-editor/`

## Inputs from the Orchestrator

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations/`
- `task_id`: `ifm-7-1`
- `task_title`: "PendingChange list UI — accept / delete-value / manually-edit per-row actions"
- `task_complexity`: 2hr
- `generator_summary`, `deviation_details`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons`, `diagrams`.

## Steps

Follow `templates/documentation/deviation.md` literally; the steps below name the task-specific anchors and the audit-trail items unique to Phase 7.

### Step 1: Write the Deviation Session File

Determine next session number = `last_session + 1`. Write `progress/session-{NNN}.md` using the deviation session variant from `templates/session.md`.

Required content for ifm-7-1's session:

- **Summary**: One sentence on what was implemented (new component + refactor of MassMigrationPage + Playwright extension), one sentence on status (`passed` / `failed`), one sentence on the load-bearing deviation(s).
- **Files Changed**: Run `git status` and `git diff --stat`. Use the actual file list. Group as: New (the new component + its test), Modified (MassMigrationPage.tsx, the Playwright spec, any others), Unchanged-but-relevant (mention vite.config.ts wasn't touched because the entry already exists).
- **Deviations from Plan**: One subsection per deviation the generator reported. For each, state what the plan called for, what actually happened, and why. Use the canonical deviation shapes from `templates/documentation/deviation.md` where applicable (the "common cross-language deviation shapes" section is for cross-language tasks — Phase 7 is TS-only, so it doesn't apply here, but the framing discipline does).
- **Disposition Shifts**: Reinforced patterns (e.g., refactors-replace cross-task contract-shift extension proved load-bearing again); challenged patterns (any place a prescribed lesson did not apply or required different shape); new patterns (any candidate lessons or template recommendations that the generator's handoff surfaced).
- **Lessons Applied**: List every load-bearing lesson — prescribed AND universal. Apply the audit-trail discipline from `deviation.md` Step 1 (universal lessons must be cited explicitly, not assumed implicit). The prescribed set is `[playwright-spec-multi-layer-assertion-shape, regression-net-layer-2-surfaces-real-production-bugs, bundle-rebuild-precondition-for-typescript-regressions]`; the cross-task contract-shift lessons (`refactors-replace`, `predecessor-scaffolding-cleanup-at-contract-shift`) are NOT in the prescribed set but are load-bearing for this task — cite them. Universal lessons (`test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `agent-git-discipline`) — cite each with a one-line evidence pointer.

Write as flowing prose; use markdown for inline code / paths / commands.

### Step 2: Update Progress Index

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append a `type: deviation` entry.

### Step 3: Update Task Status + Top-Level Index Fields

Edit `tasks/index.yaml`:

- ifm-7-1 entry: `status` per `overall_status` (or `task_status_intent`), update `failure_count` and `last_failure_reason` per the rules.
- Top-level `current_phase`: ifm-7-1 is in phase 7; if current_phase < 7, update to 7. Otherwise leave.
- Top-level `next_task`: recompute via the priority order. With ifm-7-1 passed, ifm-7-2's dependencies are `[ifm-6-2, ifm-6-3]` (already met) — ifm-7-2 should be next.

### Step 3a: Assumption Validation Log Audit

The spec has an Assumption Validation Log. Walk it as a checklist. Phase 7 is the validation point for **A5**: "Per-change 'manually edit' action is genuinely useful UX." ifm-7-1 ships the affordance; the validation evidence is in the Playwright manually-edit test (does it exercise the affordance with a non-trivial value override and assert correct write-through?) and the deviations (did the generator flag the affordance as natural or as awkward?).

If ifm-7-1's evidence supports moving A5, update it. If A5 needs ifm-7-2's preview-popup interaction to be fully validated, leave A5 at "Pending" and note the deferral in the documentation result handoff's notes block. The most likely outcome is A5 remains Pending — ifm-7-1's evidence is "the affordance landed and works"; A5's question is "is it useful in practice", which requires post-merge usage signal or explicit user testing.

The other rows (A1-A4, A6, A7) are already confirmed by earlier phases — no changes expected. Note "rows A1-A4, A6, A7 unchanged from prior phases; A5 status: <decision>" in the handoff.

### Step 4: Record the Deviation

For each deviation in the generator's handoff, append to `tasks[ifm-7-1].deviations` per the canonical shape. Likely deviation candidates:

- Manually Edit textarea-JSON fallback choice for unusual `currentValue` shapes (Date instance? Symbol?). Likely `pre_approved: false`, `budget_counted: true` (runtime discovery).
- State-machine reshape from `Record<string, RowApplyStatus>` to a per-action discriminated state if generator chose to reshape. Likely `pre_approved: true` (the prompt explicitly allowed the choice), `budget_counted: false`.
- onApplied refresh strategy choice (refetch vs optimistic). Likely `pre_approved: true`, `budget_counted: false`.
- Predecessor-scaffolding cleanup hits the prompt didn't anticipate (e.g., a related CSS rule, a constant, a helper). `pre_approved: false`, `budget_counted: true` if real cleanup work; `budget_counted: false` if descriptive only.
- Playwright spec discoveries (container name mismatch, REST endpoint shape variance, fixture meta key not setting as expected). `pre_approved: false`, `budget_counted: true`.

Update `meta.deviation_tracking.current_count` by `n` (the count of `budget_counted: true` entries) and append `ifm-7-1` to `tasks_with_deviations` if not present.

**Run the mechanical verification** after editing:
```
rg '^\s*deviations: \[\]' tasks/index.yaml
```
ifm-7-1 must NOT appear in the output if it had any deviations. If it does, the task-level array was not populated — re-populate.

### Step 5: Evaluate Diagrams

ifm-7-1's `diagrams` array is empty in the task index. No diagram updates expected. If the generator's changes touched code referenced by any architecture diagram, surface that in the handoff but do not flag a diagram update unless the change is structural.

### Step 6: Craft the Commit Message

Format: `[ifm-7-1]: feat - PendingChange list UI with Accept/Delete/Edit/Preview per-row actions`

Body: prose covering what landed, the refactor of MassMigrationPage's single-Apply scaffold, the Playwright spec refresh (multi-layer + contract-shift refresh disciplines), and the headline deviation. Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}`.

Keep first line under 72 chars. If failed, note the failure reason.

### Step 7: Process Reflection

Write `tasks/ifm-7-1/handoffs/process-reflection-documentation.md` per `templates/handoff/process-reflection.md`. Focus on tool-call friction during the documentation step: which Reads / Edits had to retry, which YAML mutations needed multiple passes, any places the spec.md assumption-log walk surfaced ambiguity.

## Output Format

Return the documentation result handoff per `templates/handoff/documentation-result.md`. Include:

- The session file path.
- The final task status + counts.
- Top-level index field updates (current_phase, next_task).
- The commit message.
- The deviation count delta (`n` added, new `current_count` value).
- The Assumption A5 decision (Confirmed / Refined / left as Pending — with one-sentence rationale).
- Whether re-review is recommended (typically not for standard implementation tasks unless evaluator surfaced concerns the generator could not address).

## Hard Constraints

- Do NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any state-changing git command. Read-only git commands (`git status`, `git diff`, `git log`) are allowed and encouraged.
- Do NOT modify source code.
- Do NOT run tests.
- Do NOT skip the mechanical verification step (`rg '^\s*deviations: \[\]'`).
