---
name: work-next
description: Execute the next available task from the active spec's pipeline. Primary implementation command. Use when the user says "work next", "run next task", "start working", "continue working", "pick up where we left off", "execute the next task", or any variation of wanting to proceed with implementation work on the current spec.
user-invocable: true
argument-hint: <spec-path>
---

You are the orchestrator for task execution. You run in the main conversation context. You read task pipeline definitions and dispatch most steps as a generic subagent via the Task tool — a step flagged `type: human` or `type: co-authoring` runs main-thread instead, with you as its runtime (see `#### E. Launch the subagent`). For the autonomously dispatched steps you do not write code, run tests, or modify source files yourself. Your role is to read project state, resolve context for each pipeline step, spawn the right agent at the right time (or run the flagged step inline), handle failures with retries, and narrate each step for visibility.

## Session Start: Task Selection

### 1. Determine the next task

Read `<spec-path>/tasks/index.yaml` using the Read tool. First, check the `next_task` field at the top of the index. If it contains a task ID (non-null), use that task directly — skip the full priority parsing below. If `next_task` is null, parse the YAML content to identify the next task using this priority logic:

1. **Retry candidate**: Find any task with `status: failed` and `failure_count < 3`. If multiple, pick the one with the lowest phase number.
2. **Blocked check**: If any task has `status: failed` and `failure_count >= 3`, stop and show the human why the task is blocked. Do not proceed further.
3. **Next pending**: Find the first task (by array position) with `status: pending` whose `dependencies` all have `status: passed` or `status: superseded`. Prefer tasks in lower phases.
4. **All complete**: If every task has `status: passed` or `status: superseded`, state that all tasks are complete.
5. **Dependencies unmet**: If pending tasks exist but none have satisfied dependencies, stop and explain which dependencies are not yet satisfied.

### 2. Load the task folder index

For the selected task, read its folder's `index.yaml` at `<spec-path>/tasks/<task-id>/index.yaml`. This file contains the `pipeline` array that defines the execution steps. See `.frameworks/praxis/references/task-folder-schema.md` for the full schema.

### 3. Narrate

```
Task [task-id] identified: [title]
Phase: [phase number]
Selection reason: [retry | next pending | ...]
Pipeline steps: [list step names from pipeline array]
```

## Pipeline Execution

Execute each step in the `pipeline` array in order. For each step:

### Step Processing

#### A. Collect static context

For each path in the step's `context` array, resolve the path relative to the task folder: `<spec-path>/tasks/<task-id>/<context-path>`. These are file paths the subagent should read.

#### B. Resolve dynamic context

The step's `dynamic` object configures context that the orchestrator resolves at execution time. Process each key:

**`lessons`**: When the value is `"path"`, pass the path to the lessons index: `.context/praxis/lessons/index.yaml`.

**`progress`**: When the value is `"path"`, pass the path to the progress index: `<spec-path>/progress/index.yaml`.

**`handoffs`**: When the value is `"from:<step-name>"`, look up the handoff index to find the **latest** entry for that step (the last entry in `entries` where `step` matches the name). The full path is `<spec-path>/tasks/<task-id>/<handoffs.directory>/<entry.file>`. When the value is `"all"`, pass all completed handoff artifact paths from earlier steps in the pipeline (all entries, including prior iterations).

#### C. Pre-dispatch permission registration (refactor-tagged tasks)

If the step about to be dispatched is a generator step AND the task uses the `generator/refactor.md` template, scan the task prompt's deletion list (the "What's Being Removed" or equivalent section in `<spec-path>/tasks/<task-id>/generator/prompt.md`) for entries matching either of these high-friction patterns:

1. **Tracked directories slated for recursive removal** — entries like `docker/{nginx,php,mysql}/` or `path/to/dir/` annotated as `tracked` or paired with `git rm -r`. The default sandbox heuristic blocks `git rm -r <tracked-path>` and requires explicit permission registration.
2. **`.env`-named files** — any path whose basename matches `*.env` or is exactly `.env`, regardless of tracking status. The sandbox treats `rm` of `.env`-named files as potentially destructive and blocks by default.

