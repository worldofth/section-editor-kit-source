# Documentation — skt-1-2: Relocate the nine gated picker YAMLs into the free plugin

You are the documentation step. Follow `.context/praxis/templates/documentation/standard.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-1-2`. Task title: "Relocate the nine gated picker YAMLs from the pro plugin into the free plugin". Complexity: 1hr.

Do NOT run any state-changing git command — the orchestrator owns the commit (and it will commit the staged `git mv` renames). Read-only git is encouraged to ground the session. Do not modify source or run gates.

Follow the standard template's Steps 1–6. Task-specific handling:

1. **Lessons Applied.** The prescribed lesson is `premium-suite-default-test`. Record it in the session's `### Lessons Applied` section and in the progress-index entry's `lessons_applied`, with the generator's description of how it applied (the move-don't-copy choice keeps the premium suite's `AdminPages` overlay/collision assertions green, and `make test` ran both suites).

2. **Assumption Validation Log audit (Step 3a).** `spec.md` has an Assumption Validation Log (confirm with `rg -n 'Assumption Validation Log' .context/praxis/specs/starterkit-themes/spec.md`). Walk it. A file relocation exercises no assumption's validation method directly; A9 is already `Confirmed`. Record the explicit "no row's status changes this task, and why" disposition in your handoff — do not skip silently, do not overclaim.

3. **Diagrams (Step 4).** This task's `diagrams` array is `[architecture/field-type-coverage.md]`. Read `.context/praxis/diagrams/architecture/field-type-coverage.md` and assess whether moving nine picker YAMLs into the free plugin changes what it depicts (the free/premium field-type availability). Make a direct `/mermaid-diagram update` only if the change is mechanical and unambiguous; otherwise flag with `/mermaid-diagram update-status ... outdated`. When in doubt, flag for review.

4. **Rename semantics in git diff.** When you run `git status`/`git diff --stat` to ground the session, the nine moves will appear as renames (R100). Record them in the session's Files Changed as relocations (pro → free), and note `global-section.yaml` was deliberately left in pro.

Commit type: `chore` (config-file relocation; no production code changed). First line under 72 chars. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
