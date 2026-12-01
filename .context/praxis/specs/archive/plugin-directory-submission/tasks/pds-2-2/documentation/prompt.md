# Documentation: pds-2-2 — Classic default render mode, `renderPage()`, `sek_render_sections()`

You are the documentation step for task `pds-2-2` in spec `plugin-directory-submission`. Follow `.context/praxis/templates/documentation/deviation.md` in full. The task is broad, with a replacement, a removal, a new render primitive and a preview fix, so departures are possible. This prompt adds only the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-2-2 flipped `SectionRenderer::renderMode()`'s default from `sage` to `classic` (D2). The two Sage themes now opt in through `sek/render_mode`, and `starterkit-classic`'s redundant filter was removed. It added `SectionRenderService::renderPage()`, a page-render primitive whose output contract matches the theme loops: a `data-sek-sections` wrapper, preview-only `data-section-id`, and no descent into a rendered instance's own fields. It also added the theme-facing `sek_render_sections()` template tag, which reads an explicit `$GLOBALS['sek_section_render_service']` slot. Finally, it made the classic full-page preview honour a page's assigned page template.

Two maker decisions at task creation (2026-10-05) shaped this beyond the plan. First, the tag does not delegate to `render()`, because that Point B walker double-renders nested sections and carries no preview ids. Second, no public `sek_render_service()` accessor was added. Ground the session in `git status` / `git diff --stat`, and quote the evaluator's Playwright counts and Plugin Check Pass S line.

## Step specifics

- **Steps 1–2**: if the generator reported deviations, use session `type: deviation`; if none, use `type: standard` and leave the task's `deviations` array empty. On a retry attempt, use `retry`. `lessons_applied` names whichever prescribed lessons were genuinely applied (`section-callsites-must-mirror-reconciliations-recursive-descent`, `refactors-replace`, `playwright-concurrent-dispatch-shared-docker-race`, `sweep-table-in-handoff`, `handoff-runtime-read`, `plugin-main-file-is-not-global-scope`, `fixture-isolation-for-round-trip-tests`). Reproduce the generator's sweep table in the session; the Decision and Reason columns are non-negotiable.
- **Step 3**: on pass, set `pds-2-2` `status: passed`. `current_phase` stays 2. Recompute `next_task` with the template's priority order. Expect `pds-2-3` if pds-2-1 has passed (pds-2-3 depends on both), otherwise `pds-2-1`.
- **Step 3a (AVL)**: walk A1–A7. No row reaches its validating phase here: A2 (custom page template as the safe default) is validated in pds-2-5's browser pass. This task supplies a precondition for A2, since the classic preview now resolves an assigned page template; record that as evidence for pds-2-5 and leave A2 `Pending`. Give a per-row reason for every other row. Do not narrate a `spec.md` edit you did not make.
- **Step 3b (coordination notes)**: emit each of these as a literal line-start `COORDINATION-NOTE (open):` token. Then self-grep the session and record the count.
  - `[pds-2-2 → docs-site] docs-site/src/content/docs/defining-sections/render-pipeline.mdx (~L60-61) documents the old default ('sage'); rewrite for the classic default and the Sage opt-in filter (deferred: nested docs-site repo, not editable inside this task).`
  - `[pds-2-2 → docs-site] sek_render_sections() needs a docs page (theme-facing template tag: output contract, preview behaviour, the_content() fallback) (deferred: nested docs-site repo).`
  - `[pds-2-2 → pds-6-4] the regenerated starter-kit ZIP must carry site/web/app/themes/starterkit/app/filters.php's new sek/render_mode opt-in; after the default flip, a Sage starterkit without it renders error divs (pds-6-4's unzip check covers it).`
  - `[pds-2-2 → pds-6-2] prefix inventory: one new theme-facing global function, sek_render_sections() (FREE/includes/helpers.php), joins the theme-facing group of the reviewer-facing prefix rationale.`
  - Plus one line for anything else the generator or evaluator deferred out of scope.
- **Step 4 (deviations)**: record each deviation the generator reported, per the template. `renderPage()`, the global slot instead of an accessor, and the preview page-template fix are prompt-prescribed maker decisions, not deviations.
- **Step 5 (diagrams)**: `diagrams` is empty. The render path is the subject of the new `architecture/first-run-install-flow.md`, which pds-2-5's documentation step authors. Do not author it here. Record in the handoff that `renderPage()` and the page-template preview resolution belong in that diagram.
- **Step 6**: commit type `feat` (new template tag and render primitive; the default flip is a deliberate behaviour change). Example: `[pds-2-2]: feat - Default to classic rendering and add the sek_render_sections() template tag`. Mention the Sage opt-in in the body.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
