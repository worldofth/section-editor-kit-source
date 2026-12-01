# Review result 1: psl-2-review (Phase 2: Prefix rename)

**Report:** `.context/praxis/specs/public-source-launch/reviews/phase-2-review.md`. This is the first review: no `phase-2-review.md` existed before.

**Recommendation: REQUEST_CHANGES (review-fix: 10 items, ~small-medium).** There are 0 Critical, 1 High, 1 Medium and 8 Low findings. The rename is sound: every gate re-ran green with the evaluators' counts and hashes, free and Pro agree on every renamed name, both sites round-trip their data, and both dev DBs are clean. A3 and A8 are terminal and supported. The numbered items are:
- one allowlist over-reach (H1);
- one wrong shared DB recipe (M1);
- records and wording (L1 to L8).

## Gates re-run (sequential, exit read off each command)

| Gate | Result (equals the evaluator record) |
|---|---|
| `check:prefix` | exit 0, `clean: 0 hits (1029 files, 31 binary)` |
| `check:prefix -- --include-docs` | exit 1: 73 hits in 16 files (psl-2-2 1, 2-3 49, 2-4 18, 2-5 5), all docs-site, psl-5-1's |
| type-check, type-check:pro, lint | exit 0 |
| Vitest free / Pro | 135 files, 2468 tests / 17 files, 163 tests |
| `make test` | free 872 tests, 8280 assertions, 1 skip; premium 342 tests, 1736 assertions |
| check:free-source, check:docs-links, check:schema, lint:config (39+6), lint:config:field-types (38+1) | exit 0 |
| `make check-pot` | both `.pot` byte-identical |
| build:free / build:premium | `main-ZxLgxEhh.js` / `main-J_BPAy3B.js` |
| release:free / release:pro | `OK: every rule passed`, 0 BYPASSED |
| `plugin-check.sh` (real) | exit 0. A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0. The only first-party prefix item is the maker-accepted V/V_repo `InvalidPrefixPassed` "sekeditor/theme". |
| Planted control (distinct stems) | function in `includes/`, constant in `starter/`, global in `vendor/section-editor-kit/sek-core`: reported in every pass that reaches each file (A/A_repo 2, V/V_repo 3, K/K_repo 1) |
| Playwright free / premium (sequential) | 25 passed, 2 skipped / 33 passed |

The browser pass covered both sites, three themes, the four Pro islands at their new slugs, a global-section insertion between two sections that keeps its reference after reload, the starter install and remove, and the Yoast bridge. It wrote 12 screenshots to `handoffs/screenshots/review-*.png`. Every theme, plugin and throwaway fixture was restored.

## Findings