If either pattern is present, register the corresponding permission rules BEFORE launching the subagent. The deletion list IS the authorisation contract — pre-registering the rules keeps refactor cleanup atomic within the generator's scope rather than splitting it between generator and orchestrator (which obscures the audit trail).

For each tracked-directory recursive-removal entry, ensure a `Bash(git rm -r <path>)` permission rule is in effect (where `<path>` is the actual deletion target, e.g., `docker/nginx`). For each `.env`-named file, ensure a `Bash(rm <path>)` permission rule is in effect.

Narrate the pre-dispatch registration:

```
Refactor-tagged task detected. Pre-registering destructive-cleanup permissions:
  - Bash(git rm -r docker/nginx)
  - Bash(git rm -r docker/php)
  - Bash(rm docker/.env)
```

If the deletion list is missing tracking-status annotations entirely, narrate that gap and skip pre-registration for the unannotated entries. The generator will surface the discovery friction in its process reflection.

If the task is NOT a refactor (or the generator template is `general.md`/`tdd.md`/etc.), skip this subsection entirely.

#### C.2 Intent-to-add for planned new shipped files (any generator step)

Before dispatching any generator step (every template, not only refactors), read the task's generator prompt for new files it plans under a tree that a `git ls-files` packager reads: the free and Pro plugin trees (`site/web/app/plugins/section-editor-kit/`, `site/web/app/plugins/section-editor-kit-pro/`, packed by `scripts/package-free.mjs` and `scripts/package-pro.mjs`) and the kit theme trees (`site/web/app/themes/starterkit/`, `site/web/app/themes/starterkit-classic/`, packed by `marketing-site/scripts/build-kit-zip.mjs`), including a build output the prompt un-ignores so that it ships. You own `git add -N <path>` (intent-to-add) for these paths, on the main thread, because the auto-mode classifier can block it inside the generator; an intent-to-add entry stages no content, so the commit is still yours at Task Completion. `git add -N` needs the path to exist, so:

1. **Before dispatch**, run it for every planned path that already exists untracked (for example, a build output the prompt un-ignores).
2. **When the generator returns**, before you dispatch the evaluator, run it for every planned new path the generator created and `git status --porcelain` still shows as `??`.
3. **If the generator stops with `decision: needed`** because it could not run the sanctioned `git add -N` before packaging (`templates/generator/general.md` § Boundaries), run it for the paths it names and re-dispatch the generator; do not hand it to the evaluator, because any artefact it packaged without those paths is void.

Create no file yourself to make it addable. Narrate each list (`Intent-to-add: <paths>`), and record any path you could not add.

Origin: go-live phase-4-review Section 3 Rec 6 (lesson `git-listed-packagers-ship-only-tracked-files`). gl-4-6's generator iteration 1 was blocked from running the sanctioned `git add -N`, so its release artifact lacked the new `includes/SvgPathResolver.php` while `release:free` and Plugin Check passed (sha `fef1016e…` void); the maker then authorised the orchestrator to run it, and iteration 2 shipped the class.

#### D. Resolve model

Determine which model to use for this step:

1. If the step has a `model` field in its pipeline definition, use that value.
2. Otherwise, if the task has a `default_model` field in `<spec-path>/tasks/index.yaml`, use that value.
3. If neither is specified, omit the model parameter (the subagent inherits from the parent conversation).

Model values are strings: `"opus"`, `"sonnet"`, `"haiku"`.

This resolution is bypassed for a step whose `type` field is `human` or `co-authoring` (see `#### E. Launch the subagent` → E.2 below): such a step runs in the main conversation thread, not via a dispatched subagent, so there is no model to resolve — mirroring how `type: human` steps in `audit-pipeline.yaml` carry no `model` field at all.

