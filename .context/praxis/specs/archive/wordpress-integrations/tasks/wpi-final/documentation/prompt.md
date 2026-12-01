# Documentation — wpi-final (Spec Closure)

Use `.context/praxis/templates/documentation/standard.md` (the standard variant — the deliverable is a clean YAML move expected to land without deviation; `deviation.md` applies if the generator reports a deviation).

Working directory: `/data/projects/wp-component-editor/`

## Task Anchors

- `spec_path`: `.context/praxis/specs/wordpress-integrations/`
- `task_id`: `wpi-final`
- `task_title`: `Spec completion — remove from active, add to completed`
- `task_complexity`: `15min`
- `prescribed_lessons`: `[]` (empty per `tasks/index.yaml`)
- `diagrams`: `[]` (no diagram impact at spec closure)

## Steps

Follow `templates/documentation/standard.md` for the full procedure. Spec-closure-specific anchors:

### Step 1: Write the Progress Session File

Determine next session number from `progress/index.yaml`. Write `progress/session-{NNN}.md` per `templates/session.md` standard variant.

This is the spec's FINAL session entry. Treat it as a closure record, not just a routine session note. Required content:

- **Summary**: spec closure recorded; both YAML files updated; spec moved from active to completed; total tasks completed (count from `tasks/index.yaml`); total sessions (count from `progress/index.yaml`); span (from spec.created to today).
- **What changed**:
  - `.context/praxis/specs/active.yaml` — wordpress-integrations entry removed.
  - `.context/praxis/specs/completed.yaml` — wordpress-integrations entry appended with status: completed, completed date, summary.
- **Spec retrospective (brief)**: one paragraph reflecting on the spec's arc — what shipped, what notable patterns emerged (cross-phase remediation precedent, agent-browser-as-browser-gate, ~14 lessons applied + 1 new + 2 weight bumps, 13+ template improvements). Keep brief; the full-spec review handles the detailed retrospective.
- **Lessons Applied**: empty array (this task prescribes no lessons). State explicitly: "No lessons prescribed for wpi-final; the closure deliverable is a YAML move that does not engage lesson-prescribed disciplines."

Write as flowing prose. Tables or bullets only where genuinely clearer (e.g., a brief task-count or session-count summary).

Ground the entry in reality via `git status` and `git diff --stat`.

### Step 2: Update Progress Index

Type: `standard` (this is a normal closure). `lessons_applied`: `[]` (empty array per prescribed lessons being empty).

### Step 3: Update Task Status + Index Fields

- `wpi-final.status`: `passed` (per `overall_status` passed by orchestrator).
- `wpi-final.failure_count`: leave unchanged on `passed`.
- `wpi-final.last_failure_reason`: clear to empty.
- `wpi-final.lessons`: leave empty (no lessons applied).
- `current_phase`: already 999 (advanced by wpi-review-full); confirm and leave unchanged.
- `next_task`: recompute. After this task closes, no task remains in `pending` or retry-eligible state. Expected: `next_task: null` (spec is done; all tasks closed).

### Step 3a: Assumption Validation Log Audit

Walk the spec.md A1–A7 log. By the time wpi-final runs, the wpi-review-full documentation step should have already verified the log (Appendix D of the full-spec review and the documentation step's Step 4a). This is a final sanity sweep:

- Confirm every row is in a closed state (`Confirmed` / `Invalidated` / `Refined`).
- Any row still in `Pending` or `Assumed` is a documentation gap — wpi-final's documentation step is the last opportunity. Update the row inline (Read spec.md, Edit the row) with evidence cited from wpi-review-full's handoff or the relevant phase's progress sessions.

Record the audit's per-row outcomes in the documentation result handoff under "Assumption Log audit": rows considered, rows updated (if any), rows confirmed unchanged.

### Step 3b: Deviation Meta-Counter Update

This task typically has no `budget_counted: true` deviations of its own (a YAML move is rarely deviation-shaped). Skip the increment if the generator's `deviations` array is empty or contains only `pre_approved: true, budget_counted: false` entries.

If the generator DID record a budget-counted deviation (e.g., the summary required substantive rewrite because the spec's actual close-state diverged materially from the placeholder text), record it on this task's entry and increment `meta.deviation_tracking.current_count` accordingly.

### Step 3c: Not-Git-Tracked Deliverable Addendum

Skip this step. The deliverable (YAML edits to `.context/praxis/specs/active.yaml` and `completed.yaml`) is fully git-tracked. The standard one-group "Files Changed" section in the session entry is sufficient.

### Step 4: Diagram Evaluation

Skip. `diagrams: []` on this task. The spec's diagram impact was already absorbed at phases 2/4/5/6 documentation steps.

### Step 5: Craft Commit Message

Spec closure deserves a celebratory commit shape — clear, concise, names what just shipped. Standard format with `chore` type (closure is housekeeping, not a feat):

```
[wpi-final]: chore - Close wordpress-integrations spec, record session-NNN

Move the wordpress-integrations entry from active.yaml to completed.yaml.
The spec shipped CF7 + Yoast SEO install, SectionRenderService extraction
with a paired render-content REST route, shortcode pass-through in
text-typed fields (later cross-phase-remediated to remove render-time
wp_kses_post stripping), Yoast SEO content-analysis integration with
dual-path browser coverage, TanStack Query migration of five relational
fields with proactive + reactive nonce-refresh, and a premium-only
ShortcodeField with cross-plugin field-type discovery. Six phases, 27
tasks, validated against the live docker sites via agent-browser
throughout per live-user-reproductions-belong-to-agent-browser-not-
playwright (weight 4).

Update wpi-final status to passed, set next_task to null, register the
final session-NNN progress entry.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Tune the prose to match what wpi-review-full's documentation handoff and the wpi-final generator handoff actually recorded — e.g., if the generator's summary text omitted a notable cross-phase remediation outcome that wpi-review-full's review-fix landed, mention it briefly in the commit body. The commit message is the audit trail's last word for this spec; spend the words on what shipped, not boilerplate.

Leave `{orchestrator will substitute}` as the literal placeholder per `templates/documentation/standard.md` guidance.

### Step 6: Process Reflection

Write a brief process reflection to `tasks/wpi-final/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns specific to spec-closure documentation: progress-index final entry sequencing (write file first, then edit index — the canonical two-step pattern from memory), assumption-log final audit sweep, commit-message word-count vs prose-density trade-off.

## Output Format

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session file path.
- Final task status (`passed` expected).
- Top-level index fields updated (`current_phase` confirmed 999; `next_task` → `null`).
- Commit message (per the chore variant above).
- No follow-on tasks (spec is closed; any follow-ups are future-spec scope).
- No re-review recommended (closure tasks do not get re-reviewed).

## What You Do NOT Do

- Do not commit. The orchestrator handles commits.
- Do not modify source code or run tests.
- Do not edit the YAML files the generator already touched.
- Do not run git state-changing commands. Read-only `git status` / `git diff` / `git log` is allowed.
