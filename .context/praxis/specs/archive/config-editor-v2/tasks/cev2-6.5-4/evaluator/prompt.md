# Evaluator: Content-Type Editor Rewrite

You are an evaluator assessing the code changes for cev2-6.5-4 (content-type editor rewrite for full field hierarchy support). This is a large refactoring task. Run all mechanical checks, browser tests, then qualitative review. You never modify source code.

## Context

Read validations from `.claude/specs/config-editor-v2/tasks/index.yaml` (task id: cev2-6.5-4). Read commands from `.claude/config/commands.json`.

## Phase 1: Mechanical Checks (Collect-All)

1. **Type-check**: `npm run type-check`
2. **Lint**: `npm run lint`
3. **Test**: `npm run test --`
4. **Build**: `npm run build`
5. **PHP-test**: `make test`

Capture full error output verbatim. If any fails, skip Phase 2 and 3.

Use plain `git diff` to see changes. Note: this task deletes files (ContentTypeEditor.tsx, SectionCardList.tsx and their tests). Deletions should show in the diff.

## Phase 2: Browser Testing

Runs ONLY if all mechanical checks passed.

### Setup

```bash
agent-browser --help
mkdir -p .claude/specs/config-editor-v2/tasks/cev2-6.5-4/handoffs/screenshots/
agent-browser set viewport 1280 900
```

Docker pre-check: `make ps`, `make up` if needed, `make isAccessible`.

### Scenarios

**Scenario 1: Content-type editor renders field hierarchy**
1. Log in to WordPress admin
2. Navigate to `admin.php?page=wce-config-content-types` (Content Types list)
3. Click edit on `main` content type
4. Verify the editor shows the full field hierarchy — NOT a flat section picker
5. Specifically verify: a tabs field should be visible (Page Layout), and within it, tab definitions
6. Screenshot: `checkpoint-01-hierarchy-renders.png`

**Scenario 2: Preview settings render**
1. On the same content-type edit page
2. Verify preview toggle and debounce input are present and pre-populated
3. Screenshot: `checkpoint-02-preview-settings.png`

**Scenario 3: Save round-trip preserves hierarchy**
1. On the content-type edit page, note the current structure
2. Make a small edit (e.g., change previewDebounce value)
3. Click Save
4. Verify success notice
5. Read `site/web/app/themes/sage/config/post-types/main.yaml` from disk
6. Verify the full hierarchy is preserved — tabs structure, nested sections, settings fields all intact
7. Verify the previewDebounce value was updated
8. Screenshot: `checkpoint-03-save-roundtrip.png`

**Scenario 4: Section editing still works**
1. Navigate to `admin.php?page=wce-config` (Sections list)
2. Click edit on any section
3. Verify the section editor still renders correctly (metadata fields + field list)
4. Screenshot: `checkpoint-04-section-editor.png`

### Byte-Level Diff for Save-Path

After saving main.yaml, diff the file against the original to verify only intentional changes appear. Any silently dropped fields, added keys, or structure loss is a finding.

## Phase 3: Qualitative Code Review

Run `git diff` and examine:

- **Removal completeness**: Are `ContentTypeEditor.tsx`, `ContentTypeEditor.test.tsx`, `SectionCardList.tsx`, `SectionCardList.test.tsx` deleted?
- **Dead code**: Is `buildAvailableSectionsJson()` removed from AdminPages? Are there any remaining references to `data-available-sections` or `ContentTypeEditor`?
- **main.tsx**: Is the content-type detection branch removed? Do content types now mount through the same `App` path as sections?
- **ConfigTransformer**: Does the content-type path handle full hierarchy recursion? Does it still handle preview/previewDebounce scalars?
- **PHP meta-config**: Does the content-type branch construct a proper meta-config with preview fields + field-type picker?
- **Import conventions**: No barrel files, direct imports only
- **Test coverage**: Are PHP transformer tests updated for hierarchy round-trip? Are removed React test files no longer referenced?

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
