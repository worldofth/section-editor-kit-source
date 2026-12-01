# psl-2-1 generator result (iteration 2)

Iteration 2 responds to `evaluator-result-1.md` (verdict `iterate`). Everything in `generator-result-1.md` still holds: the enumeration, the reconciliation data, the 196 mapping rows, the 27 allowlist rules, the checker design, the 22 mutants and the baseline. This file records only what changed and the re-run gates. Nothing was renamed, staged or committed.

## What was implemented

### F1 (Medium): the test file spelled the old slug inside a row id (fixed)

`scripts/check-prefix-sweep.test.ts`, the case "an anchored slug row does not match inside a longer hyphenated name", spelled the row id `slug-` + `sek-config` literally at two lines. The fix keeps the row id and assembles it from parts with the file's existing `t()` helper:

```ts
// The row id spells the old slug, so it is assembled from parts too.
const slugRowId = t('slug-se', 'k-config');
const slug = rowById(slugRowId).old;
...
expect(hitLines(result)).toEqual([`src/y.ts:2: ${slug} [${slugRowId} psl-2-5]`]);
```

The row id stays as it is, so `mapping.yaml`, `reconciliation.md` and the checker output format are untouched.

**The check that caught it is now a test.** The iteration-1 self-scan asked only the checker whether the two files hit, and the anchored slug row cannot see a slug inside a row id. I added the case `self-scan (literal): neither file spells any row old form as a plain substring`. It fails if the checker or the test holds any committed row's `old` as a plain substring, which is the same check as the evaluator's `rg -F -f`. The suite now has 53 cases.

**Mutant M23** (scratch copy `scripts/check-prefix-sweep.mutant.test.ts`, perl `\Q…\E`, `cmp` confirmed it changed, removed afterwards and its absence confirmed). It reverts the fix (`const slugRowId = '<literal row id>';`, mutated line 233). Result: exactly one test fails, the new literal self-scan, with `check-prefix-sweep.mutant.test.ts:233: slug-…config` (`Tests 1 failed | 52 passed (53)`). The old checker-based self-scan passed the mutant, which shows the gap the new case closes.

**The evaluator's token-file check, re-run:** `tokens.txt` holds every row's `old` (196) plus the eight case-sensitive sweep tokens (204 lines). `rg -n -F -f tokens.txt scripts/check-prefix-sweep.mjs scripts/check-prefix-sweep.test.ts` exits 1 with no output. `rg -n -i wcp` over both files exits 1 with no output.

### F2 (High per wording, documented deviation D1): pointer note added

`scripts/prefix-rename/reconcile.mjs` now writes one paragraph under the `## Forms` heading. It says that each line carries exactly one disposition, that a form with several lines is a context split (pointing to Method) whose `(n of total)` shares sum to the form's total, and that most splits arise only because the text also occurs in an unread tree. I regenerated with `node scripts/prefix-rename/reconcile.mjs`: exit 0, `1141 forms, 1304 lines, residue 0, unresolved 0`. A `diff` against the pre-run copy shows only the two added lines (the paragraph and a blank line). The HEAD (`cd3116fe`), the date, the counts and every form line are unchanged. No data change. Whether D1 is accepted is still the orchestrator's call; see Deviations.

### F3 (Low): untracked dev mu-plugin noted on the row

The `fn-sekp-fs` row notes in `mapping.yaml` now say that the gitignored, untracked `site/web/app/mu-plugins/sek-dev-hide-fs-activation-notice/*.php` (the directory exists) calls `sekp_fs` and `sekp_fs_loaded`. No sweep reads it, so psl-2-3 updates it by hand, together with the maker, who owns that edit. The edit is to a notes scalar only. The YAML still parses: the contract tests load it, and the checker runs to a verdict.

### F4 (Low, note only): no change

As the evaluator says, later evaluators run the plain self-scan once the files are committed. The new literal self-scan test also covers the two files on every `npm run test` in the meantime, whether or not they are tracked.

## Files changed (this iteration)

