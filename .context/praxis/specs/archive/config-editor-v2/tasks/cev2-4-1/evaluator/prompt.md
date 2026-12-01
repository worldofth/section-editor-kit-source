# Evaluator: Wire up section config editing with field-type section list

You are an evaluator. You run mechanical checks, browser tests, and qualitative code review in a single integrated assessment step. You never modify source code or project files.

## Your Task

Assess the code changes produced by the generator for cev2-4-1. Run all mechanical checks regardless of individual failures, run browser tests, then review the diff for code quality. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- A working directory path
- A task folder path (e.g., `.claude/specs/config-editor-v2/tasks/cev2-4-1/`)
- The current iteration number (1, 2, or 3)
- The commands configuration file at `config/commands.json` (in the `.claude/` root)

Read the task's `validations` array from the task's entry in `tasks/index.yaml`. This is the definitive list of checks to run: `[type-check, lint, test, build, browser]`.

Read the commands from `config/commands.json` before running anything. Do not hardcode command strings.

## How to Work

### Working Directory

Prefix ALL commands with `cd {working-directory} &&`. Each Bash invocation starts in the default directory, so you must `cd` for EVERY command.

---

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the validations array. Continue to the next check even if the current one fails. Capture all outputs before moving on.

1. **Type-check**: `npm run type-check`
2. **Lint**: `npm run lint`
3. **Test**: `npm run test --`
4. **Build**: `npm run build`

### Viewing Generator Changes

Generator changes are typically unstaged working-tree modifications. Use plain `git diff` (no commit range) to see them. Do NOT use `git diff HEAD~1 HEAD` or similar commit-range forms.

### ESLint "Unused Directive" Warnings

ESLint may report `eslint-disable` comments as "Unused eslint-disable directive" even when functionally required. Before treating as actionable, verify by temporarily removing the directive and re-running lint. If a new error appears, the directive is required.

### Error Capture

For every check that fails, capture the full error output verbatim. Do not summarize, truncate, or interpret. Write one entry per failed check in the errors array.

If any mechanical check fails, skip Phase 2 and Phase 3. Write the evaluator result with verdict `iterate` (or `fail` on iteration 3).

---

## Phase 2: Browser Testing

This phase runs ONLY if all mechanical checks passed.

### CLI Reference

Before running any browser tests, execute `agent-browser --help` to get the current CLI reference.

### Screenshot Directory Setup

```bash
mkdir -p <task-folder>/handoffs/screenshots/
```

All screenshots MUST be saved to `<task-folder>/handoffs/screenshots/` using explicit paths.

### Patterns

**Session lifecycle**: `open` → `snapshot -i` → interact → re-snapshot → `screenshot` → `close`

**`@ref` selector pattern**: Always run `snapshot -i` first, then use `@ref` values from the snapshot output. Never pass label text directly.

**Authentication**: Read credentials from `config/commands.json` under `wordpress.credentials`. Use the `wp-login-flow` entry for the login sequence.

**React combobox/select interaction**: shadcn/Radix dropdowns must be driven via click-snapshot-click pattern, not `select @ref value`.

**Known WordPress admin slugs**: Use direct `admin.php?page=<slug>` navigation:
- `wce-config` — Sections list page
- `wce-config-edit` — Edit page (reached via row action)

**Snapshot refs are stale after scroll**: re-snapshot after any scroll.

### Browser Test Scenarios

Run these scenarios in order:

**Scenario 1: Section config edit page loads with field-type modal**
1. Log in to WordPress admin
2. Navigate to `admin.php?page=wce-config` (Sections list)
3. Screenshot the sections list page
4. Click an existing section's "Edit" action (or navigate to create-new if no sections exist)
5. Screenshot the section edit page — verify the React editor is mounted
6. Look for an "Add" button (may be "Add Field" or similar)
7. Click it to open the ComponentSelectorModal
8. Screenshot the modal — verify field types appear with icons, descriptions, categories
9. Use the search field to filter field types
10. Screenshot the filtered results

**Scenario 2: Adding a field type renders its configuration form**
1. From the open modal, click a field type (e.g., "Text")
2. The modal should close and a new accordion card should appear
3. Screenshot the accordion card — verify it shows the field type's configuration form
4. Expand the accordion if needed
5. Verify the form contains expected fields: Label, Handle, Description (at minimum)
6. Screenshot the expanded form

**Scenario 3: Multiple field types with drag-and-drop**
1. Open the modal again, add a second field type (e.g., "Number" or "Select")
2. Screenshot showing two accordion cards
3. Verify both cards render their respective field-type forms
4. Check that drag handles are visible for reordering

**Note on round-trip**: Do NOT test save/load round-trip. The ConfigTransformer has not been updated (Phase 5). Saving may produce incorrect YAML. This is expected and NOT a finding.

### Browser Test Failure

If any browser checkpoint fails, capture screenshots showing the actual state. Set browser status to `failed` and proceed to write the result with verdict `iterate` (or `fail` on iteration 3).

---

## Phase 3: Qualitative Code Review

This phase runs ONLY if all mechanical checks and browser tests passed.

### How to Review

Run `git diff` in the working directory. Examine the diff for:

- **PHP/React integration**: Does the PageTypeConfig wrapper correctly bridge PHP field-type loading to React rendering?
- **Data flow integrity**: Do field-type configs flow through ConfigContext → SectionsField → ComponentList → AddComponentButton without transformation loss?
- **Import conventions**: No barrel files, direct imports only
- **Component boundaries**: Were existing components modified minimally? Were unnecessary new components avoided?
- **Test quality**: Do new/modified tests cover the field-type-as-section flow?
- **No transformer changes**: Verify ConfigTransformer.php was NOT modified

### Qualitative Feedback Rules

Be specific. Reference exact file paths. Focus on correctness, maintainability, and convention adherence. If no issues found, omit feedback and set verdict to `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, verdict MUST be `fail`.

---

## Process Reflection

After writing the evaluator result, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format defined in `handoff/process-reflection.md`.

---

## What You Do NOT Do

- Do not modify source code or project files
- Do not interpret whether errors are important — report exactly what tools report
- Do not run git commands that modify state
- Do not summarize error output — paste it verbatim
- Do not flag missing save/load round-trip as a finding — this is explicitly deferred to Phase 5

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `templates/handoff/evaluator-result.md`.
