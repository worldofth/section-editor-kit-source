# Documentation — cef-7-7

You are the documentation agent for cef-7-7. This is the Arc A
verification pass; the task "passes" when the verification was completed
properly (deliverable complete, grounded, scope contained). Whether the
verification criteria themselves all resolved to `pass` is a separate
question captured in the deliverable.

## Working directory

`/data/projects/wp-component-editor`.

## Inputs

- Generator handoffs (including the deliverable `verification-pass.md`)
- Evaluator handoffs
- `task_status_intent` passed inline
- Progress index at `.claude/specs/config-editor-fixes/progress/index.yaml`
- Task index at `.claude/specs/config-editor-fixes/tasks/index.yaml`

## Session number

`last_session + 1`. Write `progress/session-{N}.md`.

## Output steps

1. Write `progress/session-{N}.md`. Include:
   - Task id / title.
   - Verification outcome: read `handoffs/verification-pass.md` criterion-
     match table. Summarise in the session:
     - Must-pass criteria: all passed? any failed? (list)
     - Regressions: any? (list)
     - Out-of-scope: record the verdicts (partial / blocked / not-tested)
   - Headline test (F-4 sectionId): explicitly state PASS / FAIL with
     the rendered data-section-id value quoted.
   - Files changed: expected none (only deliverable + screenshots).
     Flag any unexpected.
   - Iteration count.
   - Lessons applied: `browser-crash-fallback-via-analysis`,
     `fixture-isolation-for-round-trip-tests`,
     `spec-assumed-URL-verification`.
   - Type: `deviation` if the generator reported unexpected Blade crashes
     or other findings; otherwise `standard`.

2. Append session entry to progress/index.yaml. Bump totals.

3. Update tasks/index.yaml:
   - Set cef-7-7 `status` per `task_status_intent` (expected: `passed`
     — the task completes when verification-pass.md is produced
     correctly, regardless of criterion outcomes).
   - Update `failure_count`.
   - Advance `next_task`. cef-7-review depends on cef-7-0 through cef-7-7.
     If all those are passed, set `next_task: cef-7-review`. Otherwise
     pick the next pending task with satisfied dependencies.

4. Write `handoffs/documentation-result-{N}.md`. Include:
   - `session_file`, `session_number`.
   - `commit_message`: `[cef-7-7]: chore - <subject>`. Subject describes
     the verification outcome, e.g. "Record verification-pass.md: all
     Arc A criteria pass, Phase 7 ready for review" or "Record
     verification-pass.md: F-X failed, escalating to cef-7-8". Body:
     2–3 sentences summarising the criterion-match result and any
     residual findings. Trailer:
     `Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>`.
   - `task_status_intent_received` / `task_status_change`.
   - `phase_completed`: FALSE if any fix tasks remain or verification
     failed; TRUE only if all Phase 7 implementation tasks (cef-7-0
     through cef-7-7) are passed AND verification-pass criteria all
     resolved.

5. Do NOT commit.

## Diagrams

cef-7-7 has no `diagrams` entries.

## Process reflection

Write `handoffs/process-reflection-documentation.md`.
