# Documentation: pds-4-1 — WordPress bump

You are the documentation step for task `pds-4-1` in spec `plugin-directory-submission`, the first task of Phase 4 (readme + directory assets). Follow `.context/praxis/templates/documentation/deviation.md` in full. This prompt adds the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-4-1 pinned `roots/wordpress` in `site/composer.json` to the latest stable release, updated `site/composer.lock` for that package only, ran each site's database upgrade, and aligned PHPUnit's WordPress test library with the pinned core. It may also have changed the `Makefile`'s `test`/`test-install` recipes so the test-library version follows the pin instead of `latest`, and fixed any regressions the new core exposed. It then ran the full gate set, both Playwright spot-check projects one after the other, and Plugin Check Pass S on the new core.

Ground the session in `git status` / `git diff --stat`. Quote from the evaluator handoff: the pinned version, the test-library version per container, the PHPUnit and Playwright counts, and the Pass S row list with the B043 message.

## Step specifics

- **Steps 1–2**: if the generator reported deviations, use session `type: deviation`; if none, use `type: standard` and leave the task's `deviations` array empty. On a retry attempt, use `retry`. `lessons_applied` names whichever of `playwright-concurrent-dispatch-shared-docker-race`, `test-failures-never-out-of-scope`, `handoff-runtime-read` and `docker-exec-container-name-hardcoding-coupling` were genuinely applied.
- **Session body**: include a short "Version of record" paragraph giving the pinned WordPress version and the `Tested up to` value (major.minor) from the generator's `## For pds-4-2` block, so the next task finds it in the progress log as well as in the handoff.
- **Step 3**: on pass, set `pds-4-1` `status: passed`. `current_phase` stays 4. Recompute `next_task` with the template's priority order; expect `pds-4-2`.
- **Step 3a (AVL)**: Run `rg -n 'Assumption Validation Log' .context/praxis/specs/plugin-directory-submission/spec.md` and quote the result. No AVL row is about the WordPress version (A1–A7 cover theme writes, the render invocation, the starter sections, domains, Plugin Check annotations and guideline #4). Record "no AVL row validated by this task" with that reason and change no row. The spec's "What We Don't Know" bullet on the `Tested up to` value is not an AVL row; do not edit it (pds-4-2 sets the value).
- **Step 3b (coordination notes)**: run the inbound sweep `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-4-1\]' .context/praxis/specs/plugin-directory-submission/progress/`. At authoring time there were none; record what you find. Do not touch `[pds-1-1 → pds-4-2]`; it belongs to pds-4-2, which closes it once the readme meets the new version. If the generator deferred anything (for example a deprecation the plugin still calls but that does not fail a gate), emit it as a literal line-start `COORDINATION-NOTE (open): [pds-4-1 → <owner>] …` token and run the owner self-check against `tasks/index.yaml`. Self-grep and record the count.
- **Step 4 (deviations)**: record each deviation the generator reported, per the template. A `Makefile` test-library recipe change is a runtime deviation (`pre_approved: false`, `budget_counted: true`) unless the generator's handoff marks it otherwise. Fixes required to make a gate green are gate-mandated in-scope fixes, not deviations (`test-failures-never-out-of-scope`).
- **Step 5 (diagrams)**: no diagram describes the WordPress version or the PHPUnit test-library install. Record "no diagram affected".
- **Step 6**: commit type `chore` if only the pin, lock and `Makefile` changed, or `fix` if regression fixes landed in plugin source. Example: `[pds-4-1]: chore - Pin Bedrock to WordPress <version> and align the PHPUnit test library`. The body names the version, the test-library alignment, and the gate results.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
