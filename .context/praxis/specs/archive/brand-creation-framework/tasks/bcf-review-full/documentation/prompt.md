# Documentation Prompt — bcf-review-full (Full-spec review documentation)

You are the documentation step in the bcf-review-full review task pipeline. The review step has produced the full-spec review report at `.context/praxis/specs/brand-creation-framework/reviews/full-spec-review.md`, the human-decision step has recorded the human's decisions across the three gates, and (if `REQUEST_CHANGES` was chosen) the review-fix step has applied closure-time remediation under the three Phase 999 Boundaries.

Working directory: `/data/projects/wp-component-editor/`.

Adapted from `.context/praxis/templates/documentation/review.md`. Use this template variant because bcf-review-full is a review task (the standard / deviation variants are for implementation tasks). The closure-shape adaptations are:

- This is the spec-closure phase. `current_phase` is already at 999; no further advancement.
- `next_task` advances `bcf-review-full` → `bcf-final` on APPROVE or successful REQUEST_CHANGES. On BLOCK, holds at `bcf-review-full` (`status: failed`) and clears `next_task` to null or routes to retry candidate per the priority order.
- The session covers the four Phase 999-Specific Appendix outcomes (Dual-Write Sweep, Brand-Subject Audit, AC Closure Re-Affirmation, Portability Residue) plus the spine sections (Code Findings, Lesson Recommendations, Template Catalogue Recommendations).
- Diagram evaluation is explicitly skipped per the spec's `## Diagram Impact` section (no diagrams affected by the brand spec; the optional brand-framework topology diagrams were not authored).

## Your Task

1. Write a progress session recording what the full-spec review found, what the human decided, and what review-fix (if any) applied under the three Boundaries
2. Update the review task's status in the task index
3. Update top-level task index fields (`current_phase` stays at 999, `next_task` advances to `bcf-final`)
4. Skip diagram evaluation (no diagrams affected)
5. Craft a commit message for any uncommitted review-related artefacts
6. Write a process reflection
7. Report results

You do not modify source code. You do not run tests. You do not revisit review findings or make remediation decisions. You do not run git commands — the orchestrator handles all commits after the documentation step returns.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-review-full`
- `task_title`: "Full-spec review"
- `task_complexity`: 2hr
- `review_handoff`: path to the review step's handoff artefact (the full-spec review report)
- `human_decision_handoff`: path to the human-decision step's handoff artefact
- `review_fix_handoff`: path to the review-fix step's handoff artefact, if that step ran (absent or null for APPROVE path)
- `task_status_intent`: `passed` for APPROVE or successful REQUEST_CHANGES remediation; `failed` for BLOCK or unresolved REQUEST_CHANGES
- `last_session`: current last session number from the progress index
- `review_type`: `full-spec-review`
- `phase_number`: not applicable (full-spec reviews have no single phase scope)
- `lessons_applied`: any lessons the review-fix step applied during remediation

## How to Work

### Step 1: Read Prior Handoffs

Read the review handoff (the full-spec review report), the human-decision handoff, and the review-fix handoff (if present). Capture:

- **From the review handoff**: overall verdict, finding counts by severity, lesson and template catalogue recommendations, the four Phase 999-Specific Appendix outcomes (Dual-Write Sweep verdict, Brand-Subject Audit results, AC Closure Re-Affirmation verdicts, Portability Residue findings)
- **From the human-decision handoff**: code-findings verdict (APPROVE / REQUEST_CHANGES / BLOCK), lesson recommendations approved / modified / skipped, template catalogue recommendations approved / modified / skipped
- **From the review-fix handoff (if present)**: which findings were actually applied under which Boundary, validation results, any escalated findings flagged under Boundary 3

Do not paraphrase these documents lossily. The session entry captures concrete decisions and outcomes.

### Step 2: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: The file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md` as a structural starting point, but populate with full-spec review content:

**Required sections for the bcf-review-full session:**

- **Summary**: One or two sentences capturing the outcome. Include the review verdict, whether remediation was applied under which Boundaries, and the closure status (whether bcf-final can proceed).
- **Review findings**: Organise findings by severity as they appeared in the review report (Critical, High, Medium, Low). For each, state whether it was fixed, deferred, or escalated, and under which Boundary.
- **Human decisions**: What the human approved / modified / skipped for code findings, lesson recommendations, and template catalogue updates across the three gates.
- **Phase 999-Specific Appendix outcomes**: Record each of the four appendix outcomes explicitly:
  - **Appendix A — Dual-Write Retroactive Sweep**: which phases verified OK / MISSING; if any MISSING, whether review-fix copied the per-task handoff to the canonical path
  - **Appendix B — Brand-Subject Deliverable Audit**: the verdicts for B.1 schema parity, B.2 bundle file inventory, B.3 Logic-Treatment carry-through, B.4 visual artefact embed, B.5 foundation-impact + check artefact integrity
  - **Appendix C — AC Closure Re-Affirmation**: the per-AC verdict (MET / DRIFTED) for AC1 through AC13
  - **Appendix D — Cross-Spec Portability Residue**: the residue sweep results (zero matches expected; any hits noted explicitly with the scrub remediation that ran)
