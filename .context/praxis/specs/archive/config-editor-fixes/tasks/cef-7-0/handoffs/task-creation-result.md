# Task Creation Result — cef-7-0

## Task overview

cef-7-0 applies the eight catalogue-housekeeping edits approved by the human in `cef-review-full`'s human-decision step (Decisions 2 and 3). Four edits land in `.claude/lessons/` (two weight promotions and two new lesson files); four edits land in `.claude/templates/` and `.claude/CLAUDE.md` (a new sub-section in `generator/general.md`, a new step and a new sub-bullet in `generator/react-component.md`, and an `rg` flag clarification mirrored in two places). The task exists because the standard `review-fix` step in cef-review-full was skipped — the human elected to address Decision 1's findings via a new Phase 7 (e2e validation) rather than via review-fix, but Decisions 2 and 3 are still approved and needed somewhere. cef-7-0 is the home for that work, decoupled from Phase 7's e2e thread so the housekeeping can run in parallel with cef-7-1 (the field-type inventory spike).

## Template catalogue patterns referenced

The generator prompt adapts `.claude/templates/generator/skill-implementation.md` as its structural backbone — the work is exclusively praxis-infrastructure (markdown and YAML edits to skill-adjacent files) and that template's framing (read existing conventions, keep changes minimal, verify self-containment) matches what this task needs. The template's YAML-frontmatter conventions section was stripped because none of the eight edits create new skills or agents — the lesson detail files use a much simpler frontmatter shape (matched against existing siblings).

A static context file (`generator/work-list.md`) carries the enumerated 8-edit checklist. This is the structural backbone of the task — without an explicit per-edit list, the generator would need to re-derive scope from the human-decision handoff every time, and the eight items are too many to keep coherent in working memory across iteration retries. The work-list approach is uncommon at the praxis layer and worth flagging if a similar enumerated-edit task recurs (candidate template variant: `generator/catalogue-housekeeping.md`).

The evaluator prompt is heavily stripped from `.claude/templates/evaluator/prompt.md` — Phase 1 mechanical checks are skipped (validations is empty), Phase 2 browser is skipped (no browser scenarios), and Phase 3 is restructured around three explicit sub-phases: scope containment (hard gate), structural verification (eight specific edits + frontmatter shape checks), and qualitative review. The structural verification sub-phase is custom — it tells the evaluator exactly which lesson IDs to grep for, exactly what `total_lessons` value to expect (28), and exactly which template files should contain which named additions. This is more prescriptive than the default evaluator prompt because the work is highly enumerated; defaulting to "review the diff for code quality" would miss specific missing edits.

The documentation prompt uses `.claude/templates/documentation/standard.md` straight — no diagram impact, no novel reporting needs.

## Validations rationale

The task's `validations: []` matches the index entry. No automated check applies:

- `type-check`, `lint`, `test`, `build` — no TypeScript, no source code touched
- `php-test` — no PHP touched
- `lint-config`, `lint-config-field-types` — no field-type YAMLs or component YAMLs touched
- `browser` — no UI surface

The evaluator's structural verification phase substitutes for mechanical checks. This is consistent with how prior praxis-only tasks in this spec (e.g., none direct, but conceptually similar to skill-only tasks elsewhere) are evaluated.

## Prompt design choices

The generator prompt is optimised for **scope discipline and enumeration adherence**. The single largest risk is that the agent freelances — adds an unsolicited "while I'm in here" edit, accidentally drops M1 (which the human explicitly skipped), or creates a "lesson template helper" that violates `premature-abstraction`. The prompt enumerates the allowed file set explicitly and the work-list context file restates the eight edits with frontmatter conventions and the two-step lesson write pattern. The prompt prescribes both `refactors-replace` (edit weights in place; don't duplicate entries) and `premature-abstraction` (no helper extraction).

The work-list context file (`generator/work-list.md`) is the only static context. It was chosen because the eight edits are concrete, enumerated, and reference specific source-of-truth content in `cef-review-full`'s human-decision-result-1.md — without an inline checklist the agent would re-derive scope from the handoff each iteration, which is fragile across retries. Considered and excluded: a static copy of `human-decision-result-1.md` itself (rejected — the work-list paraphrases the actionable content; pointing to the original at runtime preserves the source of truth without bloating context).

The evaluator prompt is optimised for **specific missing-edit detection**. Because the task is enumerated, "review the diff for general quality" would not catch a missing edit. The prompt names each lesson ID and template phrase to grep for, gives the expected `total_lessons` value (28), and treats the scope-containment check as a hard gate before structural verification.

The documentation prompt is straight standard — no special accommodations. The `next_task` computation note in Step 3 reminds the documentation agent that cef-7-1 is in flight (parallel batch) and cef-7-2 may now be eligible, so the priority logic should be applied literally rather than assumed.

## Concerns and risks

- **Generator scope creep is the dominant risk.** The work-list, the explicit allowed-file list in the prompt, the prescribed `refactors-replace` and `premature-abstraction` lessons, and the evaluator's hard scope-containment gate are layered defences. Still: if the agent reads any spec or template file containing a known small drift (e.g., the M1 stale `src/dev/configs/showcase.yaml` reference in `spec.md`) it may be tempted to "fix" it. The prompt explicitly names M1 as out-of-scope.
- **Frontmatter-shape discovery loop.** The prompt instructs the agent to read existing weight-2 testing-category and weight-1 process-category lessons before writing L3 and L4. If the agent skips this step, the new lessons may have wrong frontmatter and the evaluator will flag it. Mitigation: the prompt's "How to Work" section prescribes the read.
- **Two-step lesson registration is easy to forget.** Writing the detail `.md` and forgetting to Edit `lessons/index.yaml` orphans the file. Mitigation: explicit pattern in the prompt + verification step in the evaluator that array length matches `total_lessons`.
- **Parallel execution caveat.** cef-7-0 and cef-7-1 will run in parallel under work-next. They share no source files (cef-7-1 only reads, never writes outside its own `tasks/cef-7-1/`). No conflict expected. The orchestrator handles separate worktrees per task.
- **No diagram impact**, no follow-up tasks expected, no human review required (`requires_human_review: false` per index entry).
