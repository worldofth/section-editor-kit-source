# Evaluator: Filename/Path Editing

You are an evaluator assessing the code changes for cev2-6.5-2 (filename/path editing). Run all mechanical checks, browser tests, then qualitative review. You never modify source code.

## Context

Read validations from `.claude/specs/config-editor-v2/tasks/index.yaml` (task id: cev2-6.5-2). Read commands from `.claude/config/commands.json`.

## Phase 1: Mechanical Checks (Collect-All)

1. **Type-check**: `npm run type-check`
2. **Lint**: `npm run lint`
3. **Test**: `npm run test --`
4. **Build**: `npm run build`
5. **PHP-test**: `make test`

Capture full error output verbatim. If any fails, skip Phase 2 and 3.

Use plain `git diff` to see changes. Verify ESLint unused directive warnings before treating as actionable.

## Phase 2: Browser Testing

Runs ONLY if all mechanical checks passed.

### Setup

```bash
agent-browser --help
mkdir -p .claude/specs/config-editor-v2/tasks/cev2-6.5-2/handoffs/screenshots/
agent-browser set viewport 1280 900
```

Docker pre-check: `make ps`, `make up` if needed, `make isAccessible`.

### Scenarios

**Scenario 1: Path field renders on section edit**
1. Log in to WordPress admin
2. Navigate to edit page for a section (e.g., content-22)
3. Verify a "File Path" input appears showing the current path
4. Screenshot: `checkpoint-01-path-field.png`

**Scenario 2: Section file rename round-trip**
1. On the section edit page, note the current file path
2. Change the path to a different filename (e.g., `content-22-renamed.yaml`)
3. Click Save
4. Verify success notice
5. Read disk: verify old path is gone and new path exists with correct YAML content
6. Screenshot: `checkpoint-02-rename-success.png`
7. Rename back to original to restore state

**Scenario 3: Path field on content-type edit**
1. Navigate to content-type edit page (e.g., main.yaml)
2. Verify the path field appears
3. Screenshot: `checkpoint-03-content-type-path.png`

**Scenario 4: Original path hidden input**
1. On any edit page, inspect the HTML source
2. Verify `wce_config_original_path` hidden input exists with the correct value
3. Verify `wce_config_path` hidden input also exists

## Phase 3: Qualitative Code Review

Run `git diff` and examine:
- PHP: `wce_config_original_path` is properly escaped (`esc_attr`)
- PHP: `wce_config_path` has an `id` attribute for React to target
- React: Path sync to hidden input is clean (no race conditions, no stale refs)
- ConfigTransformer: `_filePath` is NOT included in YAML output
- Security: no path traversal vulnerabilities in the path input
- Tests: rename flow tested end-to-end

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
