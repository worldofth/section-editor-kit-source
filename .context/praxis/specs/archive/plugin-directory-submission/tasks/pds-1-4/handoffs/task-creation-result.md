# Task Creation Result — pds-1-4

## Task overview

pds-1-4 is Phase 1's substantive sweep. Driven by pds-1-1's frozen `pcp-baseline.md`, it makes the free plugin's PHP and the shipped `sek-core` package directory-compliant:

- ABSPATH guards on 29 files;
- removal of the production `error_log` calls (one becomes `wp_trigger_error`);
- sanitisation of the remaining raw superglobal reads;
- escaping at output;
- `wp_json_encode` for the inline data islands;
- line-scoped, justified `phpcs:ignore` annotations where code is genuinely safe.

It re-runs Plugin Check at the end and records before/after counts. Its human-review flag reflects how much per-site judgement it carries.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` rather than `mechanical-sweep.md`, because each site needs a semantic decision (which sanitiser, which escaper, whether an annotation's safety claim is true). It borrows the security dimensions of `evaluator/php-evaluator.md` as the generator's decision checklist. The evaluator adapts `php-evaluator.md` directly, since its review dimensions are this task's review surface. The documentation step uses `documentation/deviation.md`, because the scope is baseline-driven and a conditional rename may happen.

## Validations rationale

`[php-test, check-pot]`, both present in `commands.json`. Every edit is PHP across both suites' load paths. `check-pot` guards against an accidental string-literal change (escaping wraps a call; it must not alter a msgid). The Plugin Check re-run, the guard and `error_log` sweeps, the sweep-table ID-set diff and the annotation hygiene check run as bespoke evaluator phases, since no `commands.json` token covers them yet.

## Prompt design choices

Task-creation verification corrected three plan details. First, the plan's guard check `rg -L` is ripgrep's follow-symlinks flag, not files-without-match; the prompt uses `--files-without-match`, which confirms the plan's 24 + 5 count. Second, the `json_encode` line numbers have drifted, and there is no `json_encode` at `PreviewController.php:320`, so every site is located by identifier. Third, the `$_GET['file']` value is built with a single `urlencode`, so the existing `urldecode` is a double decode; the generator is told to verify the builder and drop the extra decode, applying the same reasoning to the `message` reads. The annotation precedent was switched from the plan's test-file citation to the production precedent in `PRO/includes/GlobalSectionsTable.php`. Annotations must name the baseline-reported sniff and a reason stating why the line is safe, and the evaluator opens the cited downstream sanitiser to check the claim. Guard placement is spelled out for the `declare(strict_types=1)` sek-core files. The bootstrap-global rename stays conditional on a `plugin_repo` ERROR and requires a reader sweep, while theme-facing function renames escalate to the human. The pinned sweep-table header is reproduced verbatim, with its columns mapped onto baseline rows. The prompt requires a runtime read of pds-1-1/1-2/1-3 handoffs, because pds-1-3 edits `AssetLoader.php` before this task runs.

## Concerns and risks

The task's size depends on the baseline, which does not exist yet. If Plugin Check reports many unescaped-output rows across `AdminPages.php`, this is a long session even for opus; the deviation documentation variant and the human-review flag cover a partial landing. Adding ABSPATH guards to classes is safe only if nothing loads them before WordPress defines `ABSPATH`; `make test` is the immediate check, and the phase review is asked to confirm load-order safety explicitly. Removing `ArrayRegistry`'s `error_log` makes the non-debug unknown-key path silent apart from the visible key sentinel. That is the plan's choice, and the docblock must be updated to match.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

Dependencies were widened to `[pds-1-1, pds-1-2, pds-1-3]`, because the prompt reads those tasks' handoffs, edits `AssetLoader.php` after pds-1-3, and records rows as `resolved-by-pds-1-2/3`. List order alone would not stop pds-1-4 from starting if pds-1-3 exhausted its retries. The high-severity routing gap is closed: `escalate:human` rows become `escalated` sweep-table rows recorded as deviations, the rest of the sweep always completes, the evaluator accepts escalated rows only under those conditions, and the documentation step emits `[pds-1-4 → human decision]` notes, re-carrying pds-1-1's note rather than duplicating it. Runnable commands now use full paths (a wrong `FREE/` path would make `rg` error while `echo sweep-done` still printed). The `emitCollisionWarning()` docblock that mentions `error_log` is updated so the verification sweep is clean. The documentation session type falls back to `standard` when no deviation is reported.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Second re-review fixes. First, the ABSPATH guards shift the `.pot`'s `#:` source line references (110 references into `Strings.php` and `DemoShortcodes.php`), so the plan's "`.pot` stays byte-identical" was wrong and `make check-pot` would have gone red on iteration 1. The generator now runs `make make-pot` after its PHP edits, and both the generator and the evaluator assert that the diff changes only `#:` lines. Second, `skip` is legitimised for WARNING rows only, and the evaluator accepts a surviving `skip` row only when the baseline type is WARNING, so no row type can cause an unwinnable loop. Third, the `json_encode` discovery command uses the full path. Fourth, escalated rows are recorded as `pre_approved: true, budget_counted: false`. The manifest records why `general.md` was chosen over `audit-driven-coordinated-fix.md`.
