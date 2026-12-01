## Session 2 - 2026-03-16T10:35:00Z

### Task: rfl-1-2 - Add lessons_applied to progress session template and format
**Status**: passed
**Complexity**: 30min

### What was done

Added a `### Lessons Applied` section to all three session template variants in `.claude/templates/session.md`. Each variant received context-appropriate guidance text: the standard template instructs the documentation agent to note how a lesson influenced implementation or mark it as not applicable; the deviation template adds a prompt to note if the deviation was related to a prescribed lesson being inapplicable; and the retry template prompts for how the lesson influenced the retry approach compared to previous attempts.

The progress index template at `.claude/templates/progress-index.yaml` was updated with a commented example session entry that includes the new `lessons_applied` field, showing that it expects an array of lesson IDs (e.g., `[lesson-id-1]`). This gives the documentation agent a concrete data shape to follow when registering sessions.

### Decisions Made

The `lessons_applied` field was placed as an array of lesson ID strings on the session index entry rather than as a freeform text field. This keeps the structured data in the YAML index (machine-readable for compact-lessons to aggregate) while the narrative explanation of how each lesson was applied lives in the session markdown file. This separation mirrors the existing pattern where the index carries metadata and the `.md` file carries prose.

### Validations

No validations defined for this task. This is a praxis framework update touching only markdown and YAML templates, with no application code involved.

### Learnings

The three template variants (standard, deviation, retry) each have slightly different usage contexts for lesson tracking. Tailoring the guidance text per variant helps the documentation agent produce more useful records, particularly for deviation sessions where a lesson's applicability may be the reason for the deviation itself.

### Lessons Applied

Not applicable. This is an early foundational task in the review-fix-and-lessons spec; no lessons were prescribed.

### Next action

Downstream tasks `rfl-3-2` (documentation-agent update) and `rfl-2-1`/`rfl-2-2` (plan and task pipeline) can now reference these templates as the canonical format for lesson tracking in progress sessions.
