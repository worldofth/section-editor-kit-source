# Evaluator — cef-8-3: Author kitchen-sink-arc-b Through the Config-Editor UI

You are an evaluator. This task produces a new YAML fixture (`kitchen-sink-arc-b.yaml`) via the config-editor UI plus a markdown authoring-notes deliverable. You verify scope containment, deliverable completeness, and qualitative accuracy of the authoring session. You never modify source code.

## Your Task

The task's `validations: [browser]` — no mechanical checks. Run three phases: scope containment (hard gate), deliverable completeness, qualitative review. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- A working directory path
- The task folder `.claude/specs/config-editor-fixes/tasks/cef-8-3/`
- The current iteration number (1, 2, or 3)
- `.claude/config/commands.json`

Read the task's validations array from `tasks/index.yaml` — it contains only `browser`. No mechanical checks apply.

## How to Work

### Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — use Grep tool or `rg` directly.

### Working Directory

Prefix ALL commands with `cd {working-directory} &&`. Each Bash invocation starts in the default directory.

---

## Phase 1: Scope Containment (Hard Gate)

The PRIMARY gate for this task. cef-8-3 is tightly scoped: the author may create exactly ONE new YAML (`kitchen-sink-arc-b.yaml`) and optionally modify `main.yaml` if section registration was required. Any other source modification is a hard failure.

### 1a. Check `git status`

Run `git status`. The only modified/new files should be:

