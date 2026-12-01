# Documentation: psl-2-5 — Rename slice 4: REST namespaces (Pro split), script and style handles, admin page slugs and screen ids, the preview route and query vars, window globals

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-2-5` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The `check:prefix` counts; the REST split (route table summary: which routes are on `sekeditor/v1` and which on `sekeditorp/v1`); the handle, slug and window-global renames; the dropped `wcp*` localizations; the Tier A change and the `check:free-source` `orphaned` re-measure; the docs-site manifest edit and the captures that show a URL bar; the reactivation; the gate, Playwright and browser results.
- **Lessons.** The task's `lessons` array is `[string-rename-breaks-value-asserting-e2e-specs, bundle-rebuild-precondition-for-typescript-regressions, negative-enqueue-assertion-discipline, cross-source-schema-parity, handoff-runtime-read, sequential-single-file-reshape]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-2-5` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-2-6`. `current_phase` stays `2`.
- **AVL (Step 3a).** No row flips here (A3 is psl-2-7's). Record that.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. A note addressed to `psl-2-5` about the `check:free-source` `orphaned` re-measure is flipped to `(closed: psl-2-5)` in its source, body unchanged, if the generator and evaluator recorded the re-measure. If any docs-site capture shows an old slug in a URL bar, emit one line-start `COORDINATION-NOTE (open): [psl-2-5 → psl-5-1] …` token naming the captures to retake. Re-carry every other open note addressed to a later task. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** The task's `diagrams` array is `[architecture/overall-architecture.md, architecture/crud-operations.md, architecture/wordpress-integration-bridge.md, preview/initial-load-sequence.md, preview/live-update-cycle.md]`, all under `.context/praxis/diagrams/`.
  - **The three architecture diagrams** (`overall-architecture.md`, `crud-operations.md`, `wordpress-integration-bridge.md`) contain no `sek` identifier. At task creation they still named the **pre-brand `wce` forms** (`wce/v1`, `window.wceCurrentValues`, `wce-yoast-integration`, `wp-component-editor.php`), in 31, 13 and 15 lines, from before the sek-brand rename. So a `sek` sweep finds nothing, and they will name neither the old nor the new identifiers. Confirm with `rg -n -i '\bwce|wceCurrentValues|wp-component-editor\.php' <diagram>`, then invoke `/mermaid-diagram update-status <path> outdated "Names pre-brand wce identifiers; current names after Phase 2: sekeditor/v1 and sekeditorp/v1 REST, sekeditor-* and sekeditorp-* handles, window.sekeditorCurrentValues (psl-2-5)"` for each one that still hits (maker decision at task creation, 2026-11-25: mark outdated, not rewrite, in this phase). Record each decision.
  - **The two preview diagrams** name `sek` forms. The plan assigns their rewrite to psl-2-6, so sweep each (`rg -n 'sek-preview|sek_preview|__sekPreviewCleanup' <diagram>`) and, if it hits, mark it with `update-status outdated` and a reason naming psl-2-6. Record each decision.
- **Commit message.** Two repos (Step 5 § Multi-repo tasks). Monorepo: `[psl-2-5]: refactor - Rename REST, handles, slugs, route, globals`. Stage every path `git status --porcelain` lists, except `test-results/` and `build/`. That includes:

- **every changed file under `site/web/app/themes/`**: psl-2-6's kit ZIP build needs these committed, so the theme trees are clean when it starts;
- root files the slice rule renamed;
- `scripts/check-package.mjs`, and `check-free-source.mjs` if its evidence changed;
- `scripts/prefix-rename/mapping.yaml` if a row was added;
- any diagram you changed;
- the spec's `tasks/index.yaml` and `progress/` files;
- the whole task `handoffs/` directory.

After building the list, confirm it covers every path `git status --porcelain -- site/web/app/themes/` prints. docs-site: `[psl-2-5]: chore - Rename admin page slugs in screenshot manifest`, staging `src/assets/screenshots/manifest.yaml` from `git -C docs-site status --porcelain`. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` in both. `dist/`, `test-results/` and `build/` are not staged.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
