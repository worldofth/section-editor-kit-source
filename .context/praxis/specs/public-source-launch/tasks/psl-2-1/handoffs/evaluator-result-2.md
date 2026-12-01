# Evaluator Result: psl-2-1 (iteration 2)

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: not-applicable
  browser: not-applicable
  check-prefix: passed-as-baseline   # exit 1 is the expected baseline; counts match exactly
  overall: passed

verdict: pass
iteration: 2
```

Scope of this iteration: re-assess F1 to F4 from `evaluator-result-1.md`. Nothing from iteration 1 that I verified (enumeration, dispositions, allowlist audit, plants, mutants M01/M03/M04/M05/M11) was touched by the generator's iteration-2 edits, which are limited to the test file, `reconcile.mjs`/`reconciliation.md` (one paragraph), and one `mapping.yaml` notes sentence.

## Phase 1: Mechanical checks

`git status --porcelain` was identical before and after the runs.

| Check | Command | Exit | Result |
|---|---|---|---|
| type-check | `npm run type-check` | 0 | clean |
| lint | `npm run lint` | 0 | clean |
| test | `npm run test -- --run` | 0 | 135 files, 2468 tests passed (was 2467; +1 literal self-scan case) |
| check-prefix | `npm run check:prefix` | 1 (expected baseline) | `FAILED: 3738 hits in 262 files (1027 files scanned, 31 binary skipped)` |
| per slice | `--slice psl-2-2/3/4/5/6` | 1 each | 468 / 773 / 1166 / 1325 / 6 (sum 3738), identical to baseline |

## Findings re-checked

- **F1 (Medium), resolved.** I built a token file from all 196 row `old` values plus the eight case-sensitive sweep tokens (200 distinct lines, parsed with js-yaml) and ran `rg -n -F -f <tokens> scripts/check-prefix-sweep.mjs scripts/check-prefix-sweep.test.ts`: exit 1, no output. `rg -n -i wcp` over both files: no output. The checker's own run reports no hit in either file or in `scripts/prefix-rename/`. The row id is now assembled with `t('slug-se', 'k-config')`.
- **New mutant (M23 re-applied by me).** In a scratch repo (path under the scratchpad, outside the repo, removed afterwards), I reverted the fix to `const slugRowId = 'slug-sek-config';` (line 233). The case `self-scan (literal): neither file spells any row old form as a plain substring` fails. Two other contract tests failed in that minimal scratch copy only because it lacks the full tracked tree; they are not caused by the mutant and pass in the real repo (2468 passed). The new assertion therefore has a mutant that kills it.
- **F2 (documented deviation D1), resolved by pointer.** `reconciliation.md` now has, directly under `## Forms`, the paragraph "Each line carries exactly one disposition. A form with several lines is a context split (see Method)... shares sum to the form's total." This is the suggested remedy. I accept D1 as a documented, reasoned deviation; the orchestrator may still record it formally.
- **F3 (Low), resolved.** The `fn-sekp-fs` notes in `mapping.yaml` name the gitignored `site/web/app/mu-plugins/sek-dev-hide-fs-activation-notice/` and say psl-2-3 updates it with the maker. The mapping still parses (js-yaml loaded it; the checker and tests run).
- **F4 (Low note), no change needed.** The new literal self-scan test covers both files on every `npm run test` while untracked.

## Scope

`git diff --stat` shows only `commands.json`, `handoffs/index.yaml` and `package.json` as modified tracked files. Untracked files are the task handoffs, `scripts/check-prefix-sweep.{mjs,test.ts}` and `scripts/prefix-rename/`. Nothing outside the allowed paths changed.

## Open item for the orchestrator and maker (not blocking, unchanged)

`decision: needed` carried forward: `"sek/starterkit"` (`site/web/app/themes/starterkit/composer.json:2`). Default applied: allowlisted (`starterkit-composer-name`). Option (b): rename the vendor as a psl-2-5 theme-tree row, requiring a theme Composer refresh before psl-2-6 rebuilds the kit ZIP. Presented, not resolved here.

## Verdict

**pass.** All gates are green, the baseline matches exactly, F1 is fixed and guarded by a permanent literal self-scan test that I mutation-checked, F2 is addressed by the pointer note, F3 by the mapping note. No new findings.