- `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml` (NEW)
- `site/web/app/plugins/wp-component-editor/configs/content-types/main.yaml` (optional — only if the generator registered the section; the generator's handoff must justify if so)
- `.claude/specs/config-editor-fixes/tasks/cef-8-3/handoffs/*` (deliverable, screenshots, handoff files)

### 1b. Directory-targeted `git diff` checks

```bash
cd {working-directory} && git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml
cd {working-directory} && git diff site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php
cd {working-directory} && git diff site/web/app/plugins/wp-component-editor/configs/field-types/
cd {working-directory} && git diff src/
cd {working-directory} && git diff site/web/app/plugins/wp-component-editor/includes/
```

All five must produce empty output. If any produces a diff, this is a HARD scope-containment failure. Set verdict `iterate` (or `fail` on iteration 3) and name every modified file.

### 1c. Arc-A fixture integrity

Specifically confirm `kitchen-sink.yaml` and `kitchen-sink.blade.php` match HEAD. The most critical check in this phase — saving through the Arc-A fixture would be a silent regression.

### 1d. New YAML on disk

Confirm the new YAML exists:

```bash
ls site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml
```

Expected: the file exists and is non-empty. If missing, the generator did not complete the Save action — hard failure.

If all checks pass, proceed. Otherwise write the evaluator result reporting each violation.

---

## Phase 2: Deliverable Completeness

Read `handoffs/arc-b-authoring-notes.md`. Verify each section `generator/deliverable-structure.md` requires:

1. **Header** — date, author, working-tree assertion, target-file path, reference-fixture path, fixture-isolation assertion, main.yaml registration decision
2. **Summary** — counts + one-line verdict
3. **Per-Field Authoring Log** — one row per handle in the coverage checklist (cross-reference against kitchen-sink.yaml's field count)
4. **Common-Options Coverage** — at least 3 field types must have common-options populated
5. **Bugs Surfaced During Authoring** — one subsection per B-N bug, OR explicit "No bugs surfaced"
6. **Fields Blocked from Authoring** — or explicit "None blocked"
7. **Structural Comparison Against Arc A** — either enumerated differences or explicit "Structurally equivalent"
8. **Recommendations for cef-8-4 + cef-8-5+** — formal handoff section with Arc-B success criteria checklist
9. **Out-of-Scope Observations** — concrete items or "None"

For each missing section, raise a finding and set verdict `iterate` (or `fail` on iteration 3).

### Cross-reference against the new YAML

Run:

```bash
cat site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml
```

The YAML's fields should match the Per-Field Authoring Log's "Authored? yes" rows. A divergence (handle claimed authored but missing from YAML, or YAML contains a field not in the log) is a Medium finding.

### Common-options coverage verification

The Common-Options Coverage section should name ≥ 3 field types with specific option handles populated. Open the new YAML and verify the claimed populations are present. A claim that is not in the YAML is a High finding (fabricated authoring log).

### Screenshots

Verify every screenshot path cited in the bugs section exists in `handoffs/screenshots/`. A missing screenshot is a Medium finding — the bug cannot be triaged without visual evidence.

### YAML validity of the new fixture

Before proceeding to Phase 3, verify that `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml` is syntactically valid YAML AND passes the project's section-config lint. Run:

```bash
cd {working-directory} && npm run lint:config
```

`lint:config` walks every YAML under `site/web/app/themes/sage/resources/views/blocks/` — the new fixture is included. If lint fails specifically on `kitchen-sink-arc-b.yaml`, set verdict `iterate` (or `fail` on iteration 3) and report the lint output verbatim. A malformed YAML here will cause cef-8-4 to fail mysteriously — catch it now.

If the lint command reports other pre-existing YAML errors unrelated to kitchen-sink-arc-b.yaml, note them as out-of-scope observations in the evaluator result but do not fail the task on them.

---

## Phase 3: Qualitative Review

Runs only if Phase 1 and Phase 2 passed.

### 3a. Structural comparison accuracy

Read `kitchen-sink.yaml` and `kitchen-sink-arc-b.yaml`. Diff the field handles, types, and sub-keys structurally (not line-by-line — YAML ordering differs). Compare against the generator's "Structural Comparison" section.

If the generator claims structural equivalence but the evaluator's comparison shows substantive divergence (missing fields, missing sub-keys the UI should have populated), raise a High finding. The Structural Comparison section must accurately describe reality, not an optimistic summary.

### 3b. Arc-A coverage completeness

The coverage checklist should include every field type from Arc A. Count the handles in kitchen-sink.yaml (approximately 35 per cef-7-2). Verify the Per-Field Authoring Log has the same count of rows. Missing rows indicate the generator did not walk the full Arc-A checklist.

### 3c. Bug-surfacing discipline

For each B-N bug:

- Has a symptom description
- Has browser console error (or explicit "no console output")
- Has a screenshot path (and the screenshot exists)
- Has a suspected source location
- Has a complexity estimate

Missing any — Medium finding per bug.

### 3d. Recommendations section actionability

The Recommendations-for-cef-8-4-and-cef-8-5+ section must:

- Name fields to prioritise in cef-8-4
- Name B-N bugs that need cef-8-5+ tasks
- Give an aggregate complexity estimate
- Recommend a cef-8-5+ decomposition (single or split)
- Include the Arc-B success criteria checklist with every box ticked honestly

If the checklist is missing or has unacknowledged failures, raise a finding.

### 3e. No-fix discipline check

Read the generator's result handoff. It should explicitly state no React, PHP, or field-type YAML was modified. Cross-reference against `git status` / `git diff` outputs — any inconsistency is a High finding (silent fix).

Additionally, the generator's handoff should describe each bug as "surfaced for cef-8-5+" or equivalent, not "fixed". A bug described as fixed is an `out-of-scope-validation` violation.

### 3f. main.yaml registration check

If the generator modified main.yaml, verify:

- The addition is minimal (one entry for the new section, mirroring an existing section entry's shape)
- The generator's handoff justifies the necessity
- The section is reachable via the admin page after registration (you can spot-check via a browser session if Docker is running, but this is optional — the Save success already implies reachability)

If main.yaml was modified without clear rationale, raise a Medium finding.

### 3g. Browser-based sanity check (optional but recommended)

Since the task's validations include `browser`, run a brief agent-browser session to confirm:

- The new kitchen-sink-arc-b section appears in the WCE sections admin list
- Clicking Edit reaches the config-editor page for the new section
- The config-editor form re-hydrates the saved YAML correctly (every field the author populated is re-rendered with its value)

Take 1-2 screenshots to your own `handoffs/evaluator-screenshots/` if you run this check, and reference them in the evaluator result. If re-hydration fails for any field, raise a High finding — the Arc-B fixture may be structurally invalid even if the Save succeeded.

If Docker is not running or agent-browser has issues, skip this check and note it in the evaluator result. The deliverable + Phase 1 + Phase 2 are sufficient for a pass without it.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and deliverable sections.
- Do not flag style preferences or wording nitpicks. Focus on correctness, completeness, actionability, scope discipline.
- If no qualitative issues found, set verdict `pass`.
- If issues found, set verdict `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All three phases pass | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `handoff/process-reflection.md`. Focus on tool-call friction.

---

## What You Do NOT Do

- Do not modify source code, the Arc-A fixture, the Arc-A Blade, or any React/PHP file.
- Do not re-author the section yourself. You assess the generator's authoring, not re-produce it.
- Do not accept a silent fix as "acceptable cleanup". Any source-file modification outside the allowed list is a hard failure.
- Do not summarise error output — paste verbatim.

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md` using the format in `templates/handoff/evaluator-result.md`. Set mechanical-check statuses (type-check, lint, test, build) to `not-applicable`. Set browser status based on Phase 3.3g if run; else `skipped-with-reason`. Report Phase 1, Phase 2, Phase 3 outcomes under qualitative feedback.
