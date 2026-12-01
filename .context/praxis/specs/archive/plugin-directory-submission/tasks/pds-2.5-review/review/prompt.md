# Review: pds-2.5-review — Phase 2.5 (Docs-site render default, template tag and first-run install pages)

You are conducting the single-phase code review of sub-phase 2.5 of the `plugin-directory-submission` spec.

- Spec name: `plugin-directory-submission`
- Spec path: `.context/praxis/specs/plugin-directory-submission`
- Phase number: `2.5`
- Phase title: Review Fix: Docs-site render default, template tag and first-run install pages
- Task-ID prefix for commit sweeps: `pds`
- Report output path: `.context/praxis/specs/plugin-directory-submission/reviews/phase-2.5-review.md` (or `phase-2.5-re-review.md` if a prior report exists)

Sub-phase 2.5 was created by the pds-2-review review-fix step from the human's "Docs-site notes" sign-off decision (`tasks/pds-2-review/handoffs/human-decision-result-1.md`). It has one implementation task:

- **pds-2.5-1**, in the nested `docs-site/` repo: corrected `defining-sections/render-pipeline.mdx` (default `'classic'`; Sage themes opt in with `add_filter('sek/render_mode', fn () => 'sage')`), added `defining-sections/render-sections-template-tag.mdx` and `getting-started/demo-sections.mdx` to the sidebar, and fixed the stale `mass-migration-test.blade.php` path in a `src/assets/screenshots/manifest.yaml` comment. (Generator `product-docs-content.md`, evaluator `prompt.md`, documentation `standard.md`.)

## Methodology and output format — follow the base template

Read `.context/praxis/templates/review/phase-review.md` and follow it in full as your methodology and output-format contract: the three-section spine verbatim (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`), the pre-spine headers, severity-prefixed finding IDs, and the Context Loading Procedure (out-of-pipeline-commit sweep with prefix `pds` in **both** repos, the open coordination-note sweep, the AVL terminal-state checkpoint). Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`.

Load pds-2.5-1's task context (`tasks/pds-2.5-1.md`), handoffs (latest iterations), progress session and manifest per the base template. The docs-site changes live in the nested repo: use `git -C docs-site log` / `git -C docs-site show`.

## Phase-2.5 focus areas (fold into Section 1)

- **Truthfulness, re-traced.** For every factual claim on the two new pages and the corrected render-pipeline section, trace it to live plugin source yourself (`SectionRenderer` render mode, `helpers.php` `sek_render_sections()`, `SectionRenderService::renderPage()`, `StarterInstaller`, `AdminPages` starter screens, `DemoContentHandler` notices, `Strings.php` `starter*` copy). Do not rely on the evaluator's table. A false claim is at least Medium (docs are the theme author's contract).
- **The stale default is gone everywhere**: `rg -n -i "default[^.]*'sage'|fn \(\) => 'classic'" docs-site/src/content/docs; echo "sweep-done"` prints only `sweep-done`, with `rg -n render_mode docs-site/src/content/docs` as the positive control. Also sweep the marketing site's content for the old default (report, do not edit).
- **Post-review-fix behaviour.** The first-run page must describe the behaviour after the pds-2-review review-fix: the blocked screen shows blockers and manual setup only; screens name the theme that receives the files (the parent under a child theme); the `page.php` edit is never offered when a child theme has its own `page.php`; removal restores `page.php` only from an intact backup.
- **Wiring and gates.** Both pages are in the sidebar and build. Run `docs-build`, `docs-test`, `docs-type-check` and `docs-check-field-reference` from `config/commands.json`, all green, with your own runs recorded in `## Validation Results`. The monorepo has no code change in this sub-phase; confirm with a diff-name sweep and mark the monorepo gates not-applicable with that evidence.
- **Register.** The four routed notes (`session-009.md` `[pds-2-2 → docs-site]` ×3, `session-012.md` `[pds-2-5 → docs-site]`) are flipped to `(closed: pds-2.5-1)` at every copy; the new deferred-screenshot note uses the `[<origin> → <owner>]` shape with a live owner.

## Coordination notes at authoring time

At scaffold time (pds-2-review review-fix), the open notes were: `session-009.md` `[pds-2-2 → docs-site]` ×3 and `session-012.md` `[pds-2-5 → docs-site]` (all owned by pds-2.5-1); `session-009.md` `[pds-2-2 → pds-6-4]` and `[pds-2-2 → pds-6-2]`; `session-012.md` `[pds-2-5 → pds-6-3]`; and the eight Phase 1 notes listed in `reviews/phase-2-review.md` Process Observations. `session-012.md:74-76` were closed by phase-2-review. The pds-2-review documentation step and pds-2.5-1 may add, re-carry or close notes after this scaffold was written. Run the sweep yourself and record each note's disposition as found.

## Recommendation

Close with the base template's `## Recommendation` and its rationale. Record under `### Sign-off points for the human-decision gate`:

- **AVL**: no assumption validates in sub-phase 2.5. Confirm no row was flipped.
- **Screenshots**: the first-run page is prose-only by design. Say whether the deferred-screenshot note has a realistic owner, and recommend one if not.

Save the report to the output path above.
