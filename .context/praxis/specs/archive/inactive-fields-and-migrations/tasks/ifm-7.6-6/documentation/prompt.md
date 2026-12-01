# ifm-7.6-6 — Documentation

You are the documentation step. The generator and evaluator have completed. Follow `.context/praxis/templates/documentation/standard.md` verbatim — it covers the canonical flow (write progress session, update task status, evaluate diagrams, craft commit message, write process reflection, report results).

## Task-specific notes for this documentation step

- **Task ID**: `ifm-7.6-6`
- **Title**: "Mass-migration preview popup — restore live-preview layout parity (regression fix)"
- **Phase**: 7.6
- **Spec path**: `.context/praxis/specs/inactive-fields-and-migrations/`
- **Complexity estimate**: 2hr
- **Prescribed lessons**: `playwright-spec-multi-layer-assertion-shape`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `bundle-rebuild-precondition-for-typescript-regressions`, `portal-container-radix`

## Hard constraint — DO NOT COMMIT

You MUST NOT run any state-changing git command (`git add`, `git commit`, `git push`, `git reset`, `git rebase`, etc.). The orchestrator owns the commit step. Your only deliverable is the handoff plus the progress session file. Read-only git commands (`git status`, `git diff`, `git log`, `git show` without state-changing flags) are encouraged for grounding the progress entry in reality.

## Progress session

Determine the next session number from `progress/index.yaml`'s `last_session` field. Write the session `.md` file to `.context/praxis/specs/inactive-fields-and-migrations/progress/session-NNN.md` (zero-padded). Use the standard session template from `.context/praxis/templates/session.md`.

This task is a regression fix, not a coverage carve-out — the progress session must record:
- What the generator discovered when reproducing the divergence (the specific root cause of the styling miss).
- Which approach was taken (full-template-render path vs envelope-fix path) and why.
- The before/after agent-browser screenshot paths so a future reader can audit the parity claim.

If the generator reported a deviation, switch to the **deviation session template** and follow `.context/praxis/templates/documentation/deviation.md`.

## Task status update

After writing the session file, edit `tasks/index.yaml`:

- Set `status: passed` (if evaluator returned `pass`) or `failed` (if `fail` — only possible at iter 3)
- Bump `failure_count` if this is a retry that ultimately failed
- Append any deviation entries from the generator's report to the task's `deviations[]` array
- If a deviation was recorded, also bump `meta.deviation_tracking.current_count` and add `ifm-7.6-6` to `meta.deviation_tracking.tasks_with_deviations` if not already present
- Advance `next_task` to `ifm-7.6-review` if this task passed (ifm-7.6-6 is the last implementation task in Phase 7.6 — the review task is next)

## Diagram evaluation

The task's `diagrams` array in `tasks/index.yaml` is empty. If the generator changed `PreviewController`'s render dispatch shape significantly (e.g., introduced a new mode beyond `fragments`/full-page), consider whether the `architecture/` diagrams need a refresh — but defer the actual diagram write to a dedicated diagram task; flag it in the session only.

## Commit message format

Craft a commit message and return it in the `commit_message` field of your handoff. The orchestrator will run `git add -A && git commit -m <your-message>` after you return. Suggested format:

```
[ifm-7.6-6]: fix - Restore live-preview layout parity in mass-migration preview popup

<2-3 sentences naming what was changed: the root cause of the divergence (e.g.,
envelope approach missed the Sage layout wrapper), the fix (e.g., reuse renderFullPage
with stripped reload-script and adjacent sections), and the verification method
(agent-browser side-by-side; PHPUnit coverage for any new PreviewController code path).>

Co-Authored-By: <executing model name> <noreply@anthropic.com>
```

Type is `fix` not `test` because this is a real-bug fix, not coverage. The orchestrator may amend formatting; your draft is the seed.

## Output

Write the documentation result to `handoffs/documentation-result-{N}.md` using the format in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- `task_status_intent` — what you set the task's status to and why
- `progress_session_path` — relative path to the session file you wrote
- `commit_message` — your commit-message draft
- `deviations_recorded` — empty array if standard variant; populated if deviation variant
- `diagrams_evaluated` — empty if no diagrams; otherwise the assessment per diagram
- `screenshot_paths` — the agent-browser before/after screenshot paths from the generator + evaluator handoffs

Then write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.
