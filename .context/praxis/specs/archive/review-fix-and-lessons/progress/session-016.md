## Session 16 - 2026-03-16T20:00:00Z

### Task: rfl-6-1 - Update compact-lessons to read usage data from progress indexes
**Status**: passed
**Complexity**: 30min

### What was done

Updated the compact-lessons skill at `.claude/skills/compact-lessons/SKILL.md` to incorporate lesson usage telemetry from completed spec indexes. This is the final task in the review-fix-and-lessons spec, closing the feedback loop so that lesson compaction decisions are informed by actual prescription and application data rather than pure heuristic judgment.

Five targeted additions were made to the skill definition. In the Context Loading section, a new Step 4 instructs the skill to read `completed.yaml`, iterate each completed spec's `progress/index.yaml` and `tasks/index.yaml`, and build a per-lesson usage profile with three metrics: times prescribed (from task `lessons` fields), times applied (from session `lessons_applied` entries), and application rate (applied divided by prescribed). In the Phase 1 Analysis section, a new "Usage data" category was added to the compaction opportunity analysis, directing the operator to surface prescription counts, application counts, and application rates for each lesson alongside the existing dimensions of duplication, contradiction, obsolescence, weight, and merge candidates. The "Present analysis" subsection now includes usage statistics per lesson in its enumerated output. Two guardrail updates complete the change: lessons with 10+ prescriptions and over 50% application rate are now protected from removal as demonstrably valuable, and lessons with zero prescriptions across all completed specs are flagged as good removal candidates since they never entered the pipeline.

### Decisions Made

The implementation adds usage data as an informational dimension rather than an automated decision gate. The compact-lessons skill is inherently interactive (human reviews all proposals before execution), so presenting usage statistics as additional evidence alongside existing heuristics preserves the human-in-the-loop design. Hard thresholds (10+ prescriptions, 50% rate) only appear in the "never remove" and "good removal candidates" guidelines, where they serve as conservative safety rails rather than binding rules.

### Validations

No validations defined for this task. This is a markdown-only praxis framework update with no application code, type-checking, or test suites involved.

### Next action

All tasks in the review-fix-and-lessons spec are now complete across all six phases. The spec is ready for final review or closure.

---
