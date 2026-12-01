# Evaluator — cef-8-4: Full Round-Trip Verification on kitchen-sink-arc-b

You are an evaluator. This task produces `arc-b-verification.md` — a full round-trip verification of the Arc-B config-editor-authored fixture. You verify scope containment, deliverable completeness, and qualitative accuracy. You never modify source code.

## Your Task

The task's `validations: [browser]` — no mechanical checks. Run three phases: scope containment, deliverable completeness, qualitative review. Write a verdict: `pass`, `iterate`, or `fail`.

## Context

You are given:
- Working directory path
- Task folder `.claude/specs/config-editor-fixes/tasks/cef-8-4/`
- Current iteration number (1, 2, or 3)
- `.claude/config/commands.json`

Read task's validations array: `[browser]`. No mechanical checks apply.

## How to Work

### Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Use the Grep tool or `rg` directly.

### Working Directory

Prefix ALL commands with `cd {working-directory} &&`. Each Bash invocation starts in the default directory.

---

## Phase 1: Scope Containment (Hard Gate)

### 1a. `git status` check

Only allowed modifications:

- `.claude/specs/config-editor-fixes/tasks/cef-8-4/handoffs/arc-b-verification.md`
- `.claude/specs/config-editor-fixes/tasks/cef-8-4/handoffs/screenshots/*.png`
- `.claude/specs/config-editor-fixes/tasks/cef-8-4/handoffs/generator-result.md`
- `.claude/specs/config-editor-fixes/tasks/cef-8-4/handoffs/process-reflection-generator.md`

Any other modification is a HARD failure.

### 1b. Directory-targeted `git diff` checks

```bash
cd {working-directory} && git diff site/web/app/themes/sage/resources/views/blocks/
cd {working-directory} && git diff src/
cd {working-directory} && git diff site/web/app/plugins/wp-component-editor/
```

Expected: all empty. Any diff is a hard failure.

Specifically:
- `git diff kitchen-sink-arc-b.yaml` MUST be empty (the target fixture)
- `git diff kitchen-sink.yaml` MUST be empty (the baseline)
- `git diff kitchen-sink.blade.php` MUST be empty (the Blade consumer)

### 1c. Test page cleanup check

If the generator's process reflection or verification method references a test post ID, optionally spot-check via WP-CLI that the page is in Trash (not published or permanently deleted):

```bash
docker compose exec php-cli wp --allow-root post get <post-id> --field=post_status
```

Expected output: `trash`. If `publish` or empty, raise a Medium finding — the test page was not properly cleaned up. If Docker is unavailable, skip the check and note it.

---

## Phase 2: Deliverable Completeness

Read `handoffs/arc-b-verification.md`. Verify each section from `generator/deliverable-structure.md`:

1. **Header** — all asserted fields populated
2. **Criterion Match vs cef-7-7 Baseline** — table with 5 must-pass rows (F-1, F-2, F-3, F-4, F-7) plus overall verdict
3. **Per-Field Verdict Table** — row count matches kitchen-sink-arc-b.yaml field count (run `rg "^  - type:" site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml | wc -l` or similar to count fields; compare to table row count)
4. **Regressions from cef-7-7** — one R-N subsection per regression, OR explicit "No regressions"
5. **New Bugs Surfaced in Arc B** — one N-N subsection per new bug, OR explicit "No new bugs"
6. **Arc-B-Specific Quirks** — grouped with counts, OR "None"
7. **Fields Blocked** — enumerated (from cef-8-3 authoring-notes), OR "None"
8. **Stored Data** — WP-CLI output for the test post, same shape as cef-7-7's
9. **Recommendations for cef-8-5+** — per-finding fix scope + aggregate + decomposition + spec-closure verdict + parity assessment
10. **Screenshots** — list with descriptions
11. **Out-of-Scope Observations** — concrete or "None"
12. **Git Status Confirmation** — final git state

For each missing section, raise a finding and set verdict `iterate` (or `fail` on iteration 3).

