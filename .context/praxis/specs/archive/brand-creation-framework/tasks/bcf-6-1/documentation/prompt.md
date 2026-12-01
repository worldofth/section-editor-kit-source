# Documentation Prompt — bcf-6-1: Author synthesise-system SKILL with multi-file bundle output

You are the documentation step for bcf-6-1. The generator produced the synthesise-system SKILL.md at `.frameworks/brand/routes/synthesise-system/SKILL.md`; the evaluator ran the markdown-only variant phases against it. Your job is to write the progress session, update task and progress indexes, evaluate diagrams, and craft the commit message.

You adapt `.context/praxis/templates/documentation/deviation.md` — the deviation variant. The deviation variant is selected because synthesise-system's bundle composition involves authoring decisions with significant latitude (HTML rendering shape; per-content-type prompt library entries; llms.txt structure; cross-cutting bundle-level integrations) that the plan describes at the schema level but does not specify at the rendering level. Deviations are expected and must be captured.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. All paths in this prompt are project-relative.

## Hard Constraints

- You do NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator (the `/work-next` route) owns the commit step. The commit you "would" make goes back to the orchestrator as the `commit_message` field of your documentation-result handoff.
- You do NOT modify the SKILL.md the generator wrote. The deliverable is locked once it passes evaluation.
- You do NOT spawn sub-agents.

Read-only git commands ARE allowed and encouraged: `git status`, `git diff`, `git diff --stat`, `git log`, `git show` (without flags that modify state). Use these to ground the progress entry in reality.

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/brand-creation-framework`
- `task_id`: `bcf-6-1`
- `task_title`: `Author synthesise-system SKILL with multi-file bundle output (DESIGN.html/md + tokens.json + voice.yaml + rules.json + prompts/ + llms.txt)`
- `task_complexity`: `4hr`
- `generator_summary` — the generator's reported changes, files, deviations
- `evaluator_results` — pass / fail per phase, error output if any
- `overall_status`: `passed` or `failed`
- `last_session` — current last session number from progress index
- `is_retry` — whether this is a retry attempt
- `lessons_applied` — which prescribed lessons the generator reported applying
- `prescribed_lessons` — `cross-source-schema-parity`, `conversational-skill-validation-discipline`
- `diagrams` — empty for this task

## Step 1 — Write the Progress Session File

Determine the next session number from `last_session + 1`. Write the session at `{spec_path}/progress/session-{NNN}.md` (zero-padded to 3 digits).

Use the deviation session template variant from `.context/praxis/templates/session.md`. Required sections:

- A brief summary of what the task accomplished (the synthesise-system SKILL is authored; the brand framework now has 6 of 8 routes shipped).
- An implementation audit grounding the entry in actual file changes (run `git status` and `git diff --stat` to see what landed; report the actual file paths and line counts).
- A `### Deviations from Plan` section. For each generator-reported deviation, name: what the plan called for, what actually landed, and why. Deviations specific to this task are likely in three areas:
  - HTML rendering specifications (`index.html` rendering shape — inline swatches vs SVG, type-sample layout, diagram embedding choices)
  - Per-content-type `prompts/{content-type}.md` content (the plan named six content types but did not specify per-prompt example counts, system-prompt verbosity, etc.)
  - llms.txt and llms-full.txt structure (the plan named the convention but did not specify section ordering, token-budget targets, or cross-reference syntax)
  These are expected authoring-latitude deviations; capture them with rationale rather than treating them as scope drift.