- **H1.** The allowlist rule `dev-environment-variables` (`\bSEK_E2E_\w+`) hides the e2e mu-plugin's PHP constant `SEK_E2E_FIXTURES_DIR` and class `SEK_E2E_Post_Search_Handler`. They are not environment variables, and psl-2-3 renamed the same file's global `$sek_env_path`. Fix: rename both, add two mapping rows, narrow the rule, run both Playwright projects. Opt-out: a dated spec allowlist decision.
- **M1.** `commands.json` `docker-db-query.fallback-2-mysql-direct` still sends agents to `MYSQL_DATABASE` (`wordpress_free` / `wordpress_premium`). The sites read `DB_NAME=*_showcase`, and the unused DBs still hold pre-rename data. This was the root cause of psl-2-4 D1, and nobody fixed it. Fix: rewrite the recipe around `DB_NAME` and add a backup-before-write line.
- **L1.** A3 needs a fourth limit. Plugin Check adopts any repeated stem of 4 or more characters as a valid prefix: my first plant run, three plants sharing `zzreview`, vanished from V. So it cannot catch a residual `sekp_*` or `sek_pro_*` family. The status stays `Refined`.
- **L2.** `commands.json:173` (`notes.plugin-check`) still says `sek_`. `MARK_RE` is `sekeditor_`. Closes `[psl-2-6 → psl-2-review]`.
- **L3.** `notes.check-prefix` has stale state sentences. Add `js-yaml`, the checker's exports and the `rg -P` limit.
- **L4.** Two free docblocks still name the "SEK namespace": `helpers.php:5` and `SectionDataSanitizer.php:37`.
- **L5.** Nine live instruction lines in templates and lessons still use old identifiers: `evaluator/prompt.md:512,529,532,534`, `generator/general.md:261,266`, `provisioning-runbook.md:31`, `php-evaluator.md:271`, and the `wp-cross-plugin-hook-contract` rule text plus `index.yaml:177`. Dated history stays. Closes the templates half of `[psl-2-6 → psl-2-review]` and `[psl-2-3 → psl-2-review]`.
- **L6.** The pre-brand diagrams `reconciliation-flow.md` and `recursive-nesting.md` read `implemented` while naming `wce-*` files and hooks. Mark them `outdated`, front matter only.
- **L7.** Four fence-edited diagrams were never rendered. My fence-diff read finds identifier swaps only. The main thread runs mermaid-cli.
- **L8.** `tasks/psl-2-2/handoffs/documentation-result-1.md` is listed complete in the index but was never written. Write a reconstruction.

## Observations (no action, recorded)

- **O1.** The Yoast bridge never registers on a normal load with Yoast 27.6. Its bootstrap bails before `YoastSEO.app` exists. This is pre-existing: `AssetLoader` and the module changed only by the rename. Re-importing the module proves the rename's half works (`/sekeditor/v1/render-content/4`). psl-2-5 substituted the plan's live check with static evidence. This is a sign-off question: fix in Phase 3, or route to follow-up.md via psl-6-4.
- **O2 to O7.** A3, A8 and A7 states verified. Decision-1 artefact verified against source. Unused DBs left as they are. Out-of-mapping `sek` spellings. Pro's usage index outlives deleted posts (I removed my 5 rows). The deviation trigger fired (4 Phase 2 tasks; `meta.deviation_tracking` reconciles at 7 counted and 7 sanctioned) with no re-plan needed.

## Register work done by this review

- Flipped `session-009.md:70` `[psl-2-2 → psl-2-3]` and `:72` `[psl-2-2 → psl-2-4]` to `(closed: phase-2-review)`, bodies verbatim plus a resolved clause. Both were resolved in phase.
- Routed the three notes addressed to psl-2-review (`session-014.md:118,120,122`) to findings L2, L5 and L6. Review-fix flips them.
- The six notes owned by Phases 4 and 5 are re-carried. The older copies were dispositioned with their newest copy.

## Sign-off points (for the human-decision gate)

1. **A3:** keep `Refined`, with L1's limit added. Phase 3 watches that the V artefact stays the only first-party item, and that plants use distinct stems.
2. **H1:** rename (the default) or accept through the spec allowlist.
3. **Template, framework and lesson residue:** rewrite the 9 live lines and keep the history (Rec 7 table).
4. **The five pre-brand diagrams:** keep them `outdated` now (L6), and route the rewrite to follow-up via psl-6-4, or rewrite now on the main thread.
5. **O1 Yoast bridge:** a Phase 3 fix or the backlog.
6. **Readiness:** no phase 2.5 is needed. psl-3-1 can proceed after the review-fix.

## Files written by this step

- `.context/praxis/specs/public-source-launch/reviews/phase-2-review.md` (the report)
- `.context/praxis/specs/public-source-launch/progress/session-009.md` (two token flips)
- `.context/praxis/specs/public-source-launch/tasks/psl-2-review/handoffs/screenshots/review-*.png` (12 files)
- this handoff

Playwright output went to `test-results/psl-2-review-free` and `test-results/psl-2-review-premium`, which are gitignored. Nothing was staged or committed.
