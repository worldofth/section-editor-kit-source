# Documentation — ifm-4-review: Phase 4 review

You are the documentation step in a review task pipeline. This adapts `templates/documentation/review.md` minimally — the template is largely generic and covers the full procedure (read prior handoffs → write progress session → update progress index → update task status → evaluate diagrams → craft commit message → process reflection).

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-4-review`
- `task_title`: "Phase 4 review"
- `task_complexity`: 1hr
- `review_handoff`: path to the review step's handoff (`.../tasks/ifm-4-review/handoffs/review-result-*.md` AND the review report at `.../reviews/phase-4-review.md`)
- `human_decision_handoff`: path to the human-decision step's handoff (`.../tasks/ifm-4-review/handoffs/human-decision-result-*.md`)
- `review_fix_handoff`: path to the review-fix step's handoff if that step ran (`.../tasks/ifm-4-review/handoffs/review-fix-result-*.md`). May be absent for APPROVE / BLOCK paths.
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: 4
- `lessons_applied`: any lessons the review-fix step cited as applied

## Step 1 — Read prior handoffs

Read the review report at `.../reviews/phase-4-review.md` (and the review-result handoff in the task folder), the human-decision handoff, and the review-fix handoff (if present). Capture:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK), finding counts by severity, the five Phase 4 appendices' PASS/FAIL or ✓/✗ tallies, lesson or template catalogue recommendations.
- **From the human-decision handoff**: which findings the human approved for remediation, deferred, or skipped; verdict on lessons and template changes; whether any ✗ in an appendix was scoped for inline fix vs deferred.
- **From the review-fix handoff (if present)**: which findings were actually applied, validation results, follow-on tasks suggested, whether the fix was split into waves, whether a re-review was recommended.

Do not paraphrase into a lossy summary; the session entry should capture the concrete decisions and outcomes including severity counts, deferred items, and appendix tally changes.

## Step 2 — Write the progress session

Next session number: `last_session + 1`. Write to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits). Use the session template from `.context/praxis/templates/session.md` as a starting point and populate with review-specific content:

- **Summary**: One or two sentences capturing the verdict (APPROVE / REQUEST_CHANGES + fixes applied / BLOCK), whether the phase is now clean.
- **Review findings**: Organise findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and why.
- **Phase 4 appendix outcomes**: Summarise Appendix A (five-touchpoint completeness audit, five touchpoints), Appendix B (AdminPages.php two-branch parity audit, four parity items), Appendix C (wrapper-component correctness audit, six items), Appendix D (Playwright multi-layer-and-fixture-isolation audit, per-scenario L1/L2/L3 + fixture + dnd-kit + Radix + Accordion), Appendix E (schema freshness audit, three items) — the PASS/FAIL tally and any escalations.
- **Human decisions**: What was approved/modified/skipped for code findings, lessons, and template catalogue.
- **Remediation applied** (if review-fix ran): What was changed, grouped by area (TypeScript types in `src/types/index.ts`, FieldRenderer registration in `src/components/fields/FieldRenderer.tsx`, wrapper component in `src/components/fields/MigrationPathField.tsx`, AdminPages.php integration, regenerated JSON schemas, Playwright spec in `tests/e2e/free/`, meta-config in `tasks/index.yaml`, lessons in `.context/praxis/lessons/`, templates in `.context/praxis/templates/`). Cite file paths and line references.
- **Deferrals**: Any findings deferred to a future phase or follow-on task. Where the deferral is recorded.
- **Follow-on tasks suggested**: Any work flagged but not executed. Phase 5 (PHP runner parity) is the most natural carry-forward — if the review identified contract-shape risks worth pinning early in Phase 5, name them here. Also note any architecture-diagram updates flagged for the `mermaid-diagram` route (e.g., `overall-architecture.md` may want a MigrationsEditor / migration-path field node).
- **Lessons applied**: Lessons cited by review-fix as influencing its approach.
- **Validation**: Final test counts, type-check, lint, schema freshness, build (free), php-test, Playwright (if re-run).

Write as clear flowing prose. Use markdown for inline code references and tables when they are genuinely clearer than prose.

## Step 3 — Update progress index

Read `{spec_path}/progress/index.yaml` and Edit:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ifm-4-review
    task_title: "Phase 4 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [...]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran.

Two-step order: `.md` file first, then index. The index must never reference a missing file.

## Step 4 — Update task status

Read `{spec_path}/tasks/index.yaml`. Update:

**ifm-4-review entry**:
1. `status`: `passed` or `failed` based on `task_status_intent`.
2. `failure_count`: increment by 1 if `failed`; leave unchanged if `passed`.
3. `last_failure_reason`: brief description if `failed`; clear if `passed`.

**Top-level**:
4. `current_phase`: compare ifm-4-review's `phase: 4` with existing `current_phase`. Update if higher; leave if lower or equal.
5. `next_task`: compute per the priority order:
   - (a) retry candidates (`status: failed`, `failure_count < 3`) by phase then position.
   - (b) next pending task whose dependencies are all `passed` or `superseded`, by phase then position.
   - If none remain, `null`.
   
   Expected: if Phase 4 closes cleanly, the next task is `ifm-5-1` (Phase 5's first task — shared parity fixture file; dependency ifm-3-1 is passed). Phase 5 has been unblocked since Phase 3 closed; Phase 4 ran in parallel-eligible mode but the sequential-execution-only feedback memory means it ran first. After Phase 4 closes, `ifm-5-1` is the natural pick.

After updating, check if all Phase 4 tasks (ifm-4-1, ifm-4-2, ifm-4-review) are now `passed`. If so, note Phase 4 completion in your output.

## Step 5 — Evaluate diagrams

If the review-fix step touched code that affects a diagram, evaluate impact. Phase 4's tasks have empty `diagrams` arrays in the global tasks index. However, the project-plan.md's "Diagram Impact" section names `architecture/overall-architecture.md` as affected by Phase 4 (the MigrationsEditor / migration-path field is a new component node worth depicting).

Assess impact:

- **No impact**: review-fix touched code that does not affect any architecture diagram (e.g., Playwright spec edits, schema regeneration, lint fixes). No action — but if `overall-architecture.md` was already flagged as STALE during ifm-4-2's documentation step, the STALE flag carries forward.
- **Minor update**: invoke `/mermaid-diagram update .context/praxis/diagrams/architecture/overall-architecture.md "ifm-4-review remediation: <description>"`.
- **Major update or uncertain**: invoke `/mermaid-diagram update-status .context/praxis/diagrams/architecture/overall-architecture.md outdated "Code changed in ifm-4-review remediation: <reason>"`.

When in doubt, flag for review.

## Step 6 — Craft the commit message

Format: `[ifm-4-review]: chore - Close Phase 4 review (...)`. Keep the first line under 72 characters.

Template (APPROVE path, no remediation):

```
[ifm-4-review]: chore - Close Phase 4 review (APPROVE)

