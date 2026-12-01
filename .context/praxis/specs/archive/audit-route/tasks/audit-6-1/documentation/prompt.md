# Documentation: audit-6-1 — Documentation Pass + Composition-Diagram Audit + README.md

You are the documentation step in the audit-6-1 task pipeline. The generator has authored four deliverables (routes.md verify, composition-diagram.md audit pass, spec.md A4 row Edit, new README.md); the evaluator has run lint + Phase S + P + A + Q (Po and R skipped). Your job is to record the task's completion per `templates/documentation/standard.md` with one task-specific augmentation: the A4 row Edit triggered the Assumption Validation Log audit checklist (Step 3a).

You do NOT run `git commit` or any state-changing git command. The orchestrator owns commits — you craft the commit message string and return it in `commit_message` for the orchestrator to apply.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. Read-only git commands are allowed and encouraged (`git status`, `git diff`, `git diff --stat`, `git log`).

If you find yourself reaching for `git commit`, stop and re-read this section.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/audit-route`
- `task_id`: `audit-6-1`
- `task_title`: `Finalise documentation and composition-diagram integration; author README.md getting-started note`
- `task_complexity`: `1hr`
- `generator_summary`: from `handoffs/generator-result-{N}.md`
- `evaluator_results`: from `handoffs/evaluator-result-{N}.md` (pass/iterate/fail)
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from progress index
- `is_retry`: whether this is a retry attempt
- `lessons_applied`: cross-source-schema-parity (prescribed), handoff-runtime-read (layered), acceptance-criteria + two-pass-acceptance-audit (layered)
- `prescribed_lessons`: `[cross-source-schema-parity]`
- `diagrams`: `[]` (none associated)

## Working Directory

All commands run from `/data/projects/wp-component-editor/`. Prefix Bash invocations with `cd /data/projects/wp-component-editor/ && ...`.

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number from `progress/index.yaml` (`last_session + 1`). Write the session file at `.context/praxis/specs/audit-route/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the template. Choose the appropriate variant:

- **Standard session**: normal completion, no deviation from plan.
- **Retry session**: this is a retry of a previously failed task (`is_retry` is true).
- **Deviation session**: if the generator reported a Deviation (likely candidates: routes.md needed a minor Edit; composition-diagram.md audit revealed an inconsistency requiring a targeted Edit; SKILL.md drift surfaced via composition-diagram audit).

Ground your progress entry in reality:

```bash
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

Write progress entries as clear flowing prose with complete sentences. Capture the four-deliverable execution:

1. routes.md verification outcome (no Edit / minor Edit applied with rationale).
2. composition-diagram.md audit pass outcome (clean / inconsistency found and fixed).
3. spec.md A4 row Edit (the M2 DEFERRAL from audit-5-review) — quote the appended caveat sentence.
4. README.md authoring outcome (line count, section count, three-source trigger-phrase parity confirmed).

Include a `### Lessons Applied` section. For each prescribed/layered lesson, record how it influenced implementation:

- `cross-source-schema-parity` (weight 5, prescribed) — Layer 1 (cross-source-parity-table.md as prompt directive), Layer 2 (canonical-sources.md as verbatim canonical-text static context), Layer 3 (Acceptance Reasoning enumeration in the generator handoff). Three-source trigger-phrase parity (SKILL.md ↔ routes.md ↔ README.md) was the largest parity surface.
- `handoff-runtime-read` (weight 5, layered) — runtime reads of audit-3-1 (routes.md authoring), audit-2-1 + audit-2-3 (composition-diagram.md authoring), audit-5-review human-decision + review-fix handoffs (M2 + L1 + Section 3 dispositions).
- `acceptance-criteria` + `two-pass-acceptance-audit` (weight 4 + 3, layered) — the generator's seven-cluster Acceptance Reasoning section was the Pass 1 source for the evaluator's Phase A two-pass audit.

### Step 2: Update the Progress Index

Read `.context/praxis/specs/audit-route/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: audit-6-1
    task_title: "Finalise documentation and composition-diagram integration; author README.md getting-started note"
    status: passed | failed
    type: standard | retry | deviation
    file: session-{NNN}.md
    lessons_applied: [cross-source-schema-parity, handoff-runtime-read, acceptance-criteria, two-pass-acceptance-audit]
```

Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

### Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Update fields for `audit-6-1`:

1. **status**: `passed` (assuming evaluator returned pass) or `failed` (otherwise — honour `task_status_intent` if the orchestrator passed one).

2. **failure_count**: if `failed`, increment by 1. If `passed`, leave unchanged.

3. **last_failure_reason**: if `failed`, write a brief description. If `passed`, clear to empty.

Top-level index fields:

4. **current_phase**: this task is in `phase: 6`. The current `current_phase` value is already `6` (set when audit-5-review documentation closed out Phase 5). LEAVE it at `6` — do not advance to 999 yet; audit-6-review is still pending.

