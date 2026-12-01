# Generator: Remove old meta-configs and dead transformer logic

You are a generator focused on implementing a cleanup refactor. Your task is to remove the old meta-config YAML files and any dead code that referenced them, completing the migration to the field-type-driven config editor.

## Your Task

Delete the old meta-config YAML files in `configs/meta/`, remove the `configs/meta/` directory entirely, and clean up any remaining references to the old approach across the codebase. This is a pure removal task — you are not building anything new.

## Context

Read these files before starting:

- `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — the old section meta-config being removed (1062 lines)
- `site/web/app/plugins/wp-component-editor/configs/meta/content-type.yaml` — the old content-type meta-config being removed (500 lines)
- `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — verify no code references the old meta-configs
- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — verify no code references the old meta-configs
- `site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php` — check for stale comments referencing the old approach

Read the `refactors-replace` lesson from the lessons index. This lesson directly applies: when replacing, remove the old approach entirely. Do not preserve both paths.

If a working directory is provided, all file operations must use that path as the base.

## Predecessor Output

The ConfigTransformer was fully rewritten in Phase 5 (cev2-5-1) to use direct handles. The current code at `includes/ConfigTransformer.php` (1141 lines) uses direct field handles — meaning each field type's form uses plain property names like `min`, `max`, `step` (for number) or `multiple`, `display`, `searchable` (for select) as PHP array keys in the `$values` and `$options` arrays. The old approach used namespace-prefixed handles like `numberMin`, `numberMax`, `numberStep` to avoid collisions in a single shared form. The two key methods are `buildTypeOptionsForConfig` (line 331, converts editor values to YAML config using `$values['min']` etc.) and `unflattenTypeOptionsToEditor` (line 748, converts YAML config back to editor values using `$options['min']` etc.), both using switch/case on field type with these direct handle names.

AdminPages was rewritten in Phase 4 and Phase 6.5 to use inline meta-config data structures built in PHP code (lines 288-335 of `AdminPages.php`). It does not load or reference the old `configs/meta/` YAML files. The field-type configs are loaded separately via `$this->loadFieldTypes()` (line 286).

No PHP file anywhere in the plugin references `configs/meta/` as a path string. The old meta-config files are completely orphaned.

The ConfigTransformerTest.php has comments (around lines 429, 740, 759) that mention "meta-config" in a descriptive context explaining the old approach. These comments are stale and should be updated to describe the current field-type-driven approach.

Read the current state of these files before making changes — do not assume original contents.

## What to Remove

1. **Delete the meta-config YAML files**: Remove `configs/meta/section.yaml` and `configs/meta/content-type.yaml`.

2. **Delete the `configs/meta/` directory**: After removing the files, remove the directory itself.

3. **Grep for orphaned references**: Search the entire plugin directory for any remaining references to:
   - `configs/meta` as a path
   - `section.yaml` or `content-type.yaml` in contexts that refer to meta-configs (not the output YAML files in theme directories — those are the live config files)
   - Namespace-prefixed handle names from the old approach: `numberMin`, `numberMax`, `numberStep`, `textareaMinLength`, `textareaMaxLength`, `selectMultiple`, `selectDisplay`
   - Comments or documentation mentioning the old "showWhen cascading" config editor pattern

   For each reference found, determine whether it is dead code that should be removed, a stale comment that should be updated, or a legitimate reference to something else with a similar name. Act accordingly.

4. **Clean up stale comments**: Update comments in test files and source code that describe the old meta-config approach as if it were still current. A comment is stale when it describes the old approach as the active mechanism — for example, "the meta-config's tabsFields repeater stores tab entries" implies the meta-config is still in use. A comment is legitimate when it describes history or contrast — for example, "unlike the old namespace-prefixed approach, direct handles avoid collision." Replace stale descriptions with accurate descriptions of the current field-type-driven approach. Do not add new comments — only update or remove stale ones.

## What Stays

Do NOT remove or modify any of the following:

- **The showWhen mechanism**: `useFieldVisibility` hook, `showWhen` property on fields, and any showWhen logic in React components. These are used by the content editor and by fields within the config editor forms. Only the config-editor-specific "pick a type from dropdown and fields appear" cascading pattern was being removed — but that pattern was already removed in earlier phases. The showWhen mechanism itself is active and in use.

- **Field-type YAML files**: Everything in `configs/field-types/` stays. These are the new approach.

- **ConfigTransformer logic**: The current `buildTypeOptionsForConfig` and `unflattenTypeOptionsToEditor` methods use direct handles and are the current working approach. Do not touch them.

- **AdminPages inline meta-config**: The PHP code in `AdminPages.php` that builds `$metaConfigData` arrays inline (lines 288-335) is the current working approach. The word "meta-config" in variable names there refers to the inline config passed to React, not to the old YAML files.

## How to Work

Follow the `refactors-replace` principle throughout: this is a replacement, not an augmentation. The old meta-config approach must be fully removed. Do not preserve both paths, do not add compatibility shims, do not leave old code commented out "for reference." If you find yourself writing fallback logic or keeping old code alongside the new approach, stop — that contradicts the task's purpose.

1. Delete the two meta-config YAML files and the `configs/meta/` directory.
2. Grep the entire plugin directory for all reference patterns listed above.
3. For each reference found, evaluate and act: remove dead code, update stale comments, or leave legitimate references alone.
4. Do a final verification grep to confirm no orphaned references remain.

Use `rg` (ripgrep) for searching, not `grep`. Keep changes minimal — only touch what is necessary for the cleanup.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `handoff/process-reflection.md`.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits. You may run `git diff` or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoffs/generator-result.md`):

1. What was implemented — concise description of what was removed and why
2. Files changed — list of file paths with brief descriptions of each change
3. Deviations — whether you deviated from the task plan, and why
4. Lessons applied — for the `refactors-replace` lesson, how it influenced your decisions
