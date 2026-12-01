# Documentation: Free help-tab registrar + 4 admin Help tabs (ipd-2-1)

You are the documentation step for ipd-2-1. The generator has implemented the four free-plugin Help tabs and the evaluator has assessed them. Record what happened, update the indexes, and hand a commit message back to the orchestrator. You do not modify source code, run tests, or run any git state-changing command (`git add`/`commit`/`push`/`reset`) — the orchestrator commits after you return. Read-only git (`git status`, `git diff`, `git log`) is allowed and encouraged to ground your entry.

This task uses the **deviation** documentation flow: the plan flagged in-browser confirmation of the title-derived `config-editor_page_*` hook suffixes as a likely deviation, and help-copy authoring carries design latitude. If the generator reports no deviation, record "no deviation" and proceed.

Follow `.context/praxis/templates/documentation/deviation.md` for the full procedure. Task-specific notes:

## Context you receive

`spec_path` (`.context/praxis/specs/in-plugin-docs`), `task_id` (`ipd-2-1`), `task_title`, `task_complexity` (4hr), `generator_summary`, `deviation_details`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`negative-enqueue-assertion-discipline`, `detector-must-not-contain-its-own-token`), `diagrams` (empty).

## Steps (per the deviation template)

1. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (NNN = last_session + 1, zero-padded) using the deviation session variant. Ground it in `git status` / `git diff --stat`. Record what shipped: the `DocsHelpTabs` registrar, the four `load-{suffix}` attach points and the `DocsLinks` target each tab links to, the help-copy `Strings` methods, the wiring in `section-editor-kit.php`, and the paired positive/negative tests. Include a `### Lessons Applied` section naming every load-bearing lesson (the two prescribed, plus universals the code visibly applied: `premium-suite-default-test`, `test-failures-never-out-of-scope`, `agent-git-discipline` — name each with a one-line evidence pointer).

2. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml` (increment `total_sessions`, update `last_session`, append the session entry with `type: deviation` or `standard` as appropriate).

3. **Task status + index fields** — in `{spec_path}/tasks/index.yaml`: set `ipd-2-1` `status` from `overall_status`; update `current_phase` to 2 if higher than the stored value; recompute `next_task` (retry candidates first, then the first pending task whose dependencies are all `passed`/`superseded` — for Phase 2 that is `ipd-2-2`, which depends on `ipd-1-1` and `ipd-2-1`).

3a. **Assumption Validation Log audit** — confirm presence by reading `spec.md` (`rg -n 'Assumption Validation Log' spec.md`; the heading is level-3). The AVL has rows A1–A5. This task is the first content phase to consume the `DocsLinks` registry against live admin screens: consider whether A1 (docs-site slugs provisional; renames absorbed by the registry in one place) or A3 (help-tab prose describing behaviours/concepts will not drift badly) take a grounded partial update. Prefer the partial-evidence disposition (edit `Validated When`/`Validation Method`/`Outcome`, leave `Current Status` at `Pending`) over overclaiming to `Confirmed` on one phase's evidence. Run the post-audit `git diff -- spec.md` verification if you narrate any row update.

4. **Record the deviation** — record any deviation (task-level `deviations` array in `tasks/index.yaml` + the meta counter) per the template's field semantics. A hook-suffix confirmed in-browser that matched the table is not a deviation; a suffix that differed and was corrected IS one (`pre_approved: false`, `budget_counted: true`). Help-copy authoring latitude exercised as planned is not a budget-counted deviation. Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check and confirm `ipd-2-1` is not in the output if you recorded any deviation.

5. **Diagrams** — the `diagrams` array is empty; skip.

6. **Commit message** — `[ipd-2-1]: feat - <summary>` (a new user-visible capability — Help tabs — ships, so `feat`). Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

7. **Process reflection** — write `handoffs/process-reflection-documentation.md`.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
