# Documentation — Full-Spec Review (discovery-framework-v2)

You are the documentation step for the full-spec closure review of `discovery-framework-v2`. This prompt adapts `.context/praxis/templates/documentation/review.md`. Read the base template for the canonical How-to-Work flow; this prompt extends it with closure-phase specifics.

## Working Directory

Your working directory is `/data/projects/wp-component-editor/`. The spec being documented is at `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. Your only deliverable is the handoff plus the session file plus the index edits. See `.context/praxis/templates/documentation/standard.md` for the full rationale.

Read-only git commands are encouraged: `git status`, `git diff`, `git log`, `git show`. Use these to ground your progress entry in reality.

## Context

You receive from the orchestrator:

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/`
- `task_id`: `df2-review-full`
- `task_title`: "Full-spec review"
- `task_complexity`: `2hr`
- `review_handoff`: path to `handoffs/review-result.md`
- `human_decision_handoff`: path to `handoffs/human-decision-result.md`
- `review_fix_handoff`: path to `handoffs/review-fix-result.md` (present if review-fix ran; absent for clean APPROVE)
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: the current `last_session` value from `progress/index.yaml` (expected: 14)
- `review_type`: `full-spec-review`
- `phase_number`: absent (this is a full-spec review, not a phase review)
- `lessons_applied`: lesson IDs the review-fix step cited as applied (typically empty for this closure review unless Decision 2 surfaced and the human approved a new lesson)

## How to Work

### Step 1: Read Prior Handoffs

Read `review_handoff`, `human_decision_handoff`, and `review_fix_handoff` (if present). Capture:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation), finding counts by severity in Section 1, lesson recommendations in Section 2, template catalogue recommendations in Section 3, and the three Closure-Phase Appendix verdicts (Appendix A: PRESENT/MISSING counts per phase; Appendix B: per-row OK/THIN/WRONG verdicts for A1–A7; Appendix C: per-criterion MET/UNMET/PARTIALLY MET for the ten Acceptance Criteria plus the cross-spec residue ripgrep verdict)
- **From the human-decision handoff**: which findings the human approved for remediation under Decision 1, which were skipped, the per-recommendation verdicts under Decision 2 and Decision 3, the Closure-Phase Sidebar disposition (N/A for this spec — record the closing rationale)
- **From the review-fix handoff (if present)**: which Appendix A copies were performed, which Appendix B re-groundings were applied, Section 1 fixes applied, Section 2 lesson changes applied, Section 3 template catalogue changes applied, the Boundary disposition (which Boundaries triggered, which did not), validation results (all N/A for this markdown-only spec)

Do not paraphrase these documents into a lossy summary. The session entry should capture the concrete decisions and outcomes including the per-appendix verdicts, the dual-write sweep details (which phases were missing and which were copied), and the AVL closure audit per-row table.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1` (expected: 15).

Write the session `.md` file to `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/progress/session-{NNN}.md` (zero-padded to 3 digits — `session-015.md` if `last_session: 14`).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md` as a structural starting point. Populate it with closure-review-specific content. The session is a closure session for the full-spec review and must record:

- **Summary**: One or two sentences. Verdict (APPROVE / REQUEST_CHANGES with review-fix landed / BLOCK), whether the spec is now closure-ready (df2-final unblocked), whether the Acceptance Criteria are all MET, the AVL closure state.
- **Review findings**: Section 1 findings organised by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and if deferred or skipped, why.
- **Closure-phase appendix outcomes**: Reproduce the three appendix verdict tables verbatim from the review report — Appendix A's PRESENT/MISSING per phase; Appendix B's per-row audit table; Appendix C's per-criterion table. These are the closure-time spec-contract record; future readers (retrospective, audit) read this session to see the closure-state without re-reading the review report.
- **Human decisions**: Decision 1, Decision 2, Decision 3 verdicts with rationales. Closure-Phase Sidebar disposition (N/A — record the rationale).
- **Remediation applied**: What review-fix changed (if it ran), grouped by area — canonical reviews/ copies (list per phase), AVL re-groundings (list per row with before/after Outcome excerpts), Section 1 fixes, Section 2 lesson changes, Section 3 template catalogue changes. Cite specific file paths.
- **Deferrals**: Any findings deferred to future work. State clearly where the deferral is recorded.
- **Follow-on tasks suggested**: Any follow-on work the review-fix step flagged but did not execute.
- **Lessons applied**: Any lessons the review-fix step cited as influencing its approach.
- **Validation**: N/A across all four mechanical checks (markdown-only deliverable). Note this explicitly so future audits see the disposition.

Write the session as clear flowing prose with complete sentences. Tables are appropriate for the appendix verdict reproductions and for the findings table. Avoid fragmenting decisions into bullet lists when a sentence captures them more clearly.

### Step 3: Update the Progress Index

Read `progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1 (14 → 15)
2. Update `last_session` to 15
3. Append a new entry:

```yaml
  - number: 15
    timestamp: {ISO timestamp}
    task_id: df2-review-full
    task_title: "Full-spec review"
    status: passed | failed
    type: review | review-fix
    file: session-015.md
    lessons_applied: [...]
