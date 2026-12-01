# Documentation — df2-4-review: Phase 4 Review

You are the documentation step in a review task pipeline. The prior steps
(review, human-decision, optionally review-fix) have produced handoffs that
record the review's findings, the human's decisions across three gates,
and (if remediation ran) the review-fix outcomes.

Your job is to:

1. Write a progress session recording what the review found, what the
   human decided, and what review-fix (if any) applied.
2. Update the review task's status in the global task index.
3. Update top-level task index fields (`current_phase`, `next_task`).
4. Evaluate diagrams (none affected by this phase; skipped).
5. Craft a commit message for the review-related artefacts.
6. Write a process reflection.
7. Report your results.

You do not modify source code. You do not run tests. You do not revisit
review findings or make remediation decisions. You do not run git commands.

## Context

You receive from the orchestrator:

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/`
- `task_id`: `df2-4-review`
- `task_title`: `Phase 4 review — sweep verification`
- `task_complexity`: `1hr`
- `review_handoff`: path to the review step's handoff (the review report at
  `reviews/phase-4-review.md`)
- `human_decision_handoff`: path to the human-decision step's handoff
- `review_fix_handoff`: path to the review-fix step's handoff, if that step
  ran (absent or null for APPROVE path)
- `task_status_intent`: the orchestrator's intended task status
  (`passed` for APPROVE or successful REQUEST_CHANGES remediation;
  `failed` for BLOCK or unresolved REQUEST_CHANGES)
- `last_session`: current last session number from the progress index
- `review_type`: `phase-review`
- `phase_number`: 4
- `lessons_applied`: any lessons the review-fix step cited as applied
  (typically empty for Phase 4 — neither lesson informed the
  remediation directly)

## Step 1 — Read Prior Handoffs

Read the review handoff (the phase-4-review.md report), the human-decision
handoff, and the review-fix handoff (if present). Pull these facts:

**From the review handoff**:

- The overall verdict recommendation (APPROVE / REQUEST_CHANGES / BLOCK).
- Finding counts by severity (Critical / High / Medium / Low).
- The four Phase 4-Specific Appendix outcomes (A: Sweep Completeness;
  B: Init Count-Arithmetic; C: Pair-Symmetry; D: Out-of-Scope Discipline).
- Any lesson recommendations and template catalogue recommendations.

**From the human-decision handoff**:

- Decision 1 verdict (APPROVE / REQUEST_CHANGES / BLOCK with scope).
- Decision 2 verdicts per lesson recommendation (Approve / Modify / Skip).
- Decision 3 verdicts per template catalogue recommendation
  (Approve / Modify / Skip).

**From the review-fix handoff (if present)**:

- Which findings were actually fixed.
- Any deviations from the human-approved scope.
- Sweep re-verification, init count-arithmetic re-verification, and
  pair-symmetry verification outcomes.
- Any lesson index changes applied.
- Any template catalogue changes applied (and composition-diagram.md sync
  outcome).
- Whether re-review is recommended.

Do not paraphrase these documents into a lossy summary. The session entry
captures the concrete decisions and outcomes, including severity counts,
deferred items, and the verification re-runs.

## Step 2 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session
`.md` file to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3
digits).

**CRITICAL**: The file MUST be written to the spec's `progress/`
directory. Never write to `/tmp/` or any other temporary location.

Use the session template at `.context/praxis/templates/session.md` as a
structural starting point. Required sections for this review session:

- **Summary**: one or two sentences capturing the outcome. Include the
  review verdict, whether remediation was applied, and whether Phase 4 is
  now clean (the four sweep-target greps return only Phase 5-deferred
  residuals; init's count arithmetic is consistent; pair-symmetry holds).
- **Review findings**: organise findings by severity as they appeared in
  the review report. For each, state whether it was Fixed, Deferred, or
  Skipped, and if Deferred or Skipped, why.
- **Human decisions**: what the human approved / modified / skipped for
  code findings, lesson recommendations, and template catalogue updates.
- **Remediation applied**: what the review-fix step actually changed,
  grouped by area (sweep edits, init coordinated edits, pair-symmetry
  fixes, lesson changes, template catalogue changes). Cite specific file
  paths and line references where helpful. If the fix was split into
  waves, document each wave separately including its commit hash.
- **Phase 4-Specific verification outcomes**: the four appendix-level
  verifications (Appendix A: sweep completeness; B: init count-arithmetic;
  C: pair-symmetry; D: out-of-scope discipline). Cite the verification
  outputs at summary granularity (the full verbatim outputs live in the
  review and review-fix handoffs).
- **Deferrals**: any findings deferred to future phases (e.g., a Phase 5
  df2-5-2 deferral surface — the four soon-to-be-deleted category SKILLs).
  State clearly where each deferral is recorded.
- **Follow-on tasks suggested**: any follow-on work the review-fix step
  flagged but did not execute.
- **Lessons applied**: any lessons the review-fix step cited as influencing
  its approach. Typically empty for Phase 4 unless a lesson recommendation
  was approved in Decision 2.
- **Validation**: validations array is `[]`; record N/A for type-check /
  lint / tests / build. The sweep re-verification, init consistency
  re-verification, and pair-symmetry re-verification ARE the verification
  for this phase; record their outcomes.

Write the session as clear flowing prose with complete sentences. Use
markdown for inline code references, code blocks, and simple headings.
Incorporate details naturally into sentences rather than fragmenting into
bullet lists, except where a table is genuinely clearer (e.g., the
findings table with severity columns; the verification re-run outcomes
table).

## Step 3 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: df2-4-review
    task_title: Phase 4 review — sweep verification
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [<lesson-ids the review-fix cited, or empty>]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation was needed.
- `review-fix` when the review-fix step ran (most common for
  REQUEST_CHANGES).

The two-step order matters: write the `.md` file first, then edit the
index. This ensures the index never references a file that does not exist.

## Step 4 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update:

**Task-level fields** (the `df2-4-review` entry):

1. **status**: set based on `task_status_intent.status`:
   - `passed` for APPROVE or successful REQUEST_CHANGES remediation.
   - `failed` for BLOCK or unresolved findings.
2. **failure_count**: if `failed`, increment by 1. If `passed`, leave
   unchanged.
3. **last_failure_reason**: if `failed`, write a brief reason. If `passed`,
   clear to empty string.
4. **lessons** (on the task entry): append any lesson IDs the review-fix
   step cited as applied. Typically empty for Phase 4.

**Top-level index fields**:

5. **current_phase**: advance from 4 to 5. The phase boundary is crossed
   only when the phase review passes; this is the canonical place to
   advance for Phase 4.
6. **next_task**: recompute per the priority order (retry candidates →
   blocked retries → next pending whose dependencies are passed). With
   df2-4-review passing and current_phase advancing to 5, the next
   pending task whose dependencies are now met is `df2-5-1` (depends on
   df2-3-1 [passed] and df2-4-1 [passed]). Set `next_task: df2-5-1`.

If the verdict is BLOCK or `failed`, do NOT advance `current_phase` and do
NOT set `next_task` to a Phase 5 task — set `next_task` to the most
appropriate retry candidate per the priority order.

## Step 5 — Diagram Evaluation

Skip this step. The Phase 4 sweep edits markdown / YAML across
discovery-framework infrastructure files; no diagrams under
`.context/praxis/diagrams/` reference any swept surface. The spec's
"Diagram Impact" section explicitly states no diagrams are affected.

## Step 6 — Craft the Commit Message

For an APPROVE outcome where no review-fix ran:

```
[df2-4-review]: chore - Mark Phase 4 review passed (clean), record session-NNN

