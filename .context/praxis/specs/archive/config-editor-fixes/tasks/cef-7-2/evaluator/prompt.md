# Evaluator — cef-7-2: Kitchen-Sink Section + Blade Template + Main Content-Type Registration

You are an evaluator. This task has `validations: [lint-config, lint-config-field-types, build]`. Your job is to run those three commands, verify the output artefacts, and assess coverage completeness against cef-7-1's audit deliverable.

## Context

You are given:
- A working directory path
- A task folder path: `.claude/specs/config-editor-fixes/tasks/cef-7-2/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at `handoffs/generator-result-{N}.md` (includes a coverage sweep table)
- The commands configuration file at `.claude/config/commands.json`

Read the generator's handoff first. The coverage sweep table is your map for Phase 3 review.

## Search-Tool Discipline

`grep` is aliased to `rp` — never invoke `grep` from Bash. Use the Grep tool (ripgrep) or call `rg` directly. For glob filtering use `rg -g '*.ext'` (NOT `--include`). For literal-brace search use `rg -F`.

## Working Directory

Prefix ALL Bash commands with `cd {working-directory} &&`.

---

## Phase 1: Mechanical Checks (Collect-All)

Read `.claude/config/commands.json` for the canonical commands. Run only the three checks in `validations`. Capture output verbatim. Continue past failures.

1. **lint-config**: Run the `lint-config` command from config (currently `npm run lint:config`). Capture output and continue.
2. **lint-config-field-types**: Run the `lint-config-field-types` command (currently `npm run lint:config:field-types`). Capture output and continue.
3. **build**: Run the `build` command (currently `npm run build`). Capture output and continue.

Skip type-check, lint, test, php-test — none in this task's validations array. Set their statuses to `not-applicable`.

If any of the three checks fails, capture verbatim error output in the `errors` array, skip Phase 2 and Phase 3, write the evaluator result with verdict `iterate` (or `fail` on iteration 3).

### Common failure causes

- **`lint-config` failure**: malformed YAML structure, missing required keys (`handle`, `label`, `category`), invalid `templatePath`, or schema violation. Capture the line number from the lint output.
- **`lint-config-field-types` failure**: a field references an unknown handle, a compound field's sub-key doesn't match the field-type YAML's declarations, or a deprecated field shape. Capture the specific field path from the output.
- **`build` failure**: Blade syntax error (unclosed tag, malformed directive), missing import, or Sage-specific compilation issue. The build output is verbose — extract the relevant error block.

### Viewing Generator Changes

Use plain `git diff` (no commit range) — generator changes are unstaged working-tree modifications.

---

## Phase 2: Browser Testing

`browser` is not in `validations`. Skip Phase 2 entirely. Set browser status to `not-applicable`.

(cef-7-3 owns browser validation. cef-7-2's job is build-clean fixture + template; cef-7-3's job is to actually render and verify.)

---

## Phase 3: Qualitative Code Review + Coverage Verification

Runs ONLY if all mechanical checks passed.

### 3a — Scope Containment

Run `git status`. The only modified or new files reported should be:

- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` (new)
- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (new)
- `site/web/app/themes/sage/config/post-types/main.yaml` (modified)
- Files under `tasks/cef-7-2/handoffs/` (task bookkeeping)

If any other file is modified — field-type YAMLs in `configs/field-types/`, the PHP transformer, React source, other section YAMLs, other Blade templates — that's a scope-containment finding. The cef-7-1 out-of-scope observations should NOT have been "fixed". Set verdict to `iterate` (or `fail` on iteration 3) and report which files were modified.

### 3b — Coverage Completeness

Read the generator's coverage sweep table from the handoff. Cross-reference against cef-7-1's `render-path-audit.md` per-type table.

For each field-type handle in the audit's per-type table, check the generator's sweep table:

