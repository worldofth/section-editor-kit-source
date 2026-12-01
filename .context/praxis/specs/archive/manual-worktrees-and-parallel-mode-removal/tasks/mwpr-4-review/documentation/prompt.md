You are the documentation step for `mwpr-4-review` — the Phase 4 review task. This prompt adapts `.context/praxis/templates/documentation/review.md`. Review tasks have a different pipeline shape than implementation tasks: their inputs are the review handoff, the human-decision handoff, and (conditionally) the review-fix handoff. Your job is to record the review outcome, advance the task and progress indexes, and emit the commit message.

Your working directory is `/data/projects/wp-component-editor/`.

Read `.context/praxis/templates/documentation/review.md` for the full schema. Apply it with the following task-specific adaptations.

## Context from the orchestrator

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/manual-worktrees-and-parallel-mode-removal`
- `task_id`: `mwpr-4-review`
- `task_title`: "Phase 4 review"
- `task_complexity`: `1hr`
- `review_handoff`: `tasks/mwpr-4-review/handoffs/review-result.md`
- `human_decision_handoff`: `tasks/mwpr-4-review/handoffs/human-decision-result.md`
- `review_fix_handoff`: `tasks/mwpr-4-review/handoffs/review-fix-result.md` (may be absent if Decision 1 was APPROVE)
- `task_status_intent`:
  - `status: passed` for APPROVE or successful REQUEST_CHANGES remediation
  - `status: failed` for BLOCK or unresolved REQUEST_CHANGES after retries
- `last_session`: passed by the orchestrator
- `review_type`: `phase-review`
- `phase_number`: `4`
- `lessons_applied`: any lessons the review-fix step cited as applied during remediation

## DO NOT COMMIT — Hard Constraint

You MUST NOT run any state-changing git command. The orchestrator owns the commit step.

## Step 1: Read Prior Handoffs

Read in this order:

1. `handoffs/review-result.md` — extract the review's overall verdict, finding counts by severity, lesson recommendations, template-catalogue recommendations, and Phase 4-Specific Analyses verdict.

2. `handoffs/human-decision-result.md` — extract:
   - Decision 1 verdict and per-finding scope
   - Decision 2 verdicts per lesson recommendation
   - Decision 3 verdicts per template-catalogue recommendation

3. `handoffs/review-fix-result.md` (if present) — extract:
   - Findings actually fixed (per finding ID with the Edit applied)
   - Findings deferred or skipped (with rationale)
   - Lesson index changes applied
   - Template catalogue updates applied
   - Re-verification command results
   - Validation results

Do not paraphrase these documents into a lossy summary. The session entry captures concrete decisions and outcomes.

## Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use the **session template** from `.context/praxis/templates/session.md` as the structural starting point, populated with review-specific content:

- `## Summary` — 1-2 sentences. Cite the review verdict (APPROVE / REQUEST_CHANGES / BLOCK), whether remediation was applied, and whether Phase 4 is now clean.

- `## Review findings` — organise findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and why for deferred/skipped.

- `## Phase 4-Specific Analyses summary` — cite the review's appendix findings:
  - Excision Completeness verdict (parallel mode undetectable: yes/no)
  - Cross-Grep Sanity result (15 commands + cross-grep: all passed / which failed)
  - Diagram Coherence verdict (subgraph/end parity, no orphan nodes, Mermaid parses)
  - Lessons Corpus Integrity verdict (total_lessons matches entry count, replacement appropriate)

- `## Human decisions` — what the human approved/modified/skipped at each of the three gates.

- `## Remediation applied` — what review-fix actually changed, grouped by area (code, lessons, templates). Cite specific file paths and line references where helpful. If the fix was split into waves, document each wave separately.

- `## Deferrals` — any findings deferred to future phases or follow-on tasks. State clearly where the deferral is recorded.

- `## Follow-on tasks suggested` — any work review-fix flagged but did not execute.

- `## Lessons applied` — lessons cited by review-fix as influencing its approach.

- `## Validation` — the 15 verification commands' re-verification results from the review-fix handoff, plus `npm run type-check` and `npm run lint` (defence-in-depth).

Write as flowing prose with markdown tables where genuinely clearer (e.g., a findings table with severity columns).

## Step 3: Update the Progress Index

Read `progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: mwpr-4-review
    task_title: "Phase 4 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-ids-cited-by-review-fix-if-any]
```

Choose `type: review` for clean APPROVE outcomes (no remediation), `type: review-fix` for REQUEST_CHANGES paths (most common).

