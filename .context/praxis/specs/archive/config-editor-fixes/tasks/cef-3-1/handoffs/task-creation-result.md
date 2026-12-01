---
task_id: cef-3-1
title: "Round-trip audit — save showcase, diff, produce findings.md categorised by severity"
phase: 3
template_variants:
  generator: templates/generator/general.md
  evaluator: templates/evaluator/prompt.md
  documentation: templates/documentation/standard.md
customisations_count: 7
validations: []
lessons_prescribed: [out-of-scope-validation]
---

# Task Creation Result — cef-3-1

## Task overview

cef-3-1 is the single implementation task in Phase 3. Its title is "Round-trip audit — save showcase, diff, produce findings.md categorised by severity" and it produces exactly one new file, `.claude/specs/config-editor-fixes/findings.md`. The task's purpose is to turn an intuition ("the transformer probably drifts on several keys beyond the known `children.sections` bug") into a concrete, categorised document that Phase 4's task list will be derived from. No code changes happen in this task; the deliverable is an audit report.

The task sits on a predecessor chain where every dependency is now in a state the plan did not fully predict. cef-1-2 fixed the `post_type` crash so the save path can run at all. cef-2-1 added `children` (with inline nested sections), `hidden`, and `triggersPreviewRefresh` to showcase, giving the audit coverage of the exact patterns Phase 4 will need to fix. cef-2-2 removed the dev harness entirely, which means the plan's references to `src/dev/configs/showcase.yaml` are stale — the fixture now lives only at `site/web/app/themes/sage/resources/views/blocks/showcase.yaml`. The generator prompt's "Predecessor Output" section explicitly flags this and points the generator at the theme path.

## Template catalogue patterns referenced

The generator is based on `templates/generator/general.md`, adapted. `general.md` is the right starting point because this is neither React component work, a refactor, nor skill infrastructure — it is a markdown document authored with YAML/shell tooling. The template's action-orientation and surgical-edits bias transfer directly. Adaptations include reframing the agent as an auditor rather than an implementer, moving the step-by-step procedure to a separate static context file (`generator/audit-procedure.md`) so the prompt focuses on discipline and framing while the procedure stays readable and editable, and embedding the `out-of-scope-validation` FAIL-and-flag pattern verbatim as the dominant constraint. The prompt's Predecessor Output section uses the same narrative pattern seen in cef-2-2's task-creation-result — factual, narrow, and instructing the generator to re-verify current file state before acting.

The evaluator is based on `templates/evaluator/prompt.md`, stripped aggressively. Phase 1 (mechanical checks) and Phase 2 (browser testing) are both set to `not-applicable` with explicit rationale — the validations array is empty, and the generator is the one that performs the browser save; a second browser save would mutate the fixture twice and mask the drift being audited. Phase 3 is rewritten around scope containment: `git status` must show only `findings.md` and the task's own handoff artifacts; any other modified file is a FAIL. A findings.md structural check verifies the expected sections, severity categorisation, and "Suspected transformer location" citations. The critical verdict rule change is that scope violations do NOT get a retry — if the generator modified source during a no-fix audit, returning control for a retry would invite stashing the evidence.

The documentation step uses `templates/documentation/standard.md`, effectively verbatim, with task-specific notes on diagram skipping (the diagrams array is empty), next-task computation (points at `cef-3-review` on pass), session numbering (session-007 based on progress-index last_session=6), and the specific shape of the commit message and Lessons Applied section for this document-only task.

## Validations rationale

The validations array is `[]`. This is unusual and deliberate. No source code changes happen in this task — type-check, lint, test, and build are all non-applicable. The scope-containment check in the evaluator's Phase 3 is the functional substitute: it enforces that the generator did not sneak in code changes under the guise of the audit. The validations config in `.claude/config/commands.json` is read but not exercised.

There is no markdown linter configured in `.claude/config/commands.json`, so no markdown-specific validation is included. The findings.md structural check inside the evaluator prompt covers what a markdown lint would not catch anyway — severity categorisation, required sections, citation format.

## Prompt design choices