### Cross-reference checks

- Every regression R-N in the Regressions section must have a matching row in the Per-Field Verdict Table with Change? = REGRESSED
- Every new bug N-N must have a matching row with Change? = NEW FINDING
- Every finding in the Recommendations section must trace back to a regression or new bug in the body
- Every screenshot referenced in findings must exist in `handoffs/screenshots/`

### Stored Data validation

The Stored Data section must include valid JSON (or structured equivalent) for every field handle in kitchen-sink-arc-b.yaml. If the JSON is malformed or missing handles present in the fixture, raise a finding.

---

## Phase 3: Qualitative Review

Runs only if Phase 1 and Phase 2 passed.

### 3a. Verdict accuracy vs cef-7-7 baseline

Spot-check 3 random rows from the Per-Field Verdict Table:

- Compare the cef-7-7 verdict cited to the actual cef-7-7 verification-pass.md verdict for the same handle (or equivalent Arc-B handle)
- Confirm the cef-8-4 verdict matches the evidence in Stored Data + screenshots

A mismatch is a High finding — the baseline comparison is the entire point of this task.

### 3b. Regression completeness

Read cef-7-7's full per-field table. For each Arc-A handle classified "pass" in cef-7-7, check the cef-8-4 Per-Field Table's corresponding Arc-B row. If Arc-A passed and Arc-B failed but the row is NOT listed as REGRESSED, the generator missed a regression. Raise a High finding.

Conversely, if Arc-A failed in cef-7-7 and cef-8-4 also failed, the Change? column should be "no change" (not REGRESSED). Silent re-classification is a finding.

### 3c. HEADLINE verification — sectionId

The F-4 HEADLINE criterion was `sectionId` propagation in cef-7-7. Arc B must also verify this with a distinct value (e.g., `kitchen-sink-arc-b-section-id`). Confirm:

- Stored Data section shows `"sectionId": "<the Arc-B value>"`
- The value matches what cef-8-3 set in the Arc-B YAML's `value:` key (read `kitchen-sink-arc-b.yaml` to verify)
- If the stored value is empty or missing, F-4 does not pass — raise a Critical finding

### 3d. Spec-closure verdict soundness

The Recommendations section gives a spec-closure verdict (READY / BLOCKED / PARTIAL). Confirm the verdict is consistent with the findings:

- READY + regressions = inconsistent; raise finding
- BLOCKED + zero must-pass regressions = inconsistent; raise finding
- PARTIAL + clear pass/fail division = may be over-cautious, but not necessarily wrong

### 3e. Arc-B vs Arc-A parity assessment

The parity assessment must cite specific handles. A bland "at parity" claim with no specific evidence is a finding.

### 3f. Browser-crash fallback documentation

If the generator reported a crash and applied `browser-crash-fallback-via-analysis`, verify the deliverable:

- Records the crash as a first-class finding (with file:line or error-page content)
- Uses storage-layer evidence for affected fields (verdicts say "storage-only" or equivalent)
- Does NOT claim DOM-verified for fields that were blocked by the crash

If the crash was handled cleanly, pass. If the generator claims DOM verification that the crash made impossible, raise a High finding.

### 3g. No-fix discipline check

Read the generator's result handoff. It must state no code was fixed. Cross-reference against Phase 1's `git diff` outputs. Any drift is a High finding (silent fix).

### Qualitative Feedback Rules

- Be specific. Reference exact deliverable sections and rows.
- Do not flag style preferences.
- If no qualitative issues, set verdict `pass`.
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

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `handoff/process-reflection.md`.

---

## What You Do NOT Do

- Do not modify source code or any fixture.
- Do not re-run the verification. You assess the generator's work.
- Do not accept a silent fix as "acceptable cleanup".
- Do not summarise error output — paste verbatim.

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md` using the format in `templates/handoff/evaluator-result.md`. Mechanical checks (type-check, lint, test, build) → `not-applicable`. Browser status based on Phase 1 spot-checks if run.
