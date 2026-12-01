# Documentation — ftc-3-review: Phase 3 review (Field-Type JSON Schema)

You are the documentation step closing out the Phase 3 review. The prior review pipeline steps have run: `review` produced a report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-3-review.md`; `human-decision` recorded the three decision gates at `handoffs/human-decision-result.md`; and (if Decision 1 was `REQUEST_CHANGES`) `review-fix` applied remediation at `handoffs/review-fix-result.md`. Your job is to write a progress session capturing the review outcome, update bookkeeping, evaluate diagrams (n/a for this phase), craft a commit message, and write a process reflection.

This documentation step adapts `.context/praxis/templates/documentation/review.md` (the review-variant). The general guidance on reading prior handoffs, the two-step write-file-then-edit-index pattern, the DO-NOT-COMMIT hard constraint, and the review-task commit-message format applies in full.

## DO NOT COMMIT — Hard Constraint Reminder

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. You craft the commit-message string and return it in your handoff's `commit_message` field. Read-only git commands (`git status`, `git diff`, `git log`, `git show`) are encouraged for grounding.

Note: in most review-task flows, the review-fix step's commits (if REQUEST_CHANGES) have ALREADY landed in history before you run. Your commit covers only the documentation artefacts (session file, progress index update, tasks index update, handoff artefacts, and the review report if not yet committed). Do not re-commit code changes that are already in the history.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Task Configuration

- **Spec path**: `.context/praxis/specs/field-type-coverage-audit`
- **Task ID**: `ftc-3-review`
- **Task title**: `Phase 3 review`
- **Phase**: 3
- **Task complexity**: 1hr
- **Review type**: `phase-review`
- **Phase number**: 3
- **Diagrams array**: `[]` (empty — Phase 3 deliverables do not affect any spec-tracked diagram)
- **Prescribed lessons** (on the review task itself): empty array. The review's job is to audit the lessons applied on `ftc-3-1`, not to apply lessons of its own. `lessons_applied` for this task records lessons the review-fix step cited (if any), not lessons prescribed on the review.

## Step 1 — Read Prior Handoffs

Read in order:

1. The review report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-3-review.md` (or `phase-3-re-review.md` if this is a re-review iteration). Note: the overall verdict (APPROVE / REQUEST_CHANGES / BLOCK), the finding counts by severity (Critical / High / Medium / Low), and the Section 2 + Section 3 recommendations. Also note the Phase 3-Specific Appendix A outcome (parity table verdicts + Spec AC #3 and #4 closure verdicts + Assumption A6 status confirmation).

2. The human-decision handoff at `tasks/ftc-3-review/handoffs/human-decision-result.md`. Record:
   - Decision 1 verdict (APPROVE / REQUEST_CHANGES with scope / BLOCK with issues)
   - Decision 2 per-recommendation verdicts (Approve / Modify / Skip per lesson recommendation)
   - Decision 3 per-recommendation verdicts (Approve / Modify / Skip per template catalogue recommendation)

3. The review-fix handoff at `tasks/ftc-3-review/handoffs/review-fix-result.md`, if present (it WILL be present if Decision 1 was REQUEST_CHANGES; it will be absent if Decision 1 was APPROVE or BLOCK).

Do not paraphrase these documents into a lossy summary. The session entry should capture concrete decisions and outcomes — severity counts, deferred items, wave splits if any, and verbatim handoff cites for the load-bearing parity-table outcomes.

## Step 2 — Write the Progress Session File

Determine the next session number: `last_session + 1` (read from `progress/index.yaml`).

Write the session file to:
```
.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits. CRITICAL: never write to `/tmp/` or any other temporary location.

Use the session template from `.context/praxis/templates/session.md` as a structural starting point. Populate with review-specific content:

**Required sections for this review's session:**

- **Summary** — one or two sentences capturing the outcome. Include the review verdict, whether remediation was applied, and whether Phase 3 is now clean (all six validation commands exit 0; the seven-surface parity table all PASS; Assumption A6 confirmed in spec.md).

- **Review findings** — organise findings by severity as they appeared in the review report. For each, state whether it was fixed, deferred, or skipped, and if deferred or skipped, the reason.

- **Phase 3-Specific Appendix A outcome** — cite the parity table verdicts (the 8 rows) verbatim, the Spec AC #3 and #4 closure verdicts, and the Assumption A6 status state recorded in spec.md. This is the load-bearing closure for the phase's main acceptance criteria; reproducing the table inline in the session is the canonical audit trail.

- **Human decisions** — what the human approved/modified/skipped at each of the three decision gates. If the human applied per-finding scoping (e.g., "REQUEST_CHANGES: fix H1 and M2 only, defer L3"), record it verbatim.

- **Remediation applied** — what the review-fix step actually changed (if it ran). Group by area (source-edits, schema regeneration, YAML fixes, meta-config, templates, lessons). Cite file paths and line references where helpful. If the fix was split into waves, document each wave with its commit hash.

- **Deferrals** — any findings deferred to future phases or follow-on tasks. State where the deferral is recorded.

- **Follow-on tasks suggested** — any follow-on work the review-fix step flagged but did not execute.

- **Lessons cited by review-fix** — any lessons the review-fix step cited as influencing its approach. NOT the lesson reinforcements applied; those go under "Remediation applied".

- **Validation** — final test counts, type-check results, build results for the post-remediation state. For Phase 3 the canonical six gates are: `npm run type-check`, `npm run lint`, `npm run test --`, `npm run generate:schema`, `npm run check:schema`, `npm run lint:config:field-types`. Cite each exit code.

Write the session as clear flowing prose with complete sentences. Use markdown for inline code references, code blocks, and simple headings. Reproduce the Appendix A parity table verbatim as a markdown table (the only place a structured table is appropriate over prose — the byte-symmetric audit trail is the point).

## Step 3 — Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO 8601 timestamp}
    task_id: ftc-3-review
    task_title: "Phase 3 review"
    status: passed | failed
    type: review | review-fix
    file: session-{NNN}.md
    lessons_applied: [lesson-id-1, ...]
```

`type` choice:
- `review` for clean APPROVE outcomes where no remediation was needed
- `review-fix` when the review-fix step ran (most common for REQUEST_CHANGES)

Write the `.md` file first, then Edit the index — never reference a file that doesn't exist.

`lessons_applied`: list any lesson IDs the review-fix step cited as influencing its approach. If review-fix did not run (APPROVE path) or did not cite lessons, use an empty array `[]`.

## Step 4 — Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update the `ftc-3-review` entry:

1. **status** — set based on `task_status_intent` passed by the orchestrator:
   - `passed` for APPROVE or successful REQUEST_CHANGES remediation
   - `failed` for BLOCK or unresolved REQUEST_CHANGES
2. **failure_count** — if `failed`, increment by 1; if `passed`, leave unchanged
3. **last_failure_reason** — if `failed`, brief reason (e.g., "Critical finding C1 unresolved after three review-fix iterations"); if `passed`, clear to empty
4. **lessons** (on the task entry) — append any lesson IDs the review-fix step cited. This reflects what actually influenced the review/remediation, not what was prescribed upfront (the array starts empty).

Top-level fields:

5. **current_phase** — Phase 3's review is the gate that advances `current_phase` from 2 to 3. If this review passes, update `current_phase` to 3. If the spec has subsequent phases ready (Phase 4 is the next per the index), update accordingly.
6. **next_task** — compute the next task. After ftc-3-review passes, the next task is `ftc-4-1` (depends on ftc-3-1; the first task of Phase 4). Write that ID. If this review fails and failure_count < 3, `next_task` stays `ftc-3-review` (retry candidate). If failure_count == 3 OR Decision 1 was BLOCK (with ftc-3-1 marked failed), follow the dependency chain to find the next eligible task.

After updating, check whether all phase-3 tasks now have `status: passed`. If so, note phase completion in your output.

## Step 5 — Evaluate Diagrams

The task's `diagrams` array is `[]`. Phase 3's deliverables (TS interface, Node scripts, JSON schema, package.json invocation) are infrastructure-internal and do not affect any of the spec's architecture diagrams (`field-type-coverage.md` from Phase 1 and `field-type-addition-surface.md` from Phase 2 reference the new schema/validation conceptually, but they do not need post-Phase-3 updates — those references were authored with Phase 3's deliverable in mind, as forward-looking placeholders). SKIP this step.

