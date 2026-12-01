# Review Fix: Phase 2

## Scope honoured

Per `handoffs/human-decision-result-1.md`, this review-fix is scoped to **T1 only** (template catalogue update). The human decision was:

- Decision 1 (Code): APPROVE — no code fixes
- Decision 2 (Lessons): Skip both candidates (L2a, L2b)
- Decision 3 (Templates): T1 approve, T2 and T3 skip

Dev-harness removal was explicitly deferred to a separate follow-up task (`cef-2-2` or equivalent) to be authored via `/create-tasks` after `cef-2-review` closes. This review-fix does not touch it.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1 (schema line-range offset) | Low | Fixed via T1 | Applied as a template catalogue update — added a new "Citing schema entries by marker, not line number" paragraph to `templates/generator/general.md` directing generators to reference `component.schema.json` entries by their `type` const marker rather than by line-number range. |

## Deferred Findings

None from Phase 2's code review. The two lesson candidates (L2a out-of-scope-mirror trap, L2b validation-array drift after policy change) and the two candidate templates (T2 `generator/fixture-extension.md`, T3 `evaluator/prompt-fixture-only.md`) are skipped per the human's decision. Rationale (L2a/L2b): the underlying trap exists only because the dev harness shadows live fixtures, and the follow-up task will remove the dev harness entirely — eliminating the trap at its root rather than collecting lessons about it. Rationale (T2/T3): premature abstraction on one data point.

| Finding | Severity | Reason |
|---------|----------|--------|
| L2a (out-of-scope-mirror trap, new lesson candidate) | n/a (recommendation) | Human chose to skip — dev harness removal follow-up eliminates the trap at its root. |
| L2b (validation-array drift, new lesson candidate) | n/a (recommendation) | Human chose to skip — same reason as L2a. |
| T2 (candidate `generator/fixture-extension.md`) | n/a (recommendation) | Human chose to skip — premature abstraction on one data point. |
| T3 (candidate `evaluator/prompt-fixture-only.md`) | n/a (recommendation) | Human chose to skip — premature abstraction on one data point. |

## Lesson Changes Applied

None. Per the human-decision handoff (`decision_2_lessons: skip_all`), no lesson files were created, modified, deprecated, or merged. `lessons/index.yaml` is untouched.

## Template Catalogue Changes Applied

- **T1 applied to `/data/projects/wp-component-editor/.claude/templates/generator/general.md`**. One surgical addition: a new paragraph inserted immediately after the existing "Extracting from large reference files" paragraph, keeping schema-related guidance co-located. No other section of the template was touched.

### Exact before/after

**Before** (file state, lines 19–22):

```
[blank line]
**Extracting from large reference files.** For very large JSON/YAML reference files (e.g. `component.schema.json` is ~4100 lines), the Read tool will refuse to load the whole file because it exceeds the 10k-token limit. Do not try to read it in tiny chunks hoping to reassemble the parts — instead use `jq` or a short Bash+Python snippet to extract only the definitions you need, then read the extracted output. Example: `jq '.definitions.SelectFieldOptions' component.schema.json`. This applies to any task that pulls type/shape information out of a schema file over a few thousand lines long.
[blank line]
## How to Work
```

**After** (file state, lines 19–24):

```
[blank line]
**Extracting from large reference files.** For very large JSON/YAML reference files (e.g. `component.schema.json` is ~4100 lines), the Read tool will refuse to load the whole file because it exceeds the 10k-token limit. Do not try to read it in tiny chunks hoping to reassemble the parts — instead use `jq` or a short Bash+Python snippet to extract only the definitions you need, then read the extracted output. Example: `jq '.definitions.SelectFieldOptions' component.schema.json`. This applies to any task that pulls type/shape information out of a schema file over a few thousand lines long.
[blank line]
**Citing schema entries by marker, not line number.** When a task references a specific entry inside `component.schema.json` (for example, one case of a `oneOf` union), cite it by its `type` const marker — e.g. "the `hidden` case in the `Field` `oneOf`" — rather than by a line-number range. Line numbers drift every time the schema grows, so a range that was accurate when the task was authored can land mid-block or inside an adjacent entry by the time the generator reads it. A `type`-const reference is self-stable and unambiguous; resolve it with `jq` (e.g. `jq '.definitions.Field.oneOf[] | select(.properties.type.const == "hidden")' component.schema.json`) when you need the exact shape.
[blank line]
## How to Work
```

