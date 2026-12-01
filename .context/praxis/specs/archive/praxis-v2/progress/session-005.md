## Session 5 - 2026-03-18T00:00:00Z

### Task: pv2-1-5 - Extract review pipeline templates from review-agent.md and review-fix skill
**Status**: passed
**Complexity**: 4hr

### What was done

Extracted the review pipeline from the existing `review-agent.md` (307 lines) and `review-fix/SKILL.md` (168 lines) into three composable templates and one pipeline YAML definition under `.claude/templates/`.

The `phase-review.md` template (178 lines) captures the full end-of-phase review workflow: scope detection via phase-filtered task and progress loading, context loading procedure (spec, plan, tasks, progress sessions, lessons, codebase changes via `git log`/`git diff`), six analysis dimensions (correctness and completeness, architecture and patterns, code quality, testing and validation, spec fidelity, lessons alignment), severity categorization with `C`/`H`/`M`/`L` prefixes, re-review verification for remediation passes, lesson alignment three-way checking (index vs detail vs actual usage), validation command execution, and the structured report format including finding templates, lesson recommendation sections, and summary statistics.

The `full-spec-review.md` template (167 lines) extends the phase review with six holistic dimensions unique to cross-phase analysis: end-to-end data flow tracing, cross-phase consistency checking, completeness against the original spec, component boundary verification, integration of previous phase review findings, and deep spec fidelity analysis. It uses the same severity system and report format but scopes its git analysis to the full commit history rather than a single phase.

The `review-fix.md` template (185 lines) captures both execution paths for remediating review findings. The inline execution path covers direct code changes with the constraint that fixes must replace problematic code rather than add workarounds alongside it. The task creation path covers generating new task entries for deferred complex fixes, including sub-phase creation capability. The template includes human scoping decisions (presenting findings for approval), complexity assessment for choosing between inline and task paths, lesson change application (weight adjustments, new lessons, deprecation), and progress session recording with `type: review-fix`.

The `review-pipeline.yaml` (76 lines) defines the three-step pipeline structure: the review step (with template selection logic for phase vs full-spec), the human decision step (approve, request changes, or block), and the conditional review-fix step. It also specifies triggers for when each review type should fire.

### Decisions Made

The coding agent chose to use `{{mustache}}` style placeholders throughout the templates for values like `spec_path`, `phase_number`, and `spec_name`. This establishes a consistent interpolation convention across the template library that future orchestrator tooling can resolve at composition time.

The review-fix template was structured with explicit separation between the inline execution path and the task creation path rather than blending them, which makes it clear to the consuming agent which mode it is operating in and what artifacts each mode produces.

### Validations

No validation commands are defined for this task. This is a framework restructuring spec where the target codebase is markdown and YAML, not the React application. Validation is through structural verification and eventual execution.

### Lessons Applied

`refactors-replace` -- Applied directly in the review-fix template's Inline Execution Path. Under "Fix Implementation" point 3, the template instructs: "Fixes must REPLACE the problematic code, not add workarounds alongside it." This ensures review fixes produce clean replacements rather than accumulating dual-path complexity.

### Next action

Tasks pv2-1-2 through pv2-1-4 (coding, validation, and documentation step templates) can proceed in parallel. Once all Phase 1 extraction tasks are complete, pv2-1-7 (base pipeline templates and composition diagram) can begin as the capstone that ties the template library together.
