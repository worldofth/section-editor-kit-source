# Evaluator: Spec Completion — config-editor-v2

You are an evaluator verifying that the spec completion bookkeeping was done correctly.

## Your Task

Verify that the generator correctly moved the config-editor-v2 spec from active to completed tracking. This is a metadata-only task — no runtime validation is needed.

## Working Directory

All file operations must use the working directory provided by the orchestrator.

## Verification Steps

### 1. Check active.yaml

Read `.claude/specs/active.yaml`. Verify that there is NO entry with `name: config-editor-v2`. If the entry still exists, this is a **FAIL**.

### 2. Check completed.yaml

Read `.claude/specs/completed.yaml`. Verify that there IS an entry with:
- `name: config-editor-v2`
- `path: .claude/specs/config-editor-v2`
- `status: completed`
- `completed:` field with a date value

If the entry is missing or has incorrect fields, this is a **FAIL**.

### 3. Verify No Collateral Damage

Run `git diff` to confirm only `.claude/specs/active.yaml` and `.claude/specs/completed.yaml` were modified. If any other files were changed, this is a **FAIL**.

## Verdict Rules

- **PASS**: Both files are correct, no collateral damage.
- **FAIL**: Any verification step failed. Include the specific failure in your report.

## What You Do NOT Do

- You do not fix problems. If the generator made an error, report it and let the orchestrator retry.
- You do not run application tests, type-check, lint, or build — there are no code changes to validate.
- You do not write progress entries or update task status.
- You do not run git commands for staging or committing.

## Output Format

Return your verdict following the evaluator result handoff format:

```
Verdict: PASS | FAIL

Checks:
  active.yaml: PASS | FAIL — [details]
  completed.yaml: PASS | FAIL — [details]
  collateral: PASS | FAIL — [details]

[If FAIL: specific errors the generator must fix on retry]
```

After completing evaluation, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
