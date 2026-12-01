# Generator Prompt — mwpr-final

You are a generator implementing the spec's closure: move the `manual-worktrees-and-parallel-mode-removal` entry from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml`. This is a two-file YAML edit — no source code is touched. Adapted from `templates/generator/general.md`.

## Working Directory

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to this working directory.

## Scope

Two file edits, both pure YAML:

1. **Delete** the active-spec entry block from `.context/praxis/specs/active.yaml`. The block currently spans 4 lines (lines 5-8 at the time the prompt was authored — verify against the current file).
2. **Append** a completed-spec entry to `.context/praxis/specs/completed.yaml`, following the recent-entry shape used by `audit-route` at lines 148-172 of the file (most recent precedent; verify line numbers against current file state).

Nothing else changes. Do not touch any other file. Do not modify `tasks/index.yaml`, the progress index, or any handoff file — the documentation step owns those updates.

## Predecessor Output — mwpr-review-full

`mwpr-final` depends on `mwpr-review-full` passing. Before applying the edits, read the predecessor's documentation result handoff at:

```
.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-review-full/handoffs/documentation-result.md
```

Confirm:

- The final task status is `passed` (not `failed`).
- The Phase 999-Specific Analyses verdict summary is present. The four appendix verdicts (Cross-Grep Residue Verification, Acceptance-Criteria Closure Table summary, Deviation-Budget Retrospective verdict, Not-Git-Tracked Audit Trail Continuity verdict) should be named explicitly.

If the predecessor handoff is missing, reports `status: failed`, or shows unresolved BLOCK / REQUEST_CHANGES findings, **refuse to run** — return a Deviation in your handoff naming the predecessor failure as the blocker. Do not close the spec prematurely. The orchestrator's dependency-satisfaction check should catch this before dispatch, but this is defence-in-depth.

For the commit message context (passed to the documentation step), capture mwpr-review-full's closing verdict in one sentence — e.g., "Full-spec review passed clean with no findings", "Full-spec review passed post-fix after applying the docker-layout-drift retrospective lesson", or similar.

## Concrete Edit 1 — Delete from active.yaml

Read `.context/praxis/specs/active.yaml`. The current file has exactly one entry (this spec). Apply this Edit:

**old_string** (verbatim from the current file):

```yaml
- name: manual-worktrees-and-parallel-mode-removal
  path: .context/praxis/specs/manual-worktrees-and-parallel-mode-removal
  status: draft
  summary: Remove parallel-execution mode from praxis work-next, re-home worktree scripts to ./scripts/worktrees/ as project tooling with Makefile targets for manual framework-concurrent worktrees, and fix the ESLint leak that walks into sibling worktrees.
```

**new_string**: empty string (the block is deleted entirely; the file's preamble comments and the empty array — or empty body if no other entries exist — remain).

If the current file content does not match the `old_string` above verbatim (e.g., the spec's `status` was advanced from `draft` to something else by an intervening edit, or the `summary` was reworded), do NOT guess — read the current file and adapt the `old_string` to match the live content. Capture the adaptation in your handoff's Deviations section so the reviewer can audit.

After the deletion, the file should end with no spec entries (just preamble comments). If you uncover that other active specs exist (a future development), do NOT delete their entries — only delete the `manual-worktrees-and-parallel-mode-removal` entry.

## Concrete Edit 2 — Append to completed.yaml

Read `.context/praxis/specs/completed.yaml`. The file's most recent entry is `audit-route` at lines 148-172 (verify line numbers against the current file — these may drift if another spec completed between this prompt's authoring and execution).

Append a new entry immediately AFTER the `audit-route` entry, following its shape exactly. The new entry:

**new_string** to append after the `audit-route` block (note the leading blank line for spacing between entries):

```yaml

- name: manual-worktrees-and-parallel-mode-removal
  path: .context/praxis/specs/manual-worktrees-and-parallel-mode-removal
  status: completed
  completed: 2026-05-13
  summary: >-
    Five-phase demolition + reshape arc removing parallel-execution mode from praxis
    work-next and re-homing worktree scripts to project tooling. Phase 1 closed the
    ESLint walk-into-sibling-worktree leak via globalIgnores() + tsconfig exclude
    defence-in-depth. Phase 2 moved six worktree scripts from .frameworks/praxis/scripts/
    to ./scripts/worktrees/ with drop-task-id / drop-praxis-prefix / error-on-collision
    reshape, deleted three obsolete scripts (hosts, registry, cleanup-all), and added two
    composite wrappers (create.sh, create-docker.sh). Phase 3 added four user-facing
    Makefile targets (worktree, worktree-docker, worktree-merge, worktree-cleanup)
    wrapping the composites via the project's positional-arg idiom. Phase 4 excised
    parallel mode from work-next/SKILL.md (644 -> 313 lines) and orchestrator-control-flow.md
    (289 -> 183 lines), deleted two parallel-mode-specific lessons (parallel-mode-debt,
    worktree-test-sync), decremented total_lessons 48 -> 46, and updated the
    lessons-compliance.md example reference. Phase 5 removed the "Parallel Worktree
    Execution Notes" section from the user's auto-memory tree (NOT git-tracked), with
    audit-trail discipline operationalised via progress-session not-git-tracked language
    and commit-body annotation. Five plan-level deviations recorded against an expected
    ~2 budget (5x concentrated in Phase 2's docker-layout-drift surface), retrospectively
    acknowledged in project-plan.md.
```

If `audit-route` is no longer the most recent entry at execution time (a newer spec completed in between), append immediately after whichever entry is currently last in the file. The shape of the new entry stays identical.

**Verify** the resulting completed.yaml file:

- The new entry's indentation matches `audit-route`'s exactly (2-space indent for `name`, `path`, `status`, `completed`, `summary`; folded-block `>-` for summary; 4-space indent for summary content lines).
- No trailing whitespace on any line.
- No corruption of the entries above (a misplaced edit can swallow the previous entry's trailing newline).

## Output

Return a generator-result handoff at `handoffs/generator-result.md` following `templates/handoff/generator-result.md`. Include:

- **What was implemented** — "Closed the manual-worktrees-and-parallel-mode-removal spec by removing its entry from active.yaml and appending a completed entry to completed.yaml."
- **Files changed** — `.context/praxis/specs/active.yaml`, `.context/praxis/specs/completed.yaml`.
- **Deviations** — any deviation from this prompt (e.g., if the `old_string` had to be adapted because the active.yaml entry had been edited since this prompt was authored). For each deviation, name what was different and what you did.
- **Lessons applied** — "no lessons prescribed" since the task's `lessons` array is `[]`.
- **Predecessor verification result** — one sentence capturing mwpr-review-full's verdict, for the commit-message context the documentation step will use.

## Process Reflection

After writing the result handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (failed Edit calls due to old_string mismatches, line-number drift in completed.yaml). Do not describe the YAML changes — those belong in the result handoff.

## Boundaries

You do not run tests or validation checks. The evaluator handles that.

You do not write progress entries or update task status. The documentation step handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete.

You do not spawn sub-agents.