- **Remediation applied** (if review-fix ran): what was changed under which Boundary, grouped by area (portability scrubs, YAML metadata corrections, lesson index updates, composition-diagram sync, template prose refinements). Cite specific file paths.
- **Escalated findings** (if any Boundary 3 escalations occurred): name the v2 concern each escalation touched and the recommendation given.
- **Deferrals**: Any findings deferred to future work. State clearly where the deferral is recorded.
- **Lessons applied**: Any lessons the review-fix step cited as influencing its approach.
- **Validation**: Final test counts, type-check, lint, build results for any review-fix wave; or "N/A — markdown/YAML only" if no runtime files touched.

Write the session as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. Incorporate details naturally into sentences rather than fragmenting them into bullet lists — except where a table is genuinely clearer (e.g., the AC Closure Re-Affirmation verdict table).

### Step 3: Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: bcf-review-full
    task_title: "Full-spec review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, lesson-id-2]
```

Choose `type` based on what happened:
- `review` for clean APPROVE outcomes where no remediation was needed
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES; rare at closure)

The two-step order matters: Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

### Step 4: Update Task Status and Index Fields

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the following fields explicitly:

**Task-level fields** (find the entry matching `bcf-review-full`):

1. **status**: Set based on `task_status_intent.status`:
   - `passed` for APPROVE or successful remediation
   - `failed` for BLOCK or unresolved findings

2. **failure_count**: If `failed`, increment by 1. If `passed`, leave unchanged.

3. **last_failure_reason**: If failed, write a brief reason (e.g., "Boundary 3 escalation: brand-framework runner shows category-density strain warranting v2 spec"). If passed, clear to an empty string.

4. **lessons** (on the task entry): Append any lesson IDs the review-fix step cited as applied. This reflects what actually influenced the work, not what was prescribed upfront.

**Top-level index fields** (at the root of the index):

5. **current_phase**: Leave at 999. The spec is already at the closure phase; bcf-review-full does not advance current_phase further.

6. **next_task**: Recompute the next task using the priority order:
   - On APPROVE or successful REQUEST_CHANGES: `next_task` → `bcf-final` (the spec-completion admin task; no further work after that).
   - On BLOCK or unresolved REQUEST_CHANGES: check for retry candidates (any task with `status: failed` and `failure_count < 3`); if `bcf-review-full` itself is the retry candidate (its `failure_count` was just incremented to ≤ 3), `next_task` → `bcf-review-full`. If no tasks remain (all `passed`, `superseded`, or `failed` with `failure_count >= 3`), set `next_task` to `null`.

Write the selected task ID or `null` to the top-level `next_task` field.

### Step 5: Evaluate Diagrams (SKIPPED)

The spec's `## Diagram Impact` section states "No existing project diagrams are affected by this plan." The optional brand-framework topology diagrams (framework-topology.md, synthesis-bundle.md) were not authored within the spec's scope. No diagrams require evaluation.

Record this skip explicitly in the documentation result handoff under a brief "Diagram evaluation" notes block: "Skipped per spec.md Diagram Impact — no diagrams affected by this spec."

### Step 6: Craft the Commit Message

**Important**: In most review task flows, the review-fix step will have already committed its changes before the documentation step runs. In that case, your commit covers only the documentation artefacts: the new session file, the updated progress index, the updated task index, the handoff artefacts, and (if still uncommitted) the review report. Do not re-commit code changes already in the history.

Use the format `[bcf-review-full]: chore - Mark full-spec review {passed|failed}, record session-NNN`.

Three commit-message variants for the three outcomes:

**APPROVE-clean** (no review-fix ran):

```
[bcf-review-full]: chore - Mark full-spec review passed (clean), record session-NNN

Close out the bcf-review-full task with a clean APPROVE verdict.
Update the task index to status=passed, leave current_phase at 999
(already at spec-closure phase), advance next_task to bcf-final.
Register session-NNN covering the review verdict and the four
Phase 999-Specific Appendix outcomes (Dual-Write Sweep,
Brand-Subject Audit, AC Closure Re-Affirmation, Portability
Residue).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**APPROVE after REQUEST_CHANGES with review-fix landed**:

```
[bcf-review-full]: chore - Mark full-spec review passed, record session-NNN

Close out the bcf-review-full task now that the review-fix wave
has landed under Boundaries 1-3. Update the task index to
status=passed with the applied lessons, leave current_phase at 999,
advance next_task to bcf-final. Register session-NNN covering the
review verdict, human decisions across the three gates, and the
review-fix remediation scope.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**BLOCK**:

```
[bcf-review-full]: chore - Mark full-spec review failed (blocked), record session-NNN

Block the bcf-review-full task on a critical finding that warrants
escalation rather than inline remediation. Mark task status=failed,
hold current_phase at 999, route next_task to the retry candidate
or null per the priority order. Register session-NNN covering the
blocked verdict and the v2-concern escalation rationale.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the first line under 72 characters. Leave the `Co-Authored-By` line as the literal placeholder; the orchestrator substitutes at commit time.

### Step 7: Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-review-full/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — particularly the four Phase 999-Specific Appendix outcome recording (which has more structured content than typical phase-review documentation) and the next_task advancement to bcf-final (closure-phase routing).

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Any top-level index fields updated (current_phase stays 999, next_task advanced to bcf-final or held)
- The commit message (one of the three variants above)
- Any follow-on tasks carried forward (typically just bcf-final on APPROVE)
- Whether a re-review is recommended (usually no for clean APPROVE; conditional yes for REQUEST_CHANGES outcomes with non-trivial remediation)
- The four Phase 999-Specific Appendix outcomes summarised explicitly in the audit_summary block (if the documentation-result handoff supports it; otherwise inline in the session prose)