5. **next_task**: on pass, set to `audit-6-review`. On failure, apply standard retry-eligibility logic per `templates/documentation/standard.md` Step 3.

### Step 3a: Assumption Validation Log Audit (LOAD-BEARING for this task)

This task's generator applied a half-sentence Edit to the A4 Outcome row to land the audit-5-review M2 DEFERRAL. Walk the Assumption Validation Log as an explicit checklist:

1. **Re-read `.context/praxis/specs/audit-route/spec.md` § Assumption Validation Log** in full. Confirm A1–A10 row states.

2. **Audit A4 row specifically**: confirm the Outcome column now carries both:
   - The pre-existing prose (Phase 7 PROCEED with no revisions; gate-overhead-when-zero-findings observation; v2 threshold proposal).
   - The appended caveat sentence with the multi-run-validation acknowledgement AND the § Review Triggers pointer.

   Use `rg -F 'multi-run validation deferred to post-v1' .context/praxis/specs/audit-route/spec.md` to confirm the Edit landed.

3. **Audit other A-rows for unintended changes**: the generator's Edit scope was A4 only. Read A1, A2, A3, A5, A6, A7, A8, A9, A10 and confirm Outcome columns are unchanged from the pre-task state (the audit-5-3 documentation closed A3/A4/A6/A7/A8; the rest were closed earlier or remain Pending). Any unintended change is a finding to record in the handoff's "Assumption Log audit notes" block.

4. **Record audit outcome in the documentation result handoff** under an "Assumption Log audit" notes block:

```markdown
### Assumption Log audit

- **A4 row Edited**: Outcome column appended with `Single-audit evidence; multi-run validation deferred to post-v1 per § Review Triggers.` (or the exact verbatim text from the generator's Edit). Closes audit-5-review M2 DEFERRAL.
- **A1, A2, A3, A5, A6, A7, A8, A9, A10**: rows considered; no evidence in this task's generator output supports a status change beyond A4. Outcome columns unchanged.
- **A9 remains Pending**: per spec § Review Triggers, A9 requires 1–2 real audits (post-v1). Not addressable by this task.
```

This step is LOAD-BEARING — the spec author has stated repeatedly that assumption rows drift if the checklist is skipped, and the M2 DEFERRAL exists precisely because the documentation step is the structural correction.

### Step 3b: Deviation Meta-Counter Update (Conditional)

Skip this step unless this task's `deviations` array carries entries with `budget_counted: true`. The generator likely returned with no deviations (the conservative four-deliverable plan should execute cleanly). If deviations were recorded (e.g., routes.md required a minor Edit because of drift; composition-diagram audit found an inconsistency), check each entry's `budget_counted` flag:

- `budget_counted: true` entries → increment `meta.deviation_tracking.current_count` by N (where N is the count of `budget_counted: true` entries in this task) and append `audit-6-1` to `tasks_with_deviations` if not already present.
- `budget_counted: false` entries (out-of-task-scope or pre-approved) → record-only; do NOT increment the meta-counter.

### Step 4: Evaluate Diagrams (Conditional)

Skip — `diagrams: []` on this task. No diagrams associated.

### Step 5: Craft the Commit Message

**Reminder: you do NOT run `git commit`.** Craft the message string and return it in the handoff's `commit_message` field.

Use the `[task-id]: type - message` format. For audit-6-1, the type is `chore` (documentation + integration pass; no new functionality).

```
[audit-6-1]: chore - Finalise audit-route docs + composition-diagram integration

Author .frameworks/praxis/routes/audit/README.md as the getting-started note
for the audit route — first README under any praxis route. Append the
multi-run-validation caveat to the A4 row in the spec's Assumption Validation
Log (closes audit-5-review M2 DEFERRAL). Verify routes.md § Audit section and
audit pass the composition-diagram.md catalogue surface for cross-source
schema parity across the 10-entry audit catalogue (Pipeline Types section,
six audit-* generators, one handoff, two review templates, plus Template
Reference list). Three-source trigger-phrase parity confirmed across
SKILL.md, routes.md, and the new README.md.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Adapt the body if the generator reported Edits to routes.md or composition-diagram.md (mention them). Adapt the model name to your actual model.

Keep the first line under 72 characters.

If the task failed, replace the first line with the failure context and note the failure reason in the body.

### Step 6: Write Process Reflection

Write `handoffs/process-reflection-documentation.md` per `templates/handoff/process-reflection.md`. Focus on tool-call friction:

- Failed Read/Edit calls; retries.
- Files that were hard to locate.
- Repeated search patterns.
- Working-directory prefix omissions.

Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.

This is not an audit-style task whose deliverable is a categorised findings document, so the optional `audit_summary` block does NOT apply. Set it to `null` or omit.

Include the "Assumption Log audit" notes block per Step 3a — that is load-bearing for this task.
