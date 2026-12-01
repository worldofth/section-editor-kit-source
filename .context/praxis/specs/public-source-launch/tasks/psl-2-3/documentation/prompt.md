# Documentation: psl-2-3 — Rename slice 2: functions, constants, `$GLOBALS` slots, starter globals, theme helpers, tooling regexes and runbook seds

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-2-3` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The `check:prefix` counts; the version-gate edit sequence and the plugin-state reads; the per-theme render results; the gate and Playwright results; the gitignored dev mu-plugin edit (Step 3c: an untracked deliverable no commit carries); and, under its own heading "A8 evidence (psl-2-3)", the `npm run check:docs-links` command and exit code copied from the generator and evaluator handoffs, for psl-2-7's A8 flip.
- **Lessons.** The task's `lessons` array is `[wp-cross-plugin-hook-contract, plugin-main-file-is-not-global-scope, sequential-single-file-reshape, handoff-runtime-read, flip-avl-row-at-validating-phase-not-closure]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-2-3` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-2-4`. `current_phase` stays `2`.
- **AVL (Step 3a).** No row flips here: A8's evidence is recorded for psl-2-7, which flips A3 and A8 together. Record that both stay `Pending`.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. Flip a note addressed to `psl-2-3` that this task resolved to `(closed: psl-2-3)`, body unchanged. If the generator recorded that `docs-site/src/content/docs/getting-started/demo-sections.mdx` still pins the old `PAGE_PHP_REPLACEMENT` text, emit one line-start `COORDINATION-NOTE (open): [psl-2-3 → psl-5-1] …` token naming the file and the new text. Re-carry every other open note addressed to a later task. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** The task's `diagrams` array is `[architecture/first-run-install-flow.md]`. Read it and sweep it for every renamed `psl-2-3` identifier (`rg -n 'sek\(|sek_render_sections|SEK_PLUGIN|sek_text|sek_bootstrap' .context/praxis/diagrams/architecture/first-run-install-flow.md`). If it names one, follow Step 4 (minor: `/mermaid-diagram update`; uncertain: `update-status outdated`). The plan assigns the diagram's identifier rewrite to psl-2-6, so `update-status outdated` with a reason naming psl-2-6 is acceptable here. Record the decision.
- **Commit message.** `[psl-2-3]: refactor - Rename functions, constants, globals`, with `Co-Authored-By` left as the literal `{orchestrator will substitute}`. Build the staging list mechanically per Step 5: every path `git status --porcelain` lists, except `test-results/` and `build/`. That includes:

- root files the slice rule renamed, such as `features-summary.md`;
- `scripts/prefix-rename/mapping.yaml` if a row was added;
- the spec's `tasks/index.yaml` and `progress/` files;
- any diagram you changed;
- the whole task `handoffs/` directory.

The gitignored mu-plugin never appears in `git status` and is not staged.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
