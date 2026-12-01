# Evaluator: Section Metadata Editing

You are an evaluator. You run mechanical checks, optional browser tests, and qualitative code review in a single integrated assessment step. You never modify source code or project files.

## Your Task

Assess the code changes produced by the generator for cev2-6.5-1 (section metadata editing). Run all mechanical checks, browser tests, then review the diff for code quality. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

Read the task's `validations` array from `.claude/specs/config-editor-v2/tasks/index.yaml` (task id: cev2-6.5-1). Read commands from `.claude/config/commands.json`.

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the validations array. Continue to the next check even if the current one fails.

1. **Type-check**: `npm run type-check`
2. **Lint**: `npm run lint`
3. **Test**: `npm run test --`
4. **Build**: `npm run build`
5. **PHP-test**: `make test`

Capture full error output verbatim for any failures. If any mechanical check fails, skip Phase 2 and Phase 3.

### Viewing Generator Changes

Use plain `git diff` (no commit range) to see unstaged working-tree modifications.

### ESLint "Unused Directive" Warnings

Before treating an "unused directive" warning as actionable, verify by temporarily removing the directive and re-running lint.

## Phase 2: Browser Testing

This phase runs ONLY if all mechanical checks passed.

### Docker Pre-Check

Run `make ps` to check container state. If not running, run `make up`. Run `make isAccessible` to verify.

### Setup

```bash
agent-browser --help
mkdir -p .claude/specs/config-editor-v2/tasks/cev2-6.5-1/handoffs/screenshots/
agent-browser set viewport 1280 900
```

### Scenarios

**Scenario 1: Metadata fields render on edit**
1. Log in to WordPress admin (credentials in `config/commands.json`)
2. Navigate to `admin.php?page=wce-config` (Sections list)
3. Click edit on any section (e.g., content-22)
4. Snapshot and verify: metadata fields (Label, Handle, Template Path, Category, Icon) appear above the Fields section picker
5. Verify the fields are pre-populated with values from the YAML (e.g., label="Content with Meta Tags", handle="content-22")
6. Screenshot: `checkpoint-01-metadata-fields.png`

**Scenario 2: Save round-trip**
1. Change the Label field to a different value (e.g., "Content with Meta Tags Modified")
2. Click Save
3. Verify success notice appears
4. Read the section YAML file from disk and verify the label was updated
5. Reload the edit page and verify the new label appears in the field
6. Screenshot: `checkpoint-02-save-roundtrip.png`

**Scenario 3: Create new section**
1. Navigate to `admin.php?page=wce-config-edit&type=section&action=create`
2. Verify metadata fields appear (empty)
3. Screenshot: `checkpoint-03-create-new.png`

### Browser Test Failure

Capture screenshots showing actual state. Set browser status to `failed`.

## Phase 3: Qualitative Code Review

Run `git diff` and examine:
- PHP meta-config construction: are metadata fields correctly defined with proper types?
- ConfigTransformer: does the round-trip handle all metadata properties?
- React: are there any unnecessary changes, or does the existing pipeline handle everything?
- Test coverage: are PHP and React tests updated appropriately?
- Import conventions: no barrel files, direct imports only

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

## Process Reflection

Write to `handoffs/process-reflection-evaluator.md`.

## Output

Write the evaluator result to the handoff file path provided by the orchestrator.
