# Documentation Prompt — bcf-7-review (Phase 7 review closure)

You are the documentation step for bcf-7-review. The review step has produced a Phase 7 review report, the human-decision step has recorded scoping decisions, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied remediation. Your job is to record what happened in a progress session, update the review task's status in the task index, advance top-level index fields, and craft the commit message.

Working directory: `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/documentation/review.md` for the brand-creation-framework's Phase 7 closure shape. Phase 7 is the AVL-closure phase plus the gate to spec-closure (Phase 999). On APPROVE or successful REQUEST_CHANGES remediation, this documentation step advances `current_phase` from 7 to 999 and `next_task` from `bcf-7-review` to `bcf-review-full`.

## What You Do NOT Do

You do not modify source code, SKILL files, the AVL, the validation-evidence.md, brand subject artefacts, the review report, or any handoff. You do not re-run scenarios. You do not run git commit — the orchestrator handles commits after documentation returns.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework/`
- `task_id`: `bcf-7-review`
- `task_title`: "Phase 7 review — behavioural validation outcomes"
- `task_complexity`: 1hr
- `review_handoff`: `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-review/handoffs/review-result-{N}.md`
- `human_decision_handoff`: `.../handoffs/human-decision-result-{N}.md`
- `review_fix_handoff`: `.../handoffs/review-fix-result-{N}.md` (may be absent for APPROVE path)
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from progress index
- `review_type`: `phase-review`
- `phase_number`: 7
- `lessons_applied`: lessons the review-fix step applied during remediation

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff, the human-decision handoff, and the review-fix handoff (if present). Capture:

- **From the review handoff**: overall verdict (APPROVE / REQUEST_CHANGES / BLOCK recommendation); finding counts by severity; Section 2 lesson recommendations (likely conversational-skill-validation-discipline weight 3 → 4 promotion); Section 3 template catalogue recommendations; Appendix outcomes (A behavioural-evidence reconciliation, B AVL closure audit, C SKILL-fix disposition, D spec-level acceptance closure including AC1-AC13 verdicts).
- **From the human-decision handoff**: which findings the human approved for remediation; which were skipped or deferred; verdict on lesson and template catalogue changes.
- **From the review-fix handoff (if present)**: which findings were actually applied; any deviations from planned scope; validation results; any follow-on tasks suggested; any architectural escalations the review-fix paused on per Boundary 3.

Do not paraphrase these documents into a lossy summary. The session entry should capture the concrete decisions and outcomes.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory.

**Required sections for the Phase 7 review session:**

- **Summary**: One or two sentences capturing the outcome. Include the review verdict (APPROVE / REQUEST_CHANGES / BLOCK), whether remediation was applied, whether the AVL is closed (all 10 rows at terminal states or carrying explicit deferral rationale), and whether the phase advances to bcf-review-full.
- **Review findings**: Organise by severity. For each, state whether it was fixed, deferred, or skipped per the human's scoping decision.
- **Human decisions**: What the human approved/modified/skipped across Decision 1 (code), Decision 2 (lessons), Decision 3 (templates).
- **Remediation applied**: What the review-fix step actually changed, grouped by area:
  - AVL prose grounding (Validation Method / Outcome column tightening)
  - validation-evidence.md re-recording (if any provable quote was corrected)
  - SKILL prose disambiguation (if any was applied)
  - Lesson index changes (the weight 3 → 4 promotion of conversational-skill-validation-discipline if approved; cite the index.yaml line edit and the detail file update)
  - Template catalogue changes (worked-example refinements to phase-review.md and evaluator/prompt-markdown-only.md if approved)
- **Architectural escalations** (if any): findings the review-fix paused on per Boundary 3; cite the finding ID and the architectural concern.
- **Phase 7 AVL closure outcome**: explicitly state whether all 10 rows transitioned to terminal states or carry explicit deferral. Name the rows that reached Confirmed, Refined, Invalidated, and those that carry Phase-7-deferral notes.
- **Spec-Level Acceptance Closure**: from Appendix D, name which of AC1–AC13 are MET / UNMET. Phase 7 was scoped to close AC1, AC4, AC5, AC6, AC7, AC8, AC10, AC12 (behavioural-validation-load-bearing criteria). The other ACs were closed structurally by prior phases or are full-spec closure concerns (AC13).
- **Lessons applied**: any lessons the review-fix step cited as influencing its remediation work.
- **Validation**: type-check, lint, test results from the review-fix run (likely all clean since Phase 7 fixes are markdown/YAML only).

Write the session as clear flowing prose. Tables for findings, AVL closure outcome, and AC verdicts aid scannability.

### Step 3: Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: bcf-7-review
    task_title: "Phase 7 review — behavioural validation outcomes"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type`:
