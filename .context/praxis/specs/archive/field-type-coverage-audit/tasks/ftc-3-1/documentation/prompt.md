# Documentation — ftc-3-1: Author FieldTypeConfig type + extend schema pipeline + wire lint:config:field-types

You are the documentation step closing out ftc-3-1. The generator step has completed (or failed); the evaluator's verdict and any iteration handoffs are available. Your job is to record what happened, update bookkeeping, evaluate diagrams (n/a for this task), craft a commit message, and write a process reflection.

This documentation step adapts `.context/praxis/templates/documentation/standard.md`. The general guidance on writing the progress session as flowing prose, the two-step write-file-then-edit-index pattern, and the DO-NOT-COMMIT hard constraint applies in full.

## DO NOT COMMIT — Hard Constraint Reminder

You MUST NOT run `git add`, `git commit`, `git push`, `git reset`, `git rebase`, or any other state-changing git command. The orchestrator owns the commit step; you only craft the commit-message string and return it in your handoff's `commit_message` field. Read-only git commands (`git status`, `git diff`, `git diff --stat`, `git log`) are encouraged for grounding the progress entry in reality.

## Working Directory

```
/data/projects/wp-component-editor/
```

## Task Configuration

- **Spec path**: `.context/praxis/specs/field-type-coverage-audit`
- **Task ID**: `ftc-3-1`
- **Task title**: `Author FieldTypeConfig type + extend schema pipeline + wire lint:config:field-types`
- **Phase**: 3
- **Task complexity**: 2hr
- **Diagrams array**: `[]` (empty — skip Step 4)
- **Prescribed lessons** (from `tasks/index.yaml`): `schema-generation-invariant`, `cross-source-schema-parity`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`

## Step 1 — Write the Progress Session File

Determine the next session number: `last_session + 1` (read from `progress/index.yaml`).

Write the session file to:
```
.context/praxis/specs/field-type-coverage-audit/progress/session-{NNN}.md
```

where `{NNN}` is zero-padded to 3 digits. CRITICAL: never write to `/tmp/` or any other temporary location.

Use the canonical session template from `.context/praxis/templates/session.md`. Choose the variant based on what happened:

- **Standard session** — generator passed cleanly on iteration 1 OR after one or two retries, evaluator returned `pass`. This is the most likely shape.
- **Retry session** — `is_retry` is true (the generator iterated through 2 or 3 cycles before passing or failing). Note each iteration's evaluator findings and how they were addressed.

Ground the session in reality by running:

```bash
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
cd /data/projects/wp-component-editor/ && git diff
```

The generator's handoff tells you what it intended; `git diff` tells you what landed. If they disagree, the filesystem wins — record the disagreement as a process-observation in the session prose.

### Session prose contents

Write the session as clear flowing prose, not as a bullet-fragmented summary. The session should cover:

- What was delivered: the new `FieldTypeConfig` interface, the three Node-script extensions, the shared-loader JSDoc update, the package.json wiring, and the regenerated `field-type.schema.json` artefact.
- The order-of-operations the generator followed (lint-config-core → lint-config.js enum → package.json — the load-bearing sequence per the spec project-plan).
- The schema-generation-invariant closure: `npm run generate:schema` then `npm run check:schema` both returning exit code 0.
- The discovery-first outcome at `npm run lint:config:field-types`: either all 23 existing YAMLs validated cleanly OR a specific list of YAMLs failed and were fixed in scope as Deviations.
- The Phase X parity audit's verdict (all 8 directive-table rows passed, or which rows surfaced findings and how they were resolved across iterations).
- Iteration count if non-1, with a brief narrative of what each iteration changed.

### Lessons Applied section

Include a `### Lessons Applied` section. All three prescribed lessons MUST be enumerated by id, with one paragraph each describing how the generator applied them (sourced from the generator's handoff Lessons-Applied section + the Acceptance Reasoning). If a lesson was prescribed but the generator deemed it not applicable, say so explicitly and explain why. Do NOT open with "No lessons were prescribed" — the array is non-empty.

