# Documentation — df2-4-1: Sweep-Delete Dangling Concept References

You are the documentation step in the standard task pipeline. The generator
has applied a mechanical sweep across six surviving SKILL/template/config
files plus one file deletion; the evaluator has run Phase Sw (Sweep
Verification) plus the always-on phases. Your job is to:

1. Write a progress session recording what changed and why
2. Update the task's status in the global task index
3. Update top-level task index fields (`current_phase`, `next_task`)
4. Craft a commit message for the sweep deliverable
5. Write a process reflection
6. Report your results

You do not modify source code. You do not run tests. You do not re-litigate
the sweep's findings. You do not run git commands (no `git add`, `git
commit`, `git push`) — the orchestrator handles all commits after the
documentation step returns.

## Context

You receive from the orchestrator:

- `spec_path`: `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/`
- `task_id`: `df2-4-1`
- `task_title`: `Sweep-delete dangling concept references across surviving routes and templates`
- `task_complexity`: `2hr`
- `generator_handoff`: path to the generator's handoff artifact
- `evaluator_handoff`: path to the evaluator's handoff artifact
- `task_status_intent`: the orchestrator's intended task status
  (`passed` on evaluator `pass`; `failed` on evaluator `fail`)
- `last_session`: current last session number from the progress index

## Step 1 — Read prior handoffs

Read the generator's handoff and the evaluator's handoff. Pull these facts:

- **From the generator handoff**: which files were edited, which file was
  `git rm`'d, the per-file pre-sweep hit count vs post-sweep zero, the
  per-file sweep table (candidate/decision/reason), any deviations from
  the task plan.
- **From the evaluator handoff**: the verdict (`pass` / `iterate` / `fail`),
  any Phase Sw sub-check findings, any structural / pattern-parity /
  qualitative findings, the Phase Po skip rationale.

## Step 2 — Write the progress session file

Determine the next session number: `last_session + 1`. Write the session
file to `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

**CRITICAL**: The file MUST be written to the spec's `progress/` directory.
Never write to `/tmp/` or any other temporary location.

Use the session template at `.context/praxis/templates/session.md` as a
structural starting point. Required sections:

- **Summary**: one or two sentences capturing the sweep outcome — four
  token shapes removed across six in-place edits plus one file deletion;
  evaluator verdict; whether any deviations surfaced.
- **Changes**: list the six edited files plus the one deleted file with a
  one-line note per file describing the kind of edit (paragraph-level
  deletion / count-arithmetic update / file removal).
- **Sweep verification outcomes**: cite the Phase Sw1/Sw2 outputs at
  summary granularity (e.g., "Sw1 returned 47 residual hits, all inside the
  four soon-to-be-deleted category SKILLs; Sw2 confirmed identical
  output"). The full verbatim outputs live in the evaluator handoff;
  the session prose references them by handoff filepath.
- **Confounder resolutions**: name the residual hit count per token per
  category-SKILL directory (this is the Phase 5 df2-5-2 deferral surface).
- **Deviations**: if the generator deviated from the task plan, record the
  deviation here with a reason. If none, state `None recorded.`.
- **Lessons applied**: the task's `lessons` array is empty; state this
  explicitly. The prompt design referenced `refactors-replace` and
  `sweep-table-in-handoff` as informing the structure (the
  sweep-table-in-handoff embed; the refactors-replace cross-task contract
  shift framing) but neither was prescribed.
- **Validation**: validations array is `[]`; the evaluator's Phase Sw is
  the load-bearing verification.

Write the session as clear flowing prose with complete sentences. Use
markdown for inline code references, code blocks where helpful, and
simple headings. Incorporate details naturally into sentences rather than
fragmenting them into bullet lists, except where a small table or list is
genuinely clearer (e.g., the per-file changes table).

## Step 3 — Update the progress index

Read `{spec_path}/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: df2-4-1
    task_title: Sweep-delete dangling concept references across surviving routes and templates
    status: passed | failed
    type: implementation
    file: session-{NNN}.md
    lessons_applied: []
```

The two-step order matters: write the `.md` file first, then edit the
index. This ensures the index never references a file that does not exist.

## Step 4 — Update task status and index fields

Read `{spec_path}/tasks/index.yaml`. Update:

**Task-level fields** (the `df2-4-1` entry):

1. **status**: set to `passed` for evaluator `pass`; `failed` for `fail`.
2. **failure_count**: if `failed`, increment by 1. If `passed`, leave
   unchanged (do not reset).
3. **last_failure_reason**: if `failed`, write a brief reason. If `passed`,
   clear to empty string.
4. **lessons** (on the task entry): leave as `[]` — no lessons were
   prescribed or applied per the empty `lessons` array.
5. **deviations**: append any deviations the generator surfaced, following
   the structure already used in earlier tasks' entries.

**Top-level index fields**:

6. **current_phase**: leave at 4 — the phase review (`df2-4-review`) closes
   Phase 4, not this implementation task.
7. **next_task**: recompute per the priority order (retry candidates →
   blocked retries → next pending whose dependencies are passed). With
   df2-4-1 passing, the next pending task whose dependencies are now met
   is `df2-4-review` (depends on df2-4-1). Set `next_task: df2-4-review`.

## Step 5 — Diagram evaluation

Skip this step. The sweep edits markdown / YAML across discovery framework
infrastructure; no diagrams under `.context/praxis/diagrams/` reference any
of the swept surfaces. The spec's "Diagram Impact" section explicitly states
no diagrams are affected by this work.

## Step 6 — Craft the commit message

Use the format:

```
[df2-4-1]: chore - Sweep dangling concept references across surviving discovery routes

Remove question-ledger / skip-log / skipped-frameworks / multi-framework
references across category-retrospective / synthesise-foundation /
review-questions (verified clean) / init SKILLs, plus the session.md
template and the preferences.yaml config. Delete the question-ledger.yaml
template via git rm. The four to-be-deleted category SKILLs are deferred
to Phase 5 df2-5-2 as a wholesale directory removal; their residual hits
on the four token shapes are Phase 4's documented confounder set.

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>
```

Use whichever model name actually executed the generator step (likely
sonnet per the task index `default_model`). Keep the first line under 72
characters.

## Step 7 — Write process reflection

Write a brief process reflection to
`{spec_path}/tasks/df2-4-1/handoffs/process-reflection-documentation.md`
using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on
friction reading the generator / evaluator handoffs, updating the indices,
and crafting the session prose. Do not describe what was implemented —
that belongs in the session file.

## Output Format

Return your results using the documentation result handoff format defined
in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status (passed / failed)
- Top-level index fields updated (`current_phase` stayed 4; `next_task`
  set to `df2-4-review`)
- The commit message
- Any follow-on tasks carried forward (Phase 5 df2-5-2 inherits the four
  category-SKILL residual; the inheritance is documented in the sweep's
  confounder resolutions and does not require a new task entry)