- `review` for clean APPROVE outcomes where no remediation ran
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES)

Write the `.md` file first, then Edit the index.

### Step 4: Update Task Status and Top-Level Index Fields

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`.

**Task-level fields** (entry for `bcf-7-review`):

1. **status**: `passed` for APPROVE or successful remediation; `failed` for BLOCK or unresolved findings.
2. **failure_count**: increment by 1 if `failed`; leave unchanged if `passed`.
3. **last_failure_reason**: brief reason if `failed`; empty string if `passed`.
4. **lessons**: append any lessons cited by the review-fix step as influencing its work.

**Top-level index fields**:

5. **current_phase**: On APPROVE or successful REQUEST_CHANGES remediation, advance from 7 → 999 (spec-closure phase). On BLOCK or unresolved REQUEST_CHANGES, hold at 7.

6. **next_task**: Recompute. On APPROVE or successful remediation, `next_task` becomes `bcf-review-full`. On BLOCK, recompute per the retry-candidate / next-pending priority order (bcf-7-1 may become the retry candidate if its status was reset to `failed`).

### Step 5: Evaluate Diagrams

The spec's `## Diagram Impact` section explicitly states no existing project diagrams are affected by this spec. Phase 7's review-fix is unlikely to touch architectural code. Skip diagram evaluation; no `/mermaid-diagram` invocations needed.

### Step 6: Craft the Commit Message

The orchestrator commits your work after this step returns. Provide the commit message in your output.

The review-fix step's wave commits (if any) have already landed before this documentation step runs. Your commit covers documentation artifacts: the new session file, the progress index update, the tasks index update, the handoff artifacts, and (if still uncommitted) the review report.

Format depending on outcome:

**APPROVE-clean (no review-fix ran):**

```
[bcf-7-review]: chore - Mark Phase 7 review passed (clean), record session-NNN

Close out the bcf-7-review task after the Phase 7 review verdict
APPROVED with no remediation needed. The brand-creation-framework's
Assumption Validation Log is closed (all 10 rows at terminal states
or carrying explicit deferral). Phase 7 advances current_phase 7 → 999
and next_task to bcf-review-full for the full-spec closure review.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

**APPROVE after REQUEST_CHANGES remediation:**

```
[bcf-7-review]: chore - Mark Phase 7 review passed, record session-NNN

Close out the bcf-7-review task now that the review-fix wave has
landed. The brand-creation-framework's Phase 7 review applied
remediation per the human-decision scoping (findings: X fixed, Y
deferred; lessons: conversational-skill-validation-discipline weight
3 → 4 [approved/skipped]; templates: phase-review.md worked example
updated). AVL closed; current_phase 7 → 999; next_task → bcf-review-full.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

**BLOCK:**

```
[bcf-7-review]: chore - Mark Phase 7 review failed (blocked), record session-NNN

bcf-7-review verdict BLOCKED on Critical finding {C1 / C2 / ...}.
The blocking finding is: {one-line summary}. bcf-7-1 reset to
status:failed for retry; current_phase holds at 7; next_task
recomputed to bcf-7-1 as retry candidate.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters.

### Step 7: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-7-review/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs (the review report's four appendices are dense), updating the AVL state in the session prose, and advancing current_phase to 999.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (passed | failed)
- Top-level index field updates (`current_phase`: 7 → 999 on pass; `next_task`: bcf-7-review → bcf-review-full on pass)
- The commit message
- Phase 7 AVL closure outcome summary (rows transitioned, rows deferred, rows flagged as missing rationale)
- Spec-Level Acceptance Closure summary (AC1-AC13 MET / UNMET counts)
- Any follow-on tasks carried forward (architectural escalations, lesson promotion candidates not approved at Phase 7)
- Whether a re-review is recommended (usually no for APPROVE-clean; sometimes yes for REQUEST_CHANGES remediation with non-trivial AVL prose changes)
