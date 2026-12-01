## Session 15 - 2026-03-18T16:00:00Z REVIEW-FIX

### Task: phase-2-review-fix - Phase 2 review remediation
**Status**: passed
**Review**: phase-2-review.md

### What was done

This session addressed five findings from the Phase 2 code review (M1, M2, L1, L2, L3) across four skill files. Two medium-severity findings were declined (M3, L4) with justification.

Finding M1 concerned the parallel dispatch section of `work-next/SKILL.md`, which previously described a vague "parallel dispatch" without specifying the concrete execution model. The section was rewritten to describe the wave-based dispatch architecture: the orchestrator iterates through pipeline steps sequentially (scout, coding, validation, documentation), spawning one first-level subagent per task per wave. All subagents in a wave are launched in the same message and the orchestrator waits for all to complete before proceeding to the next step. This keeps all subagents as first-level Task calls with no two-level nesting. Control flow such as out-of-order signals, retries, and the three-failures guardrail is handled by the orchestrator between waves.

Finding M2 identified that error recovery scenario 2 in `work-next/SKILL.md` ("Subagent crash during parallel dispatch") did not specify what happens to the failed task's metadata when a subagent crashes. The scenario was updated to explicitly increment `failure_count` in `tasks/index.yaml` for crashed tasks and exclude them from subsequent waves.

Finding L1 noted that the `manage-progress/SKILL.md` session entry template was missing the `lessons_applied` field and the `review-fix` session type. Both were added to the template.

Finding L2 flagged inconsistent em-dash usage across skills. Em-dashes were normalized to double-dashes in `manage-progress/SKILL.md`, `review-progress/SKILL.md`, and `pause/SKILL.md` for consistency with newer skills.

Finding L3 identified a hardcoded path `.claude/specs/[feature-name]/spec.md` in `review-progress/SKILL.md`. This was changed to `<spec-path>/spec.md` to use the skill's argument consistently.

### Declined findings

M3 proposed replacing `git add -A` in the sequential commit path with explicit file lists. This was kept intentionally because `git add -A` prevents agents from silently dropping files that are "out of scope" -- a guard that has proven valuable in practice.

L4 suggested that documentation prompt templates should embed their referenced file contents rather than pointing to files agents must read on demand. The current approach was kept because agents are designed to read referenced files from prompts at execution time, and embedding would create maintenance burden when referenced files change.

### Validations
- Type-check: PASS
- Lint: PASS
- Tests: PASS (1441/1441 passing)

### Files changed
- `.claude/skills/work-next/SKILL.md` -- rewrote parallel dispatch section (M1); updated crash recovery scenario to increment failure_count (M2)
- `.claude/skills/manage-progress/SKILL.md` -- added `lessons_applied` field and `review-fix` type to session entry template (L1); normalized em-dashes (L2)
- `.claude/skills/review-progress/SKILL.md` -- replaced hardcoded path with `<spec-path>` variable (L3); normalized em-dashes (L2)
- `.claude/skills/pause/SKILL.md` -- normalized em-dashes (L2)
- `.claude/specs/praxis-v2/reviews/phase-2-review.md` -- new review report (untracked)

### Next action
- Commit review remediation changes and the review report
- Phase 2 is now complete; proceed to Phase 3 tasks or next review gate

---