The generator prompt is optimised for one thing above all: keeping the agent in auditor mode when it will almost certainly notice drifts it could easily fix. The `out-of-scope-validation` lesson is embedded verbatim as behavioural guidance, not just referenced by name. The prompt's "core discipline" section names the temptation directly ("every temptation to silently clean up a drift ... must be refused") and gives the agent a specific alternative (write to the Out-of-scope observations section in findings.md). A separate static context file, `generator/audit-procedure.md`, holds the step-by-step runbook — snapshot pre-save, browser save via agent-browser, git diff, categorise, write findings.md, restore fixture. Separating the runbook from the prompt keeps each scannable: the prompt carries framing and discipline, the runbook carries concrete commands and checklists.

The evaluator prompt is optimised for one thing: catching scope violations that look like success. `git status` is the primary signal; `git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml` is the secondary (the generator's browser save mutates showcase.yaml momentarily, and a forgotten `git checkout --` would leave the mutation behind). The prompt explicitly forbids the evaluator from re-running the browser save, which would both duplicate work and mask drift by round-tripping an already-drifted fixture. Qualitative feedback is intentionally narrow — the evaluator reviews findings.md for plausibility (miscategorisation, implausible citations) but not for completeness (which would require duplicating the audit).

Two context files could have been added but were not. A "known drifts catalogue" (list of transformer drifts previously documented) was considered to help the generator make plausible "Suspected transformer location" citations — but omitted because the generator reads `ConfigTransformer.php` directly and the plan's Integration Points section lists the likely candidates already. A "cosmetic grouping rules" file was considered to make the grouping rule more explicit — but the prompt's single paragraph on grouping is clear enough, and a whole file for one rule was unjustified. Both omissions keep the context load small and trust the generator to read the prompt carefully.

## Concerns and risks

The most serious concern is that the generator will find the audit so boring or so obviously-fixable that it silently patches one or two drifts "while I'm here", expecting this to be fine because the fix is correct. The prompt and evaluator together are designed to catch this, but the scope-containment check relies on `git status` showing the evidence. If the generator were to stash modifications to an untracked location, the evaluator would miss it — this is a residual risk accepted as low because the generator template does not have stash semantics and the out-of-scope lesson is prescribed.

The second concern is browser-driven save failures. If Phase 1's fix did not catch a secondary crash — and the plan's Phase 1 Gotchas section explicitly calls this out as a possibility — the audit cannot complete. The generator prompt instructs the agent to STOP rather than work around the crash, and to surface the crash as a deviation. The evaluator's structural check on findings.md accommodates this by allowing findings.md to be minimal in that case (just a note that the audit was blocked). The documentation step's failure path handles the status transition back to `failed` on cef-3-1 so the blocker surfaces to the human.

The third concern is citation quality. The generator is asked to cite `ConfigTransformer.php` file:line or function name for each non-cosmetic finding, but the transformer is long (1000+ lines) and the patterns are intertwined. A wrong citation is worse than "Unknown" because Phase 4 will waste time tracing it. The prompt and audit-procedure explicitly offer "Unknown — to be located during Phase 4 triage" as an acceptable output; the evaluator's qualitative review flags implausible citations (save-path finding citing a load-path function, for example). This shifts the balance toward fewer, more reliable citations over exhaustive speculation.

The fourth concern is findings-volume sensitivity. If showcase's round-trip produces 30+ drifts, findings.md becomes long and easy to lose detail in. The grouping rule for cosmetic changes mitigates this on one axis, but data-loss or shape-drift findings are per-entry by design. The evaluator's structural check flags a Cosmetic section with 40+ bullets as a FAIL, but no upper bound is set on Data Loss or Shape Drift — the quality signal there is plausibility, not volume.

## Referenced lessons — summary

The only prescribed lesson is `out-of-scope-validation` (weight 4, category process). Its rule — out-of-scope blockers FAIL the test, with no "pass with caveat" — is the single most important constraint on this task. The prompt applies the lesson behaviourally by describing the exact pattern the generator must follow when noticing a fixable drift (catalogue it in findings.md, do not edit the source), and the evaluator applies it mechanically via the scope-containment check. Other lessons (`reconciliation-awareness`, `fix-all-errors`) that appear on earlier tasks are deliberately NOT prescribed here because their guidance pushes toward fixing, which is the opposite of what Phase 3 requires.