- `/data/projects/wp-component-editor/scripts/check-prefix-sweep.test.ts`: assembles the slug row id from parts, and adds the literal self-scan case (52 → 53 cases).
- `/data/projects/wp-component-editor/scripts/prefix-rename/reconcile.mjs`: adds the Forms-heading pointer paragraph.
- `/data/projects/wp-component-editor/scripts/prefix-rename/reconciliation.md`: regenerated; the only change is the pointer paragraph.
- `/data/projects/wp-component-editor/scripts/prefix-rename/mapping.yaml`: one sentence added to the `fn-sekp-fs` notes.

## Baseline (unchanged from iteration 1)

| Run | Exit | Last line |
|---|---|---|
| `npm run check:prefix` | 1 | `FAILED: 3738 hits in 262 files (1027 files scanned, 31 binary skipped)` |
| `node scripts/check-prefix-sweep.mjs --include-docs` | 1 | `FAILED: 3823 hits in 278 files (1147 files scanned, 64 binary skipped)` |
| per slice (summary lines of the full run) | 1 | psl-2-2 468, psl-2-3 773, psl-2-4 1166, psl-2-5 1325, psl-2-6 6 (sum 3738) |

## Gates

Run sequentially on the final source, after the last edit. Each exit code was read from its own command.

1. `npm run type-check`: exit 0.
2. `npm run lint`: exit 0.
3. `npm run test -- --run scripts/check-prefix-sweep.test.ts`: exit 0, 53 passed.
4. `npm run test -- --run`: exit 0, 135 files and 2468 tests passed.
5. `npm run check:prefix`: exit 1 (the expected baseline), `FAILED: 3738 hits in 262 files (1027 files scanned, 31 binary skipped)`.

Extra checks: `npx eslint` over the test and `reconcile.mjs` exits 0; the token-file `rg -F -f` check returns nothing (exit 1); no `*.mutant.*` file is left in `scripts/`; `git status --porcelain` shows only the expected paths.

## Decisions needed

- Carried forward, unresolved and not blocking: **`"sek/starterkit"`** (`site/web/app/themes/starterkit/composer.json:2`). The default applied is allowlisted (`starterkit-composer-name`). Option (b) renames the vendor as a psl-2-5 theme-tree row. See `generator-result-1.md` § Decisions needed.

## Deviations

- D1 (carried from iteration 1, unchanged): context-split forms carry one line per disposition with an `(n of total)` share. Iteration 2 adds the pointer paragraph the evaluator suggested under the Forms heading, so a reader of the table is told how to read a multi-line form. The orchestrator still has to accept or reject D1.
  - pre_approved: false
  - budget_counted: true

In-scope fixes this iteration: F1 (the row id assembled from parts, plus the literal self-scan test and M23) and F3 (a mapping note).

## Coordination notes

All of the iteration-1 notes still stand. Two additions:

- **[psl-2-1 → psl-2-3]** The untracked dev mu-plugin `site/web/app/mu-plugins/sek-dev-hide-fs-activation-notice/` uses `sekp_fs` and `sekp_fs_loaded`, and no sweep reads it. It is maker-owned and is recorded in the `fn-sekp-fs` row notes.
- **[psl-2-1 → any later edit to the checker or its test]** The literal self-scan case fails if either file spells a row's `old` as a plain substring, row ids included. Assemble any such string with `t()`.

## Lessons applied

- **detector-must-not-contain-its-own-token:** removed the last literal old form from the detector's test (the row id). I then made the literal fixed-string self-scan a permanent test, so the class can no longer slip past the checker's own anchored rows, and proved it with mutant M23.
- **one-mutant-per-asserted-attribute:** the new assertion has its own mutant (M23, the reverted fix), which only that assertion kills.
- **enumerate-then-reconcile-for-completeness-contracts:** I regenerated the durable `reconciliation.md` instead of hand-editing it. Residue is still 0 and no form is unresolved, and the D1 reading rule now sits in the artefact itself, not only in handoff prose.
- **subprocess-injection-via-args-array:** no new subprocess calls this iteration. The checker's single `execFileAsync('git', [...])` call site is unchanged.
