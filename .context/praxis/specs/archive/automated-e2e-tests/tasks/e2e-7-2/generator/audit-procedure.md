# Audit Procedure — Deliberate-Regression Sanity Test

This file is the runbook the audit follows. The auditor reads it end-to-end before starting and executes the steps in order without improvising.

## Goal

Validate the spec's load-bearing acceptance criterion: **"a deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run"**. This is the closure for assumption A10.

The audit produces `tests/e2e/shared/regression-test-evidence.md` as its sole deliverable. No code is fixed; no fixture is permanently modified.

## Working Directory

All commands run from `/data/projects/wp-component-editor/`.

## Four-Step Procedure

### Step 1 — Pick a regression candidate

The spec.md problem statement names five candidates:

- **pa-8.5-2**: silent global-section data loss in CMS-mode save round-trip (premium plugin's CMS-mode global section reconciliation)
- **pa-9-2**: apiFetch contract mismatch (the `wp.apiFetch({ parse: false })` REJECTS-with-Response trap; the original symptom: blocked-dialogue silently never opened in browser despite passing unit tests)
- **cef-5-3**: corrupted committed shipped fixture during round-trip save (cef-5-3 saved through `content-22.yaml` and committed the reduced state)
- **pa-9.5-5**: MySQL temporary-table reopen — **NOT a candidate** for this audit. This regression surfaces only in PHPUnit; the kitchen-sink does not run PHPUnit. Picking pa-9.5-5 would invalidate the audit because the kitchen-sink cannot detect it. The deliverable would record "kitchen-sink does not catch" — a true negative, not a positive validation.
- **Phase-7/8 reconciliation fixes from `config-editor-fixes`** (e.g., cef-7-3, cef-7-5, cef-7-6, cef-7-8, cef-8-2, cef-8-3, cef-8-5): broad reconciliation regressions; check git history for any one of these commits and consider it a candidate.

#### Selection criterion

The candidate MUST be a genuine PHP-WP-React-PHP cycle regression (the kitchen-sink can detect it via Layer 2 + Layer 3 readback) — NOT a PHP-only regression (unit-test-detectable; kitchen-sink would miss). The discriminator:

- **PHP-only**: a bug whose symptom appears in PHPUnit alone, doesn't traverse the JSON boundary, doesn't require React rendering. Example: pa-9.5-5 (MySQL temporary-table reopen). **Exclude these candidates.**
- **PHP-WP-React-PHP cycle**: a bug whose symptom requires the PHP→JSON→React→PHP cycle to manifest. The save handler returns success, the data is dropped on the way to disk OR the rendered HTML doesn't reflect the saved values. Example: pa-8.5-2 (global-section data loss in CMS mode), pa-9-2 (apiFetch rejection-shape — would cause Chain 6 clipboard variant to silently fail), cef-5-3 (fixture corruption during round-trip — Chain 1 + Chain 2 round-trips would reveal). **These are valid candidates.**

#### Recommended pick: pa-8.5-2 OR cef-5-3

Both are concrete, well-documented, and the kitchen-sink's Chain 4 (publish + render) and Chain 5 (global section creation + reference) directly exercise the failure modes. The auditor picks ONE; the choice and rationale are recorded in the deliverable's Header section.

#### How to find the regression's SHA

For pa-8.5-2:

```bash
cd /data/projects/wp-component-editor/ && \
  git log --oneline --all | rg -i 'pa-8\.5-2'
```

For cef-5-3:

```bash
cd /data/projects/wp-component-editor/ && \
  git log --oneline --all | rg -i 'cef-5-3'
```

For Phase 7/8 cef commits:

```bash
cd /data/projects/wp-component-editor/ && \
  git log --oneline --all | rg -i 'cef-(7|8)'
```

The candidate SHA is the FIX commit (the commit whose parent has the regression). To introduce the regression, you revert the fix.

### Step 2 — Introduce the regression

Use `git apply -R` (preferred — non-mutating relative to git ref state) or `git revert --no-commit <fix-sha>` (alternative).

Preferred shape using `git apply -R`:

```bash
cd /data/projects/wp-component-editor/ && \
  git show <fix-sha> | git apply -R
```

This applies the inverse of the fix-commit's diff to the working tree. The working tree now has the regression; HEAD does not. `git status` shows the reverted files as modified.

Alternative shape using `git revert --no-commit`:

```bash
cd /data/projects/wp-component-editor/ && \
  git revert --no-commit <fix-sha>
```

This stages the inverse diff. `git status` shows the reverted files as staged.

**Either shape is acceptable. The choice MUST be recorded in the deliverable's Procedure section so the restoration step matches.**

#### Verify the regression is in place

```bash
cd /data/projects/wp-component-editor/ && \
  git diff <fix-sha>~1 -- <fix-touched-files> | head -50
```

The diff against the parent of the fix commit should be empty (the working tree now matches the pre-fix state). If non-empty, the regression introduction was incomplete; investigate before proceeding.

### Step 3 — Run the kitchen-sink against the regressed tree

Run both projects:

```bash
cd /data/projects/wp-component-editor/ && \
  START_FREE=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free 2>&1 | tee /tmp/kitchen-sink-free-regressed.txt ; \
  END_FREE=$(date +%s%3N) && \
  echo "kitchen-sink-free wall-clock: $((END_FREE - START_FREE)) ms"
```

```bash
cd /data/projects/wp-component-editor/ && \
  START_PREM=$(date +%s%3N) && \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium 2>&1 | tee /tmp/kitchen-sink-premium-regressed.txt ; \
  END_PREM=$(date +%s%3N) && \
  echo "kitchen-sink-premium wall-clock: $((END_PREM - START_PREM)) ms"
```

Capture all output to `/tmp/kitchen-sink-{env}-regressed.txt` for the deliverable to cite. The kitchen-sink is expected to fail on at least one chain — that IS the validation. Record:

- Which chain caught the regression (Chain 1, 2, 3, 4, 5, or 6)
- Which environment caught it first (free, premium, or both)
- The failing assertion's spec file:line and the assertion text
- The trace.zip path under `test-results-kitchen-sink-{env}/`
- The triage-summariser report (run `summarise(tracePath)` from `tests/e2e/shared/triage-summariser.ts` on the failing test's trace; or invoke the run-e2e route to get the seven-section report)

If the kitchen-sink passes against the regressed tree, the regression was either:
- Not actually introduced (Step 2 failed; verify with `git diff`)
- Not exercised by the kitchen-sink chains (the regression is PHP-only and the candidate selection was wrong; pick a different candidate)
- Masked by a Layer 1-only assertion (the test passed without exercising Layer 2/3; this IS a finding — the kitchen-sink's regression-net is incomplete)

The third outcome is the most important for the audit: a kitchen-sink that passes against a real regression means the spec's central thesis is not yet validated. Record this as a Critical finding.

### Step 4 — Restore the working tree to byte-identical pre-audit state

```bash
cd /data/projects/wp-component-editor/ && \
  git checkout -- <reverted-files-list>
```

If `git revert --no-commit` was used in Step 2, also reset the index:

```bash
cd /data/projects/wp-component-editor/ && \
  git reset HEAD -- <reverted-files-list>
```

#### Verify byte-identical restoration

```bash
cd /data/projects/wp-component-editor/ && \
  git status
```

Expected: only `tests/e2e/shared/regression-test-evidence.md` is modified (or untracked, if newly created). All other paths in the working tree are byte-identical to HEAD.

```bash
cd /data/projects/wp-component-editor/ && \
  git diff
```

Expected: empty diff EXCEPT for `regression-test-evidence.md`. If any other file shows a diff, the restoration was incomplete; re-run `git checkout --` against that file before declaring done.

#### Re-run the kitchen-sink against the restored tree

This is mandatory: it confirms the catch-and-restore cycle did not leave residue and that the restored tree passes the suite cleanly.

```bash
cd /data/projects/wp-component-editor/ && \
  npx playwright test --project=kitchen-sink-free --output=test-results-kitchen-sink-free-restored 2>&1 | tee /tmp/kitchen-sink-free-restored.txt ; \
  npx playwright test --project=kitchen-sink-premium --output=test-results-kitchen-sink-premium-restored 2>&1 | tee /tmp/kitchen-sink-premium-restored.txt
```

Both must pass. If either fails, the restoration was incomplete; investigate.

#### Verify post-run cleanup invariant

```bash
cd /data/projects/wp-component-editor/ && \
  git status site/web/app/mu-plugins/ ; \
  git diff site/web/app/themes/ ; \
  ls site/web/app/mu-plugins/
```

All three must be clean (per the kitchen-sink cleanup contract).

## Deliverable Structure

Write `tests/e2e/shared/regression-test-evidence.md` with the following sections:

### Header

- Audit date (today's date in ISO format)
- Author: e2e-7-2 (this generator)
- Working tree at start: branch + HEAD SHA via `git rev-parse HEAD`
- Target audited: kitchen-sink scenario suite (`tests/e2e/free/kitchen-sink.spec.ts`, `tests/e2e/premium/kitchen-sink.spec.ts`)
- Reference artifact: the chosen regression's fix SHA + commit message snippet
- Fixture-isolation assertion: "this audit mutates the working tree mid-flight (Step 2 introduces the regression). The mutation is reverted in Step 4. Final post-audit `git status` shows only `regression-test-evidence.md` modified."
- Autonomous-vs-live boundary: not applicable (the kitchen-sink is autonomously dispatchable; no live human facilitation needed for this audit class)

### Summary

- Regression candidate chosen: name + SHA + one-sentence explanation of the bug class
- Catch verdict: `caught` / `missed` / `partially-caught` (caught by some chains but not others)
- Time-to-catch: chain + assertion + wall-clock from dispatch start
- Restoration verified clean: yes / no
- Re-run-after-restore verdict: pass / fail / partial

### Procedure

- Step 1 outcome: candidate selected and rationale (why this candidate is a genuine PHP-WP-React-PHP cycle regression, not PHP-only)
- Step 2 outcome: revert mechanism used (`git apply -R` vs `git revert --no-commit`); files modified by the revert; pre-revert verification (`git diff <sha>~1 ...` empty)
- Step 3 outcome: kitchen-sink dispatch results (per-environment per-chain pass/fail; failing chain identified; failing assertion file:line + text; trace.zip path + triage-summariser report)
- Step 4 outcome: restoration command(s) used; post-restoration `git diff` empty (except deliverable); re-run-after-restore both green; cleanup invariant verified

### Regression Catch Verdict

```
Candidate: <pa-8.5-2 | pa-9-2 | cef-5-3 | other>
Fix SHA: <hash>
Bug class: <PHP-WP-React-PHP cycle> (e.g., "global-section data-loss in CMS-mode save round-trip")

| Chain | Free | Premium |
|-------|------|---------|
| Chain 1 (sections) | <pass / fail> | <pass / fail> |
| Chain 2 (post-type) | <pass / fail> | <pass / fail> |
| Chain 3 (live preview) | n/a | <pass / fail> |
| Chain 4 (publish + render) | <pass / fail> | <pass / fail> |
| Chain 5 (globals) | <pass / fail> | <pass / fail> |
| Chain 6 (clipboard) | <pass / fail> | <pass / fail> |

Catch chain: <Chain N>, <env>
Catch assertion: <spec file:line> — `<assertion text>`
Time-to-catch: <wall-clock from dispatch start to failure>
Triage-summariser report: <path to trace.zip>
```

### Findings

- One per substantive finding with severity, symptom, suspected source, suggested follow-up
- Group by severity: Critical / High / Medium / Low

### Out-of-scope observations

- "Live facilitation not exercisable autonomously" — N/A (this is not a conversational-skill audit)
- Any non-regression-related observation surfaced during the dispatch (e.g., flakiness on a chain, unexpected log output, cleanup invariant near-violations)

### Recommendations for Phase 8 (lessons + template catalogue)

- New lesson candidates emerging from this validation
- Template catalogue updates suggested
- Reference doc additions for the run-e2e route

### Git status confirmation

Final `git status` output snippet showing only `regression-test-evidence.md` modified.

## What You DO NOT Do

- Do NOT commit the regression revert under any circumstance. Step 4's restoration is non-negotiable; verify byte-identical state before declaring done.
- Do NOT modify any production code (`site/web/app/plugins/**`, `site/web/app/themes/**`).
- Do NOT modify the kitchen-sink spec to make it catch the regression. The catch IS the validation; if the spec misses the regression, that's a Critical finding.
- Do NOT pick pa-9.5-5 as the regression candidate (PHPUnit-only; kitchen-sink cannot detect).
- Do NOT skip the re-run-after-restore step. It is the byte-identical-restoration verification.
