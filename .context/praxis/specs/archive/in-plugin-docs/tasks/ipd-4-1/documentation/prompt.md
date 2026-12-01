# Documentation: Premium help-tab registrar + 4 premium Help tabs (ipd-4-1)

You are the documentation step for ipd-4-1. The generator has implemented the four premium-plugin Help tabs and the evaluator has assessed them. Record what happened, update the indexes, and hand a commit message back to the orchestrator. You do not modify source code, run tests, or run any git state-changing command (`git add`/`commit`/`push`/`reset`) — the orchestrator commits after you return. Read-only git (`git status`, `git diff`, `git log`) is allowed and encouraged to ground your entry.

This task uses the **deviation** documentation flow: the plan flags two likely deviations — in-browser confirmation of the title-derived `config-editor_page_*` premium hook suffixes, and the Section Usage docs-target decision (a new `\SEK\DocsLinks::sectionUsage()` method versus reuse of `massMigration()`). If the generator reports neither, record "no deviation" and proceed.

Follow `.context/praxis/templates/documentation/deviation.md` for the full procedure. Task-specific notes:

## Context you receive

`spec_path` (`.context/praxis/specs/in-plugin-docs`), `task_id` (`ipd-4-1`), `task_title`, `task_complexity` (4hr), `generator_summary`, `deviation_details`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`wp-cross-plugin-hook-contract`, `premium-suite-default-test`, `negative-enqueue-assertion-discipline`), `diagrams` (empty).

## Steps (per the deviation template)

1. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (NNN = last_session + 1, zero-padded) using the deviation session variant. Ground it in `git status` / `git diff --stat`. Record what shipped: the premium `DocsHelpTabs` registrar (`section-editor-kit-pro/includes/DocsHelpTabs.php`), the four `load-{suffix}` attach points and which two (Global Sections list + edit) are gated behind `$globalConfig !== null`, the `DocsLinks` target each tab links to (including the Section Usage decision), the premium help-copy `Strings` methods in the `section-editor-kit-pro` domain, the wiring in `Bootstrap.php`, and the paired per-screen + `global.yaml`-gate tests. Include a `### Lessons Applied` section naming every load-bearing lesson (the three prescribed, plus universals the code visibly applied: `detector-must-not-contain-its-own-token`, `test-failures-never-out-of-scope`, `agent-git-discipline` — each with a one-line evidence pointer).

2. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml` (increment `total_sessions`, update `last_session`, append the session entry with `type: deviation` or `standard` as appropriate).

3. **Task status + index fields** — in `{spec_path}/tasks/index.yaml`: set `ipd-4-1` `status` from `overall_status`; update `current_phase` to 4 if higher than the stored value; recompute `next_task` (retry candidates first, then the first pending task whose dependencies are all `passed`/`superseded`). With ipd-4-1 passed, the next pending implementation task is the Phase 4 review `ipd-4-review` (dependency `ipd-4-1` now satisfied) — set `next_task: ipd-4-review`.

3a. **Assumption Validation Log audit** — confirm presence by reading `spec.md` (`rg -n 'Assumption Validation Log' spec.md`; the heading is level-3). The AVL has rows A1–A5. This task is the first PREMIUM content phase to consume the `DocsLinks` registry and the cross-plugin version gate against live premium admin screens: consider whether A1 (docs-site slugs provisional; renames absorbed by the registry in one place), A3 (help-tab prose describing behaviours/concepts will not drift badly), or A4 (premium needs no new guard; the `SEK_PRO_REQUIRES_SEK_VERSION` bump behind the existing gate is sufficient) take a grounded partial update — A4 in particular gains premium-consumption evidence this phase. Prefer the partial-evidence disposition (edit `Validated When`/`Validation Method`/`Outcome`, leave `Current Status` at `Pending`) over overclaiming to `Confirmed` on one phase's evidence. Run the post-audit `git diff -- spec.md` verification if you narrate any row update.

4. **Record the deviation** — record any deviation (task-level `deviations` array in `tasks/index.yaml` + the meta counter) per the template's field semantics. A hook-suffix confirmed in-browser that matched the table is not a deviation; a suffix that differed and was corrected IS one (`pre_approved: false`, `budget_counted: true`). The Section Usage docs-target decision was an explicitly-offered choice in the generator prompt: if the generator added a new `sectionUsage()` method (verified against the sidebar) or reused `massMigration()`, record it as a `pre_approved: true`, `budget_counted: false` deviation (a prompt-anticipated verification-driven choice, like ipd-1-1's), not a plan departure. Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check and confirm `ipd-4-1` is not in the output if you recorded any deviation.

5. **Diagrams** — the `diagrams` array is empty; skip.

6. **Commit message** — `[ipd-4-1]: feat - <summary>` (a new user-visible capability — premium Help tabs — ships, so `feat`). Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

7. **Process reflection** — write `handoffs/process-reflection-documentation.md`.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