The three lessons:

- `schema-generation-invariant` (weight 1) — describe the post-edit regenerate-and-freshness-check sequence and confirm no hand-edits to `field-type.schema.json`.
- `cross-source-schema-parity` (weight 5) — describe the Layer 1 directive table the generator followed, the Layer 2 runtime reads it performed, and the Layer 3 Acceptance Reasoning enumeration. Cite the seven canonical surfaces.
- `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3) — describe whether the in-scope override clause fired (Outcome B with YAML fixes) or not (Outcome A clean pass), and either way how the lesson influenced the generator's reasoning.

## Step 2 — Update the Progress Index

Read `.context/praxis/specs/field-type-coverage-audit/progress/index.yaml`. Edit it to:

1. Increment `total_sessions` by 1
2. Update `last_session` to the new session number
3. Append a new entry to the `sessions` array:

```yaml
  - number: {N}
    timestamp: {ISO 8601 timestamp}
    task_id: ftc-3-1
    task_title: "Author FieldTypeConfig type + extend schema pipeline + wire lint:config:field-types"
    status: passed | failed
    type: standard | retry
    file: session-{NNN}.md
    lessons_applied: [schema-generation-invariant, cross-source-schema-parity, discovery-first-scope-expansion-vs-phase-boundary-deferral]
```

Write the `.md` file first, then Edit the index — never reference a file that doesn't exist.

Drop any lesson id from `lessons_applied` that the generator reported as "not applicable" in the handoff. The list reflects what was actually applied, not what was prescribed.

## Step 3 — Update Task Status and Index Fields

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml`. Update the following fields on the `ftc-3-1` entry:

1. **status** — set to `passed` or `failed` based on the evaluator's overall verdict (honour `task_status_intent` if the orchestrator passed one).
2. **failure_count** — if `failed`, increment by 1; if `passed`, leave unchanged (history is preserved for diagnostics).
3. **last_failure_reason** — if `failed`, write a brief description (e.g., "lint:config:field-types failed: ./post-object.yaml missing required key 'description'"). If `passed`, clear to empty.

Top-level fields:

