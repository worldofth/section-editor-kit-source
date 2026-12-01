---
name: manage-progress
description: View, query, and manage progress sessions using targeted reads instead of full file loading. Use when the user wants to view recent progress, add a new session entry after completing work, query sessions for a specific task, get progress stats, or record a deviation. Triggers include "show recent progress", "record a session", "add progress entry", "what did we do last", "show sessions for task X", or any request to read or modify progress/index.yaml.
argument-hint: <spec-path>
---

View, query, and manage progress sessions by directly reading and editing `progress/index.yaml`.

**Philosophical Frame**: Targeted access to the development narrative - read only what you need.

## When to Use

- Viewing recent progress
- Adding a new session entry after completing work
- Querying sessions related to a specific task
- Getting a summary of progress stats

## Data Location

Progress data lives in two places:
- `<spec-path>/progress/index.yaml` -- lightweight metadata index
- `<spec-path>/progress/session-{NNN}.md` -- individual session content files

## Available Operations

### View Progress Index

Read `<spec-path>/progress/index.yaml` to get the full index with metadata for all sessions. This gives you session numbers, timestamps, task IDs, statuses, and types without loading session content.

### Get Latest Sessions

Read `<spec-path>/progress/index.yaml`, take the last N entries from the `sessions` array (default 2), then Read the corresponding `session-{NNN}.md` files for full content.

### Get Specific Session

Read the session file directly: `<spec-path>/progress/session-{NNN}.md` (zero-padded to 3 digits).

### Get Sessions for a Task

Read `<spec-path>/progress/index.yaml` and filter the `sessions` array for entries where `task_id` matches the given task ID. Then Read the corresponding `.md` files for full content.

### Add New Session

Three-step process:

**Step 1: Determine next session number.** Read `<spec-path>/progress/index.yaml` and use `last_session + 1`.

**Step 2: Write the session `.md` file** using the Write tool at `<spec-path>/progress/session-{NNN}.md` (zero-padded to 3 digits). Follow the template in `.context/praxis/templates/session.md`. The file MUST be written to the spec's progress directory, NOT to `/tmp/` or any temporary location.

**Step 3: Edit `progress/index.yaml`** using the Edit tool to:
1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: [N]
    timestamp: [ISO timestamp]
    task_id: [task-id or "pause"]
    task_title: [task title or empty]
    status: [passed | failed]
    type: [standard | deviation | retry | pause | review-fix]
    file: session-[NNN].md
    lessons_applied: []
```

### Get Summary Stats

Read `<spec-path>/progress/index.yaml` and compute:
- Total sessions (`total_sessions`)
- Counts by status (count `passed` vs `failed` in sessions array)
- Counts by type (count `standard`, `deviation`, `retry`, `pause`)
- Last session info (last entry in sessions array)
- Deviation count (count entries with `type: deviation`)
- Sessions since last pause (count entries after the last `type: pause` entry)

## Data Structure

```
progress/
├── index.yaml        # Lightweight metadata index
├── session-001.md    # Individual session files
├── session-002.md
└── ...
```

The `index.yaml` contains metadata for each session (number, timestamp, task_id, task_title, status, type, filename). Session `.md` files contain the full narrative content.

## Primary Tools

- **Read** - read progress/index.yaml and individual session files
- **Edit** - modify progress/index.yaml when adding sessions
- **Write** - create new session .md files