Close out df2-4-review with no remediation required. Phase 4's mechanical
sweep landed clean: four token shapes removed across six surviving SKILL
and template files, question-ledger.yaml template deleted, init SKILL's
count arithmetic consistent across all six surfaces, pair-symmetry between
init's inline writes and the canonical templates verified. The four
soon-to-be-deleted category SKILL directories carry the documented
Phase 5 df2-5-2 residual. Advance current_phase to 5 and next_task to
df2-5-1.

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
```

For a successful REQUEST_CHANGES outcome with review-fix:

```
[df2-4-review]: chore - Mark Phase 4 review passed, record session-NNN

Close out df2-4-review after review-fix landed remediation for <N>
findings. Sweep re-verification confirms zero in-scope residual hits;
init count arithmetic consistent across all six surfaces; pair-symmetry
holds for both pairs (init File 2 ↔ session.md; init File 9 ↔
preferences.yaml). Advance current_phase to 5 and next_task to df2-5-1.

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
```

For a BLOCK outcome:

```
[df2-4-review]: chore - Mark Phase 4 review failed (blocked), record session-NNN

Phase 4 blocked on <finding-id>: <one-sentence reason>. df2-4-1 marked
failed in tasks/index.yaml; remediation requires human-led recovery
(see session-NNN for the blocking finding's specifics).

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
```

Use the actual model name in the Co-Authored-By line. Keep the first line
under 72 characters.

In most review task flows, the review-fix step will have already committed
its changes as wave commits before this documentation step runs. In that
case, the documentation commit covers only the documentation artefacts
(new session file, updated progress index, updated task index, handoff
artefacts, and the review report if not yet committed). Do not re-commit
code changes already in the history.

## Step 7 — Write Process Reflection

Write a brief process reflection to
`{spec_path}/tasks/df2-4-review/handoffs/process-reflection-documentation.md`
using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on
friction reading the prior handoffs and updating the indexes — not on the
review content itself.

## Output Format

Return your results using the documentation result handoff format defined
in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (passed / failed)
- Top-level index fields updated (`current_phase`: 4 → 5;
  `next_task`: df2-4-review → df2-5-1)
- The commit message
- Any follow-on tasks carried forward to later phases (typically none for
  Phase 4 unless the review surfaced a sub-phase-worthy concern)
- Whether re-review is recommended (typically `no` for APPROVE outcomes
  where no remediation ran; `yes` for REQUEST_CHANGES outcomes with
  non-trivial remediation)