```

Choose `type` based on what happened:
- `review` for clean APPROVE outcomes where no remediation was needed
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES)

Two-step order: Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

### Step 4: Update Task Status and Index Fields

Read `tasks/index.yaml`. Update the following fields explicitly:

**Task-level fields** (for the `df2-review-full` entry):

1. **status**: Set based on `task_status_intent.status`:
   - `passed` for APPROVE or successful REQUEST_CHANGES remediation
   - `failed` for BLOCK or unresolved REQUEST_CHANGES
2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.
3. **last_failure_reason**: If failed, write a brief reason. If passed, clear to empty string.
4. **lessons** (on the task entry): Append any lesson IDs the review-fix step cited as applied. This reflects what actually influenced the work, not what was prescribed upfront.

**Top-level index fields** (at the root of the index):

5. **current_phase**: Keep at 999 on APPROVE or REQUEST_CHANGES. Phase 999 is the closure phase; it remains active until df2-final lands. Do NOT advance current_phase here.
6. **next_task**: Recompute per the priority order:
   - **(a) Retry candidates**: any task with `status: failed` and `failure_count < 3`
   - **(b) Next pending task**: the first task with `status: pending` whose dependencies are all `passed`
   - **If no tasks remain**: set to `null`
   
   On APPROVE (df2-review-full passed): `next_task` becomes `df2-final` (df2-final's only dependency is df2-review-full, which is now passed).
   On BLOCK (df2-review-full failed): `next_task` becomes `df2-review-full` itself per the retry-candidate priority.

### Step 4a: AVL Audit Is N/A

The base template's Step 3a prescribes an Assumption Validation Log audit. For this closure review, the AVL was fully closed at Phase 6 — A1–A4 and A7 Confirmed, A5 Refined, A6 Confirmed; no row is Pending. This review's Appendix B AUDITED the AVL state rather than ADVANCING any row. There are no rows to advance here.

If review-fix's Boundary 2 re-grounded any Outcome cells, those Edits are already applied to `spec.md`. The documentation step does NOT re-edit the AVL. Skip Step 3a entirely.

If you nevertheless feel the audit is appropriate (e.g., a new row was added during review-fix that needs closing — this should not have happened, but if it did), note the override decision in the documentation-result handoff under a brief "Assumption Log audit" notes block.

### Step 4b: Deviation Meta-Counter Is Stable

The base template's Step 3b prescribes a deviation meta-counter update for tasks with `budget_counted: true` deviation entries. df2-review-full carries no deviation entries — this is a markdown-only review task with no expected deviation surface. Skip Step 3b.

The closure-time `meta.deviation_tracking` snapshot (`current_count: 2`, `tasks_with_deviations: [df2-5-2]`) is the spec's final deviation record. Do NOT modify it here. The retrospective at /pause or end-of-spec review will surface the deviation outcomes against the expected budget (~2); the count matched expectation and no architectural concern was escalated.

### Step 5: Diagram Evaluation Is Skipped

The spec's `## Diagram Impact` section in project-plan.md states no existing diagram is affected by the implementation. No diagram surface was touched by any of the six phases or by this closure review. Skip the diagram evaluation step entirely.

If review-fix unexpectedly touched architectural code that affects a diagram (this should not have happened — closure-time review-fix is for recording-and-propagation cleanup, not new architectural work), flag the diagram as `outdated` via `/mermaid-diagram update-status` per the base template; otherwise, no action.

### Step 6: Craft the Commit Message

You craft the message string and return it in the `commit_message` field of your handoff. The orchestrator executes the commit after you return.

The review-fix step's changes (if any) are uncommitted at the time you run — review-fix does NOT commit either, per the praxis pipeline convention. Your commit therefore covers everything from review-fix forward: the new session file, the updated progress index, the updated task index, the handoff artifacts (`review-result.md`, `human-decision-result.md`, optional `review-fix-result.md`, and your own `documentation-result.md`), the canonical reviews/ file copies (if Boundary 1 fired), the spec.md AVL Outcome edits (if Boundary 2 fired), and any lesson/template catalogue edits (Section 2/3 inline applications).

Commit message format per the base template:

```
[df2-review-full]: chore - Mark full-spec review {passed|failed}, record session-015

Close out the df2-review-full task now that the {review-fix waves have landed|review approved clean}.
Update the task index to status={passed|failed} with the applied lessons,
hold current_phase at 999 (closure phase remains active until df2-final),
and advance next_task to df2-final. Register a session-015 progress entry
covering the review verdict, three human decisions, and the three closure-phase
appendix outcomes (dual-write sweep, AVL closure audit, spec-level acceptance
closure).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

For APPROVE outcomes where no review-fix ran:

```
[df2-review-full]: chore - Mark full-spec review passed (clean), record session-015
```

For BLOCK outcomes:

```
[df2-review-full]: chore - Mark full-spec review failed (blocked), record session-015
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — the orchestrator substitutes the committing model name at commit time. Keep the first line under 72 characters.

### Step 7: Write Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path (`progress/session-015.md`)
- The final task status (`passed` or `failed`)
- Top-level index fields updated (`next_task: df2-final` on APPROVE; `next_task: df2-review-full` on BLOCK)
- The commit message
- Any follow-on tasks carried forward
- Whether a re-review is recommended (typically yes if review-fix applied non-trivial remediation; typically no for clean APPROVE)

This task's `audit_summary` block is OPTIONAL but informative — the closure review IS an audit-style deliverable. If you populate it, extract from the review report: per-appendix counts (Appendix A PRESENT/MISSING; Appendix B OK/THIN/WRONG; Appendix C MET/UNMET/PARTIALLY MET), per-section finding counts (Critical / High / Medium / Low), the list of phases covered (1–6), and the spec's closure verdict.