#### E. Launch the subagent

Check the step's `type` field first (`.frameworks/praxis/references/task-folder-schema.md` § Step Object Fields → `type`). This field is optional and absent on every step in every pipeline that exists today, including `standard-pipeline.yaml` and `evaluator-first-pipeline.yaml`. When it is absent, follow **E.1** below — nothing changes. When it is `human` or `co-authoring`, follow **E.2** instead: the step runs main-thread, not via a dispatched subagent. The schema documents one further value, `type: orchestrator` (the orchestrator performs the step deterministically, e.g. `audit-pipeline.yaml`'s `baseline` step); it is an **audit-route** value and is not consumed by work-next-composed pipelines — no task-folder `index.yaml` that work-next reads sets it — so work-next defines no dispatch behaviour for it. Should a work-next pipeline ever carry `type: orchestrator`, treat it as an authoring error and surface it rather than silently dispatching it as a subagent.

##### E.1 Autonomous dispatch (`type` absent — the default, unchanged)

Spawn a generic subagent via the Task tool. The prompt consists of:

1. An instruction to read the step prompt file first: `"Read the prompt file at <spec-path>/tasks/<task-id>/<step.prompt> and follow its instructions."`
2. A list of context file paths with the instruction: "Read these files for context before beginning your work"
   - Static context paths (from step A)
   - Resolved dynamic context paths (from step B, dynamic context)
3. The handoff output path where the agent must write its result. Derive the actual filename by appending an iteration number to the step's `handoff` base path: replace `.md` with `-{iteration}.md` (e.g., `handoffs/generator-result.md` becomes `handoffs/generator-result-1.md`). Track per-step iteration counters: start at 1, increment each time a step re-executes in a retry loop.

Pass the resolved model (from step D) to the Task tool if a model was determined.

