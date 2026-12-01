# Documentation: pds-1-4 — PHP compliance sweep

You are the documentation step for task `pds-1-4` in spec `plugin-directory-submission`. Follow `.context/praxis/templates/documentation/deviation.md` in full; this task's scope is broad and baseline-driven, so departures from the planned item list are possible. This prompt adds only the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-1-4 swept the free plugin's PHP and the shared `sek-core` package against the pds-1-1 Plugin Check baseline. It added ABSPATH guards to 29 files, replaced or removed the production `error_log` calls, sanitised the remaining raw superglobal reads, escaped unescaped output, moved data islands to `wp_json_encode`, and added line-scoped, justified `phpcs:ignore` annotations. It then re-ran Plugin Check. Ground the session in `git status` / `git diff --stat`, reproduce the generator's sweep table in the session (the Decision and Reason columns are non-negotiable; trim others if verbose), and quote the evaluator's before/after Plugin Check counts, including the `plugin_repo` error count.

## Step specifics

- **Steps 1–2**: if the generator reported deviations, use session `type: deviation` as the deviation template prescribes. If it reported none, use `type: standard` and leave the task's `deviations` array empty (skip Step 4). On a retry attempt, use `retry`. `lessons_applied` names whichever of `sweep-table-in-handoff` and `test-failures-never-out-of-scope` were genuinely applied.
- **Step 3**: set `pds-1-4` `status: passed` on pass. `current_phase` stays 1. Recompute `next_task`; with pds-1-1 through pds-1-4 passed, expect `pds-1-review`. Note phase completion (all Phase 1 implementation tasks passed).
- **Step 3a (AVL)**: walk A1–A7. This task produces dev-tree evidence for **A6** (REST/nonce and table-name warnings resolvable by justified `phpcs:ignore`), but A6's validating phase is Phase 5 (pds-5-2, against the packaged artifact). Leave A6 `Pending` and record in the handoff that dev-tree evidence now exists (which annotations, how many) for pds-5-2 to confirm. Leave every other row unchanged, with a per-row reason.
- **Step 3b (coordination notes)**: emit a greppable `COORDINATION-NOTE (open):` line for anything the generator or evaluator deferred out of scope. In particular, emit one `COORDINATION-NOTE (open): [pds-1-4 → human decision] <file/surface> — <baseline ID(s) and finding> (deferred: theme-facing rename needs a maker decision)` line per sweep-table row marked `escalated`, plus a line for any baseline row the task could not resolve. If pds-1-1 already emitted a `[pds-1-1 → human decision]` note for the same IDs, re-carry that note rather than duplicating it. Then self-grep and record the count.
- **Step 4 (deviations)**: record each deviation the generator reported in the task's `deviations` array per the template, for example a bootstrap-global rename, a test whose assertion changed, or an unplanned file touched. Classify `pre_approved`/`budget_counted` honestly. The conditional bootstrap-global rename was pre-sanctioned by the plan, so record it as `pre_approved: true, budget_counted: false` if it happened. Record each `escalated` sweep row the same way (`pre_approved: true, budget_counted: false`): the plan sanctions routing theme-facing renames to the human, so an escalation is not a budget-counted divergence. The regenerated `.pot` (line references only) is an expected file change, not a deviation.
- **Step 5 (diagrams)**: `diagrams` is empty, so skip.
- **Step 6**: commit type `fix` (compliance and security hardening of shipped code). Example: `[pds-1-4]: fix - Plugin Check compliance sweep for free plugin PHP`.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
