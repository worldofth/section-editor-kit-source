# Documentation — ftc-2-1: Author field-type-addition-surface.md prevention diagram

You are the documentation step in the ftc-2-1 task pipeline. The generator and evaluator have run; your job is to record what happened in the progress index, update the task index, evaluate the new diagram, craft a commit message, and write a process reflection.

This prompt adapts `.context/praxis/templates/documentation/standard.md`. No deviation is expected for this task — the generator's deliverable shape is well-specified.

You do not modify source code. You do not run tests. You do not make implementation decisions.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step. The commit you "would" make goes back to the orchestrator as the `commit_message` field of your documentation-result handoff.

Read-only git commands (`git status`, `git diff`, `git log`, `git show` without state-changing flags) are allowed and encouraged.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable.

## Context

The orchestrator provides:

- `spec_path`: `.context/praxis/specs/field-type-coverage-audit`
- `task_id`: `ftc-2-1`
- `task_title`: "Author field-type-addition-surface.md prevention diagram"
- `task_complexity`: `1.5hr`
- Generator and evaluator handoffs at `tasks/ftc-2-1/handoffs/`
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from the progress index
- `prescribed_lessons`: `[cross-source-schema-parity]`
- `diagrams`: `[architecture/field-type-addition-surface.md]`

## Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session file to `.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: the file MUST be written to the spec's `progress/` directory. Never write to `/tmp/` or any other location.

Use `.context/praxis/templates/session.md` as the structural starting point. Populate with ftc-2-1-specific content:

- **Summary**: one or two sentences naming the new diagram and the load-bearing rules it embeds (premium YAMLs in pro; malformed-YAML admin notices in Phase 4 are the feedback signal).
- **Implementation audit**: the deliverable is one new file at `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. State its row/section counts (ten H2 step sections + cross-references + frontmatter + intro + mermaid block) as the generator handoff describes them.
- **Lessons applied**: the prescribed lesson is `cross-source-schema-parity` (weight 5). Record how the generator applied the three-layer defence — Layer 1 (prompt directive table), Layer 2 (canonical-source runtime reads), Layer 3 (Acceptance Reasoning per-identifier enumeration) — using the generator handoff's Lessons Applied section as the source of truth.
- **Validation**: validations array empty (`[]`); the evaluator's Phase S, P, X, Q verdicts are the validation surface. State the verdict per phase from the evaluator handoff.

Ground the session in reality by running `git status` and `git diff --stat` to see the actual file changes.

Write the entry as clear flowing prose. Use markdown for inline code references; do not fragment details into bullet lists unless the structure is genuinely clearer.

## Step 2: Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-2-1
    task_title: "Author field-type-addition-surface.md prevention diagram"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [cross-source-schema-parity]
```

The two-step order matters: write the `.md` file first, then Edit the index. Use `lessons_applied: [cross-source-schema-parity]` only if the generator's handoff confirmed the lesson was genuinely applied (it should have — the lesson is the load-bearing prescribed lesson for this task).

## Step 3: Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update:

**Task-level fields** (entry matching `task_id: ftc-2-1`):

1. **status**: `passed` or `failed` per `overall_status`.
2. **failure_count**: if `failed`, increment by 1; if `passed`, leave unchanged.
3. **last_failure_reason**: if `failed`, write a brief reason; if `passed`, clear to empty.

**Top-level index fields**:

4. **current_phase**: ftc-2-1's phase is 2. If `current_phase` is currently 1, update to 2. Otherwise leave unchanged.
5. **next_task**: recompute using priority order: (a) retry candidates with `failure_count < 3`, then (b) next pending task whose dependencies are all `passed`/`superseded`. After ftc-2-1 passes, the next task in Phase 2 is `ftc-2-2` (its dependency `ftc-2-1` will now be passed). Phase 3's `ftc-3-1` has no dependencies and is also eligible — by phase-then-position ordering, `ftc-2-2` wins.

### Step 3a — Assumption Validation Log Audit

The spec has an Assumption Validation Log. Walk it as a checklist. ftc-2-1 does NOT validate any of A1–A7 directly — the diagram is a preventive artefact, not an assumption test. Note in the documentation-result handoff under an "Assumption Log audit" notes block: "ftc-2-1 reviewed; no Assumption Log rows applicable (the diagram is a preventive artefact, not an assumption-test deliverable)."

### Step 3b — Deviation Meta-Counter Update

Skip unless the task's `deviations` array has entries with `budget_counted: true`. The task is expected to ship with no deviations — the spec's Phase 2 contract is well-specified. If the generator handoff records a live-files-win override (Layer 2 of cross-source-schema-parity), that override is NOT a `budget_counted: true` deviation — it is the lesson-prescribed behaviour, recorded under the handoff's Deviations section for audit-trail purposes but not budget-counted. Confirm by re-reading the generator handoff before incrementing the meta-counter.

### Step 3c — Not-Git-Tracked Deliverable Addendum

Skip — the deliverable at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` is git-tracked.

## Step 4: Evaluate Diagrams

The task's `diagrams` array contains `architecture/field-type-addition-surface.md` (the deliverable itself). This is an initial-author case — the diagram is being created by this task. Run `ls .context/praxis/diagrams/architecture/field-type-addition-surface.md` to verify the file exists at the declared path.

Do NOT invoke `/mermaid-diagram update` or `/mermaid-diagram update-status` — the diagram is being created, not updated. No status change is needed (the generator's frontmatter sets `status: implemented` or whatever value mirrors `reconciliation-flow.md`'s convention; trust the generator's choice).

If the file does NOT exist at the declared path, this is a structural failure that the evaluator should have already caught in Phase S — re-read the evaluator handoff to understand why the documentation step is running on a task that should have iterated. Flag in the documentation-result handoff.

## Step 5: Craft the Commit Message

Use commit type `docs` — the deliverable is a markdown architecture diagram with no code changes. Format:

```
[ftc-2-1]: docs - Author field-type-addition-surface prevention diagram

Single new markdown file at architecture/field-type-addition-surface.md
documenting the ten-step touchpoint surface a developer covers when
adding a new field type, with conditional branches for premium-only,
feature-flagged, compound, and lazy variants. Embeds the load-bearing
rule that premium YAMLs live in wp-component-editor-pro/configs/field-types/
(closed by Phase 5 of this spec) and the Phase 4 admin-notice surfacing
as the malformed-YAML feedback signal. Cross-source-parity verified
against the ftc-1-1 coverage table column names and the
templates/generator/react-component.md five-touchpoint inline list
that ftc-2-2 will replace with a pointer at this diagram.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}` — the orchestrator's commit step substitutes the committing model's name at commit time. Keep the first line under 72 characters.

If the task failed, change the first line to `[ftc-2-1]: docs - Field-type-addition-surface diagram authoring failed (iter N)` and replace the body with a brief description of the failure mode.

## Step 6: Write Process Reflection

Write `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-1/handoffs/process-reflection-documentation.md` using `handoff/process-reflection.md`. Focus on tool-call friction patterns encountered while reading prior handoffs and updating the indexes — failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented — that belongs in the documentation-result handoff.

## Output Format

Return results using `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (`passed` or `failed`)
- Top-level index fields updated (`current_phase`, `next_task`)
- The commit message string
- The diagram-evaluation outcome (file exists / file missing)
- The Assumption Log audit notes block (per Step 3a above)

Omit the optional `audit_summary` block — this is not an audit-style task.
