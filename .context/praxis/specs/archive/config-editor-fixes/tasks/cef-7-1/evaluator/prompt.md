# Evaluator — cef-7-1: Field-Type Inventory & Render-Path Audit

You are an evaluator. This task has `validations: []` because the deliverable IS the work — there are no automated mechanical checks to run. Your job is scope-containment + deliverable-completeness verification + qualitative review.

## Context

You are given:
- A working directory path
- A task folder path: `.claude/specs/config-editor-fixes/tasks/cef-7-1/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at `handoffs/generator-result-{N}.md`
- The generator's deliverable at `handoffs/render-path-audit.md`

Read the generator's handoff first. Then read the deliverable.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config — never invoke `grep` from Bash. Use the Grep tool (ripgrep) or call `rg` directly. For literal-brace search use `rg -F`.

## Working Directory

Prefix ALL Bash commands with `cd {working-directory} &&`.

---

## Phase 1: Mechanical Checks

`validations` is empty. Skip Phase 1 entirely. Set every mechanical check status to `not-applicable`.

---

## Phase 2: Browser Testing

`browser` is not in `validations`. Skip Phase 2 entirely. Set browser status to `not-applicable`.

---

## Phase 3: Scope Containment + Deliverable Completeness + Qualitative Review

### 3a — Scope Containment (HARD GATE)

Run `git status` in the working directory. The only modified or new files reported should be:

- `tasks/cef-7-1/handoffs/render-path-audit.md` (the deliverable)
- `tasks/cef-7-1/handoffs/generator-result-*.md` (generator's handoff)
- `tasks/cef-7-1/handoffs/process-reflection-generator.md` (generator's reflection)
- Possibly screenshots under `tasks/cef-7-1/handoffs/screenshots/` (none expected — no browser scenarios)

If any source file (`.ts`, `.tsx`, `.php`, `.yaml`, `.blade.php`, any template, any other spec file) appears in `git status`, this is a hard scope-containment failure. The audit's no-fix discipline did not hold. Set verdict to `iterate` (or `fail` on iteration 3) and report which files were modified. Do NOT silently `git checkout` them — the human needs to see the violation.

Also run `git diff` on the field-type YAMLs directory and the Sage blocks directory specifically:

```bash
cd {working-directory} && git diff -- site/web/app/plugins/wp-component-editor/configs/field-types/
cd {working-directory} && git diff -- site/web/app/themes/sage/resources/views/blocks/
```

Both diffs must be empty. If either shows changes, that's the same scope-containment failure.

### 3b — Deliverable Completeness

Read the deliverable at `tasks/cef-7-1/handoffs/render-path-audit.md`. Verify the following sections and properties:

1. **Method section** asserts the pre-audit working tree was clean.
2. **Summary section** present with headline counts.
3. **Per-Field-Type Inventory table** present with one row per field-type YAML. To verify the row count matches reality, run:

   ```bash
   cd {working-directory} && ls site/web/app/plugins/wp-component-editor/configs/field-types/ | wc -l
   ```

   Compare to the table row count. If they differ, report which YAMLs are missing from the table.
4. **Hidden Field special-case section** present with a render-path verdict and source-location citations.
5. **Recommendations for cef-7-2 section** present (5–10 bullets — informational input for downstream task scoping).
6. **Out-of-scope observations section** present (may be empty — but the heading must be there).

For each section, missing or empty = finding. The "Out-of-scope observations" section may be legitimately empty (an audit that found no out-of-scope issues), but the heading must exist.

### 3c — Qualitative Review

After 3a and 3b pass, review the deliverable's substantive content:

- **Per-type table accuracy spot-check.** Pick three random field-type YAMLs from the table and verify their reported `category`, `Storage Shape`, and `config-set default?` columns by reading the actual YAML. If any row is wrong, that's a finding.
- **Hidden-field trace defensibility.** Read the cited `ConfigTransformer.php` lines (or structural markers) to confirm the trace narrative matches the code. If the deliverable says "the value reaches ACF storage at line X" but line X does something different, that's a finding. Honest "Unknown — to be located during downstream triage" verdicts are acceptable; fabricated certainty is not.
- **Live-fixture coverage cross-reference.** Spot-check 2–3 field-type handles marked "no live fixture coverage" — confirm they don't appear in `showcase.yaml` or `content-22.yaml`. Same for handles marked "covered" — confirm they do appear.
- **`spec-category-assumption-verification` adherence.** Confirm the table includes `tab`, `tabs`, `sections`, `child-section`, and any `hiddenFromPicker: true` YAMLs. If any structural-or-internal YAML is excluded from the table without a "container-only" verdict, flag it.
- **Recommendations actionability.** The cef-7-2 recommendations should name specific field-type handles and explain why each should be in the kitchen-sink. Vague recommendations ("include a few more types") are findings — the cef-7-2 generator needs concrete inputs.

If qualitative issues are found, set verdict to `iterate` (or `fail` on iteration 3) with specific feedback. If none, set verdict to `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Scope contained, deliverable complete, qualitative review clean | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction (Bash retries, Grep flag confusion, Read-with-offset attempts on large files), not on what you found.

---

## What You Do NOT Do

- Do not modify any file. You evaluate; you do not fix.
- Do not silently `git checkout` files that appear modified — surface scope violations to the human via the verdict.
- Do not "extend" the deliverable to make it pass — that's the generator's job on iteration.
- Do not run git commands that modify state.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator, using the format defined in `.claude/templates/handoff/evaluator-result.md`.
