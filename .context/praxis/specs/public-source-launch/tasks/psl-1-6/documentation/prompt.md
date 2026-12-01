# Documentation: psl-1-6 — Make the free toolchain work with Pro absent, prove it in a scratch copy, add a source-level Pro guard

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-1-6` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **What to record.** The absence-tolerance table summary (which paths already tolerated Pro's absence, which changed, each skip line), the Playwright mechanism, `check:free-source` (scope, token sources, exclusions with reasons, exit codes), the scratch proof's commands and exit codes, the Playwright and gate results.
- **Lessons.** The task's `lessons` array is `[playwright-globalsetup-failure-skips-globalteardown, playwright-concurrent-dispatch-shared-docker-race, premium-suite-default-test, nested-repo-extraction-inheritance-breaks, detector-must-not-contain-its-own-token, flip-avl-row-at-validating-phase-not-closure, test-failures-never-out-of-scope, verify-framework-specifics-against-installed-source, one-mutant-per-asserted-attribute]`. Set `lessons_applied` with a one-line evidence pointer each.
- **Status and index.** Set `psl-1-6` to `passed` or `failed` per `overall_status`. On pass, `next_task` becomes `psl-1-review` (it depends on every Phase 1 task). `current_phase` stays `1`.
- **AVL (Step 3a): flip A1 in this task.** Run `rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` and quote it. A1 ("Option A keeps one React/context instance; Pro's suites catch split regressions") is validated in Phase 1 across psl-1-5 and psl-1-6 (split-evidence-across-tasks facet of lesson `flip-avl-row-at-validating-phase-not-closure`). Flip it to a terminal status now:
  - `Current Status`: the generator's proposed status (`Confirmed` or `Refined`), unless the evaluator's evidence contradicts it, in which case use the status the evidence supports and say why;
  - `Validated When`: `Phase 1 (psl-1-5, psl-1-6)`;
  - `Validation Method`: the concrete evidence: one `vendor-react` chunk in Pro's manifest; the orphan toast from a Pro-registered effect reaching free's `<Toaster/>`; Pro's Vitest and PHPUnit suites and the premium Playwright project green; psl-1-1's before-state and psl-1-5's browser checks across the editor, islands and preview;
  - `Outcome`: one sentence with the load-bearing facts; for `Refined`, name what the suites did not catch.
  Every other row stays as found (A2 to A8 belong to later phases). After the edit, run `git diff -- .context/praxis/specs/public-source-launch/spec.md` and quote the changed row in the handoff; if the diff is empty, perform the edit before moving on.
- **Coordination notes (Step 3d).** Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found. Flip notes addressed to `psl-1-6` that this task resolved to `(closed: psl-1-6)` in their source, body unchanged. No docs-links note is expected: `export-docs-links --check` must exit 0 with Pro absent, and a non-zero result is a failed gate, not a note. If the free-only-stack Playwright run was recorded as unproven in Phase 1, emit a line-start `COORDINATION-NOTE (open):` addressed to `psl-4-2`, asking its task creation to add a `spot-check-free` Playwright run on a free-only stack (scope its plan does not carry today), and stating what remains unproven. Re-carry any other open note addressed to a later task. Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams.** The task's `diagrams` array is empty; skip Step 4.
- **Commit message.** `[psl-1-6]: chore - Tolerate absent Pro; add check:free-source` (61 characters), with `Co-Authored-By` left as the literal `{orchestrator will substitute}`. Build the staging list mechanically per Step 5, including `spec.md` (the A1 flip), `.context/praxis/config/commands.json`, the new script and test, and the whole `handoffs/` directory. `test-results/` is not staged.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
