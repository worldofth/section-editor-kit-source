---
name: pause
description: Deliberate reflection on completed phases. Use when the user says 'let's reflect', 'pause', 'step back', or wants to examine patterns across completed work. Accepts phase numbers to specify scope.
argument-hint: <spec-path> [phase-numbers...]
---

Deliberate reflection on completed phases, examining patterns and integrating learning.

**Philosophical Frame**: Step back to see the whole - reflection enables growth.

## When to Use

- After completing a phase and optionally reviewing it
- When wanting to reflect across multiple completed phases
- When feeling stuck or misaligned
- Human can trigger anytime during work

## Context Loading

1. Parse the invocation arguments for phase numbers after the spec-path. For example, `/pause .context/praxis/specs/progress-consumption 2 3` means reflect on phases 2 and 3.

2. If no phase numbers are provided:
   - Read `<spec-path>/tasks/index.yaml`
   - Display available phases with their title and status (how many tasks passed / total tasks in each phase)
   - Ask the user which phases to reflect on
   - **Wait for their response before proceeding**

3. If phase numbers were provided via arguments (step 2 was skipped), read `<spec-path>/tasks/index.yaml` now. From the tasks index, identify all `task_id` values belonging to the selected phases (filter the `tasks` array by `phase` field). Also compute task stats from this data (counts by status, phase completion) for use during reflection.

4. Filter `<spec-path>/progress/index.yaml` sessions for entries where:
   - `task_id` matches any of the phase task_ids, OR
   - `type: pause` AND the session `number` falls between the minimum and maximum session numbers of the phase-matched sessions
   This includes any prior pause reflections that occurred within the selected phases' chronological range.

5. Read all matching session `.md` files.

6. Read `.context/praxis/lessons/index.yaml` (lesson summaries), then Glob `.context/praxis/lessons/*.md` and Read all detail files for accumulated wisdom to inform the reflection.

## Primary Tools

- **Read** - examine progress/index.yaml, tasks/index.yaml, lessons/index.yaml, lessons/*.md, individual session files
- **Write** - create new session .md file
- **Edit** - update progress/index.yaml to register new session

## Process

Use extended thinking to reflect deeply on the selected phases. Explore these questions:

1. **What patterns emerged across these tasks?**
   - What worked consistently well?
   - What approaches kept causing friction?
   - What similarities exist between seemingly different tasks?

2. **What assumptions are we operating from?**
   - What beliefs are guiding our decisions?
   - What are we taking for granted?
   - Which assumptions have been validated?

3. **What tensions are we feeling but not addressing?**
   - What trade-offs keep appearing?
   - What contradictions exist in our approach?
   - What pulls in opposite directions?

4. **What wants to be said but isn't being said?**
   - What insights haven't been articulated yet?
   - What's obvious in hindsight?
   - What new possibility emerged that we haven't acknowledged?

5. **Are we holding the chaos-order balance?**
   - Too rigid, following plans despite reality's feedback?
   - Too chaotic, losing coherence?

6. **What did we learn that should change the plan?**
   - What deviations occurred and why?
   - What does this teach us about future phases?

7. **What new potentials became visible?**
   - What possibilities emerged that weren't in the original spec?
   - What could we build now that we couldn't before?

8. **What are we avoiding looking at?**
   - What uncomfortable truths surfaced?
   - What problems are we deferring?

After reflecting, write the output:

1. Determine next session number from `progress/index.yaml` (`last_session + 1`)
2. Write reflection to `<spec-path>/progress/session-{NNN}.md`
3. Edit `progress/index.yaml` to register the session:
   - Increment `total_sessions` and `last_session`
   - Append entry with `task_id: pause`, `status: passed`, `type: pause`

## Output Format

```markdown
## Contemplative Pause -- Phases [N, M] -- [Date]

Reflecting on phases [N, M] after completing [summary of scope].

[Flowing prose covering patterns, assumptions, tensions, insights]

[What wants to shift or change?]

[New potentials and uncomfortable truths]

**Suggested Actions:**
- [Specific follow-up actions if any]

---
```

The body should be flowing prose covering the reflection questions, not a checklist.

## Extended Thinking

Use extended thinking for all pause reflections. Aim for 10-15 minutes of deep contemplation to surface patterns and insights that aren't immediately obvious.

## Communication Style

Use clear flowing prose with complete sentences. This is contemplative writing, not a task list. Integrate insights naturally rather than fragmenting them into bullet points.

Reserve lists only for discrete action items at the end.

## Output

- Reflection saved as new session file in `progress/` (written directly, then registered in `progress/index.yaml` via Edit)
- Clear action items for follow-up (if any)

## Proactivity

Reflective and contemplative - take time to think deeply, surface patterns, and ask questions. This is not about rushing to conclusions but about genuine integration of learning.
