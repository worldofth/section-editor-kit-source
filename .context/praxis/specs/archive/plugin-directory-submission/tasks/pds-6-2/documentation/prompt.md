# Documentation: pds-6-2 — wp.org submission and SVN release runbook

You are the documentation step for task `pds-6-2` in spec `plugin-directory-submission`, Phase 6 (Submission & SVN runbook). Follow `.context/praxis/templates/documentation/deviation.md` in full; read it in ranges. This prompt adds the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

**Precondition.** Proceed if the latest evaluator result is `pass`, or if the orchestrator passed a `task_status_intent` of `failed` (the guardrail). Otherwise write a documentation result with a `## Routing` section, change no file, and stop.

## What happened (for grounding)

The generator wrote `RELEASING-WPORG.md` at the repo root: lettered, self-contained blocks from wp.org account creation to the first SVN release and the `Stable tag` ritual for later releases, with paste-ready reviewer notes. Its wp.org rules are sourced from the live handbook. The evaluator checked every command against `package.json`, the `Makefile` and the scripts, re-ran the global-function inventory against the reviewer notes, spot-checked the citations, and audited the contract. Ground the session in `git status`, and quote the block list and the evaluator's verdict.

## Step specifics

- **Steps 1–2.** Session `type: deviation` if the generator reported deviations (for example a handbook rule that changed the plan's order), otherwise `standard`. The task's `lessons` array is empty; record any lesson the generator applied.
- **Step 3.** On pass, set `pds-6-2` `status: passed`. `current_phase` stays 6. Recompute `next_task` with the template's priority order. Expect `pds-6-1`, whose first step is the maker's domains gate. Do not skip it because the domains may still be unbought: pds-6-1 handles that itself.
- **Step 3a (AVL).** No row changes in this task; the runbook validates nothing by itself. Record "no AVL change" with the reason: A1, A3 and A7 are settled by the human review in pds-6-3, and A5 by pds-6-1.
- **Step 3b on a guardrail failure:** close and re-address nothing, but re-carry every open note as a line-start token.
- **Step 3b (coordination notes), on pass only.** Run `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-6-2' .context/praxis/specs/plugin-directory-submission/progress/` and record each note's disposition as found. At authoring time four were addressed here:
  - `[pds-1-review → pds-6-2]`, `[pds-2-2 → pds-6-2]` and `[pds-3-review → pds-6-2]`: close each one the runbook discharges, as the evaluator confirmed. Flip **every copy** in place (find them with `rg -n -F '<note tag>'` over `progress/`) to `(closed: pds-6-2, RELEASING-WPORG.md Block <letter> (<name>))`.
  - `[pds-4-2 → pds-6-2]` (Contributors): the runbook carries the step, but the confirmation happens when the maker runs it in pds-6-3. Close every copy as `(closed: re-addressed to pds-6-3)`, and emit a new line-start token `COORDINATION-NOTE (open): [pds-6-2 → pds-6-3] Contributors — confirm or correct readme.txt Contributors against the new wp.org username (RELEASING-WPORG.md Block C (Contributors)); a correction is committed by the orchestrator under pds-6-3's narrow exception before Block E (Pre-submission checklist) runs (re-addressed from [pds-4-2 → pds-6-2]).`
  - Re-carry every other still-open note as a literal line-start token, so this session is the live ledger. Run the owner self-check against `tasks/index.yaml`, self-grep, and record the count.
- **Step 4 (deviations).** Record each deviation the generator reported, with its flags.
- **Step 5 (diagrams), on pass only.** On a guardrail failure, change no diagram and record that. `.context/praxis/diagrams/architecture/release-pipeline.md` draws the SVN trunk/tags/assets ritual as a dashed planned node and says pds-6-2 will extend it. Extend it now from the runbook: the stages Block H (First SVN release), Block H2 (Commit and tag the first release), Block I (Later releases) and Block I2 (Commit and tag a later release) describe (checkout, `trunk/` from `build/section-editor-kit/`, `assets/` from `wporg-assets/`, `svn cp` to the tag, `Stable tag`), naming `RELEASING-WPORG.md`. Keep them dashed, because they are documented but not yet executed; pds-6-3 executes them. Bump `updated`, add a changelog entry, and add `pds-6-2` to `tasks:`.
- **Step 6 (commit message).** On a guardrail failure: `[pds-6-2]: chore - Record the failed runbook task`, with the reason in the body, and no claim that notes were closed. On pass: `[pds-6-2]: docs - Add the wp.org submission and SVN release runbook`. The body names the block count, the four notes (three closed, one re-addressed to pds-6-3) and the diagram update.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
