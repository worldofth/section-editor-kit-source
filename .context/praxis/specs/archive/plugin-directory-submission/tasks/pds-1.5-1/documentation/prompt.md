# Documentation: pds-1.5-1 — Prefix the free plugin's bootstrap globals

You are the documentation step for task `pds-1.5-1` in spec `plugin-directory-submission`. Follow `.context/praxis/templates/documentation/standard.md` in full; this prompt adds only the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-1.5-1 is a review-fix task created by pds-1-review (sub-phase 1.5), from the human's "Prefixing" sign-off decision. It replaced the 17 unprefixed file-scope service variables in `section-editor-kit.php` with one `sek_bootstrap()` function, moved `sek()` onto an explicit `$GLOBALS['sek_section_renderer']` slot (which also repairs `sek()` under wp-cli and PHPUnit), swept every reader, and rewrote the `commands.json` `wp-eval-bootstrap-globals` recipe. Ground the session in `git status` / `git diff --stat`. Copy the generator's reader inventory and the evaluator's hook-parity table and wp-cli probe results into the session.

## Step specifics

- **Session type**: `standard`, or `deviation` if the generator reported deviations (then record them per the deviation template's Step 4 shape in the task's `deviations` array). On a retry attempt, use `retry`. `lessons_applied` names whichever of `handoff-runtime-read` and `test-failures-never-out-of-scope` were genuinely applied.
- **Task status**: set `pds-1.5-1` `status: passed` on pass. `current_phase` is `1.5` while this sub-phase runs. Recompute `next_task` by the priority order; with pds-1.5-1 passed, expect `pds-1.5-review`.
- **AVL**: no assumption validates in sub-phase 1.5. Leave every row unchanged and give a one-line reason.
- **Coordination notes**: emit a `COORDINATION-NOTE (open):` token for anything the generator or evaluator deferred, including any note they address to `pds-1.5-review` (standard.md Step 3d, "Notes addressed to a review are register tokens too"). The theme-facing `sek*` prefix question is NOT an open note for this task. The human routed it to the wp.org review (pds-6-3) with a prepared rationale. If the generator or evaluator raised it anyway, record it as `review-addressed, no token: theme-facing sek* prefix routed to the wp.org review by the pds-1-review human decision`. Self-grep the session and record the count.
- **Diagrams**: `diagrams` is empty, so skip.
- **Commit message**: type `fix` (wp.org compliance plus the `sek()` wp-cli repair). Example: `[pds-1.5-1]: fix - Wrap plugin bootstrap in sek_bootstrap() and drop unprefixed globals`.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
