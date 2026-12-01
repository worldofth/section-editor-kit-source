# Individual Session Template

Each session is stored as an individual file in `specs/[feature-name]/progress/session-NNN.md`.
The progress-manager script handles creating these files and updating the index.

**Header shape and timestamp (every variant).** The file opens with the `## Session [N] - [ISO timestamp]` line (an H2, a plain hyphen, the session number unpadded), followed by the `### Task: [id] - [title]` line (an H3); never an H1 title or an `## Task:` line. Take `[ISO timestamp]` from `date -u +%Y-%m-%dT%H:%M:%SZ`, run at the time you write the file, and use the same value for the session's `timestamp` in `progress/index.yaml`; never type an invented or rounded value such as `T00:00:00Z`. Origin: go-live phase-4-review Section 3 Rec 5 (sessions 19 and 20 were stamped after the review ran, sessions 21-24 read `T00:00:00Z`, and session-022 opened `# Session 22 — …` / `## Task:`, L5b).

## Standard Session Template

```markdown
## Session [N] - [ISO timestamp]

### Task: [id] - [title]
**Status**: passed | failed
**Complexity**: [estimate]

### What was done
- [Implementation details - concrete actions taken]
- [Files changed with file:line references]

### Decisions Made
- Chose X over Y because [reasoning that connected to requirements/patterns]
- This matters because [why this decision has implications beyond this task]
- Avoided Z approach because [what would have gone wrong]

### Validations
- Type-check: PASS | FAIL
- Lint: PASS | FAIL
- Tests: PASS (X/Y passing) | FAIL
- Build: PASS | FAIL

### Issues encountered and fixed
- [Mistake 1]: [What broke]
  - Why it happened: [Assumption that was wrong]
  - How fixed: [Solution implemented]
  - Learning: [What this reveals about the system]

### Learnings
- Pattern discovered: [Reusable pattern for future work]
- Gotcha found: [Edge case or unexpected behavior]
- Integration point: [How this connects to other parts]

### Lessons Applied
`lesson-id` — How this lesson influenced the implementation, or "Not applicable" if the
lesson wasn't relevant to the actual changes made.

### Next action
- [What should happen next]

---
```

## Deviation Session Template

Use when implementation deviates from plan:

```markdown
## Session [N] - [ISO timestamp] DEVIATION SESSION

### Task: [id] - [title]
**Status**: passed | failed
**Complexity**: [original estimate] -> actual: [higher/lower]

### What was done
- [Implementation details]

### Deviations from Plan

**Expected approach:**
[What the plan called for]

**Reality required:**
[What actually had to be done]

**Why the deviation:**
- [Reason 1]
- [Evidence that required this change]

**What assumption was wrong:**
[The belief that didn't match reality]

**What this teaches us:**
- [Learning about the system]
- [Learning about planning]

**Impact on remaining tasks:**
- [Which tasks are affected]
- [Whether plan/spec needs updating]

### Disposition Shifts

**Reinforced patterns:**
- [What this work validated]

**Challenged patterns:**
- [What assumptions were questioned]

**New patterns emerged:**
- [New insights discovered]

### Validations
[Same as standard template]

### Lessons Applied
`lesson-id` — How this lesson influenced the implementation. Note if deviation was related
to a prescribed lesson being inapplicable or requiring a different approach.

### Next action
- [What should happen next]
- [Whether plan/spec needs review]

---
```

## Retry Session Template

Use when retrying a failed task:

```markdown
## Session [N] - [ISO timestamp] RETRY (Attempt [X]/3)

### Task: [id] - [title]
**Status**: passed | failed
**Previous attempts**: [attempt count]
**Last failure**: [brief description]

### What was different this time
- [What approach changed]
- [What new information was available]

### Root cause analysis
- [Why did this task fail initially?]
- [What was misunderstood?]

[Rest follows standard or deviation template]

### Lessons Applied
`lesson-id` — How this lesson influenced the retry approach, or whether the retry changed
how the lesson was applied compared to previous attempts.

---
```
