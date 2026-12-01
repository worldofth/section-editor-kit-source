# Task Creation Result — mwpr-1-review

## Task overview

mwpr-1-review is the Phase 1 review task for the `manual-worktrees-and-parallel-mode-removal` spec. It depends on `mwpr-1-1` (the single implementation task in Phase 1) and runs the four-step review pipeline: `review` (Opus produces a structured findings report against the three-section spine), `human-decision` (the orchestrator runs the script inline with the human, collecting verdicts across three gates), `review-fix` (conditional — only runs when the human chose REQUEST_CHANGES), and `documentation` (Haiku records the outcome, updates the task index, and writes the progress session).

The task exists because every phase in this spec has `requires_human_review: true` per the spec's `Review Triggers` section — Phase 1 specifically is the first reality-test of the explicit-exclude approach for `tsc` and confirms the bare-glob convention holds across the three target config files. The phase is narrow (three small edits), so the review is expected to be short and most likely to converge on APPROVE; the pipeline is wired correctly for REQUEST_CHANGES and BLOCK regardless.

## Template catalogue patterns referenced

The `review/prompt.md` adapts `.context/praxis/templates/review/phase-review.md`, the canonical single-phase review template. Adaptations:

- The three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`) is preserved verbatim as required by the review-prompt structural-integrity rule. The "Three-Section Spine — Non-Negotiable" block from the source template is carried forward with phase-specific framing ("Phase 1 is small enough that no phase-specific appendix is needed; the three-section spine plus the recommendation is the whole report").
- Phase 1 focus areas are layered on top of the spine: bare-glob convention consistency, tsc `exclude` additive vs `include` whitelist, ESLint flat-config quote style, JSON validity in tsconfig files, and surface containment. These feed Section 1 as Code Findings if they surface; they do NOT replace Sections 2 or 3.
- The Output Format section explicitly states that Section 2 and Section 3 must still appear in the report even when empty — "No prescribed lessons for Phase 1 — no application audit possible" and "No new lessons recommended" are valid Section 2 outcomes, but Section 2 must still appear.
- The validation-running section is scoped to Phase 1's validations array (`type-check`, `lint`) with an explicit "test/build/php-test not in scope" note. The source template ran all four; carrying that over verbatim would have invited spurious "did you forget to run tests" findings from the reviewer.

The `review/human-decision.md` adapts `.context/praxis/templates/review/human-decision.md` with no structural changes — the three decision gates (code findings, lessons, template catalogue) are preserved as-is. The placeholder fields for findings, lessons, and template recommendations will be filled by the orchestrator from the review report at run time.

The `review/review-fix.md` adapts `.context/praxis/templates/review/review-fix.md` with two key adjustments:

- A "Honour the Human-Decision Handoff" block at the top, addressing the known semantic drift between the source template (which originally scoped findings with the human itself) and the actual pipeline (where the human-decision step handles scoping separately). The adapted prompt instructs the agent to read the human-decision handoff as the scope rather than re-asking the human.
- Phase 1 scope expectations are described concretely — inline-fix is the expected path (1-3 small files, no test changes, no architecture impact), with task-creation and sub-phase listed for completeness but flagged as inapplicable to Phase 1's surface.

The `documentation/prompt.md` adapts `.context/praxis/templates/documentation/review.md`. The review variant is required because this is a review task — the standard / deviation variants have context fields (`generator_summary`, `evaluator_results`, `overall_status`) that do not match review-pipeline outputs. The adapted prompt names the expected `current_phase` advance (1 → 2) and `next_task` value (mwpr-2-1) inline so the agent can verify rather than derive.

## Validations rationale

The task's `validations` array is `[]` (empty). Review tasks do not run mechanical checks themselves — the `review` step's Running Validation section calls `npm run type-check` and `npm run lint` to confirm Phase 1's invariants hold at review time, but those are the review's evidence-gathering commands, not the task's pipeline validations. Pipeline validations exist to gate the generator/evaluator loop, which review tasks do not have.

Configs were confirmed via `.context/praxis/config/commands.json`: `validation.type-check` (`npm run type-check`) and `validation.lint` (`npm run lint`) both exist and are what the review step calls. `test`, `build`, `php-test`, and `browser` are listed as `not applicable for Phase 1` in the review prompt to forestall reviewer confusion.

## Prompt design choices

The review prompt is optimised for **structural integrity over phase-specific dimensions**. Phase 1 is narrow — a flat-list reformulation of the Output Format would have been technically sufficient for the small finding surface, but it would have set a bad pattern for later phases (Phase 2 will have a larger surface; carrying a "flat list" pattern forward would erase the three-section spine in a later review). The prompt frames the three-section spine first and the phase-specific focus areas as inputs to Section 1, not as Output Format alternatives. The `composition-diagram.md` framing of "phase-specific findings categories are either Section 1 subsections, Section 2/3 routings, or appendices after Section 3" is honoured — Phase 1's focus areas land in Section 1 (Code Findings) because they all produce code-level findings.

The human-decision prompt is optimised for **orchestrator-runtime fill-in**. The template's placeholders (the bracketed "list each recommendation" stubs) are preserved as-is; the orchestrator will fill them from the review report when it runs the step inline. No phase-specific decision logic is needed.

The review-fix prompt is optimised for **handoff-handoff continuity**. The drift between the source template (which scopes with the human directly) and the actual pipeline (where the human-decision step has already scoped) is named explicitly so the executing agent knows to read the handoff rather than re-ask. Phase 1 scope expectations are concrete enough that the agent should land on inline-fix every time, but the template's complexity-assessment ladder is preserved for completeness.

The documentation prompt is optimised for **straight-through bookkeeping with expected-value naming**. Phase 1 review passing typically advances `current_phase` from 1 to 2 and sets `next_task` to `mwpr-2-1` — the prompt names those expected values inline so the agent verifies by inspection rather than guessing. The Assumption Validation Log audit is kept verbatim from the template; even if no row applies to Phase 1 evidence (the most likely outcome), the audit-as-checklist discipline ensures the agent doesn't quietly skip it.

No static context files were placed in the task folder. The review prompt cites the spec.md, the task-creation-result for mwpr-1-1, the lessons index, and the commands config — all are reachable from the prompt without needing duplicated context files.

## Concerns and risks

No major risks. Phase 1 is the smallest review surface in the spec and most likely to converge on APPROVE.

Two minor concerns worth flagging:

- **Section 2 / Section 3 emptiness pressure**. The reviewer may be tempted to omit Section 2 and Section 3 because Phase 1 has no prescribed lessons and the customisations are not obvious template-catalogue candidates. The structural-integrity rule and the explicit "still keep the headings, write 'No X recommended'" instruction in the review prompt's Output Format section guard against this. If the phase-review subagent catches a draft missing Sections 2 or 3, the review prompt has failed and would need a re-author.
- **Drift between review-fix.md template and the actual pipeline**. The semantic drift described in `create-next-task/SKILL.md` is real — the source template was written assuming review-fix scopes with the human; the actual pipeline has the human-decision step scope separately. The adapted prompt addresses this with the "Honour the Human-Decision Handoff" block, but if the orchestrator forgets to pass the human-decision handoff to review-fix at dispatch time, the agent will follow the source template's pattern (re-ask the human) and the human will see redundant scoping prompts. The orchestrator must pass both `from:review` and the human-decision handoff to review-fix.