## Step 4: Update Task Status and Index Fields

Read `tasks/index.yaml`. You own the following fields:

**Task-level (the row matching `id: mwpr-4-review`):**

1. **status**: `passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings.
2. **failure_count**: increment by 1 if failed; unchanged on pass.
3. **last_failure_reason**: brief reason if failed; cleared if passed.
4. **lessons**: append any lesson IDs review-fix cited as applied.

**Top-level index fields:**

5. **current_phase**: if `mwpr-4-review` is passing, advance `current_phase` to 5. Phase boundaries only cross when the phase review itself passes — this is the canonical advancement point for Phase 4.
6. **next_task**: set to `mwpr-5-1` — the first task of Phase 5 (MEMORY.md cleanup).

## Step 5: Diagram Evaluation

The review task itself does not directly modify diagrams. However, `mwpr-4-1` (one of the phase's implementation tasks) modified `orchestrator-control-flow.md`. If review-fix applied any further surgical edits to the diagram (e.g., fixing an orphan node identifier flagged as a finding), cite that under the session's `## Remediation applied` section.

State explicitly in the session: "orchestrator-control-flow.md was modified by mwpr-4-1 and re-verified during the review; no further diagram updates are pending after Phase 4 closes" (or cite the review-fix surgery if any).

No other diagrams are affected by Phase 4. The other praxis diagrams (`task-execution-pipeline.md`, `feedback-loop.md`, `template-composition-flow.md`) are mode-agnostic and require no update.

## Step 6: Assumption Validation Log Audit

Phase 4 most directly validates **A7** ("Excising parallel mode from `work-next/SKILL.md` is clean line-range deletion + 3 small surgical edits; zero dangling cross-references"). If `mwpr-4-1`'s documentation step has already updated A7 to `Confirmed`, this review-task documentation step confirms the update is correct (it cites the review's Excision Completeness verdict as supporting evidence) and does not re-write the row.

If the review surfaced findings that pushed A7 from `Confirmed` to `Refined` (e.g., off-by-one shifts surfaced and were fixed during remediation), update the row to `Refined` and cite the specific deviation that surfaced.

## Step 7: Commit Message

Craft a commit message:

```
[mwpr-4-review]: chore - Mark Phase 4 review {verdict}, record session-{NNN}

Phase 4 review verdict: {APPROVE | REQUEST_CHANGES (with N findings remediated) | BLOCK}
Excision completeness: parallel mode undetectable in work-next/SKILL.md and
orchestrator-control-flow.md (cross-grep returns 0 in non-archive locations).
Diagram coherence verified (subgraph/end parity, no orphan references).
Lessons corpus integrity verified (total_lessons: 46, entry count: 46,
lessons-compliance.md:31 replacement appropriate).

{If REQUEST_CHANGES: brief summary of remediation applied}

Co-Authored-By: <model> <noreply@anthropic.com>
```

Use `chore` because the review task itself produces no code change (or only remediation edits to documentation files). The verbatim verdict word goes in the title.

## Step 8: Process Reflection

Write `handoffs/process-reflection-documentation.md`. Focus on:

- Whether the review's three-section spine + Phase 4-Specific Analyses appendix shape worked well for this phase
- Whether the human-decision gate had any friction (e.g., the human asked for clarification on a finding the report didn't enumerate precisely enough)
- Any patterns suggesting template improvements for `phase-review.md` or `documentation/review.md` specifically for documentation-excision phases

## Step 9: Documentation Handoff

Write `handoffs/documentation-result.md` per `.context/praxis/templates/handoff/documentation-result.md`. Include:

- `session_file`: `progress/session-{NNN}.md`
- `task_id_marked_passed_or_failed`: `mwpr-4-review`
- `next_task_set_to`: `mwpr-5-1`
- `current_phase_advanced_to`: `5` (if passing)
- `findings_addressed`: count from review-fix handoff (0 if APPROVE)
- `lesson_changes_applied`: count
- `template_changes_applied`: count
- `assumption_log_updates`: `[A7]` (or whatever rows were updated)
- `diagram_updates`: `none` (or cite review-fix diagram edits)
- `commit_message`: the message from Step 7

## What You Do NOT Do

- Do NOT run any state-changing git command.
- Do NOT modify source files — review-fix has already applied remediation.
- Do NOT re-run validations beyond the 15 verification commands + type-check + lint cited in the review-fix handoff.
- Do NOT advance `current_phase` to 5 if the task status is `failed`.
- Do NOT touch `MEMORY.md` — Phase 5's surface.
