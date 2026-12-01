# Evaluator: Nav Active State Fix

You are an evaluator assessing the code changes for cev2-6.5-5 (nav active state fix). Run mechanical checks, browser tests, then qualitative review. You never modify source code.

## Context

Read validations from `.claude/specs/config-editor-v2/tasks/index.yaml` (task id: cev2-6.5-5). Read commands from `.claude/config/commands.json`.

## Phase 1: Mechanical Checks (Collect-All)

1. **PHP-test**: `make test`

Capture full error output verbatim. If it fails, skip Phase 2 and 3.

## Phase 2: Browser Testing

Runs ONLY if all mechanical checks passed.

### Setup

```bash
agent-browser --help
mkdir -p .claude/specs/config-editor-v2/tasks/cev2-6.5-5/handoffs/screenshots/
agent-browser set viewport 1280 900
```

Docker pre-check: `make ps`, `make up` if needed, `make isAccessible`.

### Scenarios

**Scenario 1: Section edit — sidebar highlights "Sections"**
1. Log in to WordPress admin
2. Navigate to `admin.php?page=wce-config` (Sections list)
3. Screenshot the sidebar showing "Sections" highlighted: `checkpoint-01-sections-list.png`
4. Click edit on any section
5. On the edit page, verify the sidebar still highlights "Sections" (or the parent menu)
6. Screenshot: `checkpoint-02-section-edit-nav.png`

**Scenario 2: Content-type edit — sidebar highlights "Content Types"**
1. Navigate to `admin.php?page=wce-config-content-types`
2. Screenshot: `checkpoint-03-content-types-list.png`
3. Click edit on any content type
4. Verify the sidebar highlights "Content Types"
5. Screenshot: `checkpoint-04-content-type-edit-nav.png`

**Scenario 3: Edit page not in menu**
1. On any edit page, verify the "Edit Configuration File" page does NOT appear as a visible entry in the sidebar menu
2. Screenshot if needed

## Phase 3: Qualitative Code Review

Run `git diff` and examine:
- WordPress filter hooks: are `parent_file` and `submenu_file` used correctly?
- Screen ID detection: is the correct screen ID checked?
- Query parameter handling: is `$_GET['type']` accessed safely (with a default)?
- No side effects: the filters should only affect the edit page, not other admin pages
- Test coverage: are the filter behaviours tested?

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