Full unified diff:

```
diff --git a/.claude/templates/generator/general.md b/.claude/templates/generator/general.md
index fc4a9de..9281569 100644
--- a/.claude/templates/generator/general.md
+++ b/.claude/templates/generator/general.md
@@ -19,6 +19,8 @@ If the task specifies a working directory, all file operations must use that pat

 **Extracting from large reference files.** For very large JSON/YAML reference files (e.g. `component.schema.json` is ~4100 lines), the Read tool will refuse to load the whole file because it exceeds the 10k-token limit. Do not try to read it in tiny chunks hoping to reassemble the parts — instead use `jq` or a short Bash+Python snippet to extract only the definitions you need, then read the extracted output. Example: `jq '.definitions.SelectFieldOptions' component.schema.json`. This applies to any task that pulls type/shape information out of a schema file over a few thousand lines long.

+**Citing schema entries by marker, not line number.** When a task references a specific entry inside `component.schema.json` (for example, one case of a `oneOf` union), cite it by its `type` const marker — e.g. "the `hidden` case in the `Field` `oneOf`" — rather than by a line-number range. Line numbers drift every time the schema grows, so a range that was accurate when the task was authored can land mid-block or inside an adjacent entry by the time the generator reads it. A `type`-const reference is self-stable and unambiguous; resolve it with `jq` (e.g. `jq '.definitions.Field.oneOf[] | select(.properties.type.const == "hidden")' component.schema.json`) when you need the exact shape.
+
 ## How to Work

 **Default to action.** Begin implementation immediately after reading context. Use tools to discover missing details rather than stopping to ask questions.
```

### Placement rationale

The template had no pre-existing paragraph telling generators how to *cite* schema entries; the closest kin was the "Extracting from large reference files" paragraph that tells generators how to *extract* from `component.schema.json`. The new paragraph sits directly beneath that one so all `component.schema.json` guidance is co-located. No other section was rewritten. The edit is exactly `+2` lines (one content line plus one blank separator), confirming "Only edit the part of the template that references component.schema.json by line number" was honoured.

### Composition diagram sync

Reviewed `/data/projects/wp-component-editor/.claude/templates/composition-diagram.md`. No update needed. Rationale: T1 is a content clarification inside `templates/generator/general.md` — the template was neither added, renamed, removed, nor did its purpose/applicability materially change. `generator/general.md` remains the default general-purpose generator template; the new paragraph only refines how generators cite schema entries within tasks that already reference the schema. The composition-diagram's coverage is unaffected.

## Nothing else was touched

Confirmed by `git status` and `git diff`:

- **Code**: zero `.ts`, `.tsx`, `.php`, or `.yaml` fixture files edited. No changes in `src/`, `site/`, or `scripts/`.
- **Lessons**: zero changes in `.claude/lessons/`. `lessons/index.yaml` untouched; no lesson detail files created, edited, or removed.
- **Dev harness**: zero changes to `src/dev/`, `dev.html`, `vite.config.ts`, `package.json` (`dev:harness` script), or any related file.
- **Other templates**: no edits to any other file in `.claude/templates/`.
- **Schema**: `component.schema.json` untouched.

Working-tree diff (excluding pre-existing changes from the review and human-decision steps, which are outside this review-fix's ownership):

```
 .claude/templates/generator/general.md | 2 ++
 1 file changed, 2 insertions(+)
```

The only other modified tracked file (`handoffs/index.yaml`) was updated by the review and human-decision steps before this review-fix ran; this review-fix did not touch it.

## Validation

Per the review-fix prompt's scope constraint ("Do NOT run type-check or test — no code changed"): no validation commands were executed. The edit is markdown-only. Visual verification of the rendered paragraph confirms it reads sensibly and fits cleanly into the surrounding paragraph flow.

## Next step

Documentation step owns recording the progress session and updating `tasks/index.yaml` status for `cef-2-review`. This handoff is the sole code-side deliverable.