4. **current_phase** — Phase 3's tasks are now in flight. If the current top-level `current_phase` is less than 3, update it to 3. Otherwise leave unchanged.
5. **next_task** — compute the next task to execute per the priority order (retry candidates → next pending with all dependencies passed → null). After ftc-3-1 passes, the next task is `ftc-3-review` (depends on ftc-3-1; phase 3). Write that ID. If ftc-3-1 failed and failure_count < 3, `next_task` stays `ftc-3-1` (it's a retry candidate). If failure_count == 3, follow the dependency chain to find the next eligible task.

After updating, check whether all phase-3 tasks now have `status: passed` or `superseded`. If so, note phase completion in your output.

## Step 3a — Assumption Validation Log Audit

The spec at `.context/praxis/specs/field-type-coverage-audit/spec.md` has an Assumption Validation Log. Walk it as an explicit checklist:

The row most likely to update from this task is **A6**: "Field-type schema generation integrates cleanly with existing schema-freshness test." This task's success (npm run generate:schema + npm run check:schema both exit 0) is the canonical validation method named in the row.

Update A6:
- `Current Status`: change from `Pending` to `Confirmed`
- `Validated When`: `Phase 3 (ftc-3-1)`
- `Validation Method`: `npm run generate:schema followed by npm run check:schema; both exit 0; new field-type.schema.json committed at site/web/app/plugins/wp-component-editor/schemas/`
- `Outcome`: one sentence summarising that the freshness check accepted the three-schema set (component + post-type + field-type) and the integration was friction-free (or naming any friction surfaced during the generator's work)

Other rows (A1, A2, A3, A4, A5, A7) are NOT in scope for Phase 3 and should remain in their pre-task state. State in the documentation handoff under the `Assumption Log audit` notes block: "Updated A6 to Confirmed; left A1–A5, A7 unchanged as out-of-scope for Phase 3."

If the task FAILED at the freshness or lint step, A6 may need a `Refined` or `Challenged` status instead of `Confirmed` — read the failure mode carefully and pick the appropriate lifecycle state, citing the failure in `Outcome`.

## Step 3b — Deviation Meta-Counter Update

Read `meta.deviation_tracking` in `tasks/index.yaml`. Two outcomes to handle:

**Outcome A — generator handoff Deviations is empty OR all entries have `budget_counted: false`.** Do NOT increment `current_count`. This is the most likely outcome — discovery-first override clauses produce `budget_counted: false` entries by design.

**Outcome B — generator handoff has entries with `budget_counted: true`.** Count them as `n` and increment `current_count` by `n`. Append `ftc-3-1` to `tasks_with_deviations` if not already present.

Apply Step 3c (Not-Git-Tracked Deliverable Addendum) ONLY if the generator's deliverable is OUTSIDE the project repo. For ftc-3-1 it is NOT — all six files (5 source edits + 1 generated schema) live inside the git-tracked project tree. SKIP Step 3c.

## Step 4 — Evaluate Diagrams

The task's `diagrams` array is `[]` — SKIP this step.

## Step 5 — Craft the Commit Message

Read the "Commit type selector" guidance in `.context/praxis/templates/documentation/standard.md`. For ftc-3-1, the appropriate type is **`feat`** — the deliverable adds a new validated artefact category (field-type YAMLs gain schema validation + a freshness gate). The user-visible surface change is the new `npm run lint:config:field-types` capability (validates field-type YAMLs against a real schema).

Counter-considerations:
- It is not `chore` because the schema validation is a developer-facing capability addition, not internal tooling-only housekeeping.
- It is not `feat` if the entire delivery turned out to be infrastructure-only (no new validation actually engages) — but in this task the lint:config:field-types invocation against the 23 existing YAMLs DOES engage the new schema, so the capability is genuinely new.

The commit message shape:

```
[ftc-3-1]: feat - Add FieldTypeConfig schema generation and lint:config validation

Add a new FieldTypeConfig TypeScript interface in src/types/index.ts mirroring
the SectionConfig and PostTypeConfig patterns. Extend the schema-generation
pipeline (generate-schema.js + check-schema-freshness.js) to emit and validate
a new site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json.
Extend the shared lint-config loader's schemaType union to recognise
'field-type', extend the CLI enum in lint-config.js, and update package.json's
lint:config:field-types script to pass --schema=field-type so existing
field-type YAMLs now validate against the new schema. [Optional sentence about
any discovery-first YAML fixes applied in scope.]

Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
```

Leave the Co-Authored-By line as the literal placeholder `{orchestrator will substitute}` — the orchestrator substitutes the committing model's name at commit time.

Keep the subject line under 72 characters.

If the task failed, the type stays `feat` but the message body should note the failure reason (e.g., "Failed: lint:config:field-types returned non-zero — post-object.yaml shape mismatch unresolved across 3 iterations").

## Step 6 — Write Process Reflection

Write a brief process reflection to `tasks/ftc-3-1/handoffs/process-reflection-documentation.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Read/Edit/Bash calls, retries, files that were hard to locate, repeated search attempts. Do NOT describe what you documented — that belongs in the documentation-result handoff.

## Output Format

Return your results using the documentation-result handoff format defined in `.context/praxis/templates/handoff/documentation-result.md`. Populate:

- `progress_session` — path to the session file you wrote
- `task_status` — `passed` / `failed`
- `next_task` — the ID you computed in Step 3
- `commit_message` — the full multi-line string you crafted in Step 5
- `lessons_applied` — the same list you wrote to the progress index
- `audit_summary` — null (this is NOT an audit-style task)
- Notes block — at minimum include the Step 3a assumption-log audit decision

## Boundaries

- Do not modify source code, scripts, schemas, or `package.json`.
- Do not run validation commands (type-check, lint, test) — those were the evaluator's job.
- Do not make implementation decisions.
- Do not commit, push, or otherwise modify git state.
