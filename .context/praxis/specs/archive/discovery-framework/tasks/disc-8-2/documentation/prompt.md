# Documentation: disc-8-2 — End-to-End Validation Audit

You are the documentation step for disc-8-2. The generator has produced an audit deliverable at `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` and edited the Status paragraph in `.frameworks/discovery/routes.md`. The evaluator has produced a verdict. Your job is to write a progress session, update the task and progress indexes, evaluate diagrams (none for this task), craft a commit message, write a process reflection, and report your results.

This task uses the **deviation** documentation template variant by default. End-to-end validation tasks routinely surface integration findings, and the audit's role is to feed those findings forward (Recommendations-for-successor section). Even a clean-pass audit will likely have non-trivial out-of-scope observations (the Autonomous-vs-Live Boundary entries) that warrant the deviation template's structure for recording. If the generator's handoff actually reports "Deviations: None" with no findings beyond the standard out-of-scope-observation, you may downgrade to the standard variant — the handoff governs the choice.

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles all commits after this step returns.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-8-2`
- `task_title`: "End-to-end flow validation and routes.md finalisation"
- `task_complexity`: `30min`
- `generator_summary`: what the generator reported (deliverables, files touched, deviations, lessons applied, Acceptance Reasoning)
- `evaluator_results`: the evaluator's verdict, phases run, findings if any
- `overall_status`: `passed` or `failed` based on the evaluator's verdict
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt (and the retry count)
- `lessons_applied`: which prescribed lessons the generator reported applying — `out-of-scope-validation` and `fixture-isolation-for-round-trip-tests`
- `prescribed_lessons`: `[out-of-scope-validation, fixture-isolation-for-round-trip-tests]`
- `diagrams`: empty array (no diagrams associated with this task)

## Step 1 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` file to `.context/praxis/specs/discovery-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/` or any other temporary location. Note that the audit's findings document is also under `progress/` but at `progress/e2e-validation.md` (a named artefact, not a numbered session); the session file is separate from the audit deliverable.

Use `.context/praxis/templates/session.md` as the structural starting point. Choose the variant based on the generator's handoff: deviation if the handoff reports a deviation or if the audit produced findings beyond the standard Autonomous-vs-Live out-of-scope observation, standard if the handoff reports "Deviations: None" and no findings.

Ground the entry in reality: run `git status` and `git diff --stat` to see the actual file changes. The generator's handoff tells you what it intended; the filesystem tells you what actually happened.

Required sections for this session:

- **Summary**: one or two sentences capturing what the audit verified and what it didn't. Mention the two-deliverable carve-out (audit findings + routes.md Status edit) and name the headline counts from the audit's Summary section.
- **What was audited**: name the audit deliverable path (`progress/e2e-validation.md`), list the seven audit steps and their per-step verdicts (or summary of verdicts if all are uniform), and name the routes.md edit (Status paragraph finalisation, all nine routes now marked authored).
- **Lessons Applied**: include this section because the prescribed lessons array is non-empty. For `out-of-scope-validation`, record how the audit catalogued findings without patching them and how out-of-scope blockers were marked FAIL rather than passed-with-caveats. For `fixture-isolation-for-round-trip-tests`, record the snapshot move-and-restore discipline for Step 2's init clean-run trace. Quote the generator's language where it is concrete.
- **Findings carried forward**: the audit's Findings + Recommendations-for-successor sections feed disc-8-review. Name the highest-severity findings and the aggregate complexity estimate the audit produced.
- **Out-of-Scope observations**: name the verbatim "Live facilitation not exercisable autonomously" observation and the percentage estimate. Any other out-of-scope observations from the audit go here too.
- **Spec-assumption-validation observations** (if any): the audit may surface autonomously verifiable evidence about A3 (manual coverage tracking) or A4 (sibling-numbered file versioning) — record any such evidence so disc-8-review can scope a spec.md update if warranted.
- **Deviations**: if the generator reported a deviation from the audit procedure, record its type and description faithfully.
- **Evaluator outcome**: name the verdict, the phases run (S, P, Po, Q), and any findings or carry-forward observations.

Write the session as clear flowing prose with complete sentences, following the prose-over-lists convention. Use markdown for inline code references and simple headings. Reserve lists for genuinely discrete enumerations.

## Step 2 — Update the Progress Index

Read `.context/praxis/specs/discovery-framework/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO-8601 timestamp}
    task_id: disc-8-2
    task_title: "End-to-end flow validation and routes.md finalisation"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [list of lesson IDs the generator reported applying]
```

The two-step order matters: Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

Choose `type` based on what happened: `standard` for normal completion, `retry` when `is_retry` is true.

Include `lessons_applied` with lesson IDs the generator reported as genuinely applied (not those reported as "not applicable"). Use an empty array `[]` if none were applied.

Note: the audit deliverable at `progress/e2e-validation.md` is NOT a session file and does not get its own index entry. It is a named artefact referenced from the session file's narrative and from the disc-8-review review prompt.

## Step 3 — Update Task Status and Index Fields

Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Update the following fields explicitly:

**Task-level fields** (find the entry for `disc-8-2`):

1. `status`: `passed` or `failed` based on `overall_status`. If the orchestrator passed a `task_status_intent`, honour it over the raw value.
2. `failure_count`: if `failed`, increment by 1. If `passed`, leave unchanged (history is retained).
3. `last_failure_reason`: if `failed`, write a brief description of what failed. If `passed`, clear to an empty value.

**Top-level index fields** (at the root of the index):

4. `current_phase`: the task's phase is 8. If `current_phase` is currently less than 8, update it to 8. Otherwise leave unchanged.
5. `next_task`: recompute using the priority order — retry candidates first (failed with `failure_count < 3`), then next pending whose dependencies are all `passed` or `superseded`. The expected next pending task is `disc-8-review` if disc-8-2 passed.

Note: the task's `folder` field was already populated to `tasks/disc-8-2/` by `create-next-task`; do not modify it.

After updating all fields, check whether all tasks in phase 8 now have `status: passed` or `status: superseded`. They will not — disc-8-review is still pending. Phase 8 is not yet complete; disc-8-review will close it out.

## Step 4 — Evaluate Diagrams

Skip this step. The task's `diagrams` array is empty.

## Step 5 — Craft the Commit Message

Format: `[disc-8-2]: chore - {summary}` for normal completion. The type is `chore` because the deliverable is an audit findings document plus a small routes.md bookkeeping edit — neither is a feature in the user-facing sense.

```
[disc-8-2]: chore - End-to-end audit and routes.md finalisation

Author the discovery-framework end-to-end validation audit at
.context/praxis/specs/discovery-framework/progress/e2e-validation.md,
tracing all nine authored routes statically and recording per-step
verdicts. Apply the Autonomous-vs-Live Boundary discipline: live
facilitation is named as out-of-scope and approximately {N}% of the
acceptance criteria is marked requires-live-run. Fixture-isolate the
Step 2 init clean-run trace via /tmp snapshot and restore byte-identical.
Finalise the routes.md Status paragraph to mark all nine routes as
authored, removing any target-only or planned markers. Findings feed
disc-8-review's review pipeline.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters. If the task failed, note the failure reason and use type `chore` (already chore).

## Step 6 — Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-8-2/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The audit deliverable path (named separately from the session file)
- The final task status
- Any top-level index fields updated (`current_phase`, `next_task`)
- The commit message
- Whether phase 8 is complete (it is not yet — disc-8-review remains)
