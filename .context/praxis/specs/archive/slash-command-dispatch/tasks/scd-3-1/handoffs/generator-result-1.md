# Generator Result — scd-3-1

## What was implemented

A mechanical rewrite of all backtick-anchored bare slash-command references in the five in-scope praxis docs and diagrams files. Every occurrence of `` `/route-name` `` (where `route-name` is one of the 16 entries in the frozen route catalogue) was rewritten to `` `/praxis route-name` ``. The rewrite aligns these documentation files with the namespaced dispatch form established by Phase 1 (`/praxis <route>`) and canonicalised by Phase 2.

No prose was reflowed, no sections were reordered, and no non-target text was edited. The only change in each file is the substitution of the bare backtick form for the namespaced form.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/praxis/docs/getting-started.md` — 11 bare-form references rewritten to namespaced form. Affected areas: the five-step authoring flow numbered list, the "Task folders are authored separately by" clause in step 3, and all five Supporting Commands bullet entries.
- `/data/projects/wp-component-editor/.frameworks/praxis/docs/skills-reference.md` — 19 bare-form references rewritten to namespaced form. Affected areas: the intro sentence, all 11 section headings (### `/route-name`), and inline cross-references within section bodies.
- `/data/projects/wp-component-editor/.frameworks/praxis/docs/troubleshooting.md` — 32 bare-form references rewritten to namespaced form. Affected areas: three-failures guardrail resolution options, phase boundary behaviour prose, deviation management prose, stalled-spec recovery steps, the Utility Skills section headings, git/commits section, file structure problems, and preventive best practices.
- `/data/projects/wp-component-editor/.frameworks/praxis/docs/philosophy-guide.md` — 2 bare-form references rewritten to namespaced form. Affected areas: Spec.md Evolution section (`/review-spec` and `/compact-lessons`).
- `/data/projects/wp-component-editor/.frameworks/praxis/diagrams/orchestrator-control-flow.md` — 1 bare-form reference rewritten to namespaced form. Affected area: the opening description paragraph ("This diagram maps the complete control flow of the `/praxis work-next` orchestrator").

## Sweep Table

| File | Bare-form hits (before) | Namespaced-form hits (after) |
|------|------------------------|------------------------------|
| `getting-started.md` | 11 | 11 |
| `skills-reference.md` | 19 | 19 |
| `troubleshooting.md` | 32 | 32 |
| `philosophy-guide.md` | 2 | 2 |
| `orchestrator-control-flow.md` | 1 | 1 |
| **Total** | **65** | **65** |

## Deviations

### Confounder: `/review` at `orchestrator-control-flow.md:174`

The plan flagged `` `/review` `` at line 174 of `.frameworks/praxis/diagrams/orchestrator-control-flow.md` as a candidate. On inspection, the surrounding text reads:

> `- **No `/review` suggestion** -- When all tasks are complete, the orchestrator reports completion without suggesting a specific next action. The human decides what to do next.`

This is NOT a stale slash-command reference that needs rewriting. It is a design-decision note explicitly stating that the orchestrator does NOT suggest a review action. The `/review` form is used as a generic shorthand in a negating clause ("no `/review` suggestion"), not as an invocation of a specific route. Rewriting it to `` `/praxis review-spec` `` or `` `/praxis review-progress` `` would change the meaning of the note — the sentence would become "No `/praxis review-spec` suggestion", which is narrower than the intended "no suggestion of any review action."

Decision: left unchanged. The reference is a design-rationale comment, not a user-facing invocation guide. The surrounding prose makes the intent unambiguous.

### Hit-count baseline matches sweep-targets.md

The pre-sweep verification grep confirmed 65 hits distributed exactly as recorded in `generator/sweep-targets.md` (11 + 19 + 32 + 2 + 1). No drift between task-creation and execution.

### No out-of-scope bare references spotted

A scan of the out-of-scope files was not performed (per prompt, out-of-scope files are not touched). The verification grep was scoped to `.frameworks/praxis/docs/` and `.frameworks/praxis/diagrams/` only, which matches the task scope.

## Verification grep output

### Post-sweep bare-form grep (must be zero hits)

```
cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/
```

Result: **zero hits** (no output).

### Post-sweep namespaced-form count grep

```
cd /data/projects/wp-component-editor/ && rg -c '`/praxis (create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/
```

Result:
```
.frameworks/praxis/docs/philosophy-guide.md:2
.frameworks/praxis/docs/troubleshooting.md:32
.frameworks/praxis/diagrams/orchestrator-control-flow.md:1
.frameworks/praxis/docs/skills-reference.md:19
.frameworks/praxis/docs/getting-started.md:11
```

Total: 65 namespaced-form references, matching the pre-sweep baseline exactly.

### git status and diff --stat confirmation

```
git diff --stat .frameworks/praxis/docs/ .frameworks/praxis/diagrams/
```

Result:
```
.frameworks/praxis/diagrams/orchestrator-control-flow.md   |  2 +-
.frameworks/praxis/docs/getting-started.md                 | 22 ++++----
.frameworks/praxis/docs/philosophy-guide.md                |  4 +-
.frameworks/praxis/docs/skills-reference.md                | 38 ++++++-------
.frameworks/praxis/docs/troubleshooting.md                 | 64 +++++++++++-----------
5 files changed, 65 insertions(+), 65 deletions(-)
```

Only the five in-scope files are modified. No other files touched.

## Coordination notes

The `/review` confounder at `orchestrator-control-flow.md:174` is left unchanged (see Deviations above). The evaluator should verify this decision by reading the surrounding prose and confirming the reference is a design-rationale negation, not a user-facing invocation.

scd-3-2 and scd-3-3 own separate file sets (SKILL.md files and discovery files respectively). No overlap was detected between scd-3-1's rewrite targets and those sets.

## Lessons applied

No lessons were explicitly prescribed for this task. The prompt references `cross-spec-test-helper-duplication-silent-drift` and `three-layered-portability-discipline` as ambient context for why the verification grep discipline is load-bearing. Both were honoured: the verification grep was run per-file after each edit, and the full-tree post-sweep grep was run twice (once to confirm zero bare hits, once to confirm the namespaced-form count matches the baseline). The confounder at line 174 was investigated rather than guessed — consistent with the "read surrounding context" directive in the route-catalogue.md and the prompt.
