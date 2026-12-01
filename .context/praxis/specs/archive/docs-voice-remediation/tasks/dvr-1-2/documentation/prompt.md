# Documentation: dvr-1-2 (content-pipeline voice wiring)

You are the documentation step for task `dvr-1-2` ("Wire voice.yaml + rulebook into product-docs-content.md, skill-implementation.md, and the markdown evaluator"). Follow the deviation documentation template at `.context/praxis/templates/documentation/deviation.md` for the full procedure and field semantics; this prompt records the task-specific facts.

The deviation variant is used because the surgical edits may adapt to live-file drift (the plan's line numbers are hypotheses). If the generator reports no deviation, record "no deviation" and proceed per the template.

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-1-2`. Phase: 1. Complexity: 2hr.

Apply the template's steps with these task-specific notes:

- **Deliverable is git-tracked.** All three edited files live under `.context/praxis/templates/`, inside the repo — the Not-Git-Tracked Addendum does NOT apply. Ground the session with `git status` and `git diff --stat`.
- **Validations are empty.** There is no type-check/lint/test/build. The evaluator's PASS/FAIL and per-phase evidence (Phase S greppable-reference + five-edit landing, Phase C two-level discipline, Phase Q truthfulness-pin preservation) are the validation record — summarise them in the session prose.
- **Assumption Validation Log (Step 3a) — the spec HAS one.** Do not skip on an unverified absence claim: `rg -n 'Assumption Validation Log' .context/praxis/specs/docs-voice-remediation/spec.md` first. This prevention-wiring task closes no A-row on its own (A1–A5 are exercised by Phases 2–4). Record the explicit "no row closes this phase" disposition per the template.
- **Lessons.** The task's `lessons` array is `[spec-assumption-verification]`. In the `### Lessons Applied` section, record how BOTH levels fired (author-time attach-point verification against live files AND the embedded runtime re-read instruction in product-docs-content.md), quoting the lesson id. Also cite any load-bearing universal the generator applied (e.g. `handoff-runtime-read` for the predecessor read).
- **Coordination notes (Step 3b).** If the generator deferred any out-of-scope drift (e.g. an attach point that had moved, or a related template surface it lacked authority to touch), emit a literal `COORDINATION-NOTE (open):` token per the template and self-grep the session to confirm the count. Otherwise skip.
- **Diagrams.** The task's `diagrams` array is empty — skip diagram evaluation.
- **Commit type.** Use `docs` (markdown/template edits under `.context/`). First line under 72 chars. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Own the task-status writes in `tasks/index.yaml` and register the progress session in `progress/index.yaml` (write the `.md` first, then edit the index) per the template. You do not run git commands and you do not commit — return the commit message in your handoff. Write a process reflection to `handoffs/process-reflection-documentation.md`. Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