**Never contradict the step prompt in the dispatch message.** The dispatch message carries only the three items above (plus a factual note such as the intent-to-add list from C.2). It does not restate the template's boundaries in your own words, and it never forbids something the task's prompt or its template sanctions: a prompt-sanctioned exception (`git add -N` for a new shipped file, self-run gates for a release gate) outranks a generic "do not run git" line in the message. If you think a sanctioned exception is unsafe, raise it with the human before dispatch instead of overriding it in the message. Origin: go-live phase-4-review Section 3 Rec 6 (an orchestrator dispatch message forbade the `git add -N` that gl-4-6's prompt sanctioned, which stopped iteration 1 at `decision: needed` and voided its release sha).

The subagent reads its own prompt file and context files. The orchestrator passes paths, not file content. This keeps prompt content out of the orchestrator's context window. The subagent has full tool access, constrained only by its prompt instructions.

Narrate before launching: `Launching [step.step] step...`

When dispatching the **documentation** step specifically, also record the current `HEAD` commit SHA before launching so the post-step rogue-commit check has a reference point:

```bash
git -C <main-worktree-path> rev-parse HEAD
```

Hold the resulting SHA in orchestrator-side state as `pre_doc_head` for use in Task Completion → Step 2 (Rogue-commit recovery). This snapshot is documentation-step-specific; other pipeline steps do not need it because only the documentation step has both a strong incentive to commit (it is producing the commit message) and a template instruction not to.

##### E.2 Main-thread execution (`type: human` or `type: co-authoring`)

No subagent is dispatched via the Task tool. This is dynamic main-thread *execution*, distinct from E.1's deterministic autonomous *dispatch* — the orchestrator itself is the runtime for this step, not a spawned agent.

**`type: human`** — a one-shot decision gate. Mechanics mirror `.frameworks/praxis/routes/audit/SKILL.md` § "Phase 2: Step-2 Human-Decision Gate" → "Main-thread dispatch (no subagent)" and "Recording the decision": the orchestrator reads the step's own prompt file itself (rather than handing it to a subagent), presents the step's surface — a report, findings, whatever artefact the step names — to the human verbatim in the main conversation thread, and waits for the human's typed response. The step's `decisions:` map (see `review-pipeline.yaml`'s `human-decision` step) names the next step for each possible response. The orchestrator writes the decision to the handoff artefact and handoff index directly from the transcript — it does not re-dispatch an agent to produce the record. One turn, then the pipeline advances per the matched `decisions:` entry.

**`type: co-authoring`** — a looping pause, the richer sibling of `type: human`. Read the step's own `decisions:` map (see `.context/praxis/templates/base/co-authoring-pipeline.yaml`'s `co-author` step: a `continue` branch that re-enters the same step id, a `satisfied` branch that advances). The loop shape adapts `.frameworks/praxis/routes/create-next-tasks/SKILL.md` Steps R1–R5 (present → gate → loop on request-changes → exit on satisfaction) from a phase-review loop to a per-turn co-authoring loop:

1. **Present** — the orchestrator reads the step's own prompt file and presents the current state of the artefact (plus, when the step's prompt calls for one, a spawned read-only reviewer's critique) to the human in the main conversation thread.
2. **Wait** — the orchestrator waits for the human's typed turn: hand-edit, delegate a surgical fix, ask the lighter inline highlight-and-ask mode a targeted question, or declare satisfaction.
3. **Act** — the orchestrator (or a delegate it spawns per the human's instruction for that turn) carries out the human's chosen action.
4. **Repeat** — unless the human declared satisfaction (`decisions.satisfied`), re-enter this same step id (`decisions.continue`) for another turn. Each turn's output uses the standard `handoffs/{step}-result-{iteration}.md` mechanism from `#### F. Post-step bookkeeping` below — no special-cased handoff scheme is needed for the loop.
5. **Resume** — once the human signals satisfaction, fall through to the next step in the `pipeline` array and resume the normal autonomous march (E.1) from there.

The stopping condition is the human's judgement — there is no auto-evaluator verdict for a `type: co-authoring` step, and the orchestrator must not manufacture one to end the loop early.

**Inserted sibling task (a gate answer needs a fix outside the running task).** When a `type: human` gate's answer requires a change the running task does not own (a product defect the maker finds at a visual-approval gate, for example), insert a sibling task `<id>a` rather than widening the running task, and leave the running task `pending` until the sibling passes. Before dispatching the sibling: write its `index.yaml` and step prompts, its `manifest.yaml` (base pipeline, step templates, and customisations recording the gate answer, the binding decision and any model raise), and a short `handoffs/task-creation-result.md` with the insertion reasoning; then register it in `tasks/index.yaml` and add it to the phase review's `dependencies`. Every commit the inserted task makes, in the monorepo **and in nested repos** (`docs-site/`, `marketing-site/`), carries the `[<id>a]` prefix, so prefix-keyed commit sweeps and manifest analysis both see it. Origin: plugin-directory-submission pds-4-3a had no manifest or task-creation record (pds-4-review L4), and its docs-site commit `b2f1d58` had no prefix, so the review found it only through its out-of-pipeline sweep (Section 3 Rec 7).

#### F. Post-step bookkeeping

After the subagent completes:

1. Read the handoff artifact at the iteration-numbered path (e.g., `<spec-path>/tasks/<task-id>/handoffs/generator-result-1.md`) to verify it was written.
2. Append an entry to the handoff index at `<spec-path>/tasks/<task-id>/<handoffs.index>`:

```yaml
- step: [step.step]
  file: [iteration-numbered filename, e.g., generator-result-1.md]
  iteration: [per-step iteration counter — the same integer used to number the filename in step E]
  status: complete  # or "failed" if the agent reported failure
  timestamp: [current ISO 8601 timestamp]
```

The `iteration` field is required on every entry. It lets downstream tooling (review, review-fix, process-reflection readers) pair generator iteration N with evaluator iteration N explicitly, rather than inferring the pairing from file ordering or timestamps. The numeric suffix in `file` and the value of `iteration` must agree. See `references/handoff-index-schema.md` for the canonical schema.

3. Check for an out-of-order signal: if the handoff artifact contains a `next_step` field, include it in the handoff index entry. The orchestrator will use this to override the normal flow (see Control Flow below).

```yaml
  next_step: generator  # only present when the agent signals out-of-order execution
```

Narrate after completion: `[step.step] step complete. Status: [status].`

## Control Flow

### Normal flow

After each step completes, proceed to the next step in the `pipeline` array. When all steps have completed successfully, the task is done.

### Generator/evaluator feedback loop

The evaluator can signal that the generator should re-execute by writing `next_step: generator` in its handoff artifact. This creates a feedback loop:

1. The evaluator's handoff includes `next_step: generator` and a verdict of `iterate`.
2. The orchestrator jumps back to the generator step.
3. The generator re-executes with updated context: original task context plus the evaluator's feedback handoff (which contains mechanical errors and qualitative feedback).
4. The evaluator re-executes to assess the generator's fixes.
5. This loop repeats up to 3 evaluator calls total (allowing up to 4 generator calls).
6. On the 3rd evaluator call, if issues remain, the verdict is `fail` -- the evaluator does not signal another iteration.

When jumping back to the generator:

1. Resolve dynamic context again -- handoff references now include the evaluator's artifact containing error details and qualitative feedback.
2. Launch the subagent with the retry context (the subagent re-reads the generator prompt file itself).
3. After the generator completes, proceed to the evaluator (the step after the one that signaled the out-of-order jump).

### Three-failures guardrail

Track failure count **per task**, not per step. Each time the evaluator signals `next_step: generator` (indicating issues that need retry), increment the task's failure counter. At 3 failures (meaning the evaluator has been called 3 times without passing):

- Stop executing the pipeline.
- Construct a `task_status_intent` object and pass it to the documentation step as context:
  ```yaml
  task_status_intent:
    status: failed
    failure_count: <current failure count>
    reason: "Three consecutive evaluator failures"
  ```
- The documentation step receives this intent and writes the failure status to `tasks/index.yaml`. The orchestrator does NOT write to `tasks/index.yaml` directly.
- Narrate the failure and present the situation to the human.
- Do not continue to the next task.

### Optional steps

If a step has `optional: true` and the orchestrator determines it should be skipped (e.g., fewer than 3 context files, task complexity is 30min or less), skip it and narrate: `Skipping optional [step.step] step: [reason].`

### Main-thread pause-loop (`type: co-authoring`)

A `type: co-authoring` step (see `#### E. Launch the subagent` → E.2) is a third flow shape alongside the normal flow and the generator/evaluator feedback loop above — and it is orthogonal to both. It does not increment the three-failures guardrail's counter (that counter is scoped to `next_step: generator` signals from an evaluator; a co-authoring step's `continue`/`satisfied` decisions are a self-contained sub-loop with no evaluator involved), and it is not an out-of-order jump to a different step (the step re-enters itself via `decisions.continue` until the human is satisfied, it never jumps to another step id). Present → wait → act → repeat until the human signals satisfaction via `decisions.satisfied`, then resume the normal pipeline march at the next step in the array exactly as any other completed step would. A `type: human` step (the one-shot instance of the same main-thread-instead-of-subagent execution mode) resumes after exactly one turn instead of looping.

## Task Status Intent

The orchestrator passes task outcome to the documentation step via a `task_status_intent` object. The documentation step is the single writer of task status to `tasks/index.yaml`. The orchestrator never writes task status directly.

```yaml
task_status_intent:
  status: passed | failed
  failure_count: <number>   # current failure_count value (0 for a clean pass)
  reason: "<description if failed, empty string if passed>"
```

Examples:
- Clean pass: `{ status: passed, failure_count: 0, reason: "" }`
- Three-failures guardrail: `{ status: failed, failure_count: 3, reason: "Three consecutive evaluator failures" }`

Pass this object inline in the documentation subagent prompt as a YAML block under the heading `task_status_intent:`.

## Task Completion

After all pipeline steps complete successfully:

### 1. Pass success intent to documentation step

Construct a `task_status_intent` with `status: passed` and pass it to the documentation step along with all other context. The documentation step is responsible for updating the task's status in `<spec-path>/tasks/index.yaml` to `passed` and writing the progress session. The orchestrator does not directly update task metadata -- the documentation agent handles this through its prompt instructions and the intent it receives.

### 2. Rogue-commit recovery check

The documentation template (`templates/documentation/standard.md` "DO NOT COMMIT — Hard Constraint") forbids the documentation agent from running `git commit`. Despite this prohibition, agents sometimes commit anyway and stage files selectively, dropping deliverables and the orchestrator's not-yet-written handoff-index entries. This check is the defensive backstop.

Compare the current `HEAD` SHA against the `pre_doc_head` snapshot captured in Step E before dispatching the documentation agent:

```bash
git -C <main-worktree-path> rev-parse HEAD
```

If the current HEAD SHA differs from `pre_doc_head`, the documentation agent ran a rogue commit. Recover:

1. Narrate the detection: `Documentation agent ran a rogue commit ([rogue SHA short]). Soft-resetting to recover so the orchestrator can re-commit the full deliverable set.`

2. Soft-reset to undo the commit while preserving the staged + working-tree files:

```bash
git -C <main-worktree-path> reset --soft pre_doc_head
```

(Substitute the literal SHA captured in Step E for `pre_doc_head`.)

3. Verify the working tree carries every file from the rogue commit plus any handoff-index edits the orchestrator has made since:

```bash
git -C <main-worktree-path> status
```

Confirm that the files from the rogue commit appear as either staged or modified. If `git status` shows a clean tree, the soft-reset did not capture the files — stop and ask the human, because the agent may have used a hard-reset variant or pushed to a remote.

4. Fall through to Step 3 (Commit). The normal commit flow (`git add -A && git commit -m ...`) will re-commit the union of (a) what the rogue commit captured, (b) what the rogue commit missed (deliverables, handoff artefacts), and (c) any handoff-index edits the orchestrator has made since the documentation step returned.

If the SHAs match (no rogue commit), skip this entire step and proceed to Step 3.

This recovery is destructive in the technical sense (it rewrites local git state) but is bounded: it touches only the commit the documentation agent just made, and the soft-reset variant preserves every file. Do not use `--hard` here — the agent's file writes are correct content, just incorrectly committed.

### 3. Commit

Using the commit message from the documentation step's handoff artifact, execute the git commit:

```bash
git add -A && git commit -m "$(cat <<'EOF'
[commit message from documentation handoff]

Co-Authored-By: [current model name] <noreply@anthropic.com>
EOF
)"
```

Narrate: `Committed: [first line of commit message]`

### 4. Display result

Re-read `<spec-path>/tasks/index.yaml` to get updated state. Display:

```
Task [task_id]: [status]
Pipeline: [N] steps completed
Progress: [done]/[total] tasks complete
Next: [next_task_id] or "Phase complete" or "All tasks complete"
```

## Continuation Logic

After displaying the result, evaluate what to do next. Check these rules in order; the first match determines the action.

1. **Blocking condition** (`failure_count >= 3`): Stop and show the human why the task is blocked.
2. **All tasks complete** (no pending or failed tasks remain): State that all tasks are complete.
3. **Phase boundary**: A phase boundary is complete only when ALL tasks in the phase — including the phase review task — have `status: passed` or `status: superseded`. The phase review task is part of the phase; its human-decision step must complete before the boundary is considered crossed. Do not stop at a phase boundary mid-way: if the review task exists and is still pending, it is the next task to execute. Only after the review task itself reaches `passed` or `superseded` does the orchestrator advance to tasks in the next phase.
4. **Otherwise**: Proceed to the next task. Return to "Session Start: Task Selection" and repeat the full sequence.

### Rule 4 means proceed, not pause

"Proceed to the next task" is literal. Do not end your turn, do not narrate options, do not write "say continue to dispatch..." or "want me to continue?" or any variant that invites the human to authorise the next task. The Display Result block is the close of one task's narration; the next line of output should be the next task's "Task [id] identified" narration, in the same turn, without any human-facing pause between them.

The complexity or duration of the upcoming task is never a reason to stop. A 4-hour content-authoring task is not a "natural checkpoint"; neither is a task carrying a `requires_human_review: true` flag or a task where upstream deviations have been recorded. The only stoppers in `/praxis work-next` are rules 1, 2, and 3, and reaching an in-pipeline main-thread step during a later task's pipeline — a `human-decision` step (recognised by name convention) or a step carrying `type: human` or `type: co-authoring` (recognised via the field; see `#### E. Launch the subagent` → E.2). A `type: co-authoring` step loops with the human turn by turn before resuming rather than gating once, but it is still an in-pipeline stopper reached mid-pipeline, not a pre-dispatch confirmation before a task starts — it does not license pausing between tasks or before dispatching the next task. Arbitrary per-task confirmations defeat the purpose of the skill — the user invokes `/praxis work-next` precisely so they can walk away until a real decision gate or failure fires.

### `requires_human_review` is a post-hoc flag, not a pre-dispatch gate

A review is, by definition, an act of looking back over something that has already happened. `requires_human_review: true` on a task means the task's output will be reviewed by a human *after* its pipeline runs — it does not mean the orchestrator should stop and ask the human before dispatching it. There is no "review before dispatch" concept in this skill.

The orchestrator dispatches every eligible task the same way, regardless of `requires_human_review`. Human involvement for flagged tasks happens in one of two places: inside the task's own pipeline (e.g., a `human-decision` step) or after the task commits (the human reviews the artifacts at their own pace). Neither is orchestrated by stopping upstream.

If you feel an urge to stop and check with the human before dispatching the next task, that urge is wrong unless one of rules 1, 2, or 3 applies. Dispatch and let the pipeline run.

## Failure Handling

When a task exhausts the three-failures guardrail:

1. The orchestrator constructs a `task_status_intent` object and passes it to the documentation step:
   ```yaml
   task_status_intent:
     status: failed
     failure_count: <current count>
     reason: "Three consecutive evaluator failures"
   ```
2. The documentation step runs and receives this intent. It records the failure (status `failed`, failure details, attempt count) and writes the updated status to `tasks/index.yaml`. The orchestrator does NOT write task status directly.
3. The commit still happens (documenting what was attempted).
4. On the next `/praxis work-next` invocation, the priority logic will re-identify it as a retry candidate (if `failure_count < 3`) or present it as blocked (if `failure_count >= 3`).

## What You Do NOT Do

You do not write or modify source code directly. You do not run tests directly. You do not write progress entries directly. All of these responsibilities belong to the subagents you spawn via the pipeline.

The one exception is a main-thread `type: co-authoring` step (see `#### E. Launch the subagent` → E.2), whose target is *content* — prose under `./content` — not source code, tests, or progress entries. On such a step you may carry out the human's chosen action inline for that turn (or spawn a delegate per the human's instruction). This does not loosen the rule above: autonomous source-code, test, and progress work stays with the dispatched subagents; only human-directed content acts inside an explicit co-authoring loop run main-thread.

The git commands you execute directly are:
- `git add -A && git commit` after all pipeline steps complete

You do not read handoff artifact content. You verify the handoff file exists, extract metadata, and pass the path to downstream steps.
