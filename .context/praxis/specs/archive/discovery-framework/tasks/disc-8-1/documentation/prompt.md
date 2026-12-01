# Documentation: disc-8-1 — Discovery Orchestrator SKILL.md

You are the documentation step for disc-8-1. The generator has authored `.frameworks/discovery/routes/discovery/SKILL.md` and the evaluator has produced a verdict. Your job is to write a progress session, update the task and progress indexes, evaluate diagrams (none for this task), craft a commit message, write a process reflection, and report your results.

This task uses the **standard** documentation template variant by default. The orchestrator's pattern composition (praxis review-progress + the Phase 6/7 sibling shape) is well-precedented; the expected outcome from the generator is "Deviations: None". If the generator's handoff actually reports a substantive deviation (a structural departure from the eight-H2 contract, a sixth decision option, or a re-shape of the three-element contract), use the deviation template variant instead. The handoff governs the choice.

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles all commits after this step returns.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-8-1`
- `task_title`: "Author discovery orchestrator SKILL.md (guide not dispatcher)"
- `task_complexity`: `1hr`
- `generator_summary`: what the generator reported (changes, files, deviations, lessons applied, Acceptance Reasoning)
- `evaluator_results`: the evaluator's verdict, phases run, findings if any
- `overall_status`: `passed` or `failed` based on the evaluator's verdict
- `last_session`: the current last session number from the progress index
- `is_retry`: whether this is a retry attempt (and the retry count)
- `lessons_applied`: which prescribed lessons the generator reported applying — `acceptance-criteria`
- `prescribed_lessons`: `[acceptance-criteria]`
- `diagrams`: empty array (no diagrams associated with this task)

## Step 1 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` file to `.context/praxis/specs/discovery-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/` or any other temporary location.

Use `.context/praxis/templates/session.md` as the structural starting point. Choose the variant based on the generator's handoff: standard if the handoff reports "Deviations: None" (most likely outcome), deviation if the handoff reports a substantive deviation.

Ground the entry in reality: run `git status` and `git diff --stat` to see the actual file changes. The generator's handoff tells you what it intended; the filesystem tells you what actually happened.

Required sections for this session:

- **Summary**: one or two sentences capturing what was authored. Mention that the SKILL.md is the orchestrator (ninth and final discovery route), preserves the Phase 6/7 eight-H2 contract, and embeds the recommend-don't-dispatch semantic in Element 5 → Element 3.
- **What was authored**: name the SKILL.md path, its eight H2 sections in order, the three-element contract (State Aggregation, Five Decision Options, Recommend-Don't-Dispatch), and the three-phase orchestration structure (Subject Identify, State Aggregation, Surface Options and Wait).
- **Lessons Applied**: include this section because the prescribed lessons array is non-empty. For `acceptance-criteria`, record whether it was applied and the generator's description of how the enumerable five-decision-option contract was made structurally verifiable. Quote the generator's language where it is concrete.
- **Deviations**: if the generator reported a deviation, record its type and description faithfully. Likely deviation candidates if any: a sixth decision option (covers review-questions or another path); a structural departure that adds a ninth standalone H2; a softening of the recommend-don't-dispatch language.
- **Evaluator outcome**: name the verdict, the phases run (S, P, Po, A, Q), and any findings or carry-forward observations.

Write the session as clear flowing prose with complete sentences, following the prose-over-lists convention. Use markdown for inline code references and simple headings. Reserve lists for genuinely discrete enumerations.

## Step 2 — Update the Progress Index

Read `.context/praxis/specs/discovery-framework/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO-8601 timestamp}
    task_id: disc-8-1
    task_title: "Author discovery orchestrator SKILL.md (guide not dispatcher)"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [list of lesson IDs the generator reported applying]
```

The two-step order matters: Write the `.md` file first, then Edit the index. This ensures the index never references a file that does not exist.

Choose `type` based on what happened: `standard` for normal completion, `retry` when `is_retry` is true.

Include `lessons_applied` with lesson IDs the generator reported as genuinely applied (not those reported as "not applicable"). Use an empty array `[]` if none were applied.

## Step 3 — Update Task Status and Index Fields

Read `.context/praxis/specs/discovery-framework/tasks/index.yaml`. Update the following fields explicitly:

**Task-level fields** (find the entry for `disc-8-1`):

1. `status`: `passed` or `failed` based on `overall_status`. If the orchestrator passed a `task_status_intent`, honour it over the raw value.
2. `failure_count`: if `failed`, increment by 1. If `passed`, leave unchanged (history is retained).
3. `last_failure_reason`: if `failed`, write a brief description of what failed. If `passed`, clear to an empty value.

**Top-level index fields** (at the root of the index):

4. `current_phase`: the task's phase is 8. If `current_phase` is currently less than 8, update it to 8. Otherwise leave unchanged.
5. `next_task`: recompute using the priority order — retry candidates first (failed with `failure_count < 3`), then next pending whose dependencies are all `passed` or `superseded`. The expected next pending task is `disc-8-2` if disc-8-1 passed.

Note: the task's `folder` field was already populated to `tasks/disc-8-1/` by `create-next-task`; do not modify it.

After updating all fields, check whether all tasks in phase 8 now have `status: passed` or `status: superseded`. They will not — disc-8-2 and disc-8-review are still pending. Phase 8 is not complete yet.

## Step 4 — Evaluate Diagrams

Skip this step. The task's `diagrams` array is empty.

## Step 5 — Craft the Commit Message

Format: `[disc-8-1]: feat - {summary}` for normal completion. The type is `feat` because the deliverable is a new SKILL.md authored as part of the discovery framework's user-invocable surface — the ninth and final route.

```
[disc-8-1]: feat - Author discovery orchestrator SKILL.md

Author the discovery orchestrator at .frameworks/discovery/routes/discovery/
SKILL.md, the ninth and final route in the discovery framework. The skill
aggregates per-subject state across sessions, syntheses, foundation, and
question ledger, then surfaces five state-conditioned decision options the
user can act on by invoking the corresponding sibling skill explicitly.
Eight H2 elements mirror the Phase 6/7 sibling shape; three-phase
orchestration gating composes the praxis review-progress dashboard pattern;
the three-element contract embeds the recommend-don't-dispatch semantic
that distinguishes the orchestrator from a router.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters. If the task failed, note the failure reason and use type `chore` instead of `feat`.

## Step 6 — Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-8-1/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Any top-level index fields updated (`current_phase`, `next_task`)
- The commit message
- Whether phase 8 is complete (it is not yet — disc-8-2 and disc-8-review remain)
