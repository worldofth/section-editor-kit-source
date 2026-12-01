# Documentation: pds-2.5-1 — Docs-site: classic render default, template tag and first-run install

You are the documentation step for task `pds-2.5-1` in spec `plugin-directory-submission`. Follow `.context/praxis/templates/documentation/standard.md` in full; this prompt adds only the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code or docs pages, run tests, or run any state-changing git command; the orchestrator owns both commits. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-2.5-1 is a review-fix task created by pds-2-review (sub-phase 2.5) from the human's "Docs-site notes" sign-off. In the nested `docs-site/` repo it corrected the render-mode default on `render-pipeline.mdx`, added a `sek_render_sections()` template-tag page and a first-run install page (both in the sidebar), and fixed a stale fixture path in a `manifest.yaml` comment. Ground the session in `git -C docs-site status` / `git -C docs-site diff --stat`, and copy the evaluator's truthfulness table summary and gate results into the session.

## Step specifics

- **Session type**: `standard`, or `deviation` if the generator reported deviations; `retry` on a retry attempt. `lessons_applied` names the lessons genuinely applied.
- **Task status**: set `pds-2.5-1` `status: passed` on pass. `current_phase` is `2.5` while this sub-phase runs. Recompute `next_task` by the priority order; expect `pds-2.5-review`.
- **AVL**: no assumption validates in sub-phase 2.5 (A5 is about the docs site being live, not its content). Leave every row unchanged and give a one-line reason.
- **Coordination notes (this task owns four):** flip each in place to `(closed: pds-2.5-1)`, body verbatim, with a trailing `resolved:` clause naming the page that resolves it: `progress/session-009.md` `[pds-2-2 → docs-site]` render-pipeline default (resolved by `render-pipeline.mdx`), `[pds-2-2 → docs-site]` `manifest.yaml:483` (resolved by the comment fix), `[pds-2-2 → docs-site]` template-tag page (resolved by `render-sections-template-tag.mdx`), and `progress/session-012.md` `[pds-2-5 → docs-site]` first-run install page (resolved by `demo-sections.mdx`). Find every copy with `rg -n -F '[pds-2-2 → docs-site]' progress/` and `rg -n -F '[pds-2-5 → docs-site]' progress/` and flip every `(open)` copy of these four (later sessions may have re-carried them). Emit the generator's new `[pds-2.5-1 → docs-site]` deferred-screenshot token, and any other note the generator or evaluator deferred, as literal line-start tokens. Self-grep the session and record the count.
- **Diagrams**: `diagrams` is empty, so skip.
- **Commit messages (two repos)**: the docs-site repo gets the page changes, e.g. `[pds-2.5-1]: docs - Correct the render-mode default and add template-tag and first-run install pages`; the monorepo gets the `.context/` changes, e.g. `[pds-2.5-1]: chore - Record docs-site session and close four docs-site coordination notes`. Give both in the handoff, each with the attribution lines the orchestrator supplies.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
