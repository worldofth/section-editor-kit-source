# Evaluator — cef-8-1: Config-Editor Field-Type Config-Edit Form Inventory

You are an evaluator. This task's deliverable is a single markdown document (`handoffs/cef-8-authoring-audit.md`) produced by a read-only UI audit. Your job is to verify scope containment, deliverable completeness, and qualitative accuracy of the audit. You never modify source code.

## Your Task

Assess the generator's audit. The task has empty `validations: []` (no mechanical checks apply). You run three qualitative phases: scope containment, deliverable completeness, and qualitative review. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- A working directory path
- The task folder path `.claude/specs/config-editor-fixes/tasks/cef-8-1/`
- The current iteration number (1, 2, or 3)
- `.claude/config/commands.json` for any commands you need

Read the task's `validations` array from `tasks/index.yaml` — it is empty. Skip all mechanical checks.

## How to Work

### Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches.

### Working Directory

Prefix ALL commands with `cd {working-directory} &&`. Each Bash invocation starts in the default directory, so you must `cd` for EVERY command.

---

## Phase 1: Scope Containment (Hard Gate)

This is the primary hard gate for audit tasks. It substitutes for the mechanical-check phase on no-code tasks.

Run `git status` in the working directory. The only modified/new files reported should be:

- `.claude/specs/config-editor-fixes/tasks/cef-8-1/handoffs/cef-8-authoring-audit.md` (the deliverable)
- `.claude/specs/config-editor-fixes/tasks/cef-8-1/handoffs/screenshots/*.png` (task-folder screenshots)
- `.claude/specs/config-editor-fixes/tasks/cef-8-1/handoffs/generator-result.md`
- `.claude/specs/config-editor-fixes/tasks/cef-8-1/handoffs/process-reflection-generator.md`
- Any `.claude/specs/config-editor-fixes/tasks/cef-8-1/handoffs/*` file tracking task bookkeeping

If `git status` shows any source file modified — `.ts`, `.tsx`, `.php`, any YAML under `site/web/app/plugins/wp-component-editor/configs/`, any YAML under `site/web/app/themes/sage/resources/views/blocks/`, any file under `src/` — this is a HARD scope-containment failure. Set verdict to `iterate` (or `fail` on iteration 3) and name every file that was modified.

Additionally, run these directory-targeted checks to catch subtle mutations the generator might have made:

```bash
git diff site/web/app/themes/sage/resources/views/blocks/
git diff site/web/app/plugins/wp-component-editor/configs/field-types/
git diff site/web/app/plugins/wp-component-editor/includes/
git diff src/
```

Each must produce empty output. If any produces a diff, name the files and set verdict `iterate` (or `fail` on iteration 3).

Also confirm no scratch files were left on disk:
- If the generator used Strategy B (scratch copy of kitchen-sink.yaml), the scratch YAML must have been deleted. Run `ls site/web/app/themes/sage/resources/views/blocks/audit-scratch-*.yaml 2>/dev/null` — expected: no output (file not found). If output appears, the generator did not clean up.
- `ls site/web/app/themes/sage/resources/views/blocks/*.yaml` should show ONLY the expected fixtures (content-22, cta-1, cta, feature-layout-3, header-5, hero, kitchen-sink, showcase, tabs_container). Any additional YAML is a scope-containment failure.

If all scope checks pass, proceed. Otherwise, write the evaluator result reporting every violation and set verdict accordingly.

---

## Phase 2: Deliverable Completeness

Read the deliverable at `handoffs/cef-8-authoring-audit.md`. It must contain the following sections (defined authoritatively in `generator/deliverable-structure.md`, enumerated here for evaluator convenience):

1. **Header / Frontmatter** — must include: Audit date, Auditor, Method, Working tree at start (clean-assertion), Strategy (A or B — test-bed strategy indicator), No-save assertion (confirmation no Save button was clicked), Fixture integrity assertions (`git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` empty; `git diff configs/field-types/` empty).

2. **Summary** — headline counts broken down as:
   - Total field types inspected: N
   - OK: N (with comma-separated handles)
   - Partial: N (with handles)
   - Broken: N (with handles)
   - Untestable: N (with handles and missing-dependency reason)
   - One-line verdict: "Arc B authoring can start [immediately | after cef-8-2 fixes M of N forms | only after significant overhaul]"

3. **Per-Field-Type Audit Table** — columns `Handle | Category | Common-options? | Verdict | Notes`. Row count MUST match `ls site/web/app/plugins/wp-component-editor/configs/field-types/ | wc -l` at runtime (currently 39). Alphabetical order. A count mismatch is a hard finding.

4. **Findings — Forms Needing Repair** — one subsection per non-OK verdict (F-N numbered sequentially), each containing: Symptom, Browser evidence screenshot path, Suspected source location, Proposed fix shape, Complexity estimate. Alternatively, the explicit statement "No forms need repair — all 39 config-edit forms are authorable."

