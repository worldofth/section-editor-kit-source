## Session 6 - 2026-04-03T15:30:00Z

### Task: pv31-2-2 - Remove task status writes from work-next and add failure intent passing
**Status**: passed
**Complexity**: 2hr

### What was done

The generator and evaluator have successfully refactored the orchestrator to use an intent-passing pattern for task status updates. Three areas were modified to remove direct task status writes from work-next:

1. **Three-failures guardrail in work-next/SKILL.md** — Replaced "Mark the task as failed" instruction with a directive to construct a `task_status_intent` object and pass it to the documentation step via the handoff. The orchestrator no longer writes directly to `tasks/index.yaml`.

2. **Crash recovery flow** — Updated to ensure crashed tasks still proceed to the documentation wave (essential for intent delivery). Previously the flow would exclude crashed tasks entirely, meaning constructed failure intents would never reach the writer. The documentation step is now the single writer.

3. **Failure Handling section** — Replaced direct status write instructions with the intent-passing pattern. All failure paths now construct intent and route to documentation.

4. **New Task Status Intent schema** — Added comprehensive section in work-next/SKILL.md defining the intent structure with field descriptions and concrete examples for all three cases (clean pass, three-failures guardrail, crash recovery).

5. **Task Completion happy path** — Added explicit instruction to pass success intent to documentation step, closing the gap where previously only failure intents were passed, leaving success handling implicit.

6. **Template update** — Added `task_status_intent_received` field to documentation-result.md handoff template immediately before `task_status_change`, creating an audit trail linking orchestrator intent to documentation action.

File changes (git diff --stat):
- `.claude/skills/work-next/SKILL.md` — 58 insertions (+58), 11 deletions (-11)
- `.claude/templates/handoff/documentation-result.md` — 11 insertions (+11)
- Handoff index updated with generator and evaluator results

### Decisions Made

- **Intent object precedes action** — Rather than writing status immediately, the orchestrator constructs a structured intent object. This creates a separation of concerns: orchestrator (what happened, what should change) vs documentation step (how to record it). This matters because it makes the intent explicit in handoff artifacts, enabling auditing and enabling future intent consumers (e.g., automated analysis).

- **Crashed tasks route through documentation** — A task that crashes is a legitimate failure case. The fix ensures crashed tasks reach the documentation wave with a failure intent. This was necessary for the pattern to be functional, not merely documented. Without this, the intent would be constructed but never delivered.

- **Success intent on happy path** — Previously the instructions only described failure intents, leaving success handling implicit. Adding explicit success intent instruction makes the pattern symmetric and complete: all outcomes (pass, fail, crash) flow through the same mechanism.

### Validations

- Type-check: PASS
- Lint: PASS (2 pre-existing warnings in usePreview.ts unrelated to this task)
- Tests: PASS (89 test files, 1473 tests)
- Build: PASS

### Diagram Evaluation

The task specifies diagram: `praxis/orchestrator-control-flow.md`

Assessed the diagram against the changes. The diagram shows work-next orchestrator control flow including:
- Sequential pipeline execution with per-step processing
- Parallel execution mode with wave-based dispatch
- Per-wave handling of generator/evaluator feedback
- Post-merge validation and cleanup

The changes to work-next (removing direct status writes, adding intent passing) do NOT affect what the diagram describes. The diagram operates at a higher abstraction level showing orchestration flow, task prioritization, and wave dispatch mechanics. The removal of direct status writes is an internal implementation detail of how the documentation step receives its instructions (via intent object in handoff) rather than a change to the overall control flow structure.

The diagram's existing description of "Documentation step updates task status + progress" (node DOC_UPDATES) remains accurate — the mechanism of how it receives instructions (intent vs direct calls) is not depicted at this level of abstraction.

**Diagram status**: No update needed. Changes are implementation-level details internal to the documentation step, not affecting the control flow architecture shown.

### Lessons Applied

**acceptance-criteria** (weight 2) — This lesson warns against accepting tasks that "pass" while underlying problems remain or patterns are incomplete. Applied by ensuring:

1. The crash recovery change includes the actual mechanism for delivering failure intent to the documentation wave. Without this mechanism, the intent would exist as a concept but fail in practice.

2. The success path is made explicit with intent passing (not left implicit). This makes the pattern symmetric and verifiable: success, failure, and crash all flow through the same written intent mechanism.

3. The narration template was updated to say "Failure intent queued for documentation wave" rather than "Task marked as failed", making the delivery mechanism explicit rather than hiding it in procedural language.

The lesson prevented a naive implementation that would construct intents without ensuring they were actually delivered, or that would handle success implicitly while making failure explicit.

### Next action

Task pv31-2-2 is complete. With this task marked as passed, its dependent task pv31-2-3 ("Fix work-next phase boundary logic and remove unnecessary operations") becomes eligible. The next task in sequence is pv31-2-3.
