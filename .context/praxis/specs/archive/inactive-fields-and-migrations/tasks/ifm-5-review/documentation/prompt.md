# Documentation — ifm-5-review: Phase 5 review

You are the documentation step in a review task pipeline. This adapts `templates/documentation/review.md` minimally — the template covers the full procedure (read prior handoffs → write progress session → update progress index → update task status → evaluate diagrams → craft commit message → process reflection).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-5-review`
- `task_title`: "Phase 5 review"
- `task_complexity`: 1hr
- `review_handoff`: path to the review step's handoff (the review report at `.../reviews/phase-5-review.md` AND the in-task `.../tasks/ifm-5-review/handoffs/review-result-*.md`)
- `human_decision_handoff`: path to the human-decision step's handoff (`.../tasks/ifm-5-review/handoffs/human-decision-result-*.md`)
- `review_fix_handoff`: path to the review-fix step's handoff if that step ran (`.../tasks/ifm-5-review/handoffs/review-fix-result-*.md`). Absent if the human chose APPROVE or BLOCK.
- `task_status_intent`: `passed` (for APPROVE or successful REQUEST_CHANGES) or `failed` (for BLOCK or unresolved REQUEST_CHANGES)
- `last_session`: current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: 5
- `lessons_applied`: any lessons the review-fix step cited as applied

## Step 1 — Read prior handoffs

Read in this order: the review report at `.../reviews/phase-5-review.md`, the in-task review-result handoff, the human-decision handoff, and the review-fix handoff (if present). Capture:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity (Critical / High / Medium / Low), the three Phase 5 appendices' PASS/FAIL or ✓/✗ tallies (Appendix A — Cross-Source Parity Audit; Appendix B — Premium-Suite-Default Verification; Appendix C — Free/Premium Boundary Audit), AC-7 closure status, lesson recommendations, template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, deferred, or skipped; verdict on lessons and template changes; whether any ✗ in an appendix was scoped for inline fix vs deferred.
- **From the review-fix handoff** (if present): which findings were actually applied, validation results (test counts, type-check, lint, PHPUnit), follow-on tasks suggested, whether the fix was split into waves, whether a re-review was recommended.

Do not paraphrase into a lossy summary; the session entry should capture the concrete decisions and outcomes including severity counts, deferred items, and appendix tally changes.

## Step 2 — Write the progress session

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point and populate with review-specific content:

- **Summary**: One or two sentences capturing the verdict (APPROVE / REQUEST_CHANGES + fixes applied / BLOCK), whether Phase 5 is now clean, AC-7 closure status. Example: "Phase 5 review APPROVE; three-layered defence held end-to-end, AC-7 closed. Appendix A 15/15 cases parity-pass; Appendix B 5/5 premium-suite checks pass; Appendix C 5/5 free/premium boundary checks pass."

- **Review findings**: Organise findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and why.

- **Phase 5 appendix outcomes**:
  - **Appendix A — Cross-Source Parity Audit**: per-case parity tally (15 cases), canonical-source pin at three locations (PASS/FAIL per location), case-name enumeration order, sentinel reason strings, ARRAY_FIELD_TYPES, no-fixture-case-duplication. Cite AC-7 status.
  - **Appendix B — Premium-Suite-Default Verification**: `make test` runs RunnerTest unconditionally, `--testdox` 15-data-set discovery, no per-class gating, data-set names legible, test count delta matches.
  - **Appendix C — Free/Premium Boundary Audit**: `Runner.php`'s `use WCE\Migrations\Path` is the only cross-plugin import, no premium imports in free tree, no WP-globals in the runner, A4 Assumption Validation Log row updated to Confirmed.

- **Human decisions**: What the human approved/modified/skipped for code findings, lesson recommendations (Decision 2), and template catalogue updates (Decision 3).

- **Remediation applied** (if review-fix ran): What the review-fix step actually changed, grouped by area:
  - Code (file paths, line ranges, summary of change)
  - Tests (any fixture-case order corrections, any test-shape adjustments)
  - Lessons (which lesson index entries were touched, what changes — typically weight adjustments)
  - Templates (which template catalogue entries were created/modified)
  
  Cite specific file paths and the commit hash if a separate commit was made.

- **Deferrals**: Any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded (e.g., a note in `project-plan.md`, a new pending task entry in `tasks/index.yaml`).

- **Follow-on tasks suggested**: Any follow-on work the review-fix step flagged but did not execute (e.g., "16th fixture case for source-lookup-order coverage to be added during Phase 6 fixture-evolution work").

- **Lessons applied**: Any lessons cited by the review-fix step as influencing its approach. For Phase 5, the canonical lesson `cross-source-schema-parity` (weight 5) may have been weight-confirmed or weight-adjusted as a Decision 2 outcome — record the outcome here. `premium-suite-default-test` and `host-vs-container-path-discipline` may surface as weight increases.

- **Validation**: Final test counts, type-check results, build results for the review-fix wave(s). If review-fix did not run (APPROVE path), record "No validation re-run; Phase 5 implementation validations stand as the closing gate" + cite the make-test count for ifm-5-2.

- **AC-7 closure narrative**: One paragraph stating that Phase 5 closes the AC-7 acceptance criterion ("PHP/TS parity: the PHP migration runner produces byte-identical output to the TS runner across every fixture in parity-cases.json") and how the closure is evidenced (the 15-case parity tally; the canonical-source pin at three locations; the `make test` premium-suite invocation).

Write as clear flowing prose. Use markdown for code references and tables where genuinely clearer (the appendix-outcomes section is naturally tabular).

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a `sessions` entry:
   - `id`: the new session number (zero-padded)
   - `file`: `session-{NNN}.md`
   - `task_id`: `ifm-5-review`
   - `phase`: 5
   - `date`: today's date in `YYYY-MM-DD` form
   - `type`: `review` (or `review-fix` if review-fix ran and modified code; check the human-decision verdict)
   - `verdict`: APPROVE / REQUEST_CHANGES / BLOCK
   - `lessons_applied`: list of lessons the review-fix step applied (typically just the prescribed ones plus any Decision 2 weight adjustments)

## Step 4 — Update the task index

Read `{spec_path}/tasks/index.yaml`. Edit:

- The `ifm-5-review` entry's `status` to `passed` (APPROVE or successful REQUEST_CHANGES) or `failed` (BLOCK or unresolved REQUEST_CHANGES). Update `failure_count` and `last_failure_reason` per the task-status-intent contract.

- Also update the top-level fields:
  - `current_phase`: increment to 6 (Phase 5 complete) — only if the verdict is APPROVE or successful REQUEST_CHANGES.
  - `next_task`: `ifm-6-1` — only if Phase 5 closes cleanly. If BLOCKed, leave at `ifm-5-review` for the human's follow-up.

- If review-fix landed any deviations during remediation, append them to a deviation entry under `ifm-5-review.deviations` AND increment `meta.deviation_tracking.current_count`.

## Step 5 — Evaluate diagrams

Read the architectural diagrams under `.context/praxis/diagrams/architecture/`:

- `reconciliation-flow.md`, `crud-operations.md`, `overall-architecture.md` — Phase 5 added a PHP runner with no production caller yet (REST endpoints and admin pages are Phase 6). No diagram update is warranted at Phase 5 closure; flag the diagram-update budget as carry-forward for Phase 6 (the PHP runner becomes visible in the overall architecture once ifm-6-1's REST endpoint wraps it).

If review-fix touched diagram files for some reason, flag it as a finding (Phase 5 review-fix should not touch diagrams).

## Step 6 — Craft commit message

If review-fix produced unstaged changes (the APPROVE path leaves no code changes; REQUEST_CHANGES path produces fix commits), compose a commit message for those changes:

```
[ifm-5-review]: chore - Close Phase 5 review (<N> findings fixed)

