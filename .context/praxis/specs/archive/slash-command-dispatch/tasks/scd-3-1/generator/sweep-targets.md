# Sweep Targets (Current Hit Counts at Task-Creation Time)

The files in scope for scd-3-1 are the praxis docs and diagrams files. The route SKILL.md files are NOT in scope for this task — they belong to scd-3-2.

## In Scope

| File | Hits at task-creation |
|------|----------------------|
| `.frameworks/praxis/docs/getting-started.md` | 11 |
| `.frameworks/praxis/docs/skills-reference.md` | 19 |
| `.frameworks/praxis/docs/troubleshooting.md` | 32 |
| `.frameworks/praxis/docs/philosophy-guide.md` | 2 |
| `.frameworks/praxis/diagrams/orchestrator-control-flow.md` | 1 |

**Total: 65 backtick-anchored bare-form references** (counted via `rg -c '`/(create-spec\|create-plan\|create-tasks\|create-next-task\|work-next\|run-e2e\|audit\|manage-tasks\|manage-progress\|review-progress\|compact-lessons\|pause\|review-spec\|generate-diagram\|mermaid-diagram\|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/`).

The plan's "41 stale references" figure was based on a research sample at planning time and is now stale. The 65-hit count above is the verified baseline. Drift between this snapshot and execution time is acceptable as long as the post-sweep grep returns zero.

## Out of Scope

These files are explicitly NOT in scope for scd-3-1:

- `.frameworks/praxis/routes/<route>/SKILL.md` files — owned by scd-3-2
- `.frameworks/discovery/**` — owned by scd-3-3
- `.context/praxis/lessons/**` — the new dispatch-vs-execution lesson is authored by scd-3-2
- `.claude/skills/praxis.md` and `.claude/skills/discovery.md` — authored by Phase 1
- `.frameworks/README.md`, `.claude/CLAUDE.md`, `routes.md` files — rewritten in Phase 2

Do not edit any out-of-scope file. If a bare-form reference appears in an out-of-scope file, note it as an observation in the Deviations section of the handoff so the relevant downstream task can pick it up.

## Verification Grep

After the sweep is complete, the following grep must return zero hits across the in-scope files:

```
cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/
```

The corresponding namespaced-form grep should return the expected post-rewrite count (matching the in-scope hit total above, modulo any non-mechanical resolutions of confounders like `/review`):

```
cd /data/projects/wp-component-editor/ && rg -c '`/praxis (create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/
```

The evaluator will re-run both greps as its sweep-verification phase.
