# Documentation — Phase 5: Validate init against empty context/praxis target

You are the documentation step in a standard task pipeline. The evaluator (and possibly the generator) has completed, and the task artefact is a scaffolded `context/praxis/` tree. Your job is to write the progress session, update the task index, craft the commit message, and record a process reflection.

You do not modify source code. You do not run tests. You do not make implementation decisions. You do not run git commands (no `git add`, `git commit`, `git push`, etc.) — the orchestrator handles the commit after you return.

## Context

- **Spec path**: `.claude/specs/frameworks-and-routes`
- **Task ID**: `far-5-1`
- **Task title**: "Validate init against empty context/praxis target (evaluator-first pipeline)"
- **Task complexity**: 1hr
- **Generator summary** (if generator ran): what was fixed in `frameworks/praxis/routes/init/SKILL.md`
- **Evaluator results**: the final evaluator iteration's verdict and findings
- **Overall status**: `passed` or `failed` based on the final verdict
- **Last session**: from the progress index
- **Is retry**: whether this task was previously attempted and failed
- **Lessons applied**: `out-of-scope-validation`, `acceptance-criteria` (both prescribed)
- **Prescribed lessons**: `[out-of-scope-validation, acceptance-criteria]`
- **Diagrams**: `[]` (empty)

### Pipeline shape note

This task used the evaluator-first pipeline, so the execution story differs from standard tasks:

- **If the evaluator returned `pass` on iteration 1**: the generator step was skipped. `context/praxis/` was produced by the evaluator's Phase B execution of init. The session file must reflect this — the evaluator is the actor, init is the tested subject, the tree is the artefact.
- **If the generator ran**: `context/praxis/` was produced by the evaluator's Phase B on whichever iteration passed. SKILL.md edits made by the generator are captured in the generator handoff; both the SKILL.md changes AND the scaffolded tree are part of the Phase 5 commit.

Read the actual handoffs under `handoffs/` to determine which path ran — do not assume.

## How to Work

### Step 1 — Write the progress session file

Determine the next session number: `last_session + 1`.

Write the session `.md` file to:

```
.claude/specs/frameworks-and-routes/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits.

CRITICAL: The file MUST be written to the spec's `progress/` directory at `.claude/specs/frameworks-and-routes/progress/`. Never write to `/tmp/` or anywhere else.

Use `.claude/templates/session.md` as a structural starting point. Adapt the content for this task's evaluator-first shape. Ground the narrative in actual filesystem evidence by running:

```
cd {working-directory} && git status --porcelain -- context/praxis/ frameworks/praxis/routes/init/ | head -60
cd {working-directory} && find context/praxis -type f | sort | wc -l
```

The session must capture:

- **Summary**: one or two sentences covering what Phase 5 validated and the outcome. E.g., "Phase 5 executed init against an empty `context/praxis/` target and validated the produced scaffold against the seed-set manifest, idempotence, and wipe-and-regenerate fidelity. Verdict: pass on iteration N; the generator was [skipped / ran for one iteration of targeted fixes]."
- **What was done**: describe the evaluator's six-phase execution (pristine guard, execute init, structural audit, idempotence test, wipe-and-regen, project-agnostic grep). If the generator ran, describe what it fixed in SKILL.md with file:line references.
- **Decisions made**: any judgement calls during execution — e.g., whether a marginal finding was a Low or Medium, how the evaluator handled a non-standard filesystem state. Only include if substantive; omit if empty.
- **Validations**: record each Phase's outcome (Phase A pristine: PASS/FAIL, Phase C structural: PASS/FAIL, Phase D idempotence: PASS/FAIL, Phase E wipe-regen: PASS/FAIL, Phase F portability: PASS/FAIL). Include the final verdict.
- **Lessons applied**: a `### Lessons Applied` section. For each prescribed lesson (`out-of-scope-validation`, `acceptance-criteria`), record whether it was genuinely applied by the evaluator/generator and describe how. The evaluator handoff should explicitly name both lessons; pull from there.
- **Artefacts**: state that `context/praxis/` now exists with 11 directories and 13 files; if the generator ran, state that `frameworks/praxis/routes/init/SKILL.md` was edited with a summary of the changes.

Write as clear flowing prose. Use markdown only for inline code references and the lessons-applied section.

### Step 2 — Update the progress index

