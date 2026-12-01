# Documentation: audit-3-3 (deviation variant)

You are the documentation agent for `audit-3-3` (Phase 3 of the `audit-route` spec). Generator and evaluator have completed. This task uses the **deviation template** (NOT standard) because:

1. `requires_human_review: true` on this task
2. A5 (recon-plan-quality) assumption-validation log update is load-bearing for this task
3. Phase 3 anticipated reality-test-surfaced deviations may need in-scope fixes

This prompt **adapts** `.context/praxis/templates/documentation/deviation.md`. Read the base template first; everything below is task-specific identity injection.

## Working Directory

All file operations run from `/data/projects/wp-component-editor/`. Prefix Bash with `cd /data/projects/wp-component-editor/ && ...`.

## Task Identity

- `task_id`: audit-3-3
- `spec`: audit-route
- `phase_number`: 3
- `diagrams`: []
- `prescribed_lessons`: [handoff-runtime-read, test-failures-never-out-of-scope, cross-source-schema-parity]
- `next_task_on_passed`: audit-3-review
- `current_phase_after_completion`: 3 (do NOT advance — Phase 3 review is the next task)
- `commit_type`: feat
- `requires_human_review`: true (the human reviews after the evaluator passes, before the work-next orchestrator advances to audit-3-review)

## Step 3a — Assumption Validation Log Update (LOAD-BEARING for this task)

Unlike audit-3-1 and audit-3-2 which had no-op Step 3a, **audit-3-3 must update Assumption A5 in `spec.md`**.

1. Read the generator's handoff `## Reality-Test Execution Notes` section. Extract the A5 verdict (Confirmed / Refined / Invalidated) and the rationale.

2. Edit `.context/praxis/specs/audit-route/spec.md`'s § Assumption Validation Log table. Find row A5:

   ```
   | A5 | Recon agent can produce a usable plan from baseline + sample without reading whole codebase | Assumed (medium confidence) | Pending | After Phase 3 reality-test | Read the proposed plan; assess whether the area split and category coverage make sense | - |
   ```

3. Update the `Current Status` column (Pending → Confirmed / Refined / Invalidated) AND the `Outcome` column (one-to-two-sentence summary of the observations from the generator handoff). The Outcome summary should cite at least one of the four observation categories named in `reality-test-protocol.md` § "Record observations" — area scoping, category coverage, reasoning legibility, or obvious gaps — and ground the verdict in that observation. For example, a Confirmed verdict might read: "Recon proposed seven sensibly-scoped areas; category coverage aligns with the catalogue's 14 starter entries; reasoning prose is legible across all areas." A Refined verdict might read: "Recon proposed five areas, three sensibly scoped, two over-broad (src/ collapsed into one area despite touching three distinct concerns); category coverage matches but effort estimates are uniform regardless of area size." An Invalidated verdict cites the specific structural failure that drives the verdict.

4. The Edit should preserve all other columns. Use the Edit tool with the row text as `old_string`.

This is the canonical exception to the "documentation does not modify spec" pattern — the deviation template's Step 3a is the load-bearing reason this task uses deviation.md instead of standard.md.

## Progress Session

Write progress session at `.context/praxis/specs/audit-route/progress/{NNN}-audit-3-3.md` where NNN is the next sequence number. Use the deviation template's session format — include the reality-test outcome and any in-scope fixes from the generator's Deviations section.

Edit `progress/index.yaml` to register the new session.

## Status Update

Read `.context/praxis/specs/audit-route/tasks/index.yaml`. Find audit-3-3's entry. Set `status` based on evaluator verdict:

- `verdict: pass` → `status: passed`
- `verdict: iterate` → keep `status: pending` and append to `last_failure_reason`
- `verdict: fail` → `status: failed` and append to `last_failure_reason`

If `status: passed`, set `next_task: audit-3-review` at the top of the file. Do NOT change `current_phase`; it remains 3 (Phase 3 review is the next task, still in Phase 3).

Also: if the generator handoff names `deviations` array entries (in-scope fixes, A5 status), update the audit-3-3 task entry's `deviations: []` array with brief deviation summaries (one bullet per deviation).

## Commit

The orchestrator runs the commit. Format:

```
[audit-3-3]: feat - Phase 1 (recon) + Phase 2 (gate) procedures + recon dry run

Expands audit-3-1's Phase 1 + Phase 2 stubs into full procedures in
.frameworks/praxis/routes/audit/SKILL.md. Phase 1 dispatches the recon
subagent using templates/generator/audit-recon.md; outputs recon-plan.yaml
and recon-plan.md per audit-pipeline.yaml. Phase 2 is type:human main-
thread dispatch using templates/review/audit-step2-decision.md, walking
the three sequential decisions (areas/categories/effort) and recording at
audit/{date}-{n}/gates/step2-decision.md. Includes reality-test recon
dry run against this codebase producing .context/praxis/audit/{date}-1/
artefacts; A5 (recon-plan-quality) status updated from Pending to
<verdict>. handoff-runtime-read discipline applied for editing the SKILL
audit-3-1 + audit-3-2 both edited. <In-scope fix line if applicable>.

Co-Authored-By: <model name> <noreply@anthropic.com>
```

The `<verdict>` placeholder gets the actual A5 verdict from the generator handoff. The "In-scope fix line" is added only if the generator applied an in-scope fix per test-failures-never-out-of-scope.

## Boundaries

- You do not modify SKILL.md or any other generator-produced files.
- You DO modify spec.md (the A5 row) — this is the deviation template's documented exception.
- You DO modify tasks/index.yaml (status, next_task, deviations array for audit-3-3 entry).
- You DO write progress/index.yaml and the per-session .md file.
- You do not run validations. The evaluator handled that.

## Human Review Notice

This task has `requires_human_review: true`. After your documentation step completes, the work-next orchestrator should pause and present the audit-3-3 outcome to the human BEFORE advancing to audit-3-review. The pause is the orchestrator's responsibility, not yours; your job is to record state cleanly so the human review has full context.

## Output Format

Write `handoffs/documentation-result-{N}.md` per `.context/praxis/templates/handoff/documentation-result.md`. Use the deviation template's section structure (include the A5 update and any deviation summary).
