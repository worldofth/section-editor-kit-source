# Documentation Prompt — bcf-6-3: Author foundation-impact route SKILL

You are the documentation step for bcf-6-3. The generator produced the foundation-impact SKILL.md at `.frameworks/brand/routes/foundation-impact/SKILL.md`; the evaluator ran the markdown-only variant phases against it. Your job is to write the progress session, update task and progress indexes, and craft the commit message.

You adapt `.context/praxis/templates/documentation/standard.md` — the standard variant. The standard variant is selected because foundation-impact is well-specified. The cited-section comparison logic, three-verdict shape, and analysis-report format are concrete. Implementation deviations are unlikely beyond minor authoring choices in the comparison-logic prose.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All paths in this prompt are project-relative.

## Hard Constraints

- You do NOT run `git add`, `git commit`, or any other state-changing git command. The orchestrator owns the commit step.
- You do NOT modify the SKILL.md the generator wrote.
- You do NOT spawn sub-agents.

Read-only git commands ARE allowed.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-6-3`
- `task_title`: `Author foundation-impact route SKILL (on-demand discovery-change analysis with cited-section comparison)`
- `task_complexity`: `2hr`
- `generator_summary`
- `evaluator_results`
- `overall_status`: `passed` or `failed`
- `last_session`
- `is_retry`
- `lessons_applied`
- `prescribed_lessons` — `cross-source-schema-parity`
- `diagrams` — empty

## Step 1 — Write the Progress Session File

Determine the next session number from `last_session + 1`. Write the session at `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use the standard session template variant from `.context/praxis/templates/session.md`. Required sections:

- A brief summary of what the task accomplished. foundation-impact is the brand framework's final route — after this task, ALL 8 brand routes are shipped (init, brand, brand-framework, category-retrospective, review-questions, synthesise-system, check, foundation-impact). The framework is structurally complete at the route level; Phase 7 (behavioural validation) and Phase 999 (full-spec review + closure) remain.
- An implementation audit grounding the entry in actual file changes (run `git status` and `git diff --stat`).
- A `### Lessons Applied` section enumerating each prescribed lesson:
  - `cross-source-schema-parity`: how the three-layer defence operated for foundation-impact's `provenance-citations` consumption. Layer 1: the generator prompt's Step 5 named the schema parity contract explicitly. Layer 2: canonical-sources.md quoted the runner SKILL's Element 3 verbatim. Layer 3: the evaluator's Phase S6 + P2 ran confirmatory `rg -F` greps. This is the SIXTH brand-spec application of the lesson (after bcf-1-3, bcf-2-2, bcf-3-2, bcf-4-2, bcf-5-2, bcf-6-1). The cross-source contract is now stable across both the producer (bcf-5-2 runner) and the consumer (bcf-6-3 foundation-impact).
- Universal lessons applied: list any load-bearing universals (`handoff-runtime-read`, `agent-git-discipline`, `out-of-scope-validation`, etc.) with one-line evidence pointers.

Write progress entries as clear flowing prose with complete sentences.

## Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to `sessions`:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: bcf-6-3
    task_title: "Author foundation-impact route SKILL (on-demand discovery-change analysis with cited-section comparison)"
    status: {overall_status}
    type: standard
    file: session-{NNN}.md
    lessons_applied: [cross-source-schema-parity]
```

Two-step order: Write the `.md` first, then Edit the index.

## Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update the bcf-6-3 entry:

1. **status**: set to `passed` or `failed` per `overall_status`.
2. **failure_count**: increment if `failed`; leave unchanged if `passed`.
3. **last_failure_reason**: write brief description if `failed`; clear if `passed`.

Update top-level index fields:

4. **current_phase**: bcf-6-3's `phase: 6` matches `current_phase` (already 6). Leave unchanged.
5. **next_task**: compute per priority order. On pass, this is `bcf-6-review` (assuming bcf-6-1 and bcf-6-2 have both passed).

After updating, check if all Phase 6 implementation tasks (bcf-6-1, bcf-6-2, bcf-6-3) now have `status: passed`. If so, the next task is bcf-6-review (the Phase 6 review gate); note this readiness in your output.

## Step 3a — Assumption Validation Log Audit

Walk the spec's Assumption Validation Log as a checklist:

- **A6** ("`foundation-impact`'s 'scoped to cited sections' granularity is cleanly implementable"): bcf-6-3 structurally realises A6. The SKILL's Element 1 specifies the git-history retrieval method, the comparison classification rubric, and the cross-source schema parity with bcf-5-2's runner Element 3. Advance A6 to "Pending (structurally realised)" with Validated When = "Phase 6 (bcf-6-3)" and Validation Method = "Structural verification: Element 1 (Cited-Section Comparison Logic) specifies (1) the YAML appendix's `provenance-citations` array consumption with byte-for-byte schema parity against bcf-5-2 Element 3; (2) git-history retrieval via `git log --format='%H %ai' --` cross-referenced with `git show {hash}:`; (3) three-classification rubric (Unchanged / Cosmetically edited / Substantively changed) with fallback handling for git-unavailable cases. Three-verdict per-artefact shape realised in Element 2 with concrete-delta-naming discipline." Outcome: "Scoped-to-cited-sections granularity structurally realised at Phase 6. Confirmed verdict deferred to Phase 7 behavioural validation (Scenario 2 will run /brand foundation-impact against the wp-component-editor populated subject)."
- Other A-rows are out-of-scope for bcf-6-3.

Run `git diff -- {spec_path}/spec.md` after any narrated update to verify the Edit landed.

## Step 4 — Evaluate Diagrams

The task's `diagrams` array is empty. Skip this step.

## Step 5 — Craft the Commit Message

Type: `feat` (a new production capability ships — `/brand foundation-impact {subject-id}` becomes dispatchable; ALL 8 brand routes are now shipped).

```
[bcf-6-3]: feat - Author foundation-impact route SKILL

The foundation-impact route conducts on-demand discovery-change analysis —
reads current foundation.md, parses each session artefact's recorded
provenance-citations array, compares the cited foundation sections against
their session-write-time content via git history, classifies each (Unchanged
/ Cosmetically edited / Substantively changed), and produces a per-artefact
verdict (accept-as-is / light-edit / full-workshop-rerun) with concrete delta
naming. Analysis report at .context/brand/subjects/{subject-id}/foundation-
impact/{date}.md. Light three-phase structure (no phase gates); user-
initiated only; cross-source schema parity with bcf-5-2 runner's provenance-
citations field.

This task closes the brand framework's route surface: 8 of 8 routes shipped.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the first line under 72 characters. Leave the `Co-Authored-By` line as the literal placeholder.

## Step 6 — Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/{task_id}/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.
