task: psl-2-7
step: generator
iteration: 2
responds_to: evaluator-result-1.md (verdict iterate, findings F1 Medium, F2 Low) and decision-1.md (F1 option (a))
head: b23b4f9f (unchanged; nothing staged or committed)
f1: recorded per decision-1 option (a) (harness note; no code or hook change)
f2: fixed in iteration 1 (unchanged this round)
next_step: evaluator

# Generator Result: psl-2-7 (iteration 2)

## Iteration Context

Iteration 1 (`generator-result-1.md`) fixed F2 and escalated F1 with `decision: needed` (rule (d)). The finding came from `evaluator-result-1.md`, verdict `iterate`. The maker answered in `decision-1.md`: option **(a)**. The item is accepted as a Plugin Check 2.1.0 artefact of the vendor-inclusive Pass V. It is recorded in A3's limit 2 and in a harness note. The D5 `sekeditor/*` hook convention stands, and the work stays in psl-2-7. This round applies that answer and runs the full gate list that iteration 1 deferred to the post-decision round.

## What Was Fixed

### F1: first-party `PrefixAllGlobals.InvalidPrefixPassed` ("sekeditor/theme") in Pass V and V_repo. Recorded per decision-1 (a).

There is no code change and no hook rename. I added the harness note to the canonical place that documents the passes: the header comment of `/data/projects/wp-component-editor/scripts/plugin-check.sh:34-46`, under the `V` pass entry. It says:

- **What to expect.** V and V_repo each carry one first-party WARNING: `WordPress.NamingConventions.PrefixAllGlobals.InvalidPrefixPassed` at `includes/AdminPages.php:1`, the first file PHPCS processes.
- **Why it happens.** It is a Plugin Check 2.1.0 artefact, not a missing prefix. `Prefix_Scanner.php` splits candidate names on `_` and folds `-` and `\` to `_`; it never splits on `/`. So `sekeditor/theme_directory` and `sekeditor/theme_uri` yield the candidate `sekeditor/theme`. In V's vendor-inclusive pool that candidate survives the subset pruning and clears the threshold, and PHPCS then rejects it as invalid.
- **Why the stock passes are clean.** A and A_repo are the stock reviewer view, with vendor ignored. They detect only `sekeditor` and stay clean.
- **Why the gate ignores it.** `Prefixing_Check.php` forces every PrefixAllGlobals item to WARNING, so the item never touches the gate.
- **The decision.** The maker accepted the item and kept the hook convention (psl-2-7 decision-1). Any other first-party PrefixAllGlobals item in any pass is real.

Before writing the note, I re-read the installed 2.1.0 source:

- `plugin.php:8` gives `Version: 2.1.0`.
- `Prefix_Scanner.php:503-505` calls the split with the separators `_`, `-` and `\`. `:673` folds `-` and `\` to `_`, and `:681` is the `explode`.
- `:742-761` is the "prefixes inside other prefixes" subset pruning.
- `Prefixing_Check.php:110-111` sets `$error = false; $severity = 6;`.

The other half of option (a) is recording the item in A3's limit 2. That is the AVL flip, and the documentation step owns it (`documentation/prompt.md:15-16`: "flip A3 and A8 in this task", status taken from the newest evaluator's `## A3 evidence`). I did not edit `spec.md`. The wording it needs is under Coordination notes.

**Proof on the real artifact (this round).** I ran a fresh `npm run release:free`, then `bash scripts/plugin-check.sh` (exit 0, `gate result: pass`, report `generated_at 2026-11-25T15:27:25+00:00`). I listed the first-party PrefixAllGlobals items in every pass of `build/pcp-report.json`. An item counts as first-party when its `file` is not under `vendor/`, or is under `vendor/section-editor-kit/`. The list has exactly two lines, both the expected item:

```
V       WARNING  WordPress.NamingConventions.PrefixAllGlobals.InvalidPrefixPassed  includes/AdminPages.php:1  The "sekeditor/theme" prefix is not a valid namespace/function/class/variable/constant prefix in PHP.
V_repo  WARNING  WordPress.NamingConventions.PrefixAllGlobals.InvalidPrefixPassed  includes/AdminPages.php:1  (same)
```

