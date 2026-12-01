# Documentation Result Handoff Format

The documentation step returns the following information to the orchestrator.

## Fields

### session_file
Absolute path to the progress session `.md` file that was written.

Example: `.context/praxis/specs/my-feature/progress/session-016.md`

### session_number
The session number assigned (integer).

### commit_message
The complete commit message text **for the orchestrator to use** with `git commit`. The documentation step does NOT run `git commit` itself — it returns the message here and the orchestrator (the `/work-next` route) executes the commit after the documentation handoff is received. See `documentation/standard.md` "DO NOT COMMIT — Hard Constraint" for the rationale. Uses the `[task-id]: type - message` format where type is one of: feat, fix, refactor, review, chore. First line under 72 characters. Includes description body and `Co-Authored-By` trailer.

### task_status_intent_received
The `task_status_intent` object passed by the orchestrator. Records what outcome was requested so there is an audit trail linking the orchestrator's intent to the documentation step's action.

- `status`: `passed` or `failed`
- `failure_count`: The failure count at the time of intent construction
- `reason`: Description of why the task failed, or empty string for a passing task

### task_status_change
The status transition that was recorded.

- `from`: Previous status (e.g., `pending`, `failed`)
- `to`: New status (e.g., `passed`, `failed`)

### phase_completed
Whether this task completion caused an entire phase to be marked complete. `null` if no phase completed, otherwise the phase number.

### deviations_recorded
List of deviations recorded during this session. Empty array if no deviations.

Each entry contains:
- `type`: One of `implementation_approach`, `validation_failure`, `requirement_change`, `technical_constraint`
- `description`: What deviated and why

### diagram_updates
Summary of diagram evaluation and actions taken. `null` if the task had no diagrams to evaluate.

When present, contains:
- `diagrams_checked`: Number of diagrams evaluated
- `diagrams_affected`: Number that required action
- `actions`: List of actions taken, each with `path`, `action` (`updated` or `flagged_outdated`), and `reason`

### audit_summary
Optional structured block for audit-style tasks (those whose deliverable is a categorised findings document — round-trip audits, integration audits, end-to-end validation passes). Omit (`null`) for non-audit tasks. When present, captures the headline shape of the audit's deliverable so downstream readers (full-spec reviews, retrospective documentation) can parse audit outcomes without re-reading every audit file in full.

When present, contains:
- `headline_counts`: Map of verdict → count (e.g., `pass`, `partial`, `fail`, `out-of-scope`, `requires-live-run`) summarising the audit's per-unit verdict table
- `medium_findings`: List of standing medium-severity findings, each with `id` and a one-line `description`. Empty array if none stand. Withdrawn-on-closer-read findings are not included here — they belong only inside the deliverable's body for reasoning-trail preservation.
- `high_findings`: List of standing high-severity findings (same shape as `medium_findings`). Empty array if none stand.
- `out_of_scope_observations`: List of out-of-scope observations the audit named, each with `id` (or short label) and a one-line `description` (e.g., live-facilitation boundary observations for conversational-skill audits).
- `routes_audited` / `units_audited`: List of the SKILL.md routes, fixtures, or units audited (whichever vocabulary applies to the task's domain). Use the audit deliverable's vocabulary verbatim.
- `deliverable_path`: Absolute or repository-relative path to the audit deliverable file (e.g., `.context/praxis/specs/<spec>/progress/e2e-validation.md`).

## Assumption Log Audit Notes Block

When the spec has an Assumption Validation Log, the documentation step records the Step 3a audit as
a brief "Assumption Log audit" notes block in this handoff (which rows were considered, which were
updated, which were left as-is, and why — see `documentation/standard.md` Step 3a).

**Name the spec whose AVL is under audit explicitly, and it is the spec-under-review's own AVL** —
the log in `{spec_path}/spec.md` for the task you are documenting. Do **not** audit, cite row IDs
from, or attribute row closures to a *different* spec's AVL, even when the task also edits that other
spec. Tasks that record cross-spec narrative frequently touch a governing/parent spec (e.g. mirroring
an Architecture Overview into `frontend-framework/spec.md`) whose own Assumption Validation Log has a
different row set (different count, different A-IDs, unrelated assumptions). Auditing the governing
spec's rows instead of the spec-under-review's rows — mis-attributing this spec's closures to the
governing spec, or importing the governing spec's row IDs — is a narrative-integrity defect that
survives to phase review. Open `{spec_path}/spec.md`, read its Assumption Validation Log, and audit
exactly those rows; if the task edits a governing spec, state plainly that the governing spec's own
AVL is not what this block audits (and, if the task closes no rows, that the narrative-only edit
closes no rows in the spec-under-review's AVL either). Origin: frontend-flow-restructure ffr-2-review
finding L1 — ffr-2-3's documentation step audited `frontend-framework/spec.md`'s seven-row A1–A7 AVL
instead of the six-row A1–A6 AVL in `frontend-flow-restructure/spec.md`, the spec actually under review.

## Example Output

```yaml
session_file: .context/praxis/specs/my-feature/progress/session-016.md
session_number: 16
commit_message: |
  [mf-2-3]: feat - add validation for compound fields

  Implemented compound field validation using the existing validator
  registry pattern. Each sub-field validates independently and errors
  are aggregated at the compound field level.

  Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null
deviations_recorded: []
diagram_updates:
  diagrams_checked: 1
  diagrams_affected: 0
  actions: []
```
