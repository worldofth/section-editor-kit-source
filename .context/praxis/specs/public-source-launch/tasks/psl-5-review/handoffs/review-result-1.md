# Review result 1: psl-5-review (Phase 5: Sites ready for launch)

**Report:** `.context/praxis/specs/public-source-launch/reviews/phase-5-review.md`. This is the first review of Phase 5: no `phase-5-review.md` existed before.

**Recommendation: REQUEST_CHANGES (review-fix: 3 items, ~small: 2 `spec.md` edits + 1 chapter prose edit; none touches a site).** There are no Critical, High or Medium findings, 3 Lows and 10 observations. Every REQUEST_CHANGES-or-BLOCK condition in the prompt was checked, and none holds. Nothing gates psl-6-1.

## Findings (all Low, all monorepo records)

- **L1.** `spec.md:75` (What We Don't Know): the slug answer is not recorded. Keep the bullet and append the report's exact text, starting "Resolved at psl-5-1 and confirmed at psl-5-review: no. …". This review re-derived the answer from scratch builds at `4854cb1` and `9306f49`: 35 = 35 routes, `diff` exit 0.
- **L2.** `spec.md:94` (A3 Validation Method): add the docs-stratum evidence sentence given in the report. A3 stays `Refined`, and its Outcome is unchanged.
- **L3.** `operations/site-deploys.md:134` (Block B Record): drop "whether a pushed branch alone also built (a branch deploy), ", and extend `:78` with "and again on both sites at psl-5-3 (2026-12-02), so the Record no longer asks it". This applies the maker's instruction "you don't need to keep asking this", which psl-5-3 recorded under Observations and nobody routed. The edit is prose only: Block B stays run and the frontmatter does not change. Afterwards run `check-prefix-sweep.test.ts` and `check:prefix -- --include-docs`.

## Gates re-run (background script, `NO_COLOR=1`, exit code per gate)

| Gate | Result |
|---|---|
| marketing type-check / test / build | 0 errors; 148/148; 10 pages; porcelain empty |
| kit ZIP (`KIT_ZIP_OUT_DIR`) | scratch = working tree = `origin/main` = live: `28fd5c40…2b2041` |
| docs type-check / test / build / check:field-reference | 0 errors (27 files); 181/181; 36 pages; 42 fragments; porcelain empty |
| `check:docs-links` | up to date, exit 0 |
| `check:prefix -- --include-docs` | `clean: 0 hits (1161 files scanned, 64 binary skipped)`, exit 0 |
| `check:prefix` | `clean: 0 hits (1040 files scanned, 31 binary skipped)`, exit 0 |
| `check-prefix-sweep.test.ts` | 65/65 |

These equal the evaluators' and verifier's recorded values. The test counts differ from psl-5-1's only by psl-5-2's additions.

## Independent checks

- **Renamed names.** 19 distinct names were extracted from `git -C docs-site diff -U0 4854cb1..origin/main` with psl-5-1's evaluator regex, and all 19 are defined where their mapping row says. Each REST route matches its page's plugin: free's `render-content` on the free render-pipeline page, and Pro's `migrations/*` on the Premium mass-migration page.
- **Quoted constant.** `demo-sections.mdx:81` `cmp`-equals `PAGE_PHP_REPLACEMENT`.
- **Download page.** Re-traced along the reader's steps against `GitHubUpdater.php`.
- **Schema copy and fragments.** `cmp` with free's schema exits 0. No `global-section` fragment, import, `#global-section` anchor or `GlobalSectionOptions` remains.
- **Tier-label tests.** One mutant per asserted attribute on `generate.test.ts`, A to E: 5 run, 5 tripped, baseline and restore both 21/21. The evaluator had run 3, and this review's mutants B and C closed the two later expects (O1).
- **Precondition.** `launch.md` Block B's precondition, run verbatim from a file, exits 0 and ends `PRECONDITION: both platform hosts redirect`.
- **Redirects.** 3 deep paths on the platform hosts each answer 301 with the path kept, then 200.
- **Committed equals live.** All 44 served pages (9 marketing, 35 docs), not only the verifier's 20, give stripped-text `diff` exit 0 against a fresh build of `origin/main`. Every page sends `x-robots-tag: noindex` and carries exactly one footer-region "Source on GitHub" link. The source URL answers 200, and the public README links both sites.
- **Repos and authors.** Both site repos are on `main` = `origin/main` (`d94895f`, `9306f49`), with only `main` locally and on `origin` and clean trees. Over `--no-merges <origin_main_before>..origin/main`, every author and committer is the noreply domain (marketing 6/6, docs 8/8); no address was printed. The Phase 5 commits carry the `[psl-5-<n>]` prefix and a substituted trailer.
- **Chapter.** The as-run Block B variant fence equals the chapter fence, apart from the fence markers. All 11 chapter fences pass `bash -n` after the placeholder swap. Lines 1 and 2 are correct in each, and there is no early-exit reader and no `&&` check. The irreversible-verb sweep found prose only. `operations/README.md`'s row (`proven`, `G`) equals the frontmatter.
- **Nothing private.** A shape sweep with a planted control (8 of 8 control lines hit) over the Phase 5 task folders, sessions 034 to 036, the chapter, `build/release-run/psl-5-3/`, both site diffs and the served HTML. The only hit is the PostHog project client key in served HTML (public by design, O6).
- **Records.** `spec.md` is unchanged in Phase 5 (A1 to A8 unchanged). `deviation_tracking` reconciles (13 counted, 12 sanctioned, derived list = written list), and the "three or more tasks deviate" trigger did not fire.

## Sign-off points (for the human-decision gate)

1. **Analytics breadth and privacy wording.** Both served sentences (`privacy.astro:59`, `:71`) are true, and `:59` is incomplete for the source link. `outbound_plugin_click` counts are now ambiguous between downloads and source visits, because the event has no href property. Options: accept, or route an analytics or copy change (task-creating, phase 5.5).
2. **Screenshots.** Three highest-risk captures were viewed, and none shows a pre-rename name. Options: accept, or route a reshoot.
3. **Purge workflow's first `@v5` run.** None yet: the latest recorded run is Dec 1, 21:30 GMT, before the merge, and the schedule is daily at 03:17 UTC, so the first `@v5` run is due 2026-12-03 or later. Options: read now, or carry as a note to psl-6-1 or psl-6-4.
4. **Readiness for Phase 6.** Nothing must land first, and psl-6-1 may start after this review's review-fix and documentation.

## Coordination notes

- Notes addressed to Phase 5 tasks: all closed (psl-5-1 0 open, psl-5-2 0 open, psl-5-3 0 open).
- Notes addressed to this review (5 live in session-036, plus 5 superseded copies in sessions 034 and 035): dispositioned in the report. Screenshots: resolved. Schema decision: already made (psl-1-review M1); the slug answer goes to L1. Analytics: sign-off. Deploy facts: resolved. First `@v5` run: sign-off.
- Confirmed open and correctly addressed: psl-6-1 (3), psl-6-5 (3), psl-6-4 follow-up.md (5), maker render (1).

## Section 2 and Section 3 headlines

- **Lessons.**
  - Sharpen `schema-generation-invariant` with a removed-output facet: importers, anchors, pinning tests and count prose.
  - Sharpen `runbook-corrections-follow-the-record` with an observation facet: a maker instruction filed under Observations is a correction.
  - No new lesson for the already-committed deploy variant or the github.com analytics breadth.
- **Templates.** Six recommendations:
  - Rec 1 (medium): a `### Rename-pass adaptation` in `product-docs-content.md`.
  - Rec 2 (medium): a served-page domain derived from the diff in the evaluator's Live served-bytes comparison.
  - Rec 3 (medium): a non-empty and expected-last-line guard before running an extracted fence.
  - Rec 4 (low): scratch-copy mutant validity.
  - Rec 5 (low): a bounded register sweep and verbatim re-carry in documentation Step 3d.
  - Rec 6 (low): create-next-tasks R1 records each nested repo's unpushed commits for a deploy task.
  - Considered and not recommended: a rule (i) stacked-commits variant.

## Scratch

All work ran in the session scratchpad (`…/scratchpad/psl5rev-ugoh`), which was removed by its literal path after the report was written. No repo file other than the report and this handoff was written. Both sites' `dist/` were rebuilt (gitignored), and every `git status --porcelain` is empty.
