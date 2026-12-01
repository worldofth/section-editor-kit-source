# Evaluator: pds-2.5-1 — Docs-site: classic render default, template tag and first-run install

You are an evaluator. You run the docs-site gates, re-trace every factual claim on the edited and new pages to live plugin source, and verify the stale default is gone. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its Error Capture, Git Diff Discipline, Verdict Rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`, weight 5) and "What You Do NOT Do" sections. For an isolated sub-package, use its **Isolated Sub-Package Phase Profile** (`docs-site/` is its own git root: run `git -C docs-site diff` / `git -C docs-site status`).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Use `rg`; `grep` is aliased. Label output sections with `echo '--- <name>'`. Read the task context (`tasks/pds-2.5-1.md`) and the latest `handoffs/generator-result-*.md` first.

## Phase 1: Mechanical checks (collect-all)

From `config/commands.json`: `docs-build`, `docs-test`, `docs-type-check`, `docs-check-field-reference`. Run each with output redirected to a log and `echo "exit=$?"`; all must exit 0.

Monorepo gates are `not-applicable` because no monorepo code changed. Prove it: `git diff --name-only; git status --porcelain | rg -v '^\?\? \.context/'; echo "monorepo-sweep-done"` must show no path outside `.context/` (the docs-site changes are in the nested repo, so they do not appear here). If any plugin, theme, test or `src/` file changed, that is out of scope and a finding.

## Phase 2: Bespoke checks (always run)

1. **Stale default gone, with a positive control.** `rg -n "render_mode" docs-site/src/content/docs` lists `render-pipeline.mdx`. Then `rg -n -i "default[^.]*'sage'|fn \(\) => 'classic'" docs-site/src/content/docs; echo "sweep-done"` prints only `sweep-done`. Read the corrected section: the default is `'classic'`, the Sage opt-in is `add_filter('sek/render_mode', fn () => 'sage')`, and the page says what a Blade theme without the opt-in gets. Confirm against `SectionRenderer.php`'s render-mode method and `site/web/app/themes/starterkit/app/filters.php`.
2. **Truthfulness audit.** For each claim on `defining-sections/render-sections-template-tag.mdx` and `getting-started/demo-sections.mdx`, re-trace it to live source yourself (do not trust the generator's table): `helpers.php` `sek_render_sections()`, `SectionRenderService::renderPage()`, `StarterInstaller` (`plan()` items, blocker codes, the `page.php` offer rules including the child-theme rule, `uninstall()` restore conditions, `targetThemeName()`), `AdminPages` starter screens, `DemoContentHandler` notices, and the `starter*` strings in `Strings.php` (UI labels must match exactly). Record a table: claim → source → TRUE / FALSE. Any FALSE is a finding.
3. **Sidebar and build output.** Both slugs are in `docs-site/astro.config.mjs` in the stated groups, both built pages exist under `docs-site/dist/`, and a built sibling page links to each.
4. **Manifest comment.** `git -C docs-site diff -- src/assets/screenshots/manifest.yaml` changes only the comment path (no record field), and the new path exists (`ls tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php`).
5. **Prose-only and voice.** No new image embed in the three pages (`rg -n '!\[|<img|screenshots/' <pages>; echo "embed-sweep-done"`). Run the `product-docs-content.md` Discipline 5 self-grep (em dash, banned terms from `voice-rulebook.md`) over the three pages; zero hits.
6. **Scope.** `git -C docs-site status --porcelain` lists only the three `.mdx` pages, `astro.config.mjs` and `manifest.yaml`.

## Phase 3: Browser (optional, recommended)

If the docs dev/preview server can be started on a free port, open both new pages with agent-browser, `snapshot -i`, confirm the sidebar entries and that the pages render, and save one screenshot each with an absolute path under this task's `handoffs/screenshots/` (`agent-browser screenshot --full <absolute-path>`). Find and stop the server by its port, not its command line (`lsof -i :PORT`; confirm teardown with a refused `curl`). If you skip this phase, say why; the built-HTML checks above are the gate.

## Phase 4: Qualitative review

- Register: docs-deep and instructional, consistent with sibling pages; no marketing persuasion.
- The first-run page describes the post-review-fix behaviour (blocked screen shows blockers and manual setup only; the theme named is the one receiving the files; the child-theme `page.php` rule; intact-backup restore).
- The deferred-screenshot carry-forward token is present in the generator handoff, owned by `docs-site` (not a passed task).

## Output

Write the result per `.context/praxis/templates/handoff/evaluator-result.md`: the four gate results, the six bespoke checks with verbatim evidence, the truthfulness table, any browser rows, qualitative findings with `file:line`, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
