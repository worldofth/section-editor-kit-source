# Task Acceptance Criteria Must Match Stated Goals

**What we learned**: When a task has both explicit acceptance criteria (e.g., "tests pass, types check") and stated goals in notes/comments (e.g., "must resolve type discrepancy"), the acceptance criteria must actually verify the goal was achieved. Otherwise, the task can "pass" while the underlying problem remains unresolved.

**Origin story**: Phase 1 (wp-component-editor, 2026-01-27). Task phase-1-5 created legacy compatibility types "as a temporary bridge until sectionsDataLayer is updated in phase-1-6". Task phase-1-6's notes said "must resolve spec vs sectionsDataLayer discrepancy", but its acceptance criteria were just "update import paths, verify all tests pass". The implementation agent found pre-existing files using the legacy aliases, fixed import paths, verified tests passed, and marked it complete. The migration never happened - the "temporary" bridge became permanent technical debt that wasn't discovered until Phase 3 review.

**When it applies**:
- When task notes mention goals beyond the explicit acceptance criteria
- When creating "temporary" compatibility layers or shims
- When a task is part of a multi-step migration or refactoring
- When reviewing tasks marked as "passed" - verify the stated goal was actually achieved, not just the checklist items

**Counter-examples**:
- Simple tasks where acceptance criteria fully capture the goal (e.g., "add button component" with criteria "component renders, tests pass")
- Tasks where the goal is genuinely optional or aspirational

**Validation**: 1 validation - legacy types remained in codebase through Phase 3, requiring new task phase-1-8 to complete the originally intended migration.

**Reinforcement (Phase 4, 2026-04-10)**: For tasks that touch serialization or data-persistence boundaries, acceptance criteria must explicitly include round-trip verification: load a real file → edit via the form → save → re-load → diff against the original. Absence of a round-trip check is treated as a missing acceptance criterion, not as an optional extra.
