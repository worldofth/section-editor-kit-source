# Review Result: pds-1.5-review (iteration 1)

```yaml
agent_step: review
task_id: pds-1.5-review
review_type: phase-review
phase: 1.5
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-1.5-review.md
re_review: false
recommendation: APPROVE
review_fix_load: "3 items, ~small (L1 sek() contract docblock + sibling docblock correction; L2 project-plan.md pds-6-2 rationale block with corrected 6-function inventory; L3 two comment fixes: PostMeta.php, starterkit-classic/inc/helpers.php); no behaviour change"
findings:
  critical: 0
  high: 0
  medium: 0
  low: 3
validation:
  php-test: pass        # free 676 (1 pre-existing by-design skip), premium 317; runtime-notice check clean (10 core wp_is_block_theme install-subprocess notices only)
  bootstrap-test: pass  # BootstrapTest by name: 2 tests, 2 assertions (type + identity)
  check-pot: pass
  type-check: pass
  lint: pass
  test: pass            # 135 files / 2123 tests
  build:free: pass
  build:premium: pass
  wp-cli-probe: pass    # both sites: SEK\SectionRenderer, SEK\ExtensionRegistryImpl, sek()===sek() true
  plugin-check-pass-s: pass  # exactly B004, B005, B043, B044 (3 ERROR / 1 WARNING), nothing new
  browser: pass         # sek-config list, sek-config-edit create, /starterkit-showcase/ on both sites
out_of_pipeline_commits: none   # monorepo + docs-site + marketing-site sweeps empty
coordination_notes: {closed: 2, open_recarried: 8, emitted_by_phase: 0, closed_by_this_review: 0}
avl_rows_flipped: 0     # correct: no assumption validates in 1.5
source_files_modified: none
git_commits: none
screenshots: .context/praxis/specs/plugin-directory-submission/tasks/pds-1.5-review/handoffs/screenshots/pds15r-*.png (6)
```

## Summary

Sub-phase 1.5 is coherent:

- **Old approach removed.** pds-1.5-1 removed all 17 unprefixed file-scope service variables, with no aliases or compatibility slots. My verbatim reader-sweep re-run over all six roots found 0 `global`/`$GLOBALS` reads. The file-scope sweep printed only `sweep-done`, and the positive control found exactly one `function sek_bootstrap`.
- **`sek()` repaired.** It now works under wp-cli on both sites.
- **Behaviour unchanged.** `git diff -w` proves a verbatim move. The registration extraction diff is 26 = 26 lines, and the only difference is the activation hook moving position, which has no effect.
- **All gates pass** on my own runs.

## Findings (numbered = review-fix scope)

- **L1 (`section-editor-kit.php:33-35`, `:49-50`):** `sek()` has no contract docblock, and the `sek_extension_registry()` docblock wrongly says `sek()` "keeps the call site total". Fix, comment-only:
  - Document the slot, the availability window (once the plugin file has loaded) and why there is deliberately no fallback. `SectionRenderer` carries per-instance `$loadedRecords`, so a fallback instance would diverge from the renderer wired into `SectionRenderService`.
  - Amend the sibling sentence.
- **L2 (`project-plan.md` § pds-6-2):** the human's `sek*` rationale lives only in `COORDINATION-NOTE (open): [pds-1-review → pds-6-2]` (`session-005.md:99`). create-next-tasks reads `project-plan.md`, not the register, so the note would surface only at pds-6-review, after submission.
  - Add a lettered runbook block carrying the rationale and the corrected inventory of the free plugin's 6 global functions:
    - **theme-facing:** `sek`, `sek_text`, `sek_compose_shortcode_value` (missing from the human's list);
    - **cross-plugin:** `sek_docs_url` (free⇄PRO only, no theme caller) and `sek_extension_registry`;
    - **internal:** `sek_bootstrap` (new).
  - Rename nothing.
- **L3:** fix two comments:
  - `PostMeta.php:16-17` contradicts itself ("Do NOT reach for a bootstrap-created service … use this injected instance", but the injected instance *is* one).
  - `starterkit-classic/inc/helpers.php:5-9` calls `sek()` "the plugin global" and says it comes from `includes/helpers.php`, but it is defined in `section-editor-kit.php`.

## Evaluator's non-blocking item (`sek()` null guard): assessed; no guard

- **The window is effectively unreachable.** The only point where `sek()` exists but the slot is unset is during the plugin file's own execution, before `:90`. The only third-party code that can run there is a `sek/theme_directory` filter, and no production code registers one. PRO loads first (`active_plugins` order) but never calls `sek()`. A call before the file loads is "undefined function", which no guard can rescue.
- **Neither guard shape helps.** A lazy fallback would break instance identity. A `?? throw` only rewords an already-fatal case.
- **The failure surface shrank.** The old `global` read failed in strictly more cases: wp-cli, PHPUnit and activation.
- **Disposition:** record the contract in a docblock (L1) instead.

## Sign-off points (detail in the report)

- **AVL:** no row flipped, which is correct (`spec.md` has no diff in the phase, and no row targets 1.5).
- **Theme-facing prefix:** untouched (`sek()` signature unchanged; `includes/helpers.php` and `themes/` have no phase diff). The rationale is recorded only as a register token, and L2 recommends anchoring it in `project-plan.md` § pds-6-2.

## Lessons / templates (detail in the report)

- **New lesson proposed:** `plugin-main-file-is-not-global-scope` (platform, w2). Plugin main files are included from function scope under wp-cli, PHPUnit and `plugin_sandbox_scrape()`, so `global $x` reads of file-scope variables return `null`.
- **Template recommendations:**
  1. **medium:** anchor `\bglobal\s+` in `generator/refactor.md`'s PHP reader-sweep guidance. The unanchored form produced 7 false positives that three layers each triaged.
  2. **low:** add a code-move parity proof to `evaluator/prompt.md` § Comment-Only / Behaviour-Preserving Phase Profile: `git diff -w` plus a whitespace-tolerant registration extraction.
  3. **low:** make the AVL-existence check in `documentation/standard.md` Step 3a a mechanical `rg`. The pds-1.5-1 documentation handoff wrongly said the spec has no AVL.

## Notes for the orchestrator

- This review is read-only: no source files were modified, no tokens were flipped, and nothing was committed. The only files written are the report, this handoff and the six screenshots under `handoffs/screenshots/`.
- `handoffs/index.yaml` was not edited. Register this handoff per the pipeline.