PrefixAllGlobals counts per pass, third-party included: A 0, A_repo 0, V 14, V_repo 14, K 0, K_repo 0. Besides F1, V's 14 are 13 third-party items: `vendor/autoload.php`, the `vendor/composer/*` autoload globals, and `vendor/symfony/deprecation-contracts/function.php:23`. There are no other first-party items.

### F2: 27 uncovered old-slug sweep hits. Fixed in iteration 1, unchanged.

See `generator-result-1.md` lines 60-87: the `allowlist.yaml` rule extension and new rule, the 12 `reconciliation.md` re-dispositions, and the verification with a HEAD-rules control. This round I re-ran `check-prefix-sweep.test.ts` and `check:prefix`, including every slice, and all are green (Gates below).

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/scripts/plugin-check.sh` | Comment only: a 13-line "Expected item" note under the Pass V entry of the header (`:34-46`), for F1 per decision-1 (a). `bash -n` exit 0. |

## No Changes to Other Files

The iteration-1 deliverable is unchanged. `scripts/prefix-rename/allowlist.yaml` and `scripts/prefix-rename/reconciliation.md` are as `generator-result-1.md` lines 89-100 describe. No PHP, `.ts`/`.tsx`, schema, `.pot`, mapping row or packaged file changed in either round. `scripts/` is excluded from the artifact.

## Mapping, allowlist and reconciliation additions

- `mapping.yaml`: none (both rounds).
- `allowlist.yaml` and `reconciliation.md`: iteration 1 only. See `generator-result-1.md` lines 96-100.
- No new residue form was found, so there is no `budget_counted` straggler deviation.

## Gates

I ran these sequentially. Each exit code was read from its own command, with output to scratch log files.

| Command | Exit | Result |
|---|---|---|
| `bash -n scripts/plugin-check.sh` | 0 | syntax OK after the comment edit |
| `npm run check:prefix` | 0 | `clean: 0 hits (1029 files scanned, 31 binary skipped)`; re-run after the final comment touch, still 0 |
| `npm run check:prefix -- --slice psl-2-2` … `psl-2-6` | 0 ×5 | each `clean: 0 hits (1029 files scanned, 31 binary skipped)` |
| `npm run test -- --run scripts/check-prefix-sweep.test.ts` | 0 | 53 passed |
| `make up SITE=free` / `make up SITE=premium` | 0 / 0 | stacks up |
| `make test` | 0 | free `Tests: 872, Assertions: 8280, Skipped: 1` (the existing skip); premium `OK (342 tests, 1736 assertions)` |
| `npm run test -- --run` | 0 | 135 files, 2468 tests |
| `npm run test:pro -- --run` | 0 | 17 files, 163 tests |
| `make check-pot` | 0 | both `.pot` files "is up to date"; no PHP line moved, so no regeneration |
| `npm run check:schema` | 0 | Schemas are up to date |
| `npm run lint:config` | 0 | 6 files, 6 passed |
| `npm run lint:config:field-types` | 0 | 38/38 and 1/1 |
| `npm run release:free` | 0 | `OK: every rule passed` |
| `bash scripts/plugin-check.sh` | 0 | A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0 (ERROR/WARNING); `plugin_repo_errors=0 sek_core_plugin_repo_errors=0 sek_core_stub_plugin_repo_errors=0`; activation `exit_code 0`, `artifact_lines []`; smoke all `SMOKE PASS`; teardown complete. First-party PrefixAllGlobals: only the F1 item, in V and V_repo (above). |

Not run, because no `.ts`/`.tsx` changed in either round: `type-check`, `type-check:pro`, `lint`, both builds, and both Playwright projects. The prompt gates these on a TS change. The evaluator ran them green at this HEAD.

There is a timing note on the plugin-check run. It used the first wording of the comment. After the run, two comment-only touches followed. The first added "the first file PHPCS processes". The second restored the column alignment of the `K` line, which the first edit had shifted by one space. Neither touch changes any executable line: `git diff --stat` shows `13 insertions(+)` and no deletions, and `bash -n` exits 0. The script's behaviour is therefore identical to the run above.

## Deviations

None.

## Coordination notes

- **For the documentation step (A3 flip, `documentation/prompt.md:16`).** Under decision-1 (a), A3's `Outcome` limit should say the following:
  - On the real artifact, the stock-view passes A and A_repo carry 0 first-party PrefixAllGlobals items.
  - The vendor-inclusive harness passes V and V_repo carry one accepted `InvalidPrefixPassed` "sekeditor/theme" WARNING.
  - The cause is that Plugin Check 2.1.0's `Prefix_Scanner` splits on `_` and never on `/`, so the `sekeditor/theme_directory` and `sekeditor/theme_uri` hooks yield an invalid candidate. The maker kept the D5 `sekeditor/*` convention (decision-1). The item is documented in `scripts/plugin-check.sh:34-46`.

  The documentation prompt's `Validation Method` wording ends "the real run's prefix findings (none)". That parenthetical should read "none in A/A_repo; one accepted harness artefact in V/V_repo". Otherwise the record contradicts `build/pcp-report.json`.
- **For the staging list.** The documentation step should stage `scripts/plugin-check.sh` along with `scripts/prefix-rename/allowlist.yaml` and `reconciliation.md`. All three are generator-round files, so they fall under the prompt's "every file a generator round changed".
- **Forward risk (no action this task).** The other `/`+`_` hooks also produce candidates: `sekeditor/register_extensions`, `sekeditor/render_mode`, `sekeditor/render_global_section` and `sekeditor/editor_extensions`. They sit below the threshold today (`generator-result-1.md` line 26). If the free plugin later adds enough of them, Pass V could show a second `InvalidPrefixPassed` of the same class. The note's "any other first-party item is real" line tells a reader to treat that as a new finding.

## Lessons applied

- **enumerate-then-reconcile-for-completeness-contracts:**
  - I did not trust the F1 description alone. I listed every first-party PrefixAllGlobals item across all six passes of the fresh report, and the result is exactly the accepted item in V and V_repo.
  - I also totalled the PrefixAllGlobals items per pass (A 0, A_repo 0, V 14, V_repo 14, K 0, K_repo 0) and accounted for V's other 13 as third-party.
  - Iteration 1's domain-wide sweep for F2 carries forward (`generator-result-1.md` lines 136-138).
- **verify-framework-specifics-against-installed-source:** I re-read `plugin-check/plugin.php:8`, `Prefix_Scanner.php:500-506`, `:668-696` and `:740-762`, and `Prefixing_Check.php:105-114` from the installed copy. I wrote the harness note's cause from those lines, not from the evaluator's paraphrase.
- **scanner-default-ignores-hide-first-party-code:**
  - The note states which pass sees the item (V and V_repo, which lift the default `vendor` ignore) and which does not (A and A_repo, the stock view).
  - My report query classifies `vendor/section-editor-kit/` as first-party, so the ignored-by-default first-party tree is not dismissed as third-party.
- **flip-avl-row-at-validating-phase-not-closure:**
  - The flip happens in this task, by the documentation step that its prompt assigns.
  - I supplied the exact limit wording and the needed correction of "(none)" under Coordination notes, so the A3 row can flip in psl-2-7 rather than at closure.
- **test-failures-never-out-of-scope:**
  - I ran every gate in the prompt's list that the change set could reach, plus release:free and plugin-check. All are green.
  - The skipped TS and Playwright gates are skipped by the prompt's own condition (no `.ts`/`.tsx` changed), not passed through.
  - F1 was not waved through by the generator. It went to the maker, and its acceptance is recorded where readers of the report will see it.
- **handoff-runtime-read:** this round I re-read `generator-result-1.md` and `evaluator-result-1.md`. The predecessor-slice reads (psl-2-4 for the hook class, psl-2-1 for the allowlist) carry forward from `generator-result-1.md` lines 149-151.
