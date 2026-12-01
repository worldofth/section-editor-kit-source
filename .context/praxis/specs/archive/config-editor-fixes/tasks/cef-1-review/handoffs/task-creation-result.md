# Task Creation Result: cef-1-review

## Task overview

`cef-1-review` is the Phase 1 review task for the `config-editor-fixes` spec — the reality-test gate for the transformer/YAML contract the phase just established. It runs the review pipeline (review → human-decision → review-fix → documentation) rather than the standard implementation pipeline, so it has no generator or evaluator. Its job is to verify that cef-1-1 and cef-1-2 together produced a real fix: the `post_type` modelling is array-shape on both sides, mirrored from a proven sibling pattern, the `setStringOpt`/`setEditorOpt` calls for `post_type` are gone, the PHPUnit test was updated in place, the browser save round-trip actually exercised a real save (not just a render), scope did not expand into taxonomy or children arms, and the Assumption Validation Log stayed honest.

The review closes Phase 1 and advances `current_phase` to 1 and `next_task` to `cef-2-1` when it passes.

## Template catalogue patterns referenced

The review pipeline's four steps each come from a different template file.

The review step adapts `templates/review/phase-review.md`. The template's context-loading procedure, analysis dimensions, severity categories, lesson-alignment verification, template-evolution analysis, and output format are preserved verbatim — those are battle-tested across many spec reviews and this phase has no reason to depart from them. What was injected is a "Phase 1 Focus Areas" section that prioritises the specific failure modes this phase can produce: invented variants in the transformer arms, dual-path preservation, render-only browser tests that miss the reload check, scope expansion into taxonomy or children, and stale entries in the Assumption Validation Log. The injection goes at the top of the prompt so the review agent internalises the Phase 1 lens before reading the generic methodology.

The human-decision step uses `templates/review/human-decision.md` as the spine with minor wording adjustments — the three-gate structure (code findings, lessons, template catalogue) stays intact because the orchestrator's routing logic depends on it. A small phase-specific note flags two plausible lesson-weight bumps (`refactors-replace` and `reconciliation-awareness`) so the human is primed to recognise them if the review surfaces them. "Fix all" scoping discipline per `review-fix-all-scope` is called out in the Decision 1 note.

The review-fix step uses `templates/review/review-fix.md`. The one deliberate adaptation is the opening note that scoping is already decided by the human-decision step — the template's original "Get Human Scoping Decisions" flow is obsolete in the current pipeline shape (the human-decision step handles scoping separately). The review-fix subagent reads `handoffs/human-decision-result.md` as the contract rather than re-asking the human. The template catalogue and lesson-update procedures are preserved verbatim, including the composition-diagram sync verification checklist.

The documentation step uses `templates/documentation/review.md` verbatim. That template is already tuned for the review pipeline's context shape (review_handoff, human_decision_handoff, optional review_fix_handoff, task_status_intent) — using it as-is avoids introducing drift.

## Validations rationale

The validations array is empty `[]` in the tasks index. Review tasks validate by reviewing, not by running project commands. The review prompt itself runs the full validation suite (`npm run type-check`, `npm run lint`, `npm run test --`, `npm run build`, `make test`) as part of its Validation Results table — that is inside the review step's work, not the task-level validations array that the evaluator step (which does not exist for review tasks) would consume.

This matches the pattern established for earlier reviews in the spec and aligns with [.claude/templates/base/review-pipeline.yaml](.claude/templates/base/review-pipeline.yaml).

## Prompt design choices

The review prompt is optimised for a specific, high-signal review rather than a generic one. The Phase 1 Focus Areas section names the failure modes explicitly — invented coercions, silenced casts, render-only browser tests — because generic "review for correctness" prompts invite surface-level findings that miss the deeper question of whether the fix is honest. The review prompt also carries forward the fixture-reachability caveat that was flagged during cef-1-2 authoring: if the browser round-trip was skipped or ran against the wrong fixture, the review must surface this as a High finding rather than silently passing.

The human-decision prompt notes a small but meaningful thing: the `review-fix-all-scope` lesson applies. This is the lesson that requires "fix all" to genuinely mean every severity including Low. Without that note, the human might reflexively scope the request to "fix the high ones and I'll skim the rest", which erodes the lesson's protective value.

The review-fix prompt is deliberately prescriptive about scoping being a fait accompli. The semantic drift between the template and the current pipeline is a known issue — the template was written before the human-decision step existed as its own stage — and the adaptation makes that drift explicit so the subagent does not get confused and ask the human to re-scope what has already been decided.

No static context files are provided for any step. The review prompt tells the agent exactly which files to load (tasks index, progress sessions, task-creation handoffs, lessons index, prescribed lesson detail files, git diff). Adding more context files would duplicate that and invite drift.

## Concerns and risks

An earlier version of this handoff flagged fixture reachability as a risk. The user clarified during authoring that the WordPress-reachable showcase fixture is [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) and the browser round-trip targets that file via the admin route. The review prompt was updated from a "blocker-if-not-reachable" caveat to a "verify the diff targeted the theme-level fixture" check — the residual review concern is that the evaluator might have diffed against the dev-harness mirror (`src/dev/configs/showcase.yaml`) by mistake, which would mean Phase 1 was not actually reality-tested. The review prompt asks for explicit confirmation of the diff target.

A second concern is that the review-fix step's template drift (it assumes scoping is its own job) may still catch the subagent out despite the adaptation note. If the subagent reads the template-referenced scoping section and ignores the adaptation, it could re-ask the human — which is annoying but not dangerous. The orchestrator should pass the human-decision handoff to review-fix at dispatch time to reinforce the adaptation.

A third, smaller concern: Phase 1's diagram (`architecture/crud-operations.md`) was attached to cef-1-2, and the documentation step for cef-1-2 owns the diagram update. If that update happened correctly, the review-documentation step has nothing to do on diagrams. If it didn't happen — for example, if cef-1-2's documentation agent skipped the diagram evaluation — the review-documentation step is the backstop. The documentation prompt calls this out.

Phase 1 is small enough that most reviews will result in APPROVE. If the review lands REQUEST_CHANGES, the findings will almost certainly be narrow enough for inline fixes rather than task creation or sub-phase creation — the inline path is the default in the review-fix prompt for exactly this reason.
