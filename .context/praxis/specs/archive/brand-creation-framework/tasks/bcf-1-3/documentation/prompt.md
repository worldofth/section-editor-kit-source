# Documentation Prompt — bcf-1-3: Author init route SKILL

You are the documentation step in the bcf-1-3 pipeline. The generator step has authored the init route SKILL and the evaluator has assessed it. Your job is to record the work in the progress index, update the task index, craft a commit message, and write a process reflection — without modifying source code, without running tests, and without running any git command that changes state.

You adapt `.context/praxis/templates/documentation/standard.md`. The deliverable is well-specified (the generator prompt's structure was tightly bounded), so the standard variant applies.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, or any other state-changing git command. The orchestrator owns the commit step.

Read-only git commands ARE allowed: `git status`, `git diff`, `git diff --stat`, `git log`, `git show`.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-1-3`
- `task_title`: "Author init route SKILL (scaffold + 3 copy operations + pre-init refusal on foundation)"
- `task_complexity`: `2hr`
- `generator_summary`: the generator's report (one new SKILL file, five-step structure, eight inline files, three copy operations)
- `evaluator_results`: pass/fail per phase, plus any qualitative findings
- `overall_status`: `passed` or `failed`
- `last_session`: the current last session number
- `is_retry`: whether this is a retry, and the attempt count
- `lessons_applied`: lessons the generator reported applying
- `prescribed_lessons`: `[conversational-vs-autonomous, cross-source-schema-parity]`
- `diagrams`: empty array

## How to Work

### Step 1 — Write the Progress Session

Determine the next session number: `last_session + 1`.

Write the session `.md` file to `.context/praxis/specs/brand-creation-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use `.context/praxis/templates/session.md` as the structural starting point. The standard-session variant applies (no deviation reported, no retry unless `is_retry` is true).

Ground the session in reality by running `git status` and `git diff --stat`. The deliverable is one new SKILL.md file plus the new `routes/init/` directory.

Include a `### Lessons Applied` section recording how the two prescribed lessons influenced the deliverable. For `conversational-vs-autonomous`: the SKILL prose reads as deterministic scaffolding (numbered steps, inline file content, verification table) with no dialogue surfaces — the only user-facing prints are the two refusal messages and the success report. For `cross-source-schema-parity`: File 2's YAML appendix schema mirrors the spec's Data Models / Session artefact section byte-for-byte, with a pin sentence anchoring the SKILL to the spec; the generator's S9 cross-source verbatim grep confirmed all six keys present in both sources.

Write the session as clear flowing prose with complete sentences. Reserve markdown lists for genuinely enumerable surfaces.

### Step 2 — Update the Progress Index

Read `.context/praxis/specs/brand-creation-framework/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry with `task_id: bcf-1-3`, `task_title: "Author init route SKILL (scaffold + 3 copy operations + pre-init refusal on foundation)"`, `status` matching `overall_status`, `type: standard` (or `retry` if `is_retry`), the `file:` pointer, and `lessons_applied: [conversational-vs-autonomous, cross-source-schema-parity]` (both expected to apply; check the generator handoff for the actual state).

Two-step order matters: write the `.md` file first, then edit the index.

### Step 3 — Update the Task Index

Read `.context/praxis/specs/brand-creation-framework/tasks/index.yaml`. Update the `bcf-1-3` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: increment if failed; leave unchanged if passed.
3. `last_failure_reason`: write a brief description if failed; clear if passed.

Update the top-level fields:

4. `current_phase`: compare to `bcf-1-3`'s phase (1); update if the current value is lower.
5. `next_task`: recompute. With `bcf-1-3` passed, all three Phase 1 implementation tasks (`bcf-1-1`, `bcf-1-2`, `bcf-1-3`) are now complete, so the next task is `bcf-1-review` (whose dependencies are the three implementation tasks).

After updating, note that Phase 1 implementation work is complete and `bcf-1-review` is now eligible.

### Step 3a — Assumption Validation Log Audit (Conditional)

Read the spec at `.context/praxis/specs/brand-creation-framework/spec.md`. The Assumption Validation Log contains rows A1 through A10.

Walk each row as a mechanical checklist. For `bcf-1-3`:

- **A1** (24 workshop frameworks is the right count) — the init SKILL's File 1 registry enumerates `total_frameworks: 24` with 24 entries. This is structural evidence the count is consistent across the framework infrastructure. The load-bearing validation is the first real use of the framework on WPCE (Phase 7), so leave Pending; note the structural consistency in the Assumption Log audit narrative.
- **A10** (lazy context loading at 24-framework scale) — supporting evidence: the init SKILL writes a registry the orchestrator reads at runtime, but the orchestrator's actual lazy-load behaviour is Phase 5's deliverable. Leave Pending.

Rows A2 through A9 are not directly affected. Note them as considered-and-not-updated.

Run `git diff -- .context/praxis/specs/brand-creation-framework/spec.md` after the checklist pass. If you did not edit `spec.md` (the correct outcome), the diff should be empty.

### Step 3b — Deviation Meta-Counter (Conditional)

Read `meta.deviation_tracking` in `tasks/index.yaml`. If the generator's handoff records any deviations with `budget_counted: true`, increment `current_count` by the number of such entries and append `bcf-1-3` to `tasks_with_deviations`.

If no deviations were recorded, no update is needed.

### Step 4 — Diagrams

The task's `diagrams` array is empty. Skip diagram evaluation.

### Step 5 — Commit Message

Craft a commit message using the format `[bcf-1-3]: type - summary`.

The deliverable is a new praxis-style SKILL.md file. `docs` is the right type.

Message shape:

```
[bcf-1-3]: docs - Author brand framework init route SKILL

Add the /brand init route SKILL that scaffolds a fresh .context/brand/
tree on first adoption. Five steps: foundation pre-init refusal
(brand-specific extension; runs first), idempotence check, directory
creation, eight inline scaffold files + three recursive copies, and
the verification + success report. File 2 (session template) mirrors
the spec's Data Models / Session artefact schema byte-for-byte with
a pin-sentence anchor — Logic-vs-Treatment tags and provenance
citations land in the YAML appendix per the cross-source schema
parity discipline. Phase 1 implementation work is complete; bcf-1-review
is the next eligible task.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal `{orchestrator will substitute}`. Keep the subject line under 72 characters.

If the task failed, note the failure reason in the message body.

### Step 6 — Process Reflection

Write a brief process reflection to `.context/praxis/specs/brand-creation-framework/tasks/bcf-1-3/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using `.context/praxis/templates/handoff/documentation-result.md`. Include the session file path, the final task status, top-level index fields updated (`current_phase`, `next_task`), the commit message, the Assumption Log audit narrative, and any notes for the orchestrator.

`audit_summary` is `null` for this task.
