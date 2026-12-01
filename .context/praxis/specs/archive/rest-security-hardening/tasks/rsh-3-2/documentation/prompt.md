# Documentation — rsh-3-2: Paginate `migrations/preview` + `apply-all`

You are the documentation step for a standard implementation task that carries a pre-approved architectural deviation. The generator and evaluator have completed. You write the progress session, update the task and progress indexes, audit the Assumption Validation Log, craft a commit message, and write a process reflection. You do NOT modify source code, run tests, or run any state-changing git command (no `git add`/`commit`/`push`/`reset`) — the orchestrator owns commits. Read-only git is allowed.

Follow `.context/praxis/templates/documentation/deviation.md` for the full procedure (this task uses the **deviation** variant because it resolves a design question via the three-outcome framework and records the chosen outcome as `deviations[0]`). Task-specific notes:

## Context you receive

`spec_path` = `.context/praxis/specs/rest-security-hardening`; `task_id` = `rsh-3-2`; plus the generator summary, evaluator results, overall status, last session number, retry flag, and prescribed lessons (`three-outcome-diagnostic-framework`, `spec-assumption-verification`, `handoff-runtime-read`, `mysql-temporary-table-reopen`, `premium-suite-default-test`).

## Steps

1. **Read the generator handoff for the outcome decision.** Capture the `## Outcome decision: A/B/C` verdict, the grep evidence for the React caller shape, and the rejection rationales — this is the session's central content. Do not lossily paraphrase the outcome; state which of A/B/C was chosen and why, and what was implemented as a result (client-facing offset/batch for A; internal bounded chunking + inert optional params for B; escalation for C).

2. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (last_session + 1, zero-padded). Ground it in `git status` / `git diff --stat`. Record: the outcome decision and its evidence, how both sweeps (`migrations/preview` content-type + `apply-all`) were bounded, the chunk/page size and ordering guarantee, and the validation outcome (both suites green, named tests via `--testdox`). **If Outcome B was selected, explicitly reconcile the wording**: the spec Acceptance Criteria (spec.md) say preview/apply-all "paginate", but the true, load-bearing criterion is that **per-request work is bounded** — internal bounded chunking (Outcome B) satisfies that criterion even though the wire contract does not expose client pagination. State this in the session so a future auditor reading the literal "paginate" text does not read Outcome B as a miss. Include a **`### Deviations`** section recording the outcome as a pre-approved deviation (`pre_approved: true, budget_counted: false`) plus any additional deviation the generator incurred (those ARE budget-counted). Include a `### Lessons Applied` section covering `three-outcome-diagnostic-framework` (the A/B/C resolution + dual-recording), `spec-assumption-verification` (caller shape verified live, not assumed), `handoff-runtime-read` (rsh-3-1's handoff read at runtime + edit sites re-located by marker), and `mysql-temporary-table-reopen` (id-fetch kept single-reference). Flowing prose.

3. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml`: increment `total_sessions`, update `last_session`, append the entry (`type: standard`, or `retry`), `lessons_applied:` listing only lessons genuinely applied.

4. **Deviation tracking** — Edit `{spec_path}/tasks/index.yaml`: set `rsh-3-2` `deviations` to reflect the recorded deviations. The outcome-decision deviation is `pre_approved: true, budget_counted: false` — it does NOT increment `meta.deviation_tracking.current_count`. Any additional budget-counted deviation DOES — increment `current_count` and add `rsh-3-2` to `tasks_with_deviations` only for budget-counted deviations.

5. **Task status + index fields** — set `rsh-3-2` `status` per overall status (honour `task_status_intent`); on failure increment `failure_count` + write `last_failure_reason`; on pass clear it. If Outcome C was escalated and the task did not complete normally, reflect that status honestly (likely `blocked`/`failed` pending the human decision) rather than marking passed. Recompute `next_task` by priority order — with rsh-3-1 and rsh-3-2 passed, `rsh-3-review` (depends on both) becomes eligible. Do not advance `current_phase` past 3 here (the phase advances at rsh-3-review).

6. **Assumption Validation Log audit** — `spec.md`'s AVL row **A5** ("No React/TypeScript changes are required") is directly exercised by this task's outcome decision. If Outcome A or B was chosen (A5 held, zero `.ts`/`.tsx` in the diff), note the re-confirmation in A5's `Current Status` narrative citing rsh-3-2 as evidence (A5 is already Confirmed from Phase 1 — reinforce, do not re-flip). If Outcome C surfaced (A5 tension unresolvable server-side), record that in A5's narrative as a challenge pending human decision and do NOT mark A5 broken unilaterally. After any narrated row update, run `git diff -- {spec_path}/spec.md`, confirm non-empty hunks, and quote the changed row in your handoff.

7. **Diagrams** — the task's `diagrams` array is empty; skip.

8. **Commit message** — type `feat`. Format `[rsh-3-2]: feat - …`, first line under 72 chars, body as flowing prose naming the chosen outcome, leave the Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

9. **Process reflection** — write `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