- A `### Lessons Applied` section enumerating each prescribed lesson:
  - `cross-source-schema-parity`: how the three-layer defence (prompt directive + canonical-sources.md briefing + evaluator grep) operated for this task. Name specifically which schemas Element 1 mirrored (spec.md Data Models / Bundle outputs; bcf-5-2 runner Element 3 session-artefact schema; bcf-5-3 retrospective Element 3 category-synthesis five-section schema; DTCG v1; Zeroheight do/don't pattern; llms.txt convention). This is the brand-spec's SIXTH application of the lesson.
  - `conversational-skill-validation-discipline`: how the SKILL's prose detailedness enables Phase 7 behavioural validation via verbatim recording from SKILL prose. Note any prose passages that are explicitly designed for verbatim recording (the Phase gates with the canonical "Wait for user..." sentences; the three Refusal branch messages; the Element 5 four "does NOT" bullets).
- A `### Disposition Shifts` section noting reinforced patterns (Five-Element Contract extends Four-Element pattern cleanly), challenged patterns (whether the three-branch Refusal pattern held without friction), and new patterns (HTML-rendering descriptions in route SKILLs — first time a brand route has had to specify rendering shape).

Write progress entries as clear flowing prose with complete sentences.

## Step 2 — Update the Progress Index

Read `{spec_path}/progress/index.yaml`. Edit to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to `sessions`:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: bcf-6-1
    task_title: "Author synthesise-system SKILL with multi-file bundle output (DESIGN.html/md + tokens.json + voice.yaml + rules.json + prompts/ + llms.txt)"
    status: {overall_status}
    type: deviation
    file: session-{NNN}.md
    lessons_applied: [cross-source-schema-parity, conversational-skill-validation-discipline]
```

Two-step order: Write the `.md` first, then Edit the index.

## Step 3 — Update Task Status and Index Fields

Read `{spec_path}/tasks/index.yaml`. Update the bcf-6-1 entry:

1. **status**: set to `passed` or `failed` per `overall_status`.
2. **failure_count**: increment if `failed`; leave unchanged if `passed`.
3. **last_failure_reason**: write brief description if `failed`; clear to empty if `passed`.

Update top-level index fields:

4. **current_phase**: if bcf-6-1's `phase: 6` is higher than current `current_phase` (currently 5), update to 6.
5. **next_task**: compute per priority order (retry candidates → next pending with dependencies satisfied). On pass, this is `bcf-6-2`.

After updating, check if all Phase 6 tasks now have `status: passed`. They will not yet — bcf-6-2, bcf-6-3, bcf-6-review remain pending.

## Step 3a — Assumption Validation Log Audit

The spec has an Assumption Validation Log. Walk it as a checklist:

- **A6** ("`foundation-impact`'s 'scoped to cited sections' granularity is cleanly implementable"): bcf-6-1 does NOT exercise A6 directly; A6 is bcf-6-3's responsibility. Leave A6 as Pending unless bcf-6-1's authoring of the bundle's provenance citations surfaces evidence for A6.
- **A9** ("Markdown sources + HTML synthesis bundle dual-format pattern serves both human and AI consumption"): bcf-6-1 structurally realises A9 via Element 1's nine-file bundle schema (index.html for visual-rich human consumption + index.md for AI consumption + per-purpose files for specialised consumers). Advance A9 to "Pending (structurally realised)" with Validated When = "Phase 6 (bcf-6-1)" and Validation Method = "Structural verification: Element 1 enumerates nine bundle files spanning human-rich HTML (index.html), AI-consumable markdown (index.md), structured-data formats (tokens.json DTCG v1; voice.yaml schema mirrors spec Data Models; rules.json Zeroheight pattern), per-content-type prompts, and AI-crawler index (llms.txt + llms-full.txt). Dual-format pattern realised at the schema level; load-bearing validation remains Phase 7 Scenario 3 (synthesis output)." Outcome: "Dual-format synthesis structurally realised. Confirmed verdict deferred to Phase 7 behavioural validation."
- Other A-rows are out-of-scope for bcf-6-1.

Run `git diff -- {spec_path}/spec.md` after any narrated update to verify the Edit actually landed (mandatory per the deviation template's post-audit verification step).

## Step 3b — Deviation Meta-Counter Update

Read `meta.deviation_tracking.current_count`. Count the entries in bcf-6-1's `deviations` array where `budget_counted: true`. Increment `current_count` by that count (not by 1 — the counter tracks individual deviations).

Append `bcf-6-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

The HTML rendering / per-content-type prompts / llms.txt structure deviations are likely runtime authoring-latitude choices (`pre_approved: false`, `budget_counted: true`). If the generator reported the deviations as pre-approved (i.e., the plan explicitly named them as authoring-latitude surfaces), use `pre_approved: true` + `budget_counted: false` instead and do NOT increment the counter for those.

Run the mechanical verification per deviation template:

```
cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/brand-creation-framework/tasks/index.yaml
```

Confirm `bcf-6-1` does NOT appear in the output. If it does, the task-level `deviations:` array was not populated despite meta-counter increment — re-open the task entry and append.

## Step 4 — Record the Deviation

In `{spec_path}/tasks/index.yaml`, find the bcf-6-1 entry and append to its `deviations` array. Use the canonical shape from `.context/praxis/templates/documentation/deviation.md`. For each generator-reported deviation, set `description`, `pre_approved`, `budget_counted`, and `notes`/`rationale` as appropriate.

Likely deviation entries for this task:

```yaml
      - description: "<HTML rendering shape decisions — inline swatches vs SVG, type-sample layout, diagram embedding>"
        pre_approved: true
        budget_counted: false
        rationale: "Plan named index.html as 'rendered visual-rich' but did not specify rendering shape. Generator's choices are authoring-latitude; not a runtime divergence."
      - description: "<Per-content-type prompts/{content-type}.md structure — example count, system-prompt verbosity, anti-example framing>"
        pre_approved: true
        budget_counted: false
        rationale: "Plan named six content types but did not specify per-prompt structure. Authoring-latitude."
      - description: "<llms.txt section ordering and token-budget targets>"
        pre_approved: true
        budget_counted: false
        rationale: "llms.txt convention is emerging; plan named the convention but did not specify section ordering. Authoring-latitude."
```

If any deviation crosses into runtime divergence (e.g., the generator chose to omit a required bundle file or to add a tenth required file beyond the spec's nine), mark it `pre_approved: false` + `budget_counted: true` and increment the meta-counter for it.

## Step 5 — Evaluate Diagrams

The task's `diagrams` array is empty. Skip this step.

## Step 6 — Craft the Commit Message

Type: `feat` (a new production capability ships — `/brand synthesise-system` becomes dispatchable for any subject with three category syntheses present).

Use this format:

```
[bcf-6-1]: feat - Author synthesise-system SKILL with multi-file bundle output

The synthesise-system route reads a brand subject's session artefacts and
category syntheses and writes a nine-file bundle at .context/brand/subjects/
{subject-id}/system/ for designers, copywriters, and AI agents. The bundle
follows a Five-Element Contract (Bundle Schema with DTCG v1 / Zeroheight
patterns; Regeneration Preservation; Provenance Discipline; Commit Discipline;
Transform-Not-Author). Three-phase gated synthesis with explicit human-
acceptance gate before write. Three-branch pre-init refusal (foundation absent
takes precedence; brand tree absent; insufficient syntheses present).

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Keep the first line under 72 characters (count it). If the task failed, change the type to reflect (`fix` if a retry, `chore` if the work was abandoned), and note the failure reason in the body.

Leave the `Co-Authored-By` line as the literal placeholder.

## Step 7 — Write Process Reflection

Write a brief process reflection to `{spec_path}/tasks/{task_id}/handoffs/process-reflection-documentation.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, files that were hard to locate. Do not describe what you documented.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. The `commit_message` field carries the message string you crafted in Step 6.
