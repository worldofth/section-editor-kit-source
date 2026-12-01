# Evaluator — ffr-2-3: architecture narrative in both governing specs

You are an evaluator for a markdown-only surgical edit: the composition/altitude/two-tree architecture narrative recorded into the `## Architecture Overview` of two closed praxis specs, with a reopened-status note. There is no code to build. Follow `.context/praxis/templates/evaluator/prompt-markdown-only.md` for the phase methodology; this prompt names which phases run and their bindings. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`. Confirm the task's `validations` array is `[]`. `grep` is aliased to `rp` — use the Grep tool or `rg`; `rg -F` for literal-brace/metacharacter matches.

Run always-on phases **S**, **P**, **Q**. Phase Po is **skipped with documented rationale** (below). No lesson-conditional phases apply (`lessons: []`).

## Phase S — Structural + surgical scope-containment (load-bearing)

1. `git status` — the only changed files should be `.context/praxis/specs/frontend-framework/spec.md`, `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`, and task-folder bookkeeping. Any other file (the pin templates, `composition-model.md`, `active.yaml`/`completed.yaml`, `playground/`, `init/SKILL.md`, any `.ts`/`.tsx`/`.php`) is a scope-containment finding.
2. **Data Models untouched.** For each spec, run `git diff -- <spec>` and confirm every hunk falls inside `## Architecture Overview`. No hunk may touch `## Data Models` or any other section. Concretely: confirm the diff does not add reference keys, link keys, or altitude-as-folder field shapes to a Data Models section. A Data Models hunk is a hard finding — Phase 3 (`ffr-3-1`) owns that section. To locate the boundaries, `rg -n '^## ' <spec>` and confirm the changed line ranges sit between the Architecture Overview heading and the next `## `.

## Phase P — Pattern-Parity + cross-spec consistency

- Each spec's new prose matches that spec's existing voice (flowing prose per `communication-style.md`; no bullet-fragmentation or heavy bold).
- The two specs describe the SAME architecture consistently (composition via re-pointable slots, altitude folders, two-tree split + link key, Astro build-then-serve), each from its own vantage. Read both Architecture Overviews and confirm they do not contradict each other or `composition-model.md`.
- Confirm the narrative mirrors `.frameworks/frontend/references/composition-model.md` (the canonical source) rather than re-inventing terms — spot-check that the key concepts and their naming agree.

## Phase Q — Qualitative Review

Re-read both Architecture Overview sections in full. Confirm:
- The composition/altitude/two-tree/link-key/restyle-by-reference narrative is present and accurate in both.
- A clear **reopened-status note** is present in each (this spec reopens the closed spec; the quality-floor↔framework relationship reconciliation is named as Phase 9's work, not performed here).
- **No pin schema is locked** in either Architecture Overview (the reference/link keys are described by their job, and the exact field shapes are deferred to Phase 3) — same Phase-3 boundary discipline as ffr-2-1. A locked schema, or altitude-as-folder field shapes written as canonical, is a finding.
- The task did NOT perform Phase-9 work: no acceptance reconciliation, no Closure Disposition rewrite restating the quality-floor↔framework relationship, no active/completed move. If any of those appears, flag it as scope creep into ffr-9-2.

## Phase Po — Skipped

Praxis spec content under `.context/praxis/specs/` authored AT this project FOR this project's workflow; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. A standard portability grep would surface this project's own identifiers in the specs' surrounding content, which are the project's own, not portability leakage. Task exempt from the `three-layered-portability-discipline` lesson.

## Verdict

Any scope-drift (a non-Architecture hunk, a Data Models edit, a Phase-9 reconciliation performed here) or a locked pin schema → `iterate` (`fail` on iteration 3). Cross-spec inconsistency or a missing reopened-status note → `iterate` unless minor. Only Low findings → `pass` with findings documented.

Write the evaluator result to `handoffs/evaluator-result.md` per `.context/praxis/templates/handoff/evaluator-result.md`, then a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. You do not modify source, run state-changing git, or decide a failure is acceptable.
