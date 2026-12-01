# Documentation: pds-1-1 — Plugin Check install + baseline report

You are the documentation step for task `pds-1-1` in spec `plugin-directory-submission`. Follow `.context/praxis/templates/documentation/standard.md` in full. This prompt adds only the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it (`cat`/`rg` do not satisfy the precondition).

## What happened (for grounding)

pds-1-1 added `wpackagist-plugin/plugin-check` (exact pin) to `site/composer.json` `require-dev`, activated it on the free site, and wrote `pcp-baseline.md`: a frozen, dispositioned inventory of every Plugin Check finding against the free plugin's dev tree. Ground the session in `git status` / `git diff --stat` and quote the headline counts (total and `plugin_repo` errors) and the per-disposition tally from the generator handoff.

## Step specifics

- **Steps 1–2**: session `type: standard` (or `retry`). `lessons_applied` lists whichever of `verify-framework-specifics-against-installed-source` and `test-failures-never-out-of-scope` the generator genuinely applied.
- **Step 3**: on pass, set `pds-1-1` `status: passed`. `current_phase` stays 1. `next_task`: recompute per the template. With pds-1-1 passed, the first pending task with satisfied dependencies is `pds-1-2`.
- **Step 3a (AVL)**: walk A1–A7. This task produces dev-tree evidence relevant to A6 (whether REST/nonce and table-name warnings are resolvable by justified `phpcs:ignore`), but A6's validating phase is Phase 5 (pds-5-2) against the packaged artifact. Leave every row unchanged and record the per-row "no change, why" disposition in the handoff. Do not narrate an edit you did not make.
- **Step 3d (coordination notes)**: the baseline routes rows to tasks outside Phase 1. For each downstream owner that received at least one row, emit one greppable line in the session, for example: `COORDINATION-NOTE (open): [pds-1-1 → pds-3-1] pcp-baseline.md — N baseline rows dispositioned strip:pds-3-1 (IDs …); the packaging strip list must cover them (deferred: packaging is Phase 3)`. Do the same for `defer:pds-6-1` and `readme:pds-4-2`. If any row is `escalate:human`, emit `COORDINATION-NOTE (open): [pds-1-1 → human decision] pcp-baseline.md — <IDs and one-line summary> (deferred: no task has authority to fix it)`. Rows routed to pds-1-2/1-3/1-4 need no note, because each of those tasks' generators reads the baseline rows assigned to it. Run the self-grep and record the count.
- **Step 4**: `diagrams` is empty, so skip.
- **Step 5**: commit type `chore` (dev dependency plus a spec artefact; no production code). Example first line: `[pds-1-1]: chore - Add Plugin Check dev dependency and baseline report`.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
