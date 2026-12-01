# Evaluator: e2e-7-2 (deliberate-regression sanity test — audit)

You are an evaluator for an **audit task**. The deliverable is a single named markdown document (`tests/e2e/shared/regression-test-evidence.md`). The audit's no-fix discipline means most mechanical checks are N/A; the load-bearing evaluator dimensions are **scope containment** (only the deliverable is modified) and **catch-and-restore verification** (the regression revert was applied, the kitchen-sink dispatched, and the working tree restored byte-identical to HEAD before handoff).

You never modify source code or project files.

## Your Task

Assess the audit deliverable produced by the generator. Run the limited mechanical checks per the validations array, run a re-dispatch of the kitchen-sink against the (claimed-restored) working tree, then run the audit-evaluator's qualitative review focused on scope containment, catch-verdict integrity, and deliverable completeness. Write a verdict: `pass`, `iterate`, or `fail`.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E`. Use the Grep tool or `rg` directly.
>
> **Literal-brace search**: use `rg -F` for literal-brace matches.

---

## Phase 1: Mechanical Checks (Collect-All)

The task's `validations` array is `[type-check, lint, browser]`. (No `test` because no Vitest changes; no `build` because no source code changes ship.)

1. `cd /data/projects/wp-component-editor/ && npm run type-check`
2. `cd /data/projects/wp-component-editor/ && npm run lint`

For each that fails, capture the full error output verbatim. Per `lessons/test-failures-never-out-of-scope`: a failed mechanical check is `iterate` (or `fail` on iter 3).

If either fails, skip Phase 2 and Phase 3.

---

## Phase 2: Browser Testing — Kitchen-Sink Re-Dispatch (verify post-restore)

This phase runs ONLY if mechanical checks passed. The validation here is twofold:

1. **Confirm the working tree is byte-identical to HEAD** (except for the deliverable). The audit's restoration step claimed to do this; the evaluator verifies.
2. **Confirm the kitchen-sink passes against the restored tree** — re-dispatch both projects and assert green. This confirms the catch-and-restore cycle did not leave residue and that the deliverable's catch verdict is grounded in a real catch (the regression was actually present during the audit's dispatch and is now actually absent).

### Pre-Dispatch Working Tree Verification

Before any dispatch:

```bash
cd /data/projects/wp-component-editor/ && \
  git status ; \
  git diff --stat
```

Expected: only `tests/e2e/shared/regression-test-evidence.md` appears in the status (modified or untracked depending on first vs subsequent run). Possibly task-folder screenshots under `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7-2/handoffs/screenshots/` if the audit captured any. Nothing else.

Specifically confirm via explicit `git diff` against the regression-revert candidates:

```bash
cd /data/projects/wp-component-editor/ && \
  git diff -- 'site/web/app/plugins/' ; \
  git diff -- 'src/' ; \
  git diff -- 'tests/e2e/free/kitchen-sink.spec.ts' 'tests/e2e/premium/kitchen-sink.spec.ts'
```

All three diffs must be empty. If any is non-empty, the restoration was incomplete. Set verdict to `iterate` (or `fail` on iter 3) and report which path retained the regression diff.

### Pre-Dispatch Environmental Checks

Same as e2e-7-1's evaluator (Playwright-Dispatch Variant):

1. Permalink structure on both Docker sites (non-empty).
2. `WCE_E2E_FIXTURES` and `WCE_E2E_FIXTURES_PATH` propagation — implicit in globalSetup; the evaluator can rely on globalSetup's verification.
3. No leftover `wce-e2e-fixtures.php` in `site/web/app/mu-plugins/` before dispatch.

### Re-Dispatch Both Projects with Wall-Clock Measurement

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free && \
  END=$(date +%s%3N) && \
  echo "kitchen-sink-free wall-clock: $((END - START)) ms"
```

```bash
cd /data/projects/wp-component-editor/ && \
  START=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium && \
  END=$(date +%s%3N) && \
  echo "kitchen-sink-premium wall-clock: $((END - START)) ms"
```

**Both dispatches MUST pass.** A failure here means either:

- The audit did NOT actually restore the working tree (the regression is still present in the runtime). Verdict `iterate` / `fail`; finding cites the failing chain + the restoration gap.
- The kitchen-sink suite has a flake / regressed since e2e-7-1 was passed. Apply the stash-test pattern as a diagnostic only (verdict still iterate per `test-failures-never-out-of-scope`).

### Post-Run Cleanup Verification

```bash
cd /data/projects/wp-component-editor/ && \
  git status site/web/app/mu-plugins/ ; \
  git diff site/web/app/themes/ ; \
  ls site/web/app/mu-plugins/
