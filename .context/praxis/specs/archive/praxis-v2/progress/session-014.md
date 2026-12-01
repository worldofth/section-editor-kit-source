## Session 14 - 2026-03-18T00:00:00Z

### Task: pv2-2-3 - Compose a test task folder by hand and execute through new work-next
**Status**: passed
**Complexity**: 2hr

### What was done

Created a complete, hand-composed test task folder at `.claude/specs/praxis-v2-test/` that instantiates all three schemas (task-folder-schema, manifest-schema, handoff-index-schema) into a concrete, executable task folder. The test spec defines a deliberately trivial code change -- adding a JSDoc comment to the `cn` utility function in `src/lib/utils.ts` -- so that the focus remains on validating the folder structure rather than the implementation itself.

The task folder `tasks/test-1-1/` contains a four-step pipeline (scout, coding, validation, documentation), with each step's `prompt.md` based on the corresponding template but with task-specific goals and instructions injected. The folder also includes `manifest.yaml` for template provenance tracking and `handoffs/index.yaml` as an empty handoff index ready for pipeline execution.

Supporting files at the spec root include `tasks/index.yaml` (one pending task) and `progress/index.yaml` (empty progress tracker).

Files created:
- `.claude/specs/praxis-v2-test/tasks/index.yaml` -- spec-level task index with one pending task
- `.claude/specs/praxis-v2-test/progress/index.yaml` -- empty progress index
- `.claude/specs/praxis-v2-test/tasks/test-1-1/index.yaml` -- pipeline definition with four steps
- `.claude/specs/praxis-v2-test/tasks/test-1-1/manifest.yaml` -- template provenance tracking
- `.claude/specs/praxis-v2-test/tasks/test-1-1/scout/prompt.md` -- scout step prompt
- `.claude/specs/praxis-v2-test/tasks/test-1-1/coding/prompt.md` -- coding step prompt
- `.claude/specs/praxis-v2-test/tasks/test-1-1/validation/prompt.md` -- validation step prompt
- `.claude/specs/praxis-v2-test/tasks/test-1-1/documentation/prompt.md` -- documentation step prompt
- `.claude/specs/praxis-v2-test/tasks/test-1-1/handoffs/index.yaml` -- empty handoff index

### Decisions Made

The test task was intentionally chosen to be trivial (a JSDoc comment addition) so that any failures during later pipeline execution can be attributed to structural or orchestration issues rather than implementation complexity. This separation of concerns makes the test folder a clean integration test for the task-folder schema design.

All nine files were authored by hand rather than generated, ensuring every field in the schemas was consciously populated and verified. This hand-composition serves as a concrete proof that the schemas from pv2-1-8 are complete and unambiguous enough for a human (or agent) to instantiate without gaps.

### Validations

No automated validations were defined for this task. Validation is deferred to later phases where the test folder will be executed through the actual work-next pipeline. The coding agent performed systematic field-by-field verification of each file against its corresponding schema and traced through the work-next orchestrator's algorithm to confirm the folder can be consumed.

### Lessons Applied

`acceptance-criteria` -- After creating all files, the coding agent performed systematic field-by-field verification of each file against its corresponding schema. It traced through the work-next orchestrator's algorithm to verify the folder can actually be consumed: task selection, pipeline reading, prompt file resolution, dynamic context resolution, and handoff directory existence.

`out-of-scope-validation` -- No schema gaps or missing template content were encountered. All referenced templates exist and all schemas are well-specified. No workarounds were needed.

### Next action

The test task folder is ready for execution through the new work-next pipeline in later phases (pv2-3-6). Tasks pv2-2-2 (parallel execution path) and pv2-6-1 (context window stats) also depend on this task's completion.
