# Documentation: dvr-4-1

You are the documentation step for `dvr-4-1` ("Add vitest em-dash + banned-term detection gate across content and generated trees"). Follow the deviation documentation template at `.context/praxis/templates/documentation/deviation.md` for the full procedure; this prompt records the task-specific facts. You do not modify source code, run tests, or run git commands — the orchestrator commits after you return.

Spec path: `.context/praxis/specs/docs-voice-remediation`. Task id: `dvr-4-1`. Phase: 4. Complexity: 2hr.

Apply the template's steps with these task-specific notes:

- **Progress session.** Write the next `session-NNN.md` (deviation session format) capturing what landed: the new `docs-site/src/lib/__checks__/no-emdash.test.ts` gate, its dual-tree coverage (`src/content/**` recursive + `_generated/**` via `OUT_DIR`), the U+2014-specific em-dash assertion (with the `—`-escape self-trip guard), the four-term banned-term check and its allowlist (the `\bsolution\b` / `\bcomponent\b` word boundaries and the two A5 code-surface exemptions), the planted-violation self-verification (gate went red then green), and the `docs-test`, `docs-type-check`, and `docs-build` gate results. Ground it in `git status` / `git diff --stat`. Register it in `progress/index.yaml` (write the `.md` first, then edit the index).

- **Lessons Applied.** Name each load-bearing lesson with a one-line evidence pointer: the prescribed `test-failures-never-out-of-scope` (the gate is a genuine gate, mutation-verified red-then-green; both `docs-test` and `docs-build` confirmed green), and `handoff-runtime-read` (the `—`-glyph self-trip carried forward verbatim from dvr-2-1's recorded deviation; the module uses the escape, not the glyph). Include any universal lessons visibly applied (e.g. `fix-all-errors`, `agent-git-discipline`).

- **Deviations.** If the generator needed any allowlist tuning beyond the pre-solved rules (a false positive surfaced during implementation), record it as a deviation — this is spec assumption A2 being reality-tested, so a tuning is expected signal (`pre_approved: false, budget_counted: true` if it was a genuine runtime divergence from the pre-solved allowlist; note the specifics). Record any line-number/marker drift as `pre_approved: true, budget_counted: false`. If the gate landed exactly as briefed with no tuning, record an empty `deviations: []`. Populate the task-level `deviations` array AND the meta counter consistently.

- **Assumption Validation Log.** The spec has an AVL. Phase 4 is the reality-test for **A2** ("A small allowlist keeps the banned-term gate low-false-positive"). If the gate passes with the allowlist keeping the four-term check clean and low-false-positive (no `resolution` self-trip, no import-path trip, only the two A5 sites exempted), set A2's `Current Status` to `Confirmed`, `Validated When` to `Phase 4 (dvr-4-1)`, `Validation Method` to the gate's word-boundary + explicit-exemption evidence (and, if the generator surfaced and resolved a false positive, cite that as the tuning that closed it), and `Outcome` to a one-sentence confirmation. If a false positive remained unresolved (it should not, for a passing task), record A2 accordingly and surface it. A1/A3/A4/A5 are not exercised by this phase — leave their recorded statuses untouched. Confirm A2's row before recording (`rg -n 'Assumption Validation Log' spec.md`).

- **Diagrams.** The task's `diagrams` array is empty and this phase touches no architecture — skip diagram evaluation.

- **Task status + top-level fields.** Set `dvr-4-1` status to `passed` (or `failed` per the orchestrator's intent). Update `current_phase` to 4 if not already; recompute `next_task` — with `dvr-4-1` passed, the next pending task whose dependencies are satisfied is `dvr-4-review` (it depends on `dvr-4-1`).

- **Commit message.** Use `[dvr-4-1]: feat - <summary>` (or `test`) with a body noting the em-dash + banned-term detection gate, its dual-tree coverage, and that it rides `docs-test` with no new token. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`. First line under 72 chars.

Write a process reflection to `handoffs/process-reflection-documentation.md`. Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`.
