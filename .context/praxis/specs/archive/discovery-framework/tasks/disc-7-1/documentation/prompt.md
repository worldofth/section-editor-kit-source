# Documentation: disc-7-1 — Synthesise-Foundation SKILL.md

You are the documentation step for disc-7-1. The generator has authored `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` and the evaluator has produced a verdict. Your job is to write a progress session, update the task and progress indexes, evaluate diagrams (none for this task), craft a commit message, write a process reflection, and report your results.

This is a deviation-template task. The generator's handoff is expected to report deviations because the synthesise-foundation skill is first-of-kind in the discovery framework — no prior sibling absorbs the regeneration-preservation pattern, the proposal-with-acceptance interaction shape, or the per-section drafting-note structure. Use the deviation template variant rather than the standard variant. If the generator's handoff actually reports "Deviations: None" with no design-latitude departures, you may use the standard variant — the deviation template is the default but the generator's handoff governs the choice.

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands (no `git add`, `git commit`, `git push`) — the orchestrator handles all commits after this step returns.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/discovery-framework`
- `task_id`: `disc-7-1`
- `task_title`: "Author .frameworks/discovery/routes/synthesise-foundation/SKILL.md with regeneration-preservation"
- `task_complexity`: `2hr`
- `generator_summary`: what the generator reported (changes, files, deviations, lessons applied, Acceptance Reasoning)
- `evaluator_results`: the evaluator's verdict, phases run, findings if any
- `overall_status`: `passed` or `failed` based on the evaluator's verdict
- `last_session`: the current last session number from progress index
- `is_retry`: whether this is a retry attempt (and the retry count)
- `lessons_applied`: which prescribed lessons the generator reported applying — `acceptance-criteria` and `three-layered-portability-discipline`
- `prescribed_lessons`: `[acceptance-criteria, three-layered-portability-discipline]`
- `diagrams`: empty array (no diagrams associated with this task)

## Step 1 — Write the Progress Session File

Determine the next session number: `last_session + 1`. Write the session `.md` file to `.context/praxis/specs/discovery-framework/progress/session-{NNN}.md` (zero-padded to 3 digits).

CRITICAL: write to the spec's `progress/` directory, never to `/tmp/` or any other temporary location.

Use `.context/praxis/templates/session.md` as the structural starting point. Choose the variant based on the generator's handoff: deviation if the handoff reports a deviation (most likely outcome for this first-of-kind task), standard if the handoff reports "Deviations: None".

Ground the entry in reality: run `git status` and `git diff --stat` to see the actual file changes. The generator's handoff tells you what it intended; the filesystem tells you what actually happened.

Required sections for this session:

- **Summary**: one or two sentences capturing what was authored and the eight-H2 element shape. Mention that the SKILL.md pins to init File 4 of 9 as canonical schema source and that it composes three praxis sources (create-spec, review-spec, compact-lessons).
- **What was authored**: name the SKILL.md path, its eight H2 sections in order, the three-element contract (Foundation Schema, Regeneration Preservation, Provenance Discipline), and the three-phase structure (Load, Draft Proposal, Human Acceptance and Write).
- **Lessons Applied**: include this section because the prescribed lessons array is non-empty. For each lesson (`acceptance-criteria`, `three-layered-portability-discipline`), record whether it was applied and the generator's description of how it influenced implementation. Quote the generator's language where it is concrete.
- **Deviations**: if the generator reported a deviation, record its type and description faithfully. The most likely deviations: structural departure from the four-phase session-skill template (three phases instead of four; three elements instead of four — no re-entry, no skip-with-reason, no coverage tracking, no session-artefact format); the addition of an Insufficient-syntheses refusal branch alongside the standard Pre-init refusal.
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
    task_id: disc-7-1
    task_title: "Author .frameworks/discovery/routes/synthesise-foundation/SKILL.md with regeneration-preservation"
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

**Task-level fields** (find the entry for `disc-7-1`):

1. `status`: `passed` or `failed` based on `overall_status`. If the orchestrator passed a `task_status_intent`, honour it over the raw value.
2. `failure_count`: if `failed`, increment by 1. If `passed`, leave unchanged (history is retained).
3. `last_failure_reason`: if `failed`, write a brief description of what failed. If `passed`, clear to an empty value.

**Top-level index fields** (at the root of the index):

4. `current_phase`: the task's phase is 7. If `current_phase` is currently less than 7, update it to 7. Otherwise leave unchanged.
5. `next_task`: recompute using the priority order — retry candidates first (failed with `failure_count < 3`), then next pending whose dependencies are all `passed` or `superseded`. The expected next pending task is `disc-7-2` if disc-7-1 passed.

Note: the task's `folder` field was already populated to `tasks/disc-7-1/` by `create-next-task`; do not modify it.

After updating all fields, check whether all tasks in phase 7 now have `status: passed` or `status: superseded`. They will not — disc-7-2 and disc-7-review are still pending. So phase 7 is not complete yet.

## Step 4 — Evaluate Diagrams

Skip this step. The task's `diagrams` array is empty.

## Step 5 — Craft the Commit Message

Format: `[disc-7-1]: feat - {summary}` for normal completion. The type is `feat` because the deliverable is a new SKILL.md authored as part of the discovery framework's user-invocable surface.

```
[disc-7-1]: feat - Author synthesise-foundation SKILL.md

Author the synthesise-foundation route at .frameworks/discovery/routes/
synthesise-foundation/SKILL.md, the first and only Phase 7 conversational
route. The skill reads all four category syntheses for a subject, drafts a
distilled brand foundation as a proposal under explicit human acceptance,
and preserves previously approved phrasing across regenerations. Eight H2
elements mirror the Phase 6 sibling shape; three-phase gating composes
create-spec convention; the three-element contract pins Foundation Schema
to init File 4 of 9 as the canonical source.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name in the Co-Authored-By line. Keep the first line under 72 characters. If the task failed, note the failure reason and use type `chore` instead of `feat`.

## Step 6 — Write Process Reflection

Write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-7-1/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented — that belongs in the documentation result handoff.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- The session file path
- The final task status
- Any top-level index fields updated (`current_phase`, `next_task`)
- The commit message
- Whether phase 7 is complete (it is not yet — disc-7-2 and disc-7-review remain)