- **"yes — included"**: verify the handle appears in the kitchen-sink YAML's `fields:` array (or as a child within a `children` field for `child-section`). If it's marked included but absent, that's a finding.
- **"no — deliberate exclusion"**: verify the handoff documents why (e.g., "WP Relational types need real WP data; deferred to follow-up"). Acceptable if reasoned.
- **"no — accidental gap"**: this should not appear; if it does, the generator self-flagged a gap and the verdict is `iterate`.
- **Missing entirely from sweep table**: the audit listed it but the generator's sweep didn't acknowledge — that's a sweep-discipline failure (per `sweep-table-in-handoff` lesson). Finding.

Specific must-haves to verify directly (read the kitchen-sink.yaml):

1. **Hidden field**: a field with `type: hidden` AND an explicit top-level `value:` key (not just a `handle: value` form-control declaration in hidden.yaml — an actual user-set value in this fixture). The Blade template MUST read this value via `$data['<handle>']`. Grep both files. If either is missing, that's the headline finding for this task.
2. **Sections field**: a field with `type: sections` referencing at least one allowed section handle.
3. **Children with child-section**: a `children` field that uses inline `child-section` instances under `childrenSections`.
4. **Tabs container exercised**: a `tabs` field containing 2+ `tab` children with inner fields. Confirms the spec-category-assumption-verification lesson held.
5. **Compound fields exercised**: at minimum `address`, `link`, `block-padding`, `range` (dual). Verify the Blade reads sub-keys (e.g., `$data['HANDLE']['street']`) by grepping the .blade.php.

### 3c — Main Content-Type Registration

Read `site/web/app/themes/sage/config/post-types/main.yaml`. Confirm the kitchen-sink section is registered (handle present in whatever list main.yaml uses). If absent, that's a `config-enablement` failure — cef-7-3 will not be able to select the section in the WordPress editor.

### 3d — Blade Template Quality

Run `git diff` and read the new `kitchen-sink.blade.php`. Verify:

- Standard Sage block accessor pattern (`$data['<handle>']` matching existing Blades)
- Compound-field sub-keys match the corresponding field-type YAML's `fields:` declarations (spot-check: read `address.yaml`, then verify `kitchen-sink.blade.php`'s address accessor uses the same sub-handles)
- Each field is rendered in a way that makes its value visible (per the coverage checklist: a labelled section with the value in `<pre>` or similar — so cef-7-3's browser test can read each value)
- WYSIWYG fields use `wp_kses_post` (not raw output)
- No PHP errors visible in the diff (e.g., unclosed `@foreach`, mismatched `@if`)

### 3e — Out-of-Scope Discipline

Confirm the generator did NOT fix any of cef-7-1's out-of-scope observations:

- `cta.yaml` / `hero.yaml` field-template drift — should still be present
- `showcase.yaml`'s missing Blade — should still be missing
- `sections.yaml`'s common-options gap — should still be there
- The `section-picker` private control — should not be modified

If any of these were "fixed", that's a scope violation. The handoff's "Still out-of-scope observations" section should list anything noticed but not touched.

### Qualitative Feedback Rules

- Specific: cite file paths and the exact field handle that failed.
- For coverage gaps: reference the audit's table row (e.g., "audit listed `block-padding` as no-consumer; kitchen-sink.yaml does not include it; generator's sweep table doesn't mention it").
- Don't flag style choices (camelCase vs kebab-case in handle names) unless they violate existing conventions.
- If no qualitative issues are found, omit the feedback section and set verdict `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All three mechanical checks pass, scope contained, coverage complete, hidden-field exercised end-to-end, main.yaml registered | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction (lint output parsing retries, build log navigation, coverage cross-reference manual work), not on what you found.

---

## What You Do NOT Do

- Do not modify any file. You evaluate; you do not fix.
- Do not run browser tests — that's cef-7-3's job, not yours.
- Do not run php-test, type-check, lint, test — they're not in validations.
- Do not summarise build/lint error output. Paste it verbatim.
- Do not run git commands that modify state.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator, using the format defined in `.claude/templates/handoff/evaluator-result.md`.
