# Documentation — ftc-final (Spec Closure)

Use `.context/praxis/templates/documentation/standard.md` (the standard variant — the deliverable is a clean YAML move expected to land without deviation; `deviation.md` applies if the generator reports a budget-counted deviation).

Working directory: `/data/projects/wp-component-editor/`

## Task Anchors

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit/`
- `task_id`: `ftc-final`
- `task_title`: `Spec completion — remove from active, add to completed`
- `task_complexity`: `15min`
- `prescribed_lessons`: `[]` (empty per `tasks/index.yaml`)
- `diagrams`: `[]` (no diagram impact at spec closure; the spec's diagram deliverables — coverage table and prevention diagram — were absorbed at the Phases 1, 2, 7.5, and 10 documentation steps)

## DO NOT COMMIT — Hard Constraint

You MUST NOT run state-changing git commands. The orchestrator handles the commit step after you return your handoff. Read-only git commands (`git status`, `git diff`, `git log`, `git show`) are allowed.

## Steps

Follow `templates/documentation/standard.md` for the full procedure. Spec-closure-specific anchors:

### Step 1: Write the Progress Session File

Determine next session number from `progress/index.yaml`. Write `progress/session-{NNN}.md` per `templates/session.md` standard variant.

This is the spec's FINAL session entry. Treat it as a closure record, not just a routine session note. Required content:

- **Summary**: spec closure recorded; both YAML files updated; spec moved from active to completed; total tasks completed (count from `tasks/index.yaml` — expected 28 at closure); total sessions (count from `progress/index.yaml` — expected ~25 at closure depending on review-fix waves); span (from spec.created 2026-05-25 to today).
- **What changed**:
  - `.context/praxis/specs/active.yaml` — field-type-coverage-audit entry removed.
  - `.context/praxis/specs/completed.yaml` — field-type-coverage-audit entry appended with status: completed, completed date, summary.
- **Spec retrospective (brief)**: ONE paragraph reflecting on the spec's arc — note that the full retrospective belongs to ftc-review-full's session, NOT here. This is a closing-note retrospective, not a full retrospective. Concrete shape: the four substantive gaps closed (coverage table + prevention diagram; field-type JSON schema + loader admin-notice surfacing; free/pro YAML migration + global-section close + Phase 7.5 reclassification; dropdown UX fix + kitchen-sink + spot-check); the spec's load-bearing recurring disciplines (`discovery-first-scope-expansion-vs-phase-boundary-deferral` across Phases 3/4/9; `live-user-reproductions-belong-to-agent-browser-not-playwright` as the browser-gate for Phases 5/6/7/7.5); the canonical template-catalogue instances that landed (Phase 4 → Step-3a `git diff -- spec.md` rule; Phase 8 → create-next-tasks path-reference-verification preflight rule); the spec's one budget-counted deviation (ftc-8-1 IFM-M2 + IFM-M3 regression-net-surfaces-real-production-bugs).
- **Lessons Applied**: empty array (this task prescribes no lessons). State explicitly: "No lessons prescribed for ftc-final; the closure deliverable is a YAML move that does not engage lesson-prescribed disciplines."

Write as flowing prose. Tables or bullets only where genuinely clearer (e.g., a brief task-count or session-count summary).

Ground the entry in reality via `git status` and `git diff --stat`.

### Step 2: Update Progress Index

Type: `standard` (this is a normal closure). `lessons_applied`: `[]` (empty array per prescribed lessons being empty).

Write the session `.md` file BEFORE editing the index. Two-step pattern; see `templates/documentation/standard.md` Step 2 for the rationale.

### Step 3: Update Task Status + Index Fields

- `ftc-final.status`: `passed` (per `overall_status` passed by orchestrator).
- `ftc-final.failure_count`: leave unchanged on `passed`.
- `ftc-final.last_failure_reason`: clear to empty.
- `ftc-final.lessons`: leave empty (no lessons applied).
- `current_phase`: already 999 (advanced by ftc-10-review and held at 999 by ftc-review-full); confirm and leave unchanged.
- `next_task`: recompute. After this task closes, no task remains in `pending` or retry-eligible state. Expected: `next_task: null` (spec is done; all 28 tasks closed).

### Step 3a: Assumption Validation Log Audit (final sanity sweep)

Walk the spec.md A1–A7 log. By the time ftc-final runs, ftc-review-full's documentation step's Step 4a should have already verified the log (with Appendix D of the full-spec review serving as the analytical input). This is the spec's TRULY-LAST sanity sweep:

- Confirm every row is in a closed state (`Confirmed` / `Invalidated` / `Refined`).
- Any row still in `Pending` or `Assumed` is a documentation gap — ftc-final's documentation step is the absolute last opportunity. Update the row inline (Read spec.md, Edit the row) with evidence cited from ftc-review-full's handoff or the relevant phase's progress sessions per the Step-3a `git diff -- spec.md` verification rule from `templates/documentation/standard.md`.

Record the audit's per-row outcomes in the documentation result handoff under "Assumption Log audit": rows considered, rows updated (if any — expected: none at this point), rows confirmed unchanged.

Per the verification rule: if the audit narrative claims a row update, `git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md` MUST show concrete changes to the row(s) named. The narrative without the diff is the canonical failure mode (Phase 4 review's M2 finding).

### Step 3b: Deviation Meta-Counter Update

This task typically has no `budget_counted: true` deviations of its own (a YAML move is rarely deviation-shaped). Skip the increment if the generator's `deviations` array is empty or contains only `pre_approved: true, budget_counted: false` entries.

If the generator DID record a budget-counted deviation (e.g., the summary required substantive rewrite because the spec's actual close-state diverged materially from the placeholder text), record it on this task's entry and increment `meta.deviation_tracking.current_count` accordingly. At task-creation time the spec's `current_count: 1` (from ftc-8-1 IFM-M2/M3 regression-net-surfaces-real-production-bugs); ftc-final increment would bring it to 2.

### Step 3c: Not-Git-Tracked Deliverable Addendum

Skip this step. The deliverable (YAML edits to `.context/praxis/specs/active.yaml` and `completed.yaml`) is fully git-tracked. The standard one-group "Files Changed" section in the session entry is sufficient.

### Step 4: Diagram Evaluation

Skip. `diagrams: []` on this task. The spec's diagram impact (coverage table at Phases 1, 7.5, 10; prevention diagram at Phases 2, 7.5) was already absorbed at those documentation steps.

### Step 5: Craft Commit Message

Spec closure deserves a celebratory commit shape — clear, concise, names what just shipped. Standard format with `chore` type (closure is housekeeping, not a feat):

```
[ftc-final]: chore - Close field-type-coverage-audit spec, record session-NNN