```

All three must be clean. A pass-eligible verdict requires all three clean.

---

## Phase 3: Qualitative Code Review — Audit Deliverable Inspection

This phase runs ONLY if mechanical checks passed AND re-dispatch passed AND post-run cleanup verified clean.

### Scope-Containment Check (audit-task primary qualitative dimension)

Per the canonical evaluator template's Scope-Containment Check section. Run:

```bash
cd /data/projects/wp-component-editor/ && \
  git status
```

The only modified/new files reported should be:

- `tests/e2e/shared/regression-test-evidence.md` (the deliverable; new or modified)
- Possibly task-folder bookkeeping artifacts: `handoffs/generator-result-{N}.md`, `handoffs/process-reflection-generator.md`, `handoffs/index.yaml`, `handoffs/screenshots/*`
- Possibly `progress/index.yaml` and `progress/session-{NNN}.md` (added by the documentation step — but the documentation step runs AFTER this evaluator step, so likely NOT yet present at evaluator runtime)
- Possibly `tasks/index.yaml` (modified by the documentation step — same caveat)

If `git status` shows ANY source file modified — under `src/`, `site/`, `tests/e2e/free/`, `tests/e2e/premium/`, `tests/e2e/mu-plugin/`, `tests/e2e/shared/global-{setup,teardown}.ts`, `tests/e2e/shared/triage-summariser.ts`, `playwright.config.ts`, etc. — this is a hard scope-containment failure. The audit's no-fix discipline did not hold; the restoration was incomplete OR the auditor fixed something they observed. Set verdict to `iterate` / `fail`. Report which files were modified and the diff.

### Deliverable Completeness Check

Read `tests/e2e/shared/regression-test-evidence.md`. Verify it contains the eight required sections per `audit-procedure.md`:

1. **Header** — audit date, author, working-tree-at-start (HEAD SHA), target audited, reference artifact (regression SHA), fixture-isolation assertion.
2. **Summary** — regression candidate + SHA + bug class one-liner; catch verdict; time-to-catch; restoration verified clean; re-run-after-restore verdict.
3. **Procedure** — Steps 1-4 outcomes recorded.
4. **Regression Catch Verdict** — block with chain×environment table + catch chain + catch assertion + time-to-catch + triage-summariser report path.
5. **Findings** — categorised by severity. Empty Findings is valid (no non-regression issues surfaced); the section heading must still appear.
6. **Out-of-scope observations** — any non-regression-related observation. Empty is valid; the heading must still appear.
7. **Recommendations for Phase 8** — lesson + template + reference doc candidates.
8. **Git status confirmation** — final `git status` showing only the deliverable.

A missing required section is a finding (Medium). A section present but empty (with a "no findings" note) is acceptable.

### Catch-Verdict Integrity Check

The deliverable's catch verdict MUST be one of three values: `caught` | `missed` | `partially-caught`. For each:

- **`caught`**: the deliverable's Regression Catch Verdict block names a specific chain × environment + a specific failing assertion + a wall-clock-to-catch number + a trace.zip path. Verify the cited assertion file:line exists in the spec body via `rg -F "<assertion text>" tests/e2e/{free,premium}/kitchen-sink.spec.ts` (or by reading the spec at the cited line).
- **`missed`**: the deliverable's Findings section MUST include a Critical entry naming the bug class that should have been caught and the chain that failed to catch it. A `missed` verdict without a Critical finding is incomplete (the audit's value is in surfacing the gap, not just reporting "no catch").
- **`partially-caught`**: the deliverable's Regression Catch Verdict block names which chains caught and which missed; the Findings section names the missed-chains as Critical or High depending on chain importance.

If the deliverable's verdict and supporting evidence don't align (e.g., verdict says `caught` but no chain × assertion is named), this is a finding (High).

### Selection Discriminator Verification

The deliverable's Header / Summary names the chosen regression candidate. Verify the candidate is a valid PHP-WP-React-PHP cycle regression (NOT a PHP-only regression like pa-9.5-5):

```bash
cd /data/projects/wp-component-editor/ && \
  rg -F 'pa-9.5-5' tests/e2e/shared/regression-test-evidence.md
```

If pa-9.5-5 is named as the chosen candidate, this is a Critical finding — the kitchen-sink cannot detect that regression by design (PHPUnit-only; no JSON boundary traversal). The audit's premise is invalid. Set verdict to `iterate` / `fail`.

### Cross-Source Schema Parity (for the deliverable)

Verify spelling-sensitive identifiers in the deliverable agree with current state:

```bash
cd /data/projects/wp-component-editor/ && \
  rg -F 'wce_e2e_test' tests/e2e/shared/regression-test-evidence.md ; \
  rg -F 'kitchen-sink-free' tests/e2e/shared/regression-test-evidence.md ; \
  rg -F 'kitchen-sink-premium' tests/e2e/shared/regression-test-evidence.md
```

A spec-name drift (e.g., the deliverable cites `wce_e2e_post` instead of `wce_e2e_test`) is a finding (Low — the audit's evidence chain is misnamed but the substantive verdict may still be valid).

### Build-Invariant Scope Containment

The audit MUST NOT modify production code, the kitchen-sink spec, the mu-plugin, the lifecycle scripts, or `playwright.config.ts`. After the audit's restoration step, `git diff` against each of these should be empty:

```bash
cd /data/projects/wp-component-editor/ && \
  git diff -- 'site/web/app/plugins/' ; \
  git diff -- 'src/' ; \
  git diff -- 'tests/e2e/free/kitchen-sink.spec.ts' 'tests/e2e/premium/kitchen-sink.spec.ts' ; \
  git diff -- 'tests/e2e/mu-plugin/' ; \
  git diff -- 'tests/e2e/shared/global-setup.ts' 'tests/e2e/shared/global-teardown.ts' 'tests/e2e/shared/triage-summariser.ts' ; \
  git diff -- 'playwright.config.ts'
```

All six diffs must be empty. A non-empty diff on any is a hard scope-containment failure.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths and line numbers.
- Do not flag style preferences in the deliverable's prose.
- Focus on catch-verdict integrity, scope containment, and required section presence.
- If no qualitative issues are found, omit the feedback section and set verdict to `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Mechanical checks pass; re-dispatch both green; scope contained; deliverable complete; no qualitative issues | `pass` |
| Any mechanical check fails (regardless of `baseline:true`), iter < 3 | `iterate` |
| Any mechanical check fails, iter = 3 | `fail` |
| Re-dispatch fails on either project (regression NOT actually restored, or unrelated regression) | `iterate` (iter < 3) / `fail` (iter = 3) |
| Cleanup invariant violated, iter < 3 | `iterate` |
| Scope-containment failure (source code modified beyond deliverable + handoff artifacts) | `iterate` (iter < 3) / `fail` (iter = 3) |
| Selection discriminator violated (pa-9.5-5 chosen as candidate) | `iterate` (iter < 3) / `fail` (iter = 3) |
| Catch-verdict integrity violated (verdict + evidence mismatch), iter < 3 | `iterate` |
| Required section missing in deliverable, iter < 3 | `iterate` |
| Qualitative issues only (Low / Medium), iter < 3 | `iterate` |
| Qualitative issues only, iter = 3 | `fail` |

**No baseline-pass exception**: per `lessons/test-failures-never-out-of-scope`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per the template format. Focus on tool-call friction patterns; do not describe what you checked or found.

---

## What You Do NOT Do

- Do not modify source code or project files. Do not fix code.
- Do not modify the audit deliverable. If the deliverable is incomplete, surface it as a finding; the generator iterates.
- Do not interpret whether errors are important or ignorable. Report exactly what tools report.
- Do not run git commands that modify state.
- Do not summarize error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include explicitly:

- Mechanical-check status per command (type-check, lint).
- Per-environment wall-clock + headroom for the re-dispatch.
- Per-chain pass/fail breakdown for the re-dispatch (must be all-pass — mirrors e2e-7-1's evaluator output).
- Pre-dispatch working tree verification: `git status` snapshot + per-path `git diff` results.
- Post-run cleanup verification: three rows.
- Scope-containment check: list of files appearing in `git status`; any non-deliverable source-file modifications flagged.
- Deliverable completeness check: eight required sections, present or absent.
- Catch-verdict integrity: verdict claimed + supporting evidence aligned (yes / no).
- Selection discriminator: candidate chosen + valid (PHP-WP-React-PHP cycle) or invalid (PHP-only / pa-9.5-5).
- Build-invariant scope containment: six diff paths each "empty" or "violation".