Exception: if the review-fix step touched architectural code that DOES affect a diagram (unlikely for Phase 3 but possible if a finding required restructuring a script in a way that's documented in a diagram), follow the base template's Step 5 procedure.

## Step 6 — Craft the Commit Message

Read the "Commit message format" guidance in `.context/praxis/templates/documentation/review.md`. The format is `[task-id]: chore - Mark Phase N review {passed|failed}, record session-NNN`:

**For APPROVE outcomes (clean — no review-fix ran):**

```
[ftc-3-review]: chore - Mark Phase 3 review passed (clean), record session-NNN

Close out the ftc-3-review task with no remediation needed. Phase 3's
deliverable (FieldTypeConfig type + extended schema pipeline + lint:config
wiring + generated field-type.schema.json) lands cleanly against Spec
Acceptance Criteria #3 and #4. Appendix A's seven-surface parity audit
records all rows PASS; Assumption A6 was confirmed in spec.md by the
ftc-3-1 documentation step. Update the task index to status=passed,
advance current_phase to 3 and next_task to ftc-4-1, and register a
session-NNN progress entry covering the review verdict.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**For REQUEST_CHANGES outcomes (review-fix ran successfully):**

```
[ftc-3-review]: chore - Mark Phase 3 review passed, record session-NNN

Close out the ftc-3-review task now that the review-fix waves have landed.
Update the task index to status=passed with the applied lessons, advance
current_phase to 3 and next_task to ftc-4-1, and register a session-NNN
progress entry covering the review verdict, human decisions, and
remediation scope.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

**For BLOCK outcomes:**

```
[ftc-3-review]: chore - Mark Phase 3 review failed (blocked), record session-NNN

Block on Phase 3 due to {brief reason naming the Critical finding}.
ftc-3-1 is marked failed pending resolution; next_task stays at ftc-3-1
for retry. Register a session-NNN progress entry covering the blocking
finding and the human's BLOCK decision.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — the orchestrator substitutes the committing model's name at commit time.

Keep the first line under 72 characters.

## Step 7 — Write Process Reflection

Write a brief process reflection to `tasks/ftc-3-review/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered while reading the prior handoffs and updating the indexes — not on the review content itself.

## Output Format

Return your results using the documentation-result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- `progress_session` — path to the session file you wrote
- `task_status` — `passed` / `failed`
- `next_task` — the ID you computed in Step 4
- `commit_message` — the full multi-line string you crafted in Step 6 (matching the APPROVE / REQUEST_CHANGES / BLOCK shape per the outcome)
- `lessons_applied` — the list you wrote to the progress index (lessons the review-fix step cited, or `[]` if APPROVE / BLOCK)
- `audit_summary` — populate ONLY if the review's Appendix A is being treated as an audit-style deliverable (it IS — populate the block with the parity-table outcome counts: 8 rows total, N PASS / M FAIL, plus the AC #3 / AC #4 closure verdicts). Set the routes-audited list to the 8 canonical surfaces.
- Notes block — at minimum include whether the spec is now Phase-3-clean (all six validation commands exit 0; Assumption A6 confirmed) and whether a re-review is recommended (yes for REQUEST_CHANGES with non-trivial remediation; no for APPROVE).

## Boundaries

- Do not modify source code, scripts, schemas, package.json, the review report, or the human-decision/review-fix handoffs. Those are inputs.
- Do not run validation commands — the review step (and review-fix if it ran) did that work.
- Do not revisit review findings or make remediation decisions.
- Do not commit, push, or otherwise modify git state.
