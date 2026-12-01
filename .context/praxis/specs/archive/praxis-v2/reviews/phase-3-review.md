# Code Review: praxis-v2 - Phase 3: Task Authoring Pipeline

## Summary

Phase 3 updates the task authoring pipeline for the folder-based architecture. Two skill files were created (`create-tasks`, `create-plan`) and one was restored (`create-spec`). The project plan template was enriched with template suggestions, context files, and scout configuration. Four tasks were superseded mid-phase when the human recognized that the conversational pipeline-test tasks (pv2-3-3 through pv2-3-5) cannot be meaningfully executed by autonomous coding agents. The human then ran the authoring pipeline manually, producing the `section-selector-enhancement` test feature: a real spec, plan, and 11 task folders across 4 phases. The final task (pv2-3-6) executed one of those task folders end-to-end through the new `work-next` pipeline, producing a correct code change (adding `image` and `description` to `SectionConfig`) with proper handoff artifacts and progress recording.

The phase produced 3,768 new lines across 91 files. The bulk of this is the section-selector-enhancement test feature output (spec, plan, task folders, handoffs, progress entries) plus the three skill documents.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.claude/skills/create-tasks/SKILL.md` | +251 new | PASS |
| `.claude/skills/create-plan/SKILL.md` | +228 new | WARN |
| `.claude/skills/create-spec/SKILL.md` | +267 new | PASS |
| `.claude/templates/project-plan.md` | +44/-4 | PASS |
| `.claude/templates/tasks-index.yaml` | +1 | PASS |
| `.claude/specs/section-selector-enhancement/spec.md` | +139 new | PASS |
| `.claude/specs/section-selector-enhancement/project-plan.md` | +334 new | PASS |
| `.claude/specs/section-selector-enhancement/tasks/index.yaml` | +195 new | PASS |
| `.claude/specs/section-selector-enhancement/tasks/` (65 files) | ~2,300 new | PASS |
| `.claude/specs/section-selector-enhancement/progress/` | +50 new | PASS |
| `src/types/index.ts` | +4 | PASS |
| `schemas/component.schema.json` | +8 | PASS |
| `schemas/post-type.schema.json` | +8 | PASS |
| `.claude/specs/praxis-v2/tasks/index.yaml` | +12/-16 (status updates) | PASS |
| `.claude/specs/praxis-v2/progress/` (sessions 16-20, index) | +233/-4 | PASS |
| `.claude/specs/praxis-v2/reviews/phase-2-re-review.md` | +84 new | PASS |
| `.claude/specs/active.yaml` | +5/-1 | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: create-plan uses `.claude/` paths for lessons and config, while other `.claude/` skills use `.claude/` paths**

`create-plan/SKILL.md` references `.claude/lessons/index.yaml`, `.claude/lessons/*.md`, and `.claude/config/commands.json` for its startup context loading (lines 15-16), while `create-tasks/SKILL.md` and `create-spec/SKILL.md` consistently use `.claude/` paths. This creates an inconsistency within the `.claude/` skill set:

- `create-tasks` line 16: `.claude/lessons/index.yaml`
- `create-tasks` line 17: `.claude/config/commands.json`
- `create-spec` line 14: `.claude/lessons/index.yaml`
- `create-plan` line 15: `.claude/lessons/index.yaml` (inconsistent)
- `create-plan` line 16: `.claude/config/commands.json` (inconsistent)

Currently both paths resolve to identical files (lessons and config were copied in pv2-1-1), so this has no functional impact. However, after cutover in Phase 8, `.claude-new` becomes `.claude`, meaning `create-plan`'s paths would actually be correct post-cutover while the other two skills would break. The correct approach depends on convention: during the build-alongside period, skills within `.claude/` should reference `.claude/` paths for self-consistency, and the cutover task (pv2-8-2) handles the global rename. Having one skill use a different convention undermines the `rg`-based path replacement strategy documented in pv2-8-2.

**M2: `from:scout` dynamic reference in task folders where no scout step exists**

The `sse-1-1` task folder's `index.yaml` (and all similar non-scout task folders) contains `dynamic: handoffs: from:scout` in the coding step, but the pipeline has no scout step. Session 20 notes that the orchestrator "handled this gracefully" by passing nothing, and the existing `work-next` skill does document that `from:scout` resolves to nothing when no scout step ran. However, the task folder manifests explicitly record "Scout step skipped" as a customisation while the pipeline definition still references the skipped step's output. This is a minor schema hygiene issue -- the `from:scout` reference is dead metadata that could confuse future readers of the task folder.

The `create-tasks` skill should either: (a) omit the `dynamic: handoffs: from:scout` line when the scout step is skipped, or (b) document in the task-folder-schema reference that `from:scout` gracefully resolves to empty when no scout step exists.

### Low

**L1: Supersession commit accidentally deleted create-spec, requiring a follow-up restoration commit**

Commit `ac4241c` ("Supersede pv2-3-3/3-4/3-5/3-6") deleted `.claude/skills/create-spec/SKILL.md` along with the spec and plan outputs. But the create-spec skill adaptation from `.claude/` to `.claude/` was needed independently of the autonomous pipeline test -- the human needed it to run the authoring pipeline manually. This required an immediate follow-up commit `600f130` to restore the file. The deletion was overly broad: the skill adaptation was a valid artifact from pv2-3-3 even though the autonomous spec output was not.

This is recorded and corrected. No current impact, but it illustrates that supersession cleanup should be more targeted about which artifacts belong to the task's value (skill adaptation = keep) versus which belong to the autonomous execution that was deemed invalid (generated spec/plan = delete).

**L2: create-plan output paths reference `.claude/specs/[feature-name]/project-plan.md` not `.claude/`**

Line 223 of `create-plan/SKILL.md` in the Output Files section says `- .claude/specs/[feature-name]/project-plan.md`. This is the same `.claude/` vs `.claude/` inconsistency from M1, but in the output section. The actual section-selector-enhancement plan was correctly written to `.claude/specs/`, so the skill was used correctly in practice, but the documented output path is inconsistent with other `.claude/` skills.

**L3: Phase 2 re-review report (phase-2-re-review.md) included in Phase 3 diff**

The Phase 2 re-review report was committed during Phase 3 (it appears in the diff from Phase 2's last commit to HEAD). This is a process timing artifact -- the re-review was written as part of Phase 2 closure but committed after Phase 3 work had begun. No functional impact, but it means Phase 3's diff includes work that logically belongs to Phase 2 closure.

**L4: Some documentation prompts are thin compared to the coding and validation templates**

Task folders for Phases 2-4 have documentation prompts that are only 17 lines (just the metadata header and a reference to the standard template). The Phase 1 task folders (sse-1-1, sse-1-2) have 90-line documentation prompts with the full template inlined. This inconsistency suggests the template composition approach evolved during task creation -- earlier folders received the full template content, later ones got a thin reference. Both approaches work (the orchestrator can inject the template at runtime), but the inconsistency within a single spec's task folders is slightly surprising.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | Clean |
| Lint | PASS | 2 warnings (pre-existing, unrelated -- `usePreview.ts` unused eslint-disable directives) |
| Tests | PASS | 88 test files, 1441/1441 passing |
| Build | N/A | Not run -- only application code change was a type addition and schema regeneration, both verified by type-check and lint |

## What's Good

**Supersession decision was the right call.** Recognizing mid-phase that conversational tasks (create-spec, create-plan, create-tasks) cannot be meaningfully executed by autonomous coding agents -- and superseding them rather than pretending the outputs were valid -- demonstrates good judgment. This is exactly the `conversational-vs-autonomous` lesson in action at the process level.

**The test feature is genuinely useful.** The section-selector-enhancement spec is not a toy -- it is a real, implementable feature with 4 phases, 11 tasks, detailed context file references, template selections with rationale, and a well-reasoned architecture (native popover over Radix, localStorage for first time). The spec and plan read as if they were produced by the real authoring pipeline. This validates assumption A2 (template composition is manageable for humans) more convincingly than any artificial test would.

**End-to-end pipeline execution worked clean on first attempt.** Task sse-1-1 executed through three pipeline steps (coding, validation, documentation) with proper handoff artifacts at each stage. Context window usage was modest (5%, 13%, 11% per step). The validation agent correctly read commands from `.claude/config/commands.json` rather than hardcoding. The documentation agent correctly followed the two-step progress pattern. This provides strong evidence for assumptions A1 (prompt-based constraints) and A4 (handoff communication).

**Task folder structure is well-designed.** The manifests recording template provenance, the handoff indexes with context stats, and the clean separation of step prompts into subfolders all create a legible, inspectable execution record. The sse-1-1 handoff directory after execution shows exactly what happened at each step, when, and with what resource usage.

**Template composition in create-tasks is thorough.** The seven-phase process (plan analysis, template selection, composition dialogue, folder creation, review tasks, global index, progress initialization) covers all the necessary steps without being burdensome. The composition dialogue phase (human confirmation of auto-selected templates) is correctly positioned as the critical interaction point.

**The project plan template improvements are valuable.** Adding template suggestions, context file suggestions, and scout configuration notes to the plan template creates a richer input for create-tasks. The NO_PRIOR_KNOWLEDGE_TEST additions (template rationale, actual codebase paths) strengthen the verification checklist. The typo fix in "Alternative 2" (missing bracket) is a nice catch.

## Recommendations

1. **Fix M1**: Update `create-plan/SKILL.md` lines 15-16 to use `.claude/lessons/` and `.claude/config/commands.json` for consistency with `create-tasks` and `create-spec`. Also fix the output path on line 223.

2. **Address M2**: Either update `create-tasks` to omit `dynamic: handoffs: from:scout` when the scout step is skipped, or add a note to the task-folder-schema reference explaining that `from:scout` gracefully resolves to empty. The first option is cleaner.

3. **L4 is informational**: The thin vs full documentation prompts are a natural consequence of the authoring pipeline evolving during use. Both work. When the authoring pipeline is mature, a consistent convention should emerge naturally. No action needed now.

## Lesson Recommendations

### Prescribed vs Applied Analysis

**pv2-3-1 (create-tasks)** -- prescribed: `acceptance-criteria`. Session 16 reports applying it by "ensuring the skill genuinely implements end-to-end folder-based task creation with template composition rather than wrapping the old flat-file approach in a new interface." The code confirms this: the SKILL.md defines seven explicit phases of folder creation, references task-folder-schema and manifest-schema contracts, and produces real folder structures. The lesson was effectively applied -- the skill does not cosmetically rename the old approach.

**pv2-3-2 (create-plan)** -- no lessons prescribed. Session 17 voluntarily reports applying `yaml-frontmatter`, `conversational-vs-autonomous`, `premature-abstraction`, and `refactors-replace`. The first three are confirmed by code evidence (proper frontmatter, no autonomous subagent spawning, template criteria inline rather than extracted). The `refactors-replace` self-report is a stretch -- the session notes "alignment with this lesson in how template selection criteria prioritize replacement approaches" which is more philosophical than practical. Not a problem, but the voluntary application was more enthusiastic than the code evidence supports.

**pv2-3-6 (work-next end-to-end test)** -- prescribed: `acceptance-criteria`, `out-of-scope-validation`. Session 20 reports applying `acceptance-criteria` by evaluating all six quality dimensions from the task brief (pipeline execution, scout quality, coding quality, handoff quality, context stats, progress recording) rather than just "did it finish." This is confirmed by the session content, which provides detailed per-dimension assessment. `out-of-scope-validation` was noted as "framework in place but no out-of-scope issues arose." Given the task completed cleanly, this is a reasonable report.

**pv2-3-3, pv2-3-4 (superseded)** -- no lessons prescribed. The sessions were superseded, so lesson application is not meaningful to evaluate. The supersession itself is the lesson being applied (`conversational-vs-autonomous`).

### Suggested Actions

- **No weight changes recommended.** The lessons applied in this phase (`acceptance-criteria` at weight 2, `out-of-scope-validation` at weight 4) performed appropriately at their current weights. The `conversational-vs-autonomous` lesson (weight 4) was validated at the process level through the supersession decision.

- **Consider new lesson: "supersession-scope"** -- When superseding tasks, distinguish between artifacts that belong to the task's inherent value (e.g., a skill adaptation) and artifacts that belong to the execution mode being rejected (e.g., an autonomously-generated spec). The L1 finding (create-spec accidentally deleted and restored) illustrates this pattern. Weight: 1 (emerging). This may not recur often enough to warrant a formal lesson, but it is worth noting.

## Recommendation: APPROVE

Phase 3 successfully delivers the two core skill updates (create-tasks, create-plan), demonstrates the full authoring-to-execution pipeline end-to-end, and produces a high-quality test feature that validates assumption A2 (template composition is manageable). The supersession of conversational tasks was the correct decision and was cleanly handled.

The two medium-severity findings (M1: path inconsistency in create-plan, M2: dead `from:scout` references in task folders) are both non-blocking. M1 should be addressed before Phase 8 cutover at the latest, since it affects the `rg`-based path replacement strategy. M2 is a schema hygiene question that can be resolved when `create-tasks` is next refined. Neither finding affects correctness of the current system -- both resolve gracefully at runtime.

Phase 3 is cleared for closure. Phase 4 (Review and Feedback Loop) is unblocked.
