# Documentation Prompt — ftc-7.5-1

You are the documentation step for ftc-7.5-1, an adhoc Phase 7.5 refactor that reclassified `block-padding`, `link`, and `icon` from premium-tier to free-tier via build-profile + feature-flag-group + YAML migration + cross-source-doc synchronisation.

This prompt adapts `templates/documentation/standard.md`. Read that template first for the universal documentation disciplines (DO NOT COMMIT hard constraint, session-file writing, progress-index update, task-status edit, top-level index field updates, git-diff verification of spec.md edits). The sections below specialise the template for this task.

## Working Directory

The literal working directory is `/data/projects/wp-component-editor/`. The spec path is `.context/praxis/specs/field-type-coverage-audit/`.

## DO NOT COMMIT — Hard Constraint

You MUST NOT run `git add`, `git commit`, `git push`, or any state-changing git command. Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git log`, `git show` without flags) are encouraged and necessary for grounding the session entry.

## Step 1 — Write the Progress Session File

Determine the next session number: `last_session + 1` (read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml` for the current `last_session` value).

Write the session `.md` file to:

```
.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md
```

Zero-pad to three digits. Use the standard session template from `.context/praxis/templates/session.md`.

The session must record:
- **Summary**: one or two sentences naming the reclassification, the group-narrowing approach, and the outcome (passed/failed).
- **What was implemented**: the three substantive changes (group split in `feature-flags.ts`, build-profile flips in both YAMLs, YAML re-migration with `git mv`) plus the cross-source synchronisation deliverables (coverage table edits, spec.md data-model table edits, prevention diagram if applicable). Ground in `git diff --stat`.
- **Validation results**: per-validation pass/fail from the evaluator handoff (type-check, lint, test, build, lint-config-field-types, browser scenarios A + B).
- **Lessons applied**: one paragraph per prescribed lesson (six lessons — see Step 3 below for the full list). The generator's handoff is the source of truth; quote or paraphrase its lesson-application narrative.

Write the session as flowing prose with complete sentences. Use markdown for inline file references and headings. Do NOT fragment into bullet lists for narrative content — use bullets only where a table or list is genuinely clearer (e.g., validation results table, lessons applied list).

## Step 2 — Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`, then Edit it:

1. Increment `total_sessions` by 1.
2. Update `last_session` to the new session number.
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO timestamp}
    task_id: ftc-7.5-1
    task_title: "Reclassify block-padding, link, icon as free-tier in build profile and re-migrate YAMLs"
    status: passed | failed
    type: standard
    file: session-{NNN}.md
    lessons_applied: [refactors-replace, cross-source-schema-parity, predecessor-scaffolding-cleanup-at-contract-shift, feature-flag-constants-live-in-two-places, live-user-reproductions-belong-to-agent-browser-not-playwright, discovery-first-scope-expansion-vs-phase-boundary-deferral]
    deviations: <true if any pre_approved or budget_counted deviations were recorded, else false>
```

The lesson IDs must match the task's prescribed lessons array verbatim from `tasks/index.yaml`. Include each lesson the generator reported as applied; if the discovery-first lesson didn't fire (no Deviations), include it anyway as a considered-not-fired marker — the prescribed-lessons array is the source of truth.

Two-step order: write the `.md` file first, then Edit the index.

## Step 3 — Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update the `ftc-7.5-1` entry:

1. **status**: `passed` if the evaluator returned `pass`, else `failed`.
2. **failure_count**: increment by 1 if failed; leave unchanged if passed.
3. **last_failure_reason**: brief description if failed (cite the evaluator's specific failure); empty if passed.

Top-level index fields:

4. **current_phase**: the task's phase is `7.5`. If the current `current_phase` value is lower (e.g., `7`), update to `7.5`. (It should already be `7.5` per the existing index entry.)
5. **next_task**: recompute per the priority order in `standard.md`. After ftc-7.5-1 passes, the next task is `ftc-7.5-review` (the only pending task whose dependency `ftc-7.5-1` is now passed). If ftc-7.5-1 failed, `next_task` stays at `ftc-7.5-1` for retry until `failure_count >= 3`.

## Step 3a — Assumption Validation Log Audit (Skipped)

The spec's Assumption Validation Log (A1–A7) is fully resolved at this point (per ftc-7-review session 015 — all rows are `Confirmed`). This task introduces no new assumptions and does not validate existing ones. Note this in your documentation result handoff under a brief "Assumption Log audit" notes block: "All seven A-rows (A1–A7) confirmed by Phase 7 close; ftc-7.5-1 introduces no new assumptions to validate. Log audit skipped."

## Step 3aa — Spec Data-Model Table Update (Documentation Deliverable)

The spec.md data-model table at lines 136-143 (the "Free/pro YAML topology" subsection: heading at line 136, table at lines 138-141, follow-up prose at line 143) describes the post-Phase-5 distribution. **The generator's Step 3b deliverable updates this table** to reflect the post-Phase-7.5 distribution (block-padding, link, icon moved from Pro row at line 141 to Free row at line 140).

Your job in the documentation step is to **verify the generator's edit landed** via `git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md`. The diff must show concrete row changes in the table. If `git diff` returns no output for spec.md or the diff doesn't touch the data-model table, the generator's Step 3b was incomplete — flag this in your handoff's "Assumption Log audit" notes block (using that surface to capture the spec.md verification outcome) and mark the documentation step as `failed` since the spec is the cross-source canonical authority and an unverified update breaks the parity discipline.

If the diff is present and correct, record the verification outcome in the session under a "Cross-source synchronisation" subsection citing the three artefacts updated: coverage table, spec.md data-model, and (if applicable) prevention diagram.

## Step 3b — Deviation Meta-Counter Update (Conditional)

Read the generator handoff's "Deviations" section. If any deviations have `budget_counted: true`:

1. Count them (call it `n`).
2. Edit `meta.deviation_tracking.current_count` in `tasks/index.yaml` by adding `n` (not 1 — the counter tracks individual deviations).
3. Append `ftc-7.5-1` to `meta.deviation_tracking.tasks_with_deviations` if not already present.

If the generator's `discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson fired with `pre_approved: true, budget_counted: false` deviations, those do NOT increment the counter. Record them in the task's `deviations` array but skip the meta-counter update for those entries.

