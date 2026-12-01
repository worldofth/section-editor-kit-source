agent_step: generator
tool_friction:
  - pattern: "git revert / git apply -R both failed with conflicts"
    detail: |
      'git show cac305a1 | git apply -R --check' failed on AdminPages.php,
      AdminPagesTest.php, and two .context/ YAML files. 'git revert --no-commit
      cac305a1' produced the same conflicts in AdminPages.php and AdminPagesTest.php.
      Had to 'git revert --abort' to restore clean state, then fall back to a
      manual surgical Edit of the one file (sectionsDataLayer.ts) that was
      cleanly revertible. This introduced a deviation (partial regression only)
      that had to be documented explicitly.
    count: 2
  - pattern: "Large AdminPages.php context read required before understanding PHP revert scope"
    detail: |
      Read AdminPages.php at offset 255-374 to understand whether the PHP part of
      pa-8.5-2 was still testable. The current file is substantially refactored
      compared to what pa-8.5-2 touched (later commits pa-8.5-5, pa-8-review rewrote
      the same function). This required an extra Read call and analysis round before
      concluding the PHP layer was not surgically revertible.
    count: 1
clean_runs:
  - "git log --oneline search for pa-8.5-2, cef-5-3, cef-7/8 candidates — all resolved first try."
  - "git show cac305a1 --stat + full diff reads — completed without retries."
  - "Edit to sectionsDataLayer.ts (revert) — applied cleanly first attempt."
  - "git checkout -- src/lib/sectionsDataLayer.ts (restore) — clean first attempt."
  - "Both Playwright dispatches (regressed tree, restored tree) — completed without timeout or crash."
  - "Cleanup invariant verification (git status mu-plugins, git diff themes, ls mu-plugins) — all three checks clean first try."
suggestions:
  - "The audit-procedure.md could add a Step 2 conflict-handling note: when git apply -R and git revert --no-commit both fail, fall back to surgical file-level Edit for each production code file in the fix, skipping .context/ and progress YAML files that are irrelevant to the regression being tested. Document that this is an acceptable deviation as long as at least one production code layer is introduced and the deviation is recorded."
  - "The audit-procedure.md candidate analysis section could add a pre-check step: before selecting pa-8.5-2, run 'git show <sha> --stat' and 'git diff <sha>~1 -- <production-files>' to verify the production code files are still in a state that accepts a clean revert. If the current HEAD differs substantially from the fix's context lines, flag the candidate as 'partially revertible' and note this in the deliverable upfront."