Phase 5 review APPROVE [or REQUEST_CHANGES + remediation applied]. Three-layered
defence for cross-source-schema-parity held end-to-end; canonical-source pin at
three locations verified; PHP runner byte-identical to TS runner across all 15
fixture cases. AC-7 closed. Free/premium dependency direction (A4) validated as
Confirmed.

<If review-fix ran, list the fixes applied here.>

Co-Authored-By: <model name> <noreply@anthropic.com>
```

If review-fix did not run (clean APPROVE), the commit message is brief — typically just the review-task closure narrative + the progress session entry; no source code in the diff.

Hand the commit message to the orchestrator. Do NOT run `git add` or `git commit` yourself.

## Step 7 — Process reflection

Write to `handoffs/process-reflection-documentation.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction (index-file YAML edits that introduced syntax errors, file-glob misses on the review-report path, handoff path resolution friction). Do not narrate what you wrote.

## Step 8 — Report

Return a structured summary following `templates/handoff/documentation-result.md`. Include:

- Session number written
- Task status set (`passed`/`failed`)
- Current_phase advance status (5→6 or stayed)
- Next_task set (`ifm-6-1` if advanced; otherwise the relevant blocker)
- AC-7 closure status (MET / UNMET / PARTIAL with rationale)
- Lesson index edits applied (Decision 2 outcomes)
- Template catalogue edits applied (Decision 3 outcomes)
- Diagrams evaluated (none updated; carry-forward to Phase 6)
- Commit message proposed
- Any anomalies surfaced during documentation

## Boundaries

- Do not modify source code or fixture files. The generator and review-fix are the only writers of source code.
- Do not re-run tests or validation. The evaluator (now the review-fix) is the only test runner.
- Do not run git commands that modify state.
- Do not interpret the human's decisions — pass through.
- Do not revisit the review's findings or re-decide remediation scope. The human-decision handoff is the authoritative scope.