Pre-approved planner divergences and orchestrator-level out-of-task-scope deviations also skip the meta-counter per the standard template's discipline.

### Mechanical verification — task-level array population

After the meta-level update, run:

```bash
cd /data/projects/wp-component-editor/ && rg '^\s*deviations: \[\]' .context/praxis/specs/field-type-coverage-audit/tasks/index.yaml
```

If `ftc-7.5-1` appears in the output AND you incremented the meta-counter, the task-level `deviations` array was not populated. Re-open the task entry and append the per-deviation items.

## Step 4 — Evaluate Diagrams

The task's `diagrams` array contains:
- `.context/praxis/diagrams/architecture/field-type-coverage.md`
- `.context/praxis/diagrams/architecture/field-type-addition-surface.md`

Both diagrams were updated by the generator's Step 3a and Step 3c. Your job is to assess whether the updates are consistent with the implemented changes:

- **Coverage table**: read the diagram, confirm the three reclassified field types' rows show Tier = `free` and YAML = `free ✅`. If the update is consistent, no action needed (the generator's edit IS the diagram update). If the update is incomplete or wrong, invoke `/mermaid-diagram update-status .context/praxis/diagrams/architecture/field-type-coverage.md outdated "ftc-7.5-1 reclassified block-padding/link/icon; coverage table update incomplete or incorrect"`.

- **Prevention diagram**: read the diagram. If the generator updated it (Step 3c), confirm the update preserves the structural intent. If the generator concluded no update was needed (the diagram is purely structural with no per-field naming), confirm that conclusion holds by reading the diagram yourself. No action if the diagram is correct.

When in doubt, flag as `outdated` rather than silently passing — false positives are better than silent drift.

## Step 5 — Craft the Commit Message

Use the `[task-id]: type - message` format. Commit type per the standard template's selector:

- This task's load-bearing deliverable is a **refactor** (no user-visible feature gain or bug fix; production code is restructured — feature-flag group split + YAML re-migration — without changing user-visible behaviour from the picker's perspective beyond the tier reclassification, which is the refactor's intent).
- Type: `refactor`.

Example commit message:

```
[ftc-7.5-1]: refactor - Reclassify block-padding/link/icon as free-tier

Split the compound-fields feature-flag group into compound-fields-free
(block-padding, link) and compound-fields-premium (address, map, location),
enabled compound-fields-free and advanced-ui in the free build profile,
migrated three YAMLs from the pro plugin back to the free plugin via
git mv, and synchronised the coverage table and spec data-model table
to reflect the post-Phase-7.5 distribution.

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Adjust the body to match the actual changes. Keep the first line under 72 characters. Leave the Co-Authored-By line as the literal placeholder per the standard template.

## Step 6 — Write Process Reflection

Write a brief process reflection to `handoffs/process-reflection-documentation.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction during the documentation step (not the implementation): hard-to-locate files, repeated grep retries, diagram-update friction.

## Output Format

Return your results using the documentation result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Include:

- Session file path.
- Final task status (`passed` | `failed`).
- Top-level index fields updated (current_phase, next_task).
- The commit message.
- Cross-source synchronisation verification outcome (spec.md diff confirmed; coverage table diff confirmed; prevention diagram outcome).
- Any follow-on tasks carried forward (none expected — Phase 8 already depends on ftc-7.5-1 per the existing tasks index).

The `audit_summary` block is `null` — this task's deliverable is a refactor, not a categorised findings document.