Phase 4 review completed. All five appendices (five-touchpoint
completeness, AdminPages.php two-branch parity, wrapper-component
correctness, Playwright multi-layer-and-fixture-isolation, schema
freshness) cleared. No code findings of severity High or Critical. <N>
Low/Medium findings deferred to future phases / no remediation required.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Template (REQUEST_CHANGES path, remediation applied):

```
[ifm-4-review]: chore - Close Phase 4 review (<N> findings fixed)

Applied inline remediation for <list of finding IDs>. <Brief
description of what was fixed, grouped by area: types, FieldRenderer
registration, MigrationPathField wrapper, AdminPages.php wiring,
schema regen, Playwright spec>. <Any lesson/template updates>.
Validation passes: type-check, lint, test (<X/Y>), schema freshness,
build (free), php-test, Playwright (<wall-clock>).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Template (BLOCK path):

```
[ifm-4-review]: chore - Phase 4 review BLOCKED

<Brief description of the critical issue(s) requiring human
intervention>. ifm-4-review marked as failed in tasks/index.yaml.
Human-decision handoff records the specific blocker(s).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave `{orchestrator will substitute}` as the literal placeholder.

## Step 7 — Process reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: any Edit that hit a uniqueness collision, any Read that surprised you, any path resolution issues. Do not describe what you wrote — that is the documentation-result handoff's job.

## Output

Write to `{spec_path}/tasks/ifm-4-review/handoffs/documentation-result.md` following `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session number written.
- Task status set in `tasks/index.yaml` (`passed` or `failed`).
- Deviations recorded (review tasks usually have empty deviations arrays).
- Diagrams affected (overall-architecture.md possibly).
- Commit message (full text).
- Notes on any orchestrator-action follow-up (e.g., "Phase 4 complete; ready for ifm-5-1 to begin", "overall-architecture.md flagged STALE — follow-up via mermaid-diagram route", "re-review recommended" if review-fix flagged it).

## What You Do NOT Do

- Do not modify source code, tests, schemas, or any deliverable. The remediation is the review-fix step's job.
- Do not commit. The orchestrator runs `git add` and `git commit` after this step returns.
- Do not bypass the Phase 4 appendix-outcomes summary in the session entry. Even an APPROVE path benefits from the five-appendix tally being captured for future-reader auditability.
- Do not skip the Assumption Validation Log audit if A3 has not yet shifted. The review report's findings should have noted A3's status; if A3 is still Pending in spec.md after ifm-4-2 was supposed to confirm it, that is a finding the review report would have surfaced — verify the documentation handoff reflects the correct A3 state.
