# Documentation: Help & Resources hub submenu (ipd-5-1)

You are the documentation step for ipd-5-1. The generator has implemented the free-plugin "Help & Resources" hub submenu and the evaluator has assessed it. Record what happened, update the indexes, and hand a commit message back to the orchestrator. You do not modify source code, run tests, or run any git state-changing command (`git add`/`commit`/`push`/`reset`) — the orchestrator commits after you return. Read-only git (`git status`, `git diff`, `git log`) is allowed and encouraged to ground your entry.

This task uses the **deviation** documentation flow: the generator had genuine latitude on which `DocsLinks` targets to group into the hub link-outs and on the shared editor-tips factoring shape (a `DocsHelpTabs::editorTips()` static method versus a `Strings` aggregate). If the generator reports neither divergence, record "no deviation" and proceed.

Follow `.context/praxis/templates/documentation/deviation.md` for the full procedure. Task-specific notes:

## Context you receive

`spec_path` (`.context/praxis/specs/in-plugin-docs`), `task_id` (`ipd-5-1`), `task_title`, `task_complexity` (3hr), `generator_summary`, `deviation_details`, `evaluator_results`, `overall_status`, `last_session`, `is_retry`, `lessons_applied`, `prescribed_lessons` (`shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`, `handoff-runtime-read`), `diagrams` (empty).

## Steps (per the deviation template)

1. **Progress session** — write `{spec_path}/progress/session-{NNN}.md` (NNN = last_session + 1, zero-padded) using the deviation session variant. Ground it in `git status` / `git diff --stat`. Record what shipped: the `sek-help-resources` submenu registered under `sek-config` (`manage_options`) and the `renderHelpResourcesPage()` render method; the shared editor-tips factoring (the new shared method's name and where it lives — `DocsHelpTabs::editorTips()` or the `Strings` alternative — and that `buildEditorTipsContent()` now consumes it with byte-identical rendered output, so the MetaBox tab is unregressed); the grouped `Full guide →` link-outs and which free-surface `DocsLinks` targets each group links to; the new hub `Strings` methods in the `section-editor-kit` domain; and the submenu-registration + render-output + `DocsHelpTabs` regression tests. Include a `### Lessons Applied` section naming every load-bearing lesson (the two prescribed, plus universals the code visibly applied: `detector-must-not-contain-its-own-token`, `test-failures-never-out-of-scope`, `agent-git-discipline` — each with a one-line evidence pointer).

2. **Progress index** — write the `.md` first, then Edit `{spec_path}/progress/index.yaml` (increment `total_sessions`, update `last_session`, append the session entry with `type: deviation` or `standard` as appropriate).

3. **Task status + index fields** — in `{spec_path}/tasks/index.yaml`: set `ipd-5-1` `status` from `overall_status`; update `current_phase` to 5 if higher than the stored value; recompute `next_task` (retry candidates first, then the first pending task whose dependencies are all `passed`/`superseded`). With ipd-5-1 passed, the next pending task is the Phase 5 review `ipd-5-review` (dependency `ipd-5-1` now satisfied) — set `next_task: ipd-5-review`.

3a. **Assumption Validation Log audit** — confirm presence by reading `spec.md` (`rg -n 'Assumption Validation Log' spec.md`; the heading is level-3). The AVL has rows A1–A5. This task is the final content phase and adds the fifth free surface plus a second, more discoverable editor-tips surface: consider whether **A1** (docs-site slugs provisional; renames absorbed by the registry in one place — the hub is the last free-surface consumer, so centralisation now spans every free surface), **A3** (help-tab/hub prose describing behaviours/concepts won't drift badly), or **A5** (editor discoverability under the no-React boundary — the hub is a second editor-tips surface, reached via a visible admin menu item rather than only the MetaBox Help dropdown, so it materially improves the discoverability limitation A5 records) take a grounded partial update. Prefer the partial-evidence disposition (edit `Validated When`/`Validation Method`/`Outcome`, leave `Current Status` at `Pending`) over overclaiming to `Confirmed` on one phase's evidence. Run the post-audit `git diff -- spec.md` verification if you narrate any row update.

4. **Record the deviation** — record any deviation (task-level `deviations` array in `tasks/index.yaml` + the meta counter) per the template's field semantics. The shared-tips placement choice (factoring into `DocsHelpTabs::editorTips()` vs a `Strings` aggregate) was an explicitly-offered choice in the generator prompt: if the generator chose one with rationale, record it as a `pre_approved: true`, `budget_counted: false` deviation (a prompt-anticipated design choice, like ipd-4-1's Section Usage target), not a plan departure. A link-out grouping different from the prompt's suggested set, chosen and slug-verified, is likewise `pre_approved: true`. A slug that had to be corrected against the sidebar IS a substantive deviation (`pre_approved: false`, `budget_counted: true`). Run the mechanical `rg '^\s*deviations: \[\]' tasks/index.yaml` check and confirm `ipd-5-1` is not in the output if you recorded any deviation.

5. **Diagrams** — the `diagrams` array is empty; skip. (The plan's optional `architecture/doc-link-substrate.md` flowchart was left to the documentation step's discretion at Phase 1 close and was not created; do not create it now.)

6. **Commit message** — `[ipd-5-1]: feat - <summary>` (a new user-visible capability — the Help & Resources hub — ships, so `feat`). Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

7. **Process reflection** — write `handoffs/process-reflection-documentation.md`.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