Move the field-type-coverage-audit entry from active.yaml to completed.yaml.
The spec closed four gaps in the field-type surface across the dual free/
premium plugin topology: a 43-row coverage table + prevention diagram for
preventing future omissions (Phases 1-2); a FieldTypeConfig type + field-
type.schema.json + AdminPages capture-and-surface loader replacing silent-
skip with screen-gated admin notices (Phases 3-4); free→pro YAML migration
of 11 premium field-type YAMLs + global-section authoring + Phase 7.5
reclassification adjusting link/icon/block-padding back to free tier
(Phases 5-7.5); removal of the search.trim() length-gate from usePostSearch
and useUserSearch so relational dropdowns open with a loading state +
result list without typing (Phase 7), regression-pinned by kitchen-sink
extensions and a synthetic Playwright spot-check (Phases 8-9). Phase 10
ran a two-pass acceptance audit closing the coverage table.

Ten phases, 28 tasks, ~25 sessions. Validation gate was agent-browser
against live docker sites for Phases 5/6/7/7.5 per live-user-reproductions-
belong-to-agent-browser-not-playwright (weight 4). Schema-generation-
invariant weight bumped 1→2 at Phase 3 review-fix.

Update ftc-final status to passed, set next_task to null, register the
final session-NNN progress entry.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Tune the prose to match what ftc-review-full's documentation handoff and the ftc-final generator handoff actually recorded — e.g., if the generator's summary text omitted a notable cross-phase remediation outcome that ftc-review-full's review-fix landed (a Phase 4 / Phase 8 / Phase 9 / Phase 10 carryforward closure), mention it briefly in the commit body. If the actual session-count or lesson-weight bump differs from the placeholders above, adjust. The commit message is the audit trail's last word for this spec; spend the words on what shipped, not boilerplate.

Leave `{orchestrator will substitute}` as the literal placeholder per `templates/documentation/standard.md` guidance.

### Step 6: Process Reflection

Write a brief process reflection to `tasks/ftc-final/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns specific to spec-closure documentation: progress-index final entry sequencing (write file first, then edit index — the canonical two-step pattern from memory), assumption-log final audit sweep (Step 3a `git diff -- spec.md` verification), commit-message word-count vs prose-density trade-off, the `next_task: null` recompute.

## Output Format

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session file path.
- Final task status (`passed` expected).
- Top-level index fields updated (`current_phase` confirmed 999; `next_task` → `null`).
- Commit message (per the chore variant above).
- No follow-on tasks (spec is closed; any follow-ups are future-spec scope).
- No re-review recommended (closure tasks do not get re-reviewed).
- `audit_summary: null` (this is a YAML-move closure task, not a round-trip audit).

## What You Do NOT Do

- Do not commit. The orchestrator handles commits.
- Do not modify source code or run tests.
- Do not edit the YAML files the generator already touched.
- Do not run git state-changing commands. Read-only `git status` / `git diff` / `git log` is allowed.
