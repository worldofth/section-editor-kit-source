# Documentation: Editor MetaBox tips Help tab gated on hasConfig() (ipd-3-1)

You are the documentation step for ipd-3-1. The generator has implemented the editor-facing tips Help tab on SEK-configured post-edit screens and the evaluator has assessed it. Record what happened, update the indexes, and hand a commit message back to the orchestrator. You do not modify source code, run tests, or run any git state-changing command (`git add`/`commit`/`push`/`reset`) — the orchestrator commits after you return. Read-only git (`git status`, `git diff`, `git log`) is allowed and encouraged to ground your entry.

This task uses the **deviation** documentation flow: the task carried genuine authoring latitude (the curated tips selection, the multi-link tips-tab content shape, the constructor-injection of `$metaBox` into `DocsHelpTabs`, and the distinct onboarding/support/handover register + tab title). If the generator reports no deviation, record "no deviation" and proceed.

Follow `.context/praxis/templates/documentation/deviation.md` for the full procedure. Task-specific notes:

## Context you receive

`spec_path` (`.context/praxis/specs/in-plugin-docs`), `task_id` (`ipd-3-1`), `task_title`, `task_complexity` (3hr), `generator_summary`, `deviation_details`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`negative-enqueue-assertion-discipline`, `config-enablement`), `diagrams` (empty).

## Steps (per the deviation template)

1. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (NNN = last_session + 1, zero-padded) using the deviation session variant. Ground it in `git status` / `git diff --stat`. Record what shipped: the `DocsHelpTabs` constructor change and the `current_screen` gate (`base === 'post' && hasConfig()`), the tips-tab content builder and which `editing/*` `DocsLinks` target each curated tip links to, the tips-copy `Strings` methods and their onboarding/support/handover register, the one-line wiring change in `section-editor-kit.php`, and the three-way gate tests (present on a configured post type; absent on a non-configured type via the temp-theme-dir with no `main.yaml`; absent on a non-post-base screen). Include a `### Lessons Applied` section naming every load-bearing lesson (the two prescribed, plus universals the code visibly applied: `premium-suite-default-test`, `test-failures-never-out-of-scope`, `agent-git-discipline`, and `detector-must-not-contain-its-own-token` if any in-suite banned-token assertion was added — each with a one-line evidence pointer).

2. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml` (increment `total_sessions`, update `last_session`, append the session entry with `type: deviation` or `standard` as appropriate).

3. **Task status + index fields** — in `{spec_path}/tasks/index.yaml`: set `ipd-3-1` `status` from `overall_status`; update `current_phase` to 3 if higher than the stored value; recompute `next_task` (retry candidates first, then the first pending task whose dependencies are all `passed`/`superseded`). With `ipd-3-1` passed, the next pending task is `ipd-3-review` (its dependency `ipd-3-1` is now satisfied). Set `next_task` accordingly.

3a. **Assumption Validation Log audit** — confirm presence by reading `spec.md` (`rg -n 'Assumption Validation Log' spec.md`; the heading is level-3). The AVL has rows A1–A5. This task is the one producing evidence for **A5** (the MetaBox help tab is acceptable editor-facing discoverability under the no-React boundary) and touches **A3** again (help-tab prose describing behaviours/concepts will not drift badly, now in the editor register). Consider a grounded partial update to A5 (and A3). Prefer the partial-evidence disposition (edit `Validated When`/`Validation Method`/`Outcome`, leave `Current Status` at `Pending`) over overclaiming to `Confirmed` on one phase's evidence — A5 in particular is a UX-acceptability assumption whose live confirmation is only the positive tips-tab render (the absent branch is unreachable live, proven in PHPUnit), so it stays `Pending`. Run the post-audit `git diff -- spec.md` verification if you narrate any row update.

4. **Record the deviation** — record any deviation (task-level `deviations` array in `tasks/index.yaml` + the meta counter) per the template's field semantics. The constructor-injection of `$metaBox` and the dedicated multi-link tips-tab content builder were pre-outlined as expected latitude in the generator prompt — exercising them as planned is NOT a budget-counted deviation. A genuine departure (a different gate shape than `base === 'post' && hasConfig()`, a new `DocsLinks` method added, a capability gate introduced, or the tab attached via something other than `current_screen`) IS a budget-counted deviation (`pre_approved: false`, `budget_counted: true`). Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check and confirm `ipd-3-1` is not in the output if you recorded any deviation.

5. **Diagrams** — the `diagrams` array is empty; skip.

6. **Commit message** — `[ipd-3-1]: feat - <summary>` (a new user-visible capability — the editor tips Help tab — ships, so `feat`). Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

7. **Process reflection** — write `handoffs/process-reflection-documentation.md`.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
