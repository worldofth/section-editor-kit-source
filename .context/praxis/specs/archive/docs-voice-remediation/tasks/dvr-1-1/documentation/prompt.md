# Documentation: dvr-1-1 (voice-rulebook.md)

You are the documentation step for task `dvr-1-1` ("Author the condensed voice-rulebook.md under brand/system"). Follow the deviation documentation template at `.context/praxis/templates/documentation/deviation.md` for the full procedure and the exact field semantics; this prompt records the task-specific facts you need to apply it correctly.

The deviation variant is used because this is a compile-from-source authoring task where the generator exercises condensation judgement; if the generator reports no deviation, record "no deviation" and proceed per the template.

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-1-1`. Phase: 1. Complexity: 2hr.

Apply the template's steps with these task-specific notes:

- **Deliverable is git-tracked.** The rulebook lives under `.context/brand/subjects/wp-component-editor/system/`, which is inside the repo — the Not-Git-Tracked Addendum does NOT apply. Ground the progress session in reality with `git status` and `git diff --stat`.
- **Validations are empty.** There is no type-check/lint/test/build to report. The evaluator's PASS/FAIL and its per-phase evidence (Phase S structural, Phase E completeness, Phase C fidelity, Phase Q self-conformance grep) are the validation record for this task — summarise them in the session's validation prose.
- **Assumption Validation Log (Step 3a) — the spec HAS one.** Do not skip on an unverified absence claim: `rg -n 'Assumption Validation Log' .context/praxis/specs/docs-voice-remediation/spec.md` first. This task authors a reference document and closes no A-row on its own (A1–A5 are exercised by Phases 2–4). Record the explicit "no row closes this phase" disposition per the template rather than silently skipping: state which rows were reviewed and that dvr-1-1 adds no evidence to any of them.
- **Lessons.** The task's `lessons` array is empty. If the generator reports applying a universal lesson (e.g. `enumerate-then-reconcile-for-completeness-contracts` to keep the digest complete), cite it in the `### Lessons Applied` section with a one-line evidence pointer per the template's audit-trail discipline.
- **Diagrams.** The task's `diagrams` array is empty — skip the diagram-evaluation step.
- **Commit type.** Use `docs` (a markdown/reference-doc addition to `.context/`). First line under 72 chars. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Own the task-status writes in `tasks/index.yaml` (status, failure_count, last_failure_reason, top-level current_phase and next_task) per the template, and register the progress session in `progress/index.yaml` (write the `.md` file first, then edit the index). You do not run git commands and you do not commit — return the commit message in your handoff. Write a process reflection to `handoffs/process-reflection-documentation.md`. Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
