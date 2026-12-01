# Documentation: pds-1-3 — Bundled fonts replace the Google Fonts CDN

You are the documentation step for task `pds-1-3` in spec `plugin-directory-submission`. Follow `.context/praxis/templates/documentation/standard.md` in full. This prompt adds only the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-1-3 copied the Manrope, Bitter and Roboto Mono variable woff2 files (latin subset, from pinned Fontsource tarballs) plus their licence text into `site/web/app/plugins/section-editor-kit/assets/fonts/`, wrote `fonts.css` with `@font-face` rules whose family names match the brand tokens, and pointed the `sek-fonts` handle in both plugins' `AssetLoader::enqueueFonts()` at the local stylesheet. Neither plugin now calls Google Fonts. Ground the session in `git status` / `git diff --stat`, and quote the evaluator's browser matrix outcome (CDN requests empty, local faces loaded, negative screen clean).

## Step specifics

- **Steps 1–2**: `type: standard` (or `retry`). `lessons_applied` names whichever of `negative-enqueue-assertion-discipline`, `verify-framework-specifics-against-installed-source` and `test-failures-never-out-of-scope` the generator genuinely applied.
- **Step 3**: set `pds-1-3` `status: passed` on pass. `current_phase` stays 1. Recompute `next_task`; expected `pds-1-4` (its dependencies pds-1-1, pds-1-2 and pds-1-3 have all passed).
- **Step 3a (AVL)**: walk A1–A7. None concerns fonts and none validates in Phase 1, so leave every row unchanged and record the per-row disposition.
- **Step 3d**: no out-of-scope deferral is expected. If the generator or evaluator recorded one, emit it as a greppable `COORDINATION-NOTE (open):` line and self-grep.
- **Step 4**: `diagrams` is empty, so skip.
- **Step 5**: commit type `fix` (it removes a third-party CDN call from both shipped plugins). Example: `[pds-1-3]: fix - Self-host brand fonts and drop Google Fonts CDN`.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
