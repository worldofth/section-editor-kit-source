# Documentation — skt-8-1: theme rename

You are the documentation step for skt-8-1. Follow `.context/praxis/templates/documentation/deviation.md`
in full (progress session → progress index → task status/index fields → deviation recording → diagram
evaluation → commit message → process reflection → handoff). This file records only the task-specific
choices; the template governs the mechanics. You do NOT modify source, run tests, or run any git command.

Context specific to this task:

- **Session**: write the next `session-NNN.md` in flowing prose. Capture the rename scope grounded in
  `git status` / `git diff --stat` / `git diff --cached --stat` (the two theme-dir renames and the fixture
  rename are STAGED via `git mv`, so include `--cached` in your reality check or the session will under-report
  the renamed files). Record the reconcile outcome (which distinct `fieldwork*` tokens were renamed vs kept as
  demo-company copy) and the both-suites-green + lint-config-green validation result.

- **Deviations**: this task is expected to carry deviations — record each the generator reported. Likely
  shapes: the text-domain-call sweep breadth (repointing every `__()/_e()` domain arg across both renamed
  trees, beyond the literally-listed catalogue items — a `scope_expansion` mechanically forced by the Text
  Domain rename), the slug-renamed-but-title-kept split, the fixture `source` att tracking the slug, and the
  surgical `spec.md`/`project-plan.md` edits. These were settled at task-creation with the human, so record
  them `pre_approved: true, budget_counted: false` unless the generator's handoff reports a genuinely
  runtime-discovered divergence (then `budget_counted: true`). Populate BOTH the task-level `deviations`
  array AND the meta counter per the template's mechanical-verification step.

- **Assumption Validation Log**: run the preflight (`rg -n 'Assumption Validation Log' {spec_path}/spec.md`
  — the spec uses a level-3 `### Assumption Validation Log` heading). The AVL is present (A1-A9). This phase
  closes NO row — a rename validates no assumption. Record the explicit "no row closes this phase"
  disposition (which rows were reviewed, that none change, and why); do NOT flip a row and do NOT record a
  false "no AVL section" claim.

- **Diagrams**: `[]` — a rename changes no data-flow or architecture diagram. Skip the diagram step.

- **Index fields**: advance top-level `current_phase` to `8`; set `next_task` to `skt-8-2` (its only
  dependency, skt-8-1, is now passed). Set skt-8-1 `status: passed`, clear `last_failure_reason`.

- **Commit message**: `[skt-8-1]: refactor - Rename themes fieldwork->starterkit, fieldwork-classic->starterkit-classic`
  (a rename with no behaviour change is `refactor`). Body: name the git-mv dir renames, the importer
  slug/fixture/const/test consistency, the text-domain sweep, and the surgical spec-docs edit; leave the
  Co-Authored-By line as the literal `{orchestrator will substitute}` placeholder.

Write your process reflection to `handoffs/process-reflection-documentation.md` and return the
documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`).