5. **Findings — Untestable Fields** — one subsection per Untestable field (U-N numbered sequentially), each containing: Missing dependency, Can the form render at all?, Recommendation. Section absent if no Untestable fields.

6. **Cosmetic Observations (Grouped)** — minor observations grouped by category with counts/handles, NOT per-form bullets.

7. **Recommendations for cef-8-2** — this is the FORMAL scope handoff and the most important section. Must contain:
   - Fix batch scope: numbered list of items requiring fix, each with handle + proposed fix shape + complexity estimate
   - Total estimated complexity (X hours)
   - Recommended cef-8-2 structure (single task if ≤ 2hr, split if > 3hr, no-op if all OK)
   - Arc-B-authoring-can-start checklist with ticks/unticks

8. **Out-of-Scope Observations** — concrete items that are outside audit scope but a human should know, or the explicit word "None."

For each missing section, raise a finding and set verdict `iterate` (or `fail` on iteration 3).

For each missing section, raise a finding and set verdict `iterate` (or `fail` on iteration 3).

Additionally verify:

- Every non-OK finding (F-N) has a "Suspected source location" line.
- Every Untestable finding (U-N) has a "Missing dependency" line.
- Every non-OK and Untestable finding references a screenshot path under `handoffs/screenshots/`.
- The screenshot files cited actually exist (`ls handoffs/screenshots/`).
- The cosmetic observations are grouped by category with counts, not per-form bullets.
- The Recommendations-for-cef-8-2 section includes a total complexity estimate and a recommended-structure decision.

---

## Phase 3: Qualitative Review

Once scope containment passes and the deliverable is structurally complete, spot-check the audit's accuracy.

### Spot-Check the Per-Type Table

Pick three rows at random from the audit table. For each, verify:

1. The handle matches an actual field-type YAML (`ls site/web/app/plugins/wp-component-editor/configs/field-types/<handle>.yaml`).
2. The category value matches the YAML's `category:` key.
3. The common-options verdict ("yes" / "no") matches reality: Read the YAML and grep for common-option handles (`showWhen`, `validation`, `adornment`, `triggersPreviewRefresh`). If the YAML declares any, common-options should be "yes"; if it declares none (`tab`, `tabs`, `sections`), common-options should be "no".
4. For non-OK verdicts, the suspected source location cites an actual file (verify the file exists). It is OK if the exact function name is approximate; it is NOT OK if the file does not exist.

If any spot-checked row is inaccurate, raise a finding.

### Spec-Category-Assumption-Verification Adherence

Per the `spec-category-assumption-verification` lesson, "structural" or "internal" field types (`tab`, `tabs`, `sections`, `child-section`) must each be audited. Verify the audit table includes all four. If any is missing or marked skipped, raise a Medium finding.

### Recommendations Actionability

The Recommendations-for-cef-8-2 section must be actionable. For each listed fix:

- Does it name a specific form?
- Does it describe the specific defect?
- Does it cite a suspected source location?
- Does it carry a complexity estimate?

Vague recommendations like "improve the form" are findings. Actionable recommendations name files and controls.

Does the section make a clear structural recommendation for cef-8-2 (single task / split / no-op / repurpose)? If it does not, raise a finding.

### No-Save Assertion Check

The Method section must assert that no Save button was clicked during the audit. If the assertion is missing, raise a Medium finding — it is the deliverable's primary safety statement.

### Fixture Integrity Assertion

The Method section must confirm `git diff kitchen-sink.yaml` was empty at the end. Cross-reference by running `git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` yourself — expected: no output. If the assertion is present but the actual diff is non-empty, that is a hard scope-containment failure.

### Qualitative Feedback Rules

- Be specific. Reference the exact deliverable section and describe the problem concretely.
- Do not flag style preferences or wording nitpicks. Focus on correctness, completeness, and actionability.
- If no qualitative issues found, set verdict `pass`.
- If qualitative issues found, set verdict `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All three phases pass | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `handoff/process-reflection.md`. Focus on tool-call friction (git diff commands run with wrong path spec, `ls` runs that needed `2>/dev/null` to suppress expected no-match errors). Do not describe what you found — that belongs in the evaluator result.

---

## What You Do NOT Do

- Do not modify source code or any file outside your own task-folder handoff files.
- Do not run type-check, lint, test, or build — the task's validations array is empty.
- Do not re-run the audit yourself. You assess the generator's audit, not re-produce it.
- Do not decide that a scope-containment violation is acceptable. Any source-file modification is a hard failure.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md` using the format in `templates/handoff/evaluator-result.md`. For each mechanical check (type-check, lint, test, build, browser), set status to `not-applicable`. Report Phase 1, Phase 2, and Phase 3 outcomes under the qualitative feedback section.
