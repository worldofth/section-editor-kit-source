# Documentation Prompt — bcf-6-2: Author check ad-hoc route SKILL

You are the documentation step for bcf-6-2. The generator produced the check SKILL.md at `.frameworks/brand/routes/check/SKILL.md`; the evaluator ran the markdown-only variant phases against it. Your job is to write the progress session, update task and progress indexes, and craft the commit message.

You adapt `.context/praxis/templates/documentation/standard.md` — the standard variant. The standard variant is selected because check is a well-specified route with minimal authoring latitude. The contract is clear: three-outcome assessment shape; lazy relevant-framework loading; optional artefact; commit-when-produced. Implementation deviations are unlikely beyond minor authoring choices.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All paths in this prompt are project-relative.

## Hard Constraints

- You do NOT run `git add`, `git commit`, `git push`, or any other state-changing git command. The orchestrator owns the commit step.
- You do NOT modify the SKILL.md the generator wrote.
- You do NOT spawn sub-agents.

Read-only git commands ARE allowed.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-6-2`
- `task_title`: `Author check ad-hoc route SKILL (idea-vs-brand conversational test)`
- `task_complexity`: `1hr`
- `generator_summary`
- `evaluator_results`
- `overall_status`: `passed` or `failed`
- `last_session`
- `is_retry`
- `lessons_applied`
- `prescribed_lessons` — `conversational-vs-autonomous`
- `diagrams` — empty

## Step 1 — Write the Progress Session File

Determine the next session number from `last_session + 1`. Write the session at `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use the standard session template variant from `.context/praxis/templates/session.md`. Required sections:

- A brief summary of what the task accomplished. Check is the brand framework's lightweight ad-hoc route — 7 of 8 routes shipped after this task (init, brand, brand-framework, category-retrospective, review-questions, synthesise-system, check).
- An implementation audit grounding the entry in actual file changes (run `git status` and `git diff --stat`).
- A `### Lessons Applied` section enumerating each prescribed lesson:
  - `conversational-vs-autonomous`: how the SKILL operationalises single-voice main-thread conversational facilitation with no sub-agents. Name the specific prose passages — Philosophy section's "single-voice main-thread" framing; Boundaries section's "no sub-agents" statement; the Conversational Evaluation Flow section's prose-rhythm (NOT phase-gated; ceremony would break the lightweight purpose).
- Universal lessons applied (per audit-trail discipline): list any that loaded via the harness and were load-bearing (e.g., `handoff-runtime-read`, `test-failures-never-out-of-scope`, `agent-git-discipline`, `out-of-scope-validation`, `fix-all-errors`) with one-line evidence pointers. The cost of over-citation is zero; under-citation is a Low-severity review finding.

Write progress entries as clear flowing prose with complete sentences.

## Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to `sessions`:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: bcf-6-2
    task_title: "Author check ad-hoc route SKILL (idea-vs-brand conversational test)"
    status: {overall_status}
    type: standard
    file: session-{NNN}.md
    lessons_applied: [conversational-vs-autonomous]
```

Two-step order: Write the `.md` first, then Edit the index.

## Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update the bcf-6-2 entry:

1. **status**: set to `passed` or `failed` per `overall_status`.
2. **failure_count**: increment if `failed`; leave unchanged if `passed`.
3. **last_failure_reason**: write brief description if `failed`; clear if `passed`.

Update top-level index fields:

4. **current_phase**: bcf-6-2's `phase: 6` matches `current_phase` (already 6). Leave unchanged.
5. **next_task**: compute per priority order. On pass, this is `bcf-6-3`.

After updating, check if all Phase 6 tasks now have `status: passed`. They will not yet — bcf-6-3, bcf-6-review remain.

## Step 3a — Assumption Validation Log Audit

Walk the spec's Assumption Validation Log as a checklist:

- **A7** ("`check` route as single-shot conversational with optional note artefact is the right shape"): bcf-6-2 structurally realises A7. The SKILL declares the lightweight no-phase-gates discipline, the three-outcome shape, the optional artefact, and the commit-when-produced discipline. Advance A7 to "Pending (structurally realised)" with Validated When = "Phase 6 (bcf-6-2)" and Validation Method = "Structural verification: Conversational Evaluation Flow section is prose with three sub-sections (idea presentation, short evaluation conversation, three-outcome verdict + optional artefact prompt); zero phase-gated H3 sub-sections; zero 'Wait for user to explicitly approve moving forward' gates; the three outcomes (Aligned / Adjustable / Misaligned) named verbatim with the Misaligned recovery path in prose body. Optional-artefact + commit-when-produced realised via Element 3." Outcome: "Single-shot conversational shape structurally realised. Confirmed verdict deferred to Phase 7 behavioural validation (Scenario 2 will run /brand check against a populated subject)."
- Other A-rows are out-of-scope for bcf-6-2.

Run `git diff -- {spec_path}/spec.md` after any narrated update to verify the Edit landed.

## Step 4 — Evaluate Diagrams

The task's `diagrams` array is empty. Skip this step.

## Step 5 — Craft the Commit Message

Type: `feat` (a new production capability ships — `/brand check {subject-id} {idea}` becomes dispatchable).

```
[bcf-6-2]: feat - Author check ad-hoc route SKILL

The check route conducts a short conversational evaluation of one idea
against a subject's brand work — a three-outcome verdict (Aligned /
Adjustable / Misaligned with Misaligned routing back to /brand
brand-framework) with optional note artefact at .context/brand/subjects/
{subject-id}/check/{date}-{slug}.md. Lightweight no-phase-gates discipline;
lazy relevant-framework loading (≤ 4 framework artefacts; user-asks-when-
uncertain branch); user-initiated only (brand orchestrator does not surface
it as a default suggestion); commit-when-produced (no artefact = no commit).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the first line under 72 characters. Leave the `Co-Authored-By` line as the literal placeholder.

## Step 6 — Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/{task_id}/handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`.
