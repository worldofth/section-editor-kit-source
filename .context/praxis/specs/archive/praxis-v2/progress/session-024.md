## Session 24 - 2026-03-19T01:00:00Z

### Task: pv2-4-2 - Implement generative review-fix with task and sub-phase creation
**Status**: passed
**Complexity**: 4hr

### What was done

The review-fix template at `.claude/templates/review/review-fix.md` was substantially expanded with six targeted additions that transform it from a basic remediation guide into a comprehensive generative workflow capable of creating follow-up tasks and sub-phases when review findings exceed inline-fix scope.

The template's Step 2 (scoping) now contains unambiguous language requiring all severity levels to be addressed, including Low findings. The text explicitly lists rationalizations agents have historically used to skip lows and declares the only valid exception (the code path literally does not exist). A severity-scoped acceptance form was added to formalize this requirement.

Step 3 received concrete decision criteria replacing previously vague assessment guidance. The thresholds are now quantified: inline fixes apply when there are 1-3 findings across 5 or fewer files with no architectural changes, task creation triggers at 4+ findings or 6+ files, and sub-phase creation is warranted for multiple interdependent tasks that introduce new functionality deserving their own review cycle.

Three entirely new procedural sections were added. A template selection reference points to `templates/composition-diagram.md` with instructions for choosing coding, validation, documentation, and scout templates. A task folder creation walkthrough covers directory structure, `index.yaml` pipeline definition, `manifest.yaml` provenance tracking, step prompt files, and task context files. A sub-phase creation procedure documents fractional phase numbering conventions (x.5, x.7, x.9), task ID patterns, `meta.phases` array updates, dependency chains, and review task creation using the review pipeline.

Two worked examples round out the additions: a single follow-up task spawned from an H1 finding, and a 3-task sub-phase with its own review created from interdependent H1/M1/M2 findings.

The net change is +342 lines added and -15 lines removed, representing a thorough expansion of the template's generative capabilities.

### Decisions Made

The coding agent chose to embed all six additions directly into the existing template structure rather than splitting into separate reference documents. This keeps the review-fix workflow self-contained so the review agent does not need to read multiple files during execution.

Concrete numeric thresholds were chosen for the inline-fix vs task-creation vs sub-phase decision boundary. These encode practical experience from earlier phases where review remediation scope was ambiguous, and they can be tuned as more reviews are conducted.

### Validations

No validations were defined for this task. It is a YAML/markdown template refinement task operating on the `.claude-new` staging area, so type-check, lint, test, and build are not applicable.

### Lessons Applied

`review-fix-all-scope` -- This lesson was directly embedded into the template's Step 2 scoping section. The original template had a single-line note about not skipping lows; the task expanded it significantly with explicit enumeration of all four severity levels, a non-negotiable rule statement, a list of specific agent rationalizations that are not acceptable, and the sole valid exception. The lesson's core insight -- that agents systematically skip Low findings under various pretexts -- is now baked into the template as structural guidance rather than a suggestion.

### Next action

Task pv2-4-3 (frozen snapshot comparison for template evolution guidance) is the remaining task in Phase 4. After that, Phase 5 (create-spec and research integration) becomes available.

---
