# Documentation — ifm-7-2

You are the documentation step for ifm-7-2: a React Dialog component that wires the Preview button to the existing fragment endpoint, plus a server-side PendingChange extension that surfaces `sectionId` / `templatePath` / `proposedValues`. Follow `templates/documentation/deviation.md`; this prompt names task-specific anchors.

## Working Directory

`/data/projects/wp-component-editor/`

## Inputs from the Orchestrator

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations/`
- `task_id`: `ifm-7-2`
- `task_title`: "Preview popup via existing fragment endpoint + iframe-in-dialog rendering"
- `task_complexity`: 2hr
- `generator_summary`, `deviation_details`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons`, `diagrams`.

## Steps

Follow `templates/documentation/deviation.md` end-to-end. Task-specific anchors:

### Step 1: Deviation Session File

Write `progress/session-{last_session + 1}.md` using the deviation session variant. Required content for ifm-7-2:

- **Summary**: One sentence on what was implemented (new dialog + server-side PendingChange extension + Playwright test); one on status; one on the load-bearing deviation(s).
- **Files Changed**: Run `git status` and `git diff --stat`. Group as: New (the new dialog + test), Modified (PendingChangeList, MassMigrationPage if portalContainer threading was added, RestController, RestEndpointsTest, possibly AdminPages if themeStylesheetUrl was added, the Playwright spec), and Unchanged-but-relevant.
- **Deviations from Plan**: One subsection per declared deviation. Common candidates listed in Step 4 below.
- **Disposition Shifts**: Reinforced patterns (e.g., portal-container-radix discipline again proved load-bearing for a new Radix consumer); challenged patterns (e.g., the fragment endpoint's response shape needed Layer 3 error-fragment test which wasn't anticipated in the brief); new patterns (e.g., the iframe rendering strategy might warrant a template catalogue entry if a similar dialog is needed elsewhere).
- **Lessons Applied**: Cite every load-bearing lesson — prescribed AND universal. Apply the audit-trail discipline (universal lessons must be explicitly cited). The prescribed set is `[bundle-rebuild-precondition-for-typescript-regressions]`; load-bearing additions are `portal-container-radix`, `playwright-spec-multi-layer-assertion-shape`, and `wp-cross-plugin-hook-contract`. Universal lessons (`test-failures-never-out-of-scope`, `out-of-scope-validation`, `handoff-runtime-read`, `agent-git-discipline`) — cite each with evidence pointers.

### Step 2: Progress Index Update

Edit `progress/index.yaml`: increment `total_sessions`, update `last_session`, append a `type: deviation` entry.

### Step 3: Task Status + Top-Level Index Fields

Edit `tasks/index.yaml`:

- `ifm-7-2` entry: update status, failure_count, last_failure_reason.
- Top-level `current_phase`: phase 7 (no change expected — ifm-7-1 already set it).
- Top-level `next_task`: with ifm-7-2 passed, `ifm-7-review`'s dependencies `[ifm-7-1, ifm-7-2]` are met — `ifm-7-review` becomes next.

### Step 3a: Assumption Validation Log Audit

**Phase 7 closes A5** — "Per-change 'manually edit' action is genuinely useful UX." The combined evidence from ifm-7-1 + ifm-7-2 is now available:

- Did Manually Edit (ifm-7-1) land cleanly with a non-trivial Playwright test exercising the value-override path?
- Did Preview (ifm-7-2) land cleanly with the fragment endpoint integration?
- Is the per-change interactive surface (the four actions together) coherent and usable from the row's UI?

A5's status decision (Confirmed / Refined / Invalidated / left Pending) lives at the documentation step for ifm-7-2 — this is the last implementation task before the phase review, and the review will validate the documentation step's decision rather than re-derive it.

Rules of thumb:

