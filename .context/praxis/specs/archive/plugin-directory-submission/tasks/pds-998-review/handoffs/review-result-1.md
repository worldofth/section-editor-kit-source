# Review Result: pds-998-review (iteration 1)

```yaml
agent_step: review
task_id: pds-998-review
review_type: phase-review
phase: 998
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-998-review.md
re_review: false
head: 3db284bf3a63a06e6676da56c6ba22fdeef0665b
scope: "pds-998-1 3db284bf; pre-phase task-folder commit 1fd20e9d [ce] (.context only); out-of-pipeline 09a758c2 'remove old .env' (deletes the 0-byte tracked .env.example only; not a Vite input, not shipped; no finding); docs-site and marketing-site per-repo sweeps empty"
recommendation: REQUEST_CHANGES
review_fix_load: >-
  3 items, ~medium.
  M1: the root .gitignore and .ignore still filter Tailwind's @source "../src" walk, proven by a three-build probe:
  a probe in untracked src/__rv-probe.txt ships, and the same file listed in .ignore or .gitignore does not.
  They are not in SOURCE_STATUS_PATHS. Add both, and update the doc and header comments, a src/index.css comment
  sentence, notes.package-free, the Vitest lock and release-pipeline.md (SNAPSTART, Fail-closed and residual sentence).
  L1: git pathspecs need not exist, so watch vite.config.*, postcss.config.* and .postcssrc*.
  This closes residual (1), whose "not watchable" premise is false. Split the test's "paths exist" case.
  M1 and L1 edit scripts/package-free.mjs, so review-fix runs the option-(a) full closure re-proof.
  Comments are stripped from the built CSS, so the sha is expected to stay 2d40bc27…1552.
  M2 (planned, anticipated): add the every-row phases-table rule to tasks/pds-final generator and evaluator prompts
  (rows 1-5 complete, 6 superseded (go-live), 998 complete; evaluator checks that no row reads pending),
  plus a line in pds-final's task-creation-result.md. It is .context-only: one package:free sha check,
  and no re-review is owed.
findings:
  critical: 0
  high: 0
  medium: 2
  low: 1
closing_release_baseline:
  sha256: 2d40bc2761b73107b842c6f0905e931f5a5095422d5351391ec666c01fe61552
  head: 3db284bf3a63a06e6676da56c6ba22fdeef0665b
  files: 411
  zip_entries: 474
  version: 1.2.0
  note: "Equals pds-998-1 S0 and E0, with an empty product diff since 3db284bf (HEAD). The 8 class-shaped probe strings committed into .context since S0 ship under the old config but did not move the sha. If review-fix lands M1/L1, its option-(a) re-run restates the sha (expected identical) and that value is final."
sign_off_points:
  - "Closing release baseline: accept 2d40bc27…1552 at 3db284bf (411 files, Version 1.2.0) as go-live's inherited baseline"
  - "[pds-998-1 → pds-998-review] residuals: fix M1 and L1 (recommended), or accept them as documented residuals; accept item (2)'s module-graph half (a gitignored file imported by tracked code; none exists) as a residual"
  - "Readiness for spec closure: pds-final may run after review-fix lands M2 (and, if M1/L1 are fixed, after a green option-(a) re-run); nothing else blocks it; no named work recommended"
  - "Environment (information): the free dev site's Let's Encrypt cert expired 2026-10-13 07:47 UTC; agent-browser needed --ignore-https-errors; gates unaffected"
browser_spot_check: "RAN in subagent (not PENDING-MAIN-THREAD); no browser-runbook-1.md written. Starter install: admin-chrome.css 200, h1 Bitter, 0 console errors, no notice, 'already has .sek.yml' state. Config editor (sek-config-edit job-listing.yaml): main-CPn6DZXP.css 200 (= step-8 name), gap-1 → gap 4px + display flex, pb-3 mb-3 → 12px/12px vs a control div's block/0px/normal, 0 errors, no notice. Screenshots in the session scratchpad: b1-starter-install.png, b2-config-edit.png."
coordination_notes:
  sweep_lines: 7
  expected_6_plus: "session-034.md:67 [pds-998-1 → pds-998-review] (new from pds-998-1, anticipated by the prompt)"
  not_tokens: ["spec.md:184 (marketing-site citation)", "session-011.md:74 (prose)", "session-015.md:20 (prose)"]
  option_c_remain_open_for_external_owner: ["session-033.md:122 → go-live", "session-033.md:123 → future wp.org-submission spec", "session-033.md:124 → product backlog (follow-up.md)"]
  addressed_to_this_review:
    - "[pds-998-1 → pds-998-review] (session-034.md:67): disposition (b), routed as M1 and L1; the module-graph half of item (2) is accepted as a residual; the re-baseline is done; the class-(b) prose is noted only. Review-fix flips it to (closed: phase-998-review) with the body verbatim, whatever the human decides on M1/L1."
  h1_token: "session-033.md:125 reads (closed: pds-998-1), body verbatim plus a resolution clause; evidence-supported"
  tokens_flipped_by_review: 0
avl: "No AVL row targets Phase 998; A1-A7 are unchanged and terminal or closed-with-deferral"
validation:
  go_live_drift: "both [gl- greps empty"
  step1: "make up free/premium 0/0; isAccessible free/premium 0/0 (HTTP 200, no retry)"
  step2_package_free: "exit 0; 411 files / 474 entries; Version 1.2.0; sha256 2d40bc27…1552 (= S0 = E0)"
  step3_check_bypass: "exit 0; BYPASSED exactly section-editor-kit.php:31"
  step4_check_no_flag: "exit 1; FAILED rules: placeholder-urls only"
  step5_plugin_check: "exit 0; A/A_repo 0; V 559 (477+82); K 3; gate 0/0/0; third-party 490/490; 22 SMOKE PASS + DONE; teardown pcp-wp=1 stub=1 tmp=0, no wordpress_pcp/pcp_harness rows, COUNT(*)=5"
  step6_make_test: "exit 0; free 853 / 8258 / 1 skipped (AssetLoaderTest::test_enqueue_yoast_integration_enqueues_when_wpseo_current, named by phpunit -v); premium 317 / 1659; 10 wp_is_block_theme bootstrap notices (5 + 5, before each Installing...)"
  step7_check_pot: "exit 0"
  step8: "type-check 0, lint 0, vitest 0 (138 files / 2,283 tests), build:free 0, build:premium 0; both main-CPn6DZXP.css = focus-area-2 after name"
  step9_wporg_assets: "exit 0; 4 PNG(s) match"
  step10_playwright: "free 0 (25 passed, 2 skipped), then premium 0 (33 passed); test-results/pds-998-review removed"
  step11_docs: "0/0/0/0; 34 pages; 3 files / 101 tests; 0 errors; 43 fragments; docs-site clean"
  step12_hygiene: "git status empty before the report; themes dir clean; active themes free starterkit-classic, premium starterkit; plugins unchanged"
selector_diff: "own lightningcss extractor; before 1,216 → after 621; 595 removed (587 + 8 probe/handoff tokens); 0 added; free = premium; 50 product-path substring hits = the generator's 49 (b) + 1 (c), all sound; nothing used lost"
order_of_work: "the before build (restored parent index.css) ran first; restore cmp 0 and status identical; after = main-CPn6DZXP.css; step 8 names match"
residue: "probe src/__rv-probe.txt deleted; .ignore and .gitignore restored from byte copies (cmp 0, git diff --quiet); zz-rv-probe.cfg deleted; git status shows only this report; nested repos clean"
```

## Notes for the human-decision step

- The report is complete and follows the spine (Sections 1-3, pre-spine headers, Observations, Process Observations, three appendices, and Recommendation with sign-off points).
- REQUEST_CHANGES is expected: M2 is the planned pds-final prompt amendment. M1 and L1 are new, small and evidence-backed. Opting them out leaves the snapshot blind to an uncommitted edit of the root `.gitignore`/`.ignore`.
- The browser spot-check ran here, so the human-decision step has no main-thread runbook to execute.
