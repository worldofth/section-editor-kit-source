# Session 030 — pv31-review-full: Full-spec review fixes

## Summary

Full-spec review completed with APPROVE verdict. Fixed 5 of 7 findings per human instruction. M3 (worktree-cleanup.sh argument mismatch) verified as false positive — the script correctly passes only `worktree-index` to `worktree-nginx.sh remove`, which is the documented API. L1 (handoff-index-schema semantic) skipped per human instruction.

## Fixes Applied

- **H1**: Corrected `getting-started.md` and `skills-reference.md` to describe create-tasks as producing the task index only (not creating folders). Removed "empty task folder stubs" from output files list. Updated workflow summary comment.
- **M1**: Removed phantom `in-progress` status from the task status enum in `skills-reference.md`.
- **M2**: Fixed `session-028.md` header from "Session 27" to "Session 28".
- **L2**: Updated `template-composition-flow.md` spec reference from `praxis-v3` to `praxis-v3.1` and added v3.1 task references. Content is current (updated for architect/builder split), not outdated.
- **L3**: Added destructive operation warning before `git reset --hard` in `troubleshooting.md`.

## Outcome

Full-spec review complete. One task remaining: pv31-final (spec closure).
