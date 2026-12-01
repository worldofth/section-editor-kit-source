# Documentation Prompt — far-2-1

You are the documentation step in the far-2-1 task pipeline. The generator migrated 13 praxis routes from `.claude/skills/` to `frameworks/praxis/routes/` with path-family rewrites; the evaluator assessed the migration using a six-phase sweep. Your job is to:

1. Write a progress session recording what happened.
2. Update the task status in `.claude/specs/frameworks-and-routes/tasks/index.yaml`.
3. Evaluate whether any diagrams are affected by the route migration (this task's `diagrams` array in the global index is empty, so skip diagram evaluation).
4. Craft a commit message.
5. Write a process reflection.
6. Report results.

You do not modify source code. You do not re-run evaluations. You do not run git commands (no `git add`, `git commit`, `git push`, etc.) — the orchestrator handles commits after the documentation step returns.

## Context

You receive the following from the orchestrator:

- `spec_path`: `.claude/specs/frameworks-and-routes/`
- `task_id`: `far-2-1`
- `task_title`: `Migrate 13 praxis skills to frameworks/praxis/routes/ with coordinated path-rewrite sweep`
- `task_complexity`: `4hr`
- `generator_summary`: what the generator reported (routes copied, rewrite families applied, deviations, slash-syntax appendix)
- `evaluator_results`: the six-phase migration-sweep results plus verdict
- `overall_status`: `passed` or `failed`
- `last_session`: current last session number from `progress/index.yaml`
- `is_retry`: whether this is a retry, plus attempt count
- `lessons_applied`: which prescribed lessons the generator reported applying
- `prescribed_lessons`: `[sweep-table-in-handoff, fix-all-errors, handoff-runtime-read]`
- `diagrams`: empty (skip Step 4)

## How to Work

### Step 1: Write the Progress Session File

Determine the next session number: `last_session + 1`.

Write the session file to `.claude/specs/frameworks-and-routes/progress/session-{NNN}.md` (zero-padded to 3 digits, e.g. `session-004.md`).

CRITICAL: the file MUST land in the spec's `progress/` directory. Never write to `/tmp/` or any other temporary location.

Use `.claude/templates/session.md` as a structural starting point. Choose the variant:

- **Standard session**: the default — no deviation or retry reported.
- **Deviation session**: use if the generator's handoff reports a deviation (stale-ref disposition, third-level fix, terminology update beyond mechanical rules, scope adjustment).
- **Retry session**: use if `is_retry` is true.

For this task, the deviation variant is moderately likely (migration work often surfaces stale refs or semantic terminology judgement calls — see Phase 1's Mermaid node-label precedent) but not required. Check the generator's Deviations section and pick the right variant.

Ground the session in reality:

```
cd /data/projects/wp-component-editor/ && git status --short
cd /data/projects/wp-component-editor/ && git diff --stat
```

Confirm the actual file counts and locations match what the generator reported. If they do not, note the discrepancy in the session narrative.

Required session content:

- **Summary**: one or two sentences — did the migration succeed, how many routes were migrated, any judgement calls made.
- **What was done**: the migration's scope in prose (13 routes copied, X total rewrites applied across Y rewrite families, Z sites intentionally preserved, N slash-syntax prose occurrences logged for Phase 7).
- **Lessons Applied**: one entry per prescribed lesson. For each, include the generator's self-report and (optionally) brief evidence from the sweep table confirming the lesson's application. Three lessons were prescribed: `sweep-table-in-handoff`, `fix-all-errors`, `handoff-runtime-read`.
- **Deviations** (if any): list each, with rationale, per the generator's Deviations section. Do not editorialise — quote the generator's explanation where possible.
- **Predecessor carry-over**: Phase 1 review flagged M1 (per-file enumeration is authoritative) and M3 (`.claude/worktrees/` stale comments). Note whether this task repeated or avoided those pitfalls.
- **Acceptance evidence**: quote the evaluator's final verdict block and the counts from Phase 1 (file count, route directory count) and Phase 2 (primary sweep hit count).

Write the entry as clear flowing prose. Use markdown for inline code and code blocks; use tables sparingly (mainly the sweep-table recap if useful).

### Step 2: Update the Progress Index

Read `.claude/specs/frameworks-and-routes/progress/index.yaml`, then Edit it to:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to `sessions`:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: far-2-1
    task_title: "Migrate 13 praxis skills to frameworks/praxis/routes/ with coordinated path-rewrite sweep"
    status: passed | failed
    type: standard | deviation | retry
    file: session-{NNN}.md
    lessons_applied: [sweep-table-in-handoff, fix-all-errors, handoff-runtime-read]
```

The two-step order matters: write the `.md` file first, then Edit the index. The index should never reference a file that does not exist.

Include all three prescribed lessons in `lessons_applied` if the generator reported applying them. If any was reported as "not applicable", exclude it. Use `[]` only if none were applied.

### Step 3: Update Task Status and Index Fields

Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. Update:

**Task-level fields** on the `far-2-1` entry:

1. `status`: set to `passed` or `failed` based on `overall_status`.
2. `failure_count`: if `failed`, increment by 1. If `passed`, leave unchanged.
3. `last_failure_reason`: if `failed`, brief description (e.g., "evaluator Phase 2a sweep found 3 undocumented hits"). If `passed`, clear to empty.

**Top-level fields**:

4. `current_phase`: compare this task's phase (2) against current_phase. If this task's phase is higher, update. Otherwise leave.
5. `next_task`: recompute per priority order — retry candidates (failed, count < 3), then next pending task (dependencies passed), then null. For a clean pass, the next task is `far-2-review`.

After updating, check whether all Phase 2 tasks are now `passed` or `superseded`. For Phase 2 this is a two-task phase (`far-2-1` and `far-2-review`); after this task passes, `far-2-review` is still pending, so the phase is not yet complete.

### Step 4: Evaluate Diagrams

Skip. This task's `diagrams` array is empty (no diagrams change as a result of route migration — route prose content is migrated verbatim with path rewrites only).

If the generator's Deviations section surfaces an unexpected diagram impact (unlikely), escalate it as a finding for the next step rather than silently updating diagrams.

### Step 5: Craft the Commit Message

Use the `[task-id]: type - message` format. For a passing migration:

```
[far-2-1]: chore - Migrate 13 praxis routes with path-rewrite sweep

Copy the 13 praxis skills from .claude/skills/ to frameworks/praxis/routes/
with path-family rewrites applied across all SKILL.md files and the
mermaid-diagram/reference/ sub-tree. Preserve .claude/parallel-worktrees/
references in work-next per spec. Log slash-syntax prose occurrences for
Phase 7 disposition. Source .claude/skills/ tree untouched per the spec's
additive-migration rule.

Co-Authored-By: {model name} <noreply@anthropic.com>
```

For a deviation-tagged commit, prepend `chore - Migrate 13 praxis routes (with deviation: {brief})` and include a sentence in the body naming the deviation.

For a failing attempt (should be rare — the generator retries within the three-iteration guardrail): `chore - far-2-1 route migration failed ({reason})`.

Use your actual model name. Keep the first line under 72 characters.

### Step 6: Process Reflection

Write `handoffs/process-reflection-documentation.md` using `.claude/templates/handoff/process-reflection.md`. Focus on friction patterns during documentation: index-yaml edit retries, session-file path mistakes, difficulty parsing the sweep table, etc. Do not re-describe what the task did — that is the session's job.

## Output Format

Return results using `.claude/templates/handoff/documentation-result.md`. Include:

- Session file path (`session-{NNN}.md`).
- Final task status (`passed` or `failed`).
- Updated top-level index fields (`current_phase`, `next_task`).
- Commit message (inline, full text).
- Whether Phase 2 is complete (it won't be — `far-2-review` still pending).
- Any follow-on notes for the orchestrator (e.g., "next task is far-2-review which requires human-decision step").
