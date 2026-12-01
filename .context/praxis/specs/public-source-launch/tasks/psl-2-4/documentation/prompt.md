# Documentation: psl-2-4 — Rename slice 3: hooks and stored-data names; dev-only database rename on both Docker sites

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-2-4` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The `check:prefix` counts; the atomic pairs; the dev database rename summary (what was renamed on each site, the before and after counts, the reactivation, the live-reproduction check, where the backup dumps were kept and the restore command; Step 3c: the script and dumps are untracked deliverables no commit carries); the e2e changed-value sweep; the gate, Playwright and browser results; the untracked mu-plugin edit.
- **Lessons.** The task's `lessons` array is `[string-rename-breaks-value-asserting-e2e-specs, playwright-spec-multi-layer-assertion-shape, mysql-temporary-table-reopen, fixture-isolation-for-round-trip-tests, handoff-runtime-read, sequential-single-file-reshape]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-2-4` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-2-5`. `current_phase` stays `2`.
- **AVL (Step 3a).** A7 ("Zero users, so 1.0.1 needs no data migration") is exercised here: the slice ships no migration and only dev databases needed renaming. Its validating evidence is the 1.0.1 release (Phase 3), so it stays `Pending`; record this task's contribution in the session under "A7 note (psl-2-4)". A3 stays `Pending` (psl-2-7).
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. Flip a note addressed to `psl-2-4` that this task resolved to `(closed: psl-2-4)`, body unchanged. Re-carry every open note addressed to a later task. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** The task's `diagrams` array is `[architecture/first-run-install-flow.md]`. Sweep it for every renamed `psl-2-4` identifier (`rg -n 'admin_post_sek|sek_starter|_sek_demo|_sek_data|sek/' .context/praxis/diagrams/architecture/first-run-install-flow.md`). If it names one, follow Step 4; `update-status outdated` with a reason naming psl-2-6 (the plan's owner of diagram identifier rewrites) is acceptable. Record the decision.
- **Commit message.** `[psl-2-4]: refactor - Rename hooks and stored-data names to sekeditor`, with `Co-Authored-By` left as the literal `{orchestrator will substitute}`. Build the staging list mechanically per Step 5: every path `git status --porcelain` lists, except `test-results/` and `build/`. That includes:

- root files the slice rule renamed, such as `README.md` and `Makefile`;
- `scripts/prefix-rename/mapping.yaml` if a row was added;
- the spec's `tasks/index.yaml` and `progress/` files;
- any diagram you changed;
- the whole task `handoffs/` directory.

The dev script and dumps live in the scratchpad, and the mu-plugin is gitignored, so none of them appears in `git status` and none is staged.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
