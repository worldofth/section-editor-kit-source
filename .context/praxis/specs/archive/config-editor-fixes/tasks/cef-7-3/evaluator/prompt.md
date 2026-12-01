# Evaluator — cef-7-3: Browser Round-Trip + Render Validation

You are an evaluator. This task has `validations: [browser]`. The browser scenario is the primary work — your job is to verify the scenarios actually ran, the deliverable is complete, the verdicts are grounded in actual rendered output (not fabricated), and no source code was silently modified during the validation.

## Context

You are given:
- A working directory path
- A task folder path: `.claude/specs/config-editor-fixes/tasks/cef-7-3/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at `handoffs/generator-result-{N}.md`
- The deliverable at `handoffs/render-fidelity-findings.md`
- Screenshots under `handoffs/screenshots/`
- The commands configuration file at `.claude/config/commands.json`

Read the generator's handoff first, then the deliverable. The generator's handoff names the headline result and any deviations; the deliverable contains the per-field verdict table.

## Search-Tool Discipline

`grep` is aliased to `rp` — never invoke `grep` from Bash. Use the Grep tool (ripgrep) or call `rg` directly. For glob filtering use `rg -g '*.ext'` (NOT `--include`). For literal-brace search use `rg -F`.

## Working Directory

Prefix ALL Bash commands with `cd {working-directory} &&`.

---

## Phase 1: Mechanical Checks

`validations` is `[browser]` only. No type-check / lint / test / build / php-test / lint-config / lint-config-field-types apply (no source code touched). Set all of those to `not-applicable`.

The browser scenario IS the validation; assessing it lives in Phase 3 where you read the deliverable + screenshots.

---

## Phase 2: Browser Testing — Verification (Not Re-Execution)

You do NOT re-execute the browser scenarios. The generator already ran them. Your job is to verify they ran correctly and produced grounded findings.

### 2a — Screenshot Presence

The procedure mandates 5 checkpoint screenshots:
- `01-page-created.png`
- `02-fields-populated.png`
- `03-save-success.png`
- `04-rendered-page.png`
- `05-page-trashed.png`

Run `ls tasks/cef-7-3/handoffs/screenshots/` and confirm all five (or note any missing). Missing screenshots are a finding — they suggest the procedure was abbreviated.

### 2b — Test Page Cleanup

The procedure requires the test page to be moved to Trash (not permanently deleted, not left published). The generator-result handoff should record the page ID and disposition. If neither is recorded, flag as a finding.

You cannot directly verify the WP database state without re-driving the browser. Trust the generator's report unless screenshot 05 contradicts it (e.g., shows the page still in published state).

### 2c — Browser Status

If the deliverable's Method section reports any blocking error (Docker not up, login failed, save failed), set browser status to `failed` and verdict to `iterate` (or `fail` on iteration 3). The validation must complete end-to-end to produce meaningful findings.

If the validation completed without blockers, set browser status to `passed` and proceed to Phase 3.

---

## Phase 3: Scope Containment + Deliverable Completeness + Verdict Grounding

### 3a — Scope Containment (HARD GATE)

Run `git status` in the working directory. The only modified or new files reported should be:

- `tasks/cef-7-3/handoffs/render-fidelity-findings.md` (the deliverable)
- `tasks/cef-7-3/handoffs/screenshots/*.png` (checkpoint screenshots)
- `tasks/cef-7-3/handoffs/generator-result-*.md` (generator's handoff)
- `tasks/cef-7-3/handoffs/process-reflection-generator.md`

If any of these appear in `git status`, that's a HARD scope-containment failure (the no-fix discipline did not hold; the kitchen-sink fixture was meant to stay untouched):

- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml`
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
- `site/web/app/themes/sage/config/post-types/main.yaml`
- Any field-type YAML in `configs/field-types/`
- `ConfigTransformer.php` or any other PHP
- Any TypeScript / React source

Set verdict to `iterate` (or `fail` on iteration 3) and report which files were modified. Do NOT silently `git checkout` them — the human needs to see the violation.

Also run `git diff` on the kitchen-sink fixture specifically:

```bash
cd {working-directory} && git diff -- site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php site/web/app/themes/sage/config/post-types/main.yaml
```

Must be empty. The fixture-isolation lesson governs this — fixture mutations in committed YAML are the failure mode the lesson exists to prevent.

### 3b — Deliverable Completeness

Read `tasks/cef-7-3/handoffs/render-fidelity-findings.md`. Verify the following sections:

1. **Method section** asserts pre-validation working tree was clean AND records the URL verification (per `spec-assumed-URL-verification` lesson).
2. **Test page identity** (title, ID, permalink, disposition: Trash) recorded.
3. **Summary section** with headline counts (N pass, M fail-render, K fail-save, L partial, J blocked, F not-tested).
4. **Headline test result** for `sectionId` (hidden) — verdict + actual rendered value vs expected `kitchen-sink-section-id`.
5. **Per-Field Findings table** with one row per authored field. Verify row count matches the kitchen-sink's field count (≥31 user-editable rows after subtracting `sectionId` (config-set) and the 4 deliberate exclusions). Run:

   ```bash
   cd {working-directory} && rg -c "^  - label:" site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml
   ```

   This counts top-level field entries (won't be perfect because of nested children, but gives you a sanity check ballpark).

6. **Hidden Field Result Detail section** — must include the actual rendered DOM values (`data-section-id` attribute and `[data-handle="sectionId"] pre` content).
7. **Recommendations for cef-7-fix-N** — present if any non-pass verdicts. If all pass: must say "No fix tasks required" (not silently omitted).
8. **Out-of-scope observations** section present (may be empty).

### 3c — Verdict Grounding (qualitative)

Spot-check 3 random rows from the per-field findings table:

1. Pick the row.
2. The "Authored" column should match the corresponding entry in `generator/test-values.md`.
3. The "Rendered" column should be a verbatim DOM excerpt (not a paraphrase). For `pass` verdicts, expect to see the test value or a sensible transformation. For `fail-*` verdicts, expect to see "EMPTY" or `[object Object]` or whatever the rendered DOM actually showed.
4. Cross-check the screenshot `04-rendered-page.png` for the spot-checked field. The rendered value in the screenshot should match the deliverable's "Rendered" column.

If any spot-check fails (verdict not grounded in actual evidence, or contradicts screenshot), that's a finding — verdict was fabricated.

### 3d — Headline Test Specifically

The hidden-field `sectionId` is the canonical Phase 7 verification. Read the deliverable's Hidden Field Result Detail section.

Must include:
- The actual `data-section-id` attribute value from the rendered container `<div>`
- The actual content of `[data-handle="sectionId"] pre` from the rendered DOM
- A verdict (pass / fail) with reasoning

If the verdict is `pass` and both DOM excerpts equal `kitchen-sink-section-id`: the cef-4-3 hidden-field implementation is verified end-to-end.

If the verdict is `fail` and the deliverable cites suspected source locations (ConfigTransformer.php's hidden case) and recommends a cef-7-fix-N task: the validation correctly surfaced the gap.

If the verdict says `pass` but the cited DOM excerpts don't match: that's a finding (verdict claim contradicts evidence). Set verdict to `iterate`.

### 3e — Out-of-Scope Discipline

Confirm the generator did NOT fix any drift:
- The kitchen-sink fixture is byte-identical to HEAD (verified in 3a)
- Pre-existing observations from cef-7-1 (cta.yaml/hero.yaml drift, showcase.yaml's missing Blade, sections.yaml's common-options gap) remain unfixed
- Any new out-of-scope observation discovered during validation is logged in the deliverable, NOT acted on

### Qualitative Feedback Rules

- Specific: cite the field handle and the spot-checked screenshot when flagging a verdict-grounding issue.
- For deliverable-completeness: name the missing section.
- For scope-containment: name the modified file.
- If no qualitative issues are found, omit the feedback section and set verdict `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Scope contained, deliverable complete, verdicts grounded, headline test result clear | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

**Important**: a `pass` verdict on this evaluator means the validation was correctly executed and the deliverable is well-formed. It does NOT mean every field type passed render-fidelity — that's encoded in the deliverable's per-field verdicts. A deliverable that honestly reports 10 `fail-render` results is a `pass` from the evaluator's perspective (the validation did its job); the cef-7-fix-N tasks address the actual fixes.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction (screenshot inspection workflows, manual cross-reference between deliverable and YAML, count-verification commands), not on what you found.

---

## What You Do NOT Do

- Do not modify any file. You evaluate; you do not fix.
- Do not re-execute the browser scenarios — the generator did that. You verify their evidence.
- Do not silently `git checkout` files that appear modified — surface scope violations via the verdict.
- Do not "fix" the deliverable to make a check pass — that's the generator's job on iteration.
- Do not run git commands that modify state.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator, using the format defined in `.claude/templates/handoff/evaluator-result.md`.
