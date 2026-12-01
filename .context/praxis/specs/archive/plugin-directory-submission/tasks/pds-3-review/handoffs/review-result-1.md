# Review Result: pds-3-review (iteration 1)

```yaml
agent_step: review
task_id: pds-3-review
review_type: phase-review
phase: 3
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-3-review.md
re_review: false
recommendation: REQUEST_CHANGES
review_fix_load: "7 items, ~medium; H1 gates closure. H1 add a CLI-side source-parity rule to check-package.mjs (reuse classifyTrackedPaths from package-free.mjs; artifact non-dist/non-vendor files == kept tracked set by bytes; vendor/section-editor-kit/sek-core/src == packages/sek-core/src; pure compare fn + Vitest; update header/commands.json/diagram/co-firing docs); M1 widen placeholder-urls scope (check-package.mjs:482) to every text file outside third-party vendor + 2 tests (no new hits today); L1 compareDist: flag vite.svg/sprites/test-icons.svg present on the artifact side (split test :587); L2 wrap the docker image ls failure (package-free.mjs:354-358) in a named Docker-unreachable error; L3 release-pipeline.md:35 order (snapshot, classify, build...); L4 flip [pds-3-1 → pds-3-2] (session-016.md:70) to closed: phase-3-review + emit [pds-3-review → pds-5-2] check-package token exits 1 until pds-6-1, run with the flag and assert the BYPASSED hit set == section-editor-kit.php:31; L5 add src, public, build-profiles, vite.config.ts, package.json, package-lock.json to the status snapshot (package-free.mjs:250-252)"
findings:
  critical: 0
  high: 1
  medium: 1
  low: 5
determinism:
  package_free_run_1: "exit 0, sha256 ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0"
  package_free_run_2: "exit 0, sha256 ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0 (identical; equals pds-3-1's recorded hash)"
  check_package: "exit 1, only placeholder-urls (section-editor-kit.php:31)"
  check_package_bypass: "exit 0, BYPASSED + banner"
  git_status: "empty before and after (incl. 21 mutation runs + forced Docker-failure run)"
artifact_independent_check: "single top-level folder; 101/101 tracked files (comm empty both ways, cmp-identical); 0 maps / 0 sourceMappingURL (+ positive control); 0 symlinks; 0 strip names at depth 1; 0 hard-excludes or hidden files outside vendor (only dir dist/.vite); manifest 34/34 files; all runtime reads present; installed.json dev:false, 7 pkgs, 0 dev overlap; sek-core/src real + diff-identical; classmap 31/31 declared symbols -> declaring file"
mutations: "20 reviewer mutations + clean control; all named rules fire within scope, only documented co-fire (Tier A in new dist chunk -> +freshness); gaps: #15 placeholder in starter/configs yaml not caught (M1), #18 re-added vite.svg/test-icons.svg pass (L1), #19 PHP/sek-core drift and #20 deleted AdminPages.php+starter/+languages/ pass exit 0 (H1)"
allowlist: "5 Tier B + 2 placeholder entries; every cited line opened, every reason true; rg -uu Tier B sweep == exactly the 5 lines; URL sweep over ALL non-vendor files == 2 shapes + :31; Tier A list == pds-1-2 list (64, diff empty), 0 free hits / 7 pro chunks hit"
appendix_a: "AC4 (a) MET shape/syntax/classmap, activation is Phase 5; (b) MET; (c) MET; (d) MET; (e) MET apart from D1; (f) MET for premium/dev-cruft, qualified by H1/M1. Success-criteria packaging line MET with the same split"
validation:
  type-check: pass
  lint: pass            # with build/ present
  test: pass            # 136 files, 2217/2217
  build-free: pass
  build-premium: pass
  php-test: pass        # make up both + isAccessible OK; free 798 (1 pre-existing skip), premium 317
out_of_pipeline_sweep: "only 3a615bc9 [ce] (task-folder creation, no source); docs-site eb80aae and marketing-site 1c50813 predate the phase"
coordination_notes:
  found_closed_verified: ["[pds-1-1 → pds-3-1] x4 copies", "[pds-1-2 → pds-3-1] x4", "[pds-1-2 → pds-3-2] denylist x4", "[pds-1-2 → pds-3-2] placeholder x4"]
  resolved_in_phase_flip_routed: ["[pds-3-1 → pds-3-2] session-016.md:70 -> L4 (review-fix flips)"]
  new_note_routed: ["[pds-3-review → pds-5-2] check-package token / bypass assertion -> L4"]
  re_carried: ["[pds-3-1 → pds-5-2] session-016:69", "[pds-3-2 → pds-6-1] session-017:108", "[pds-2.5-1 → pds-4-3]", "[pds-2-2 → pds-6-4]", "[pds-2-2 → pds-6-2]", "[pds-2-5 → pds-6-3]", "[pds-1-1 → pds-4-2]", "[pds-1-4 → pds-5-2 / A6]", "[ms-6-2]", "[pds-1-review → pds-6-2]"]
avl: "No row targets Phase 3; spec.md untouched in the phase; A5/A7 Pending correctly; no flip due"
signoff_points:
  allowlist: "keep 4 PHP guard/path lines (detection-only idiom); CSS comment harmless, optional reword = review-fix item; both placeholder shapes legitimate"
  bypass: "loud bypass better than red loop (exit-1 collapse); pds-5-2 should assert bypassed hits == :31 only; stricter single-line bypass = optional review-fix item"
  release_wiring: "keep separate; Phase 6 runbook sequences package then check (no flag); optional release:free at pds-6-1; wiring now breaks package-free token unless the flag is hard-coded"
  tier_a: "snapshot adequate with Tier B; check-time pro-minus-free not mechanical (392 raw, hand-filtered); add a pds-6-2 runbook re-derivation step"
source_files_modified: none
git_commits: none
scratch: "/tmp/tmp.KqUlwneVUV (mutation copies deleted; logs only)"
```

## Summary

Phase 3 (pds-3-1 `542fbcab`, pds-3-2 `fc0f1906`) produces a correct and deterministic artifact. Two `package:free` runs gave the same hash, equal to pds-3-1's. The tree is complete and clean, `vendor/` is `--no-dev` with real `sek-core`, and the classmap is complete. `check:package` behaves exactly as designed: exit 1 on the placeholder only, exit 0 with the banner under the flag. Every gate is green and `git status` was untouched throughout. All four maker decisions are implemented as decided, and every allowlist reason is true.

My independent mutations found that the gate's coverage stops short of the phase goal:

- **H1.** No rule compares the non-`dist/` content with current source. An artifact with `AdminPages.php`, `starter/` and `languages/` deleted passes with exit 0.
- **M1.** The placeholder rule skips 54 shipped text files, including the starter YAML and the demo fixtures.

There are also five Lows. The recommendation is REQUEST_CHANGES with a medium review-fix, gated by H1.
