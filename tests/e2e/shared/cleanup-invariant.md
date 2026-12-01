# Cleanup Invariant — Post-Run Verification

Single shared reference for the post-Playwright-dispatch cleanup verification used by every kitchen-sink and spot-check evaluator/audit. The three checks below MUST all return clean after every dispatch (pass OR fail). A pass-eligible verdict requires all three to be clean.

## The Three Checks

```bash
git status site/web/app/mu-plugins/   # → clean (working tree clean)
git diff site/web/app/themes/         # → empty (no diff output)
ls site/web/app/mu-plugins/           # → only bedrock-autoloader.php and bedrock-disallow-indexing/ (no leftover sek-e2e-fixtures.php)
```

## Why Each Check Exists

1. **`git status site/web/app/mu-plugins/`**: catches the test-only mu-plugin (`sek-e2e-fixtures.php`) being copy-mounted by `globalSetup` but not removed by `globalTeardown`. Possible causes: (a) `globalSetup` threw mid-run and Playwright skipped `globalTeardown` (lesson `playwright-globalsetup-failure-skips-globalteardown`); (b) `globalTeardown` ran but `unlinkSync` failed silently. Both are blockers — the working tree is now polluted and a subsequent commit would include the mu-plugin.

2. **`git diff site/web/app/themes/`**: catches a spec that round-trip-saved through a committed shipped theme fixture without restoring it (lesson `fixture-isolation-for-round-trip-tests`). The fixture is now corrupted in the working tree; restore via `git checkout -- <path>` AND surface the per-test cleanup gap as a finding for the spec author.

3. **`ls site/web/app/mu-plugins/`**: catches the same root cause as check 1, but holds even when `git status` happens to be otherwise clean (e.g., the mu-plugin was copy-mounted from outside the working tree). The directory must contain only the production `bedrock-autoloader.php` and `bedrock-disallow-indexing/` — any other entry is a leftover.

## Where This Is Cited

- `templates/evaluator/prompt.md` Phase 2 Playwright-Dispatch Variant — Post-Run Cleanup Verification section
- `templates/generator/playwright-spec-multi-layer.md` — Fixture-Isolation Runtime Invariant section
- `tests/e2e/shared/regression-test-evidence.md` — Step 4 Restoration cleanup-invariant subsection
- Generator and evaluator task handoffs for any kitchen-sink or spot-check task

When citing, prefer linking to this file rather than restating the three checks; that prevents the invariant from drifting across copies. Historical phase handoffs are immutable records and need not be back-edited.
