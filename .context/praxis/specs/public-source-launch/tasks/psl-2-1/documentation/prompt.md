# Documentation: psl-2-1 — Commit the rename mapping, allowlist and reconciliation, and the `check:prefix` sweep gate

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-2-1` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The enumeration commands and per-stratum distinct counts; the reconciliation's counts per disposition; the mapping's row count per slice and per class; the allowlist rule count and any rule beyond the spec's paragraph; the checker's flags and exit codes; the **baseline**: total, per-slice and per-stratum counts from `npm run check:prefix` (exit 1 expected), which each slice drives to zero. Put the baseline under its own heading, "check:prefix baseline (psl-2-1)", so every slice's documentation step can cite it.
- **Lessons.** The task's `lessons` array is `[enumerate-then-reconcile-for-completeness-contracts, detector-must-not-contain-its-own-token, one-mutant-per-asserted-attribute, subprocess-injection-via-args-array]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-2-1` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-2-2`. `current_phase` stays `2`.
- **AVL (Step 3a).** No row flips in this task: A3 (rename completeness) is flipped by psl-2-7. Record that A3 stays `Pending`.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. Re-carry every open note addressed to a later task. If the generator handoff's Coordination notes carry the `check:free-source` `orphaned` re-measure for psl-2-5 (a Tier A rename re-opens that exclusion's evidence), emit it as one line-start `COORDINATION-NOTE (open): [psl-2-1 → psl-2-5] …` token. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams.** The task's `diagrams` array is empty; skip Step 4.
- **Commit message.** `[psl-2-1]: chore - Add prefix rename mapping and check:prefix gate`, with `Co-Authored-By` left as the literal `{orchestrator will substitute}`. Build the staging list mechanically per Step 5: `scripts/prefix-rename/` (all three files), `scripts/check-prefix-sweep.mjs`, `scripts/check-prefix-sweep.test.ts`, `package.json`, `.context/praxis/config/commands.json`, the spec's `tasks/index.yaml` and `progress/` files, and the whole task `handoffs/` directory.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