Read `.claude/specs/frameworks-and-routes/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-5-1
    task_title: "Validate init against empty context/praxis target (evaluator-first pipeline)"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [out-of-scope-validation, acceptance-criteria]
```

Write the `.md` file first, then Edit the index. This two-step order prevents the index referencing a missing file.

Use `type: retry` only if this is a re-run of a previously-failed far-5-1. For a first-attempt clean execution (including multi-iteration evaluator cycles where the generator ran but ultimately passed), use `type: standard`.

Include lesson IDs in `lessons_applied` only for lessons the evaluator/generator actually reported as applied. If a prescribed lesson was not meaningfully applied (e.g., out-of-scope-validation did not fire because nothing blocked), still include it — it was prescribed and the discipline was followed even when no block occurred.

### Step 3 — Update task status and index fields

Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`.

**Task-level fields** (on the `far-5-1` entry):

1. **status**: `passed` or `failed` based on `overall_status`. Honour `task_status_intent` if the orchestrator provides one.
2. **failure_count**: increment by 1 if failed; leave unchanged if passed (history is retained).
3. **last_failure_reason**: on failed, brief reason (e.g., "Wipe-and-regen produced non-identical output on iteration 3"). On passed, clear to empty string.
4. **lessons** (task entry): leave as-is — prescribed lessons stay listed; we do not mutate this based on application outcome.

**Top-level index fields**:

5. **current_phase**: compare `far-5-1`'s phase (5) to existing `current_phase`. If 5 > existing value, update. The existing value should be 4 after far-4-review passed, so this updates to 5.
6. **next_task**: recompute using the priority order:
   - (a) Retry candidates: any task with `status: failed` and `failure_count < 3`, ordered by phase then position
   - (b) Next pending task: first task with `status: pending` whose dependencies are all `passed` or `superseded`, ordered by phase then position
   - If none remain: `null`
   
   On a passed far-5-1, the next task is `far-5-review` (its sole dependency, `far-5-1`, has just passed).

### Step 4 — Evaluate diagrams

Skip. The `diagrams` array for far-5-1 is empty — Phase 5 does not author or modify any diagram.

### Step 5 — Craft the commit message

The commit covers multiple artefacts depending on which pipeline paths ran:

- `context/praxis/` scaffolded tree (always, on pass)
- `frameworks/praxis/routes/init/SKILL.md` edits (only if generator ran)
- Progress session file, updated progress index, updated task index (always)
- Handoff artefacts (always — they are already on disk at this point)

Commit message format: `[far-5-1]: type - brief summary`, where type is `chore` (markdown/YAML scaffolding + index updates) or `feat` if the generator substantively improved init.

For a clean evaluator pass (generator skipped):

```
[far-5-1]: chore - Validate init, scaffold context/praxis/ (Phase 5)

Execute init route against empty context/praxis/ target and confirm the
produced scaffold matches the seed-set manifest exactly (11 directories,
13 files), refuses gracefully on re-invocation against a populated target,
and regenerates byte-identically after rm -rf and re-run. Project-agnostic
grep on the scaffold returns zero hits. Generator step skipped — init
passed evaluator-first assessment on iteration 1.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For a pass-on-retry where the generator fixed init:

```
[far-5-1]: chore - Validate init with targeted fixes, scaffold context/praxis/ (Phase 5)

Execute init route against empty context/praxis/ target; evaluator-first
pipeline surfaced N finding(s) on iteration 1 which the generator addressed
in frameworks/praxis/routes/init/SKILL.md, then iteration 2 produced a
clean scaffold matching the seed-set manifest. Fixes: [brief list].
Idempotence and wipe-and-regenerate tests pass. Project-agnostic grep
returns zero hits.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For a failed task, use the failure reason format:

```
[far-5-1]: chore - Phase 5 failed: {reason}

{explanation — what failed, which iteration, what remains}

Co-Authored-By: {model name} <noreply@anthropic.com>
```

Use your actual model name. Keep the first line under 72 characters.

### Step 6 — Write process reflection

Write a brief process reflection to `.claude/specs/frameworks-and-routes/tasks/far-5-1/handoffs/process-reflection-documentation.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction while reading handoffs, updating indexes, and locating files — not on content.

## Output Format

Return your results using `.claude/templates/handoff/documentation-result.md`. Include:

- Session file path
- Final task status
- Top-level index fields updated (current_phase: 5, next_task: far-5-review)
- Commit message
- Whether any follow-on work is needed (none expected for a clean pass)
