# Documentation — far-7-1: Author frameworks/README.md and rewrite .claude/CLAUDE.md

Follow `.claude/templates/documentation/standard.md` verbatim. This task is bounded markdown authoring with no expected deviations — the expected path is `standard.md`, not `deviation.md`.

If the generator handoff at `handoffs/generator-result-*.md` (latest iteration) reports `Deviations: None` (the expected case), stay on `standard.md`.

If the generator handoff reports a substantive deviation, switch autonomously to `.claude/templates/documentation/deviation.md` and record the deviation per that template.

## Task-Specific Context

- **Task ID**: `far-7-1`
- **Task title**: Author frameworks/README.md and rewrite .claude/CLAUDE.md as thin delegating pointer
- **Phase**: 7
- **Spec path**: `.claude/specs/frameworks-and-routes`
- **Diagrams associated**: none. The project plan flagged a `frameworks/praxis/diagrams/routing-chain.md` mermaid diagram as "optional but recommended" for Phase 7; the task scope deliberately defers it (the README's prose is the authoritative routing artefact, and the diagram would be derivative). If a diagram is desired later, surface it via the Phase 7 review or as a follow-on task — not here.
- **Files touched**: `frameworks/README.md` (created), `.claude/CLAUDE.md` (rewritten in place)

## Status Intent

The evaluator emits its verdict as `PASS` / `ITERATE` / `FAIL` (uppercase). Match case-insensitively when reading the handoff.

On a PASS verdict, update `.claude/specs/frameworks-and-routes/tasks/index.yaml`:

- Set `tasks[id=far-7-1].status` to `passed`
- Set the global `next_task` field to `far-7-review`
- Set `current_phase` to 7

On an ITERATE or FAIL verdict, follow the standard template's failure handling — increment `failure_count`, record `last_failure_reason`, do not advance `next_task`.

## Progress Session

Write the session `.md` file to `.claude/specs/frameworks-and-routes/progress/session-NNN.md` (next available session number, zero-padded three digits). NOT `/tmp/`, NOT anywhere else. Per the session template, capture which deliverables were produced, which preservation items were carried across in the CLAUDE.md rewrite, and which acceptance criteria the evaluator's two-pass audit confirmed.

## Commit Message

Use the spec's commit-message convention observed on recent commits: `[far-7-1]: chore - Author frameworks/README.md and rewrite CLAUDE.md as delegating pointer`.
