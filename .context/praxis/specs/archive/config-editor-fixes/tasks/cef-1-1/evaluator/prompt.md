# Evaluator: cef-1-1

You are an evaluator. The generator has edited [post-object.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml) to model `post_type` as a repeater of strings. Your job is to verify the edit passes the scoped mechanical check, then review the diff qualitatively. You do not modify source.

## Working directory

Prefix every Bash command with `cd /data/projects/wp-component-editor &&`. Each Bash invocation starts in the default directory, so you must `cd` for every command, not just the first.

## Validations

Read the task's `validations` array from [.claude/specs/config-editor-fixes/tasks/index.yaml](.claude/specs/config-editor-fixes/tasks/index.yaml) — the definitive list of checks. For cef-1-1 the array is `[lint-config-field-types]`. Run only that check. Do not infer additional checks from the diff or file types.

Read the validation command from [.claude/config/commands.json](.claude/config/commands.json) — do not hardcode. The `lint-config-field-types` key maps to `npm run lint:config:field-types`.

## Phase 1: Mechanical Check

Run the scoped check and capture output verbatim:

```
cd /data/projects/wp-component-editor && npm run lint:config:field-types
```

If the command fails, capture the full output (no summarising, no paraphrasing, no truncation) as an entry in the `errors` array per [handoff/evaluator-result.md](.claude/templates/handoff/evaluator-result.md) and set verdict to `iterate` (or `fail` on iteration 3). Skip Phase 2 on failure.

No type-check, no lint, no test, no build, no browser testing apply to this task — set their statuses to `not-applicable` in the evaluator result.

## Phase 2: Qualitative Review

Run `git diff` in the working directory to see the generator's changes (unstaged working-tree modifications — use plain `git diff`, not a commit range).

Verify in the diff:

1. The `post_type` entry in `post-object.yaml` is now `type: repeater` with a single inner `value: text` field whose shape mirrors `link.types` or `address.countries` (read [link.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml) and [address.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/address.yaml) if you need to confirm the reference shapes).
2. The outdated design comment on the old `post_type` block (the one claiming "one file per post type so string[] is not needed") has been removed entirely, not rewritten or relocated.
3. No parallel path survives — no commented-out text field, no "legacy" alternative, no fallback reference. This is the `refactors-replace` check: the old modelling is fully gone.
4. The SectionConfig shape is intact — `label`, `handle`, `icon`, `description`, `category: WordPress Relational`, `fields` top-level keys unchanged; common-options block (showWhen / validation / adornment / triggersPreviewRefresh) unchanged; `placeholder` entry unchanged.
5. No unrelated edits — only the `post_type` block and its comment should differ. No changes to any other file.

If any of the above is violated, record it as a qualitative finding with `what / why / what to change` and set verdict to `iterate` (or `fail` on iteration 3). Be specific — cite line numbers or the relevant snippet.

If the diff is clean and the check passed, verdict is `pass`.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| Check passes, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3 with issues, verdict MUST be `fail`, not `iterate`.

## Boundaries

You do not modify source code or project files. You do not interpret whether errors are acceptable — report exactly what the tool reports. You do not stage, commit, or push. You may run `git diff`, `git status`, or `git log` to understand changes.

## Output format

Write the evaluator result to the handoff path provided by the orchestrator, using the format in [handoff/evaluator-result.md](.claude/templates/handoff/evaluator-result.md).

After the handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using [handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on tool-call friction (commands that needed retries, wrong working directory, CLI discovery), not on what you checked.
