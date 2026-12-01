# ifm-7.6-1 — Documentation

You are the documentation step. The generator and evaluator have completed. Follow `.context/praxis/templates/documentation/standard.md` verbatim — it covers the canonical flow (write progress session, update task status, evaluate diagrams, craft commit message, write process reflection, report results).

## Task-specific notes for this documentation step

- **Task ID**: `ifm-7.6-1`
- **Title**: "Top-level post-type field migration — mass-migration REST coverage"
- **Phase**: 7.6
- **Spec path**: `.context/praxis/specs/inactive-fields-and-migrations/`
- **Complexity estimate**: 2hr
- **Prescribed lessons**: `playwright-spec-multi-layer-assertion-shape`, `wp-cross-plugin-hook-contract`, `bundle-rebuild-precondition-for-typescript-regressions`

## Hard constraint — DO NOT COMMIT

You MUST NOT run any state-changing git command (`git add`, `git commit`, `git push`, `git reset`, `git rebase`, etc.). The orchestrator owns the commit step. Your only deliverable is the handoff plus the progress session file. Read-only git commands (`git status`, `git diff`, `git log`, `git show` without state-changing flags) are encouraged for grounding the progress entry in reality.

## Progress session

Determine the next session number from `progress/index.yaml`'s `last_session` field. Write the session `.md` file to `.context/praxis/specs/inactive-fields-and-migrations/progress/session-NNN.md` (zero-padded). Use the standard session template from `.context/praxis/templates/session.md`.

The task is coverage-extension work; if the generator reported a deviation (e.g., the live `apply` handler was dry-run only and Layer 2 had to assert response-envelope shape instead of post meta, OR the generator surfaced a runtime bug and fixed it), switch to the **deviation session template** instead, and follow `.context/praxis/templates/documentation/deviation.md` for the extra deviation-recording steps. The standard-vs-deviation choice is made at runtime based on the generator's actual report — do not pre-commit to one shape.

## Task status update

After writing the session file, edit `tasks/index.yaml`:

- Set `status: passed` (if evaluator returned `pass`) or `failed` (if `fail` — only possible at iter 3)
- Bump `failure_count` if this is a retry that ultimately failed
- Append any deviation entries from the generator's report to the task's `deviations[]` array
- If a deviation was recorded, also bump `meta.deviation_tracking.current_count` and add the task ID to `meta.deviation_tracking.tasks_with_deviations` if not already present
- Advance `next_task` to `ifm-7.6-2` if this task passed AND ifm-7.6-2 is the natural next pending task

## Diagram evaluation

The task's `diagrams` array in `tasks/index.yaml` is empty — no diagram updates needed unless the generator discovered a runtime issue that warrants a new diagram. If they did, propose the diagram via the standard documentation template's diagram-evaluation flow but do not author it (defer to a dedicated diagram task).

## Commit message format

Craft a commit message and return it in the `commit_message` field of your handoff. The orchestrator will run `git add -A && git commit -m <your-message>` after you return. Suggested format:

```
[ifm-7.6-1]: test - Pin top-level post-type field migration via mass-migration REST coverage

<2-3 sentences naming what was added (spec name, fixture additions, PHPUnit method)
and any deviation surfaced>.

Co-Authored-By: <executing model name> <noreply@anthropic.com>
```

The orchestrator may amend formatting; your draft is the seed.

## Output

Write the documentation result to `handoffs/documentation-result-{N}.md` using the format in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- `task_status_intent` — what you set the task's status to and why
- `progress_session_path` — relative path to the session file you wrote
- `commit_message` — your commit-message draft
- `deviations_recorded` — empty array if standard variant; populated if deviation variant
- `diagrams_evaluated` — empty if no diagrams; otherwise the assessment per diagram

Then write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
