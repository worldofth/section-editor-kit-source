# Documentation: psl-2-2 — Rename slice 1: namespaces and Composer autoload

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-2-2` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The `check:prefix` counts (the `psl-2-2` slice before and after, and the whole-domain total after); the Composer outcome (the lock diff summary, `validate` results); the plugin-state reads; the gate and Playwright results; any mapping row the generator added (a straggler is a deviation).
- **Lessons.** The task's `lessons` array is `[composer-path-repo-install-follows-the-lock, host-vs-container-path-discipline, sequential-single-file-reshape, handoff-runtime-read, test-failures-never-out-of-scope]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-2-2` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-2-3`. `current_phase` stays `2`.
- **AVL (Step 3a).** No row flips here (A3 is psl-2-7's). Record that.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. Flip a note addressed to `psl-2-2` that this task resolved to `(closed: psl-2-2)` in its source, body unchanged. Re-carry every open note addressed to a later task. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams.** The task's `diagrams` array is empty; skip Step 4.
- **Commit message.** `[psl-2-2]: refactor - Rename namespaces to SEKEditor and SEKEditorPro`, with `Co-Authored-By` left as the literal `{orchestrator will substitute}`. Build the staging list mechanically per Step 5: every path `git status --porcelain` lists, except `test-results/` and `build/`. That includes:

- root files the slice rule renamed, such as `README.md`;
- both `composer.json` files and `FREE/composer.lock` (`vendor/` is gitignored and never listed);
- `scripts/prefix-rename/mapping.yaml` if a row was added;
- the spec's `tasks/index.yaml` and `progress/` files;
- the whole task `handoffs/` directory.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