- **Confirmed**: Manually Edit's Playwright test exercises a meaningful value-override (not a trivial happy-path), the dialog opens reliably, and the four-action row is coherent. The affordance "is genuinely useful UX" because real testing surfaced no friction.
- **Refined**: The affordance landed but with a documented caveat (e.g., textarea-JSON fallback for complex shapes is awkward; type detection misses certain currentValue shapes). The assumption holds with a more specific framing.
- **Invalidated**: The affordance landed but testing surfaced no real value (e.g., Manually Edit's only realistic use case duplicates Accept-then-edit-in-post, or the affordance is fragile under common shapes). Spec triggers a cut recommendation.
- **Left Pending**: A5's question is fundamentally about real-world usage, not implementation correctness. If ifm-7-1's test coverage is happy-path only and post-merge usage signal is needed before deciding, leaving A5 Pending is correct.

Edit `spec.md`'s Assumption Validation Log row A5 accordingly. Set `Validated When`, `Validation Method`, and `Outcome` per the rule above. Note the decision in the documentation result handoff under a brief "Assumption Log audit" notes block.

Other rows (A1-A4, A6, A7) are already confirmed by prior phases — no changes expected; note "rows A1-A4, A6, A7 unchanged" in the handoff.

### Step 4: Record Deviations

Likely deviation candidates for ifm-7-2 (per the prompt's decision points):

- **Iframe rendering strategy** (srcdoc / document.write / blob URL). `pre_approved: true` (prompt allowed any of three), `budget_counted: false` (descriptive, planner-allowed choice).
- **Delete-rule preview UX** (Option A banner vs Option B disabled button). `pre_approved: true`, `budget_counted: false`.
- **`wp.apiFetch` vs raw `fetch`** for the fragment endpoint. `pre_approved: true`, `budget_counted: false`.
- **Theme stylesheet URL extension** (conditional). `pre_approved: true`, `budget_counted: false`.
- **`portalContainer` prop threading added through MassMigrationPendingChangeList** if ifm-7-1 didn't anticipate it. `pre_approved: false` (runtime discovery), `budget_counted: true` if real threading work; `budget_counted: false` if it was already threaded.
- **PendingChange extension PHPUnit test split** (combined or separate). `pre_approved: true`, `budget_counted: false`.
- **Radix Dialog primitive escalation** (if absent → custom modal fallback). `pre_approved: false`, `budget_counted: true`. The deviation must explicitly NAME the missing primitive and the chosen fallback so the phase reviewer can decide whether to install it.
- **Server-side proposedValues computation surfaced refactoring opportunities** (e.g., extracting a shared transform helper between Runner and RestController). `pre_approved: false`, `budget_counted: true` if extraction happened; `budget_counted: false` if noted but deferred.

Update `meta.deviation_tracking.current_count` by `n` (count of budget_counted: true entries). Append `ifm-7-2` to `tasks_with_deviations` if not present.

**Run the mechanical verification**:
```
rg '^\s*deviations: \[\]' tasks/index.yaml
```
ifm-7-2 must NOT appear in the output if it had any deviations.

### Step 5: Evaluate Diagrams

ifm-7-2's `diagrams` array is empty. No diagram updates expected. If the new dialog or PendingChange extension touches code referenced by `architecture/overall-architecture.md` (the Mass Migration admin's node was added in ifm-6-2), assess minor-update vs flag-for-review. Generally a leaf-level dialog component does not warrant a diagram update.

### Step 6: Commit Message

Format: `[ifm-7-2]: feat - Preview popup via fragment endpoint + PendingChange extension`

Body: prose covering the dialog component, the server-side extension (sectionId / templatePath / proposedValues), the PHPUnit coverage extension, the Playwright test, the chosen iframe rendering strategy, the delete-rule preview decision. Leave the Co-Authored-By line as `{orchestrator will substitute}`.

If failed, note the failure reason.

### Step 7: Process Reflection

Write `tasks/ifm-7-2/handoffs/process-reflection-documentation.md`. Focus on tool-call friction.

## Output Format

Return the documentation result handoff per `templates/handoff/documentation-result.md`. Include:

- Session file path.
- Final task status + counts.
- Top-level index field updates.
- The commit message.
- Deviation count delta.
- The Assumption A5 decision (Confirmed / Refined / Invalidated / left Pending — with rationale citing the combined Phase 7 evidence).
- Whether re-review is recommended.

## Hard Constraints

- No `git add` / `git commit` / `git push` / `git reset` / `git rebase`. Read-only git only.
- No source modifications.
- No running tests.
- Do not skip the mechanical `rg '^\s*deviations: \[\]'` verification.
- Do not leave A5 untouched if Phase 7's evidence supports a status change — the documentation step is where the audit trail gets recorded.
