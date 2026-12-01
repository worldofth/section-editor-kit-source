# Code Review: parallel-worktrees - Full Spec Review (All 7 Phases)

## Summary

The parallel-worktrees spec adds a complete parallel task execution pipeline to the Praxis work-next skill. When multiple independent tasks exist within a phase, the system now creates isolated git worktrees, dispatches coding and validation agents in parallel, rebases results sequentially onto main with post-merge validation gates, and cleans up worktrees and Docker resources afterward. The implementation spans 9 shell scripts (lifecycle, registry, Docker infrastructure), extensive SKILL.md documentation (483 new lines), agent working-directory instructions for coding-agent and validation-agent, Docker compose volume mounts and Traefik routing labels, nginx config generation for per-worktree WordPress sites, and a full end-to-end test spec. All 24 tasks across 7 phases passed, with 4 documented deviations from the original brief.

## Changes Overview

| File | Lines Changed | Assessment |
|------|--------------|------------|
| `.claude/scripts/worktree-setup.sh` | +60 | PASS |
| `.claude/scripts/worktree-merge.sh` | +31 | PASS |
| `.claude/scripts/worktree-cleanup.sh` | +65 | PASS |
| `.claude/scripts/worktree-cleanup-all.sh` | +90 | PASS |
| `.claude/scripts/worktree-registry.sh` | +114 | PASS |
| `.claude/scripts/worktree-nginx.sh` | +98 | PASS |
| `.claude/scripts/worktree-db.sh` | +62 | PASS |
| `.claude/scripts/worktree-hosts.sh` | +119 | WARN |
| `.claude/scripts/worktree-wp-setup.sh` | +78 | WARN |
| `.claude/skills/work-next/SKILL.md` | +483/-1 | PASS |
| `.claude/agents/coding-agent.md` | +9 | PASS |
| `.claude/agents/validation-agent.md` | +11 | PASS |
| `docker/docker-compose.yml` | +8 | PASS |
| `docker/nginx/nginx.conf` | +32 | PASS |
| `docker/nginx/worktrees/.gitkeep` | +0 | PASS |
| `.claude/specs/parallel-worktrees-test/` (7 files) | +264 | PASS |
| `.claude/specs/parallel-worktrees/tasks/pw-7-2-verification.md` | +333 | PASS |
| Progress sessions (26 files) | documentation | PASS |
| Previous review reports (7 files) | documentation | PASS |

## Issues by Severity

### Critical

None.

### High

None.

### Medium

**M1: Hardcoded domain fallbacks in 4 scripts**

The scripts `worktree-registry.sh` (line 38), `worktree-hosts.sh` (line 20), `worktree-nginx.sh` (line 15), and `worktree-wp-setup.sh` (line 22) all contain hardcoded fallback values of `wp-component-editor.dev.tom-hopkins.com` when `docker/.env` is missing or `APP_URL` is not found. This is technically correct for this project since the `.env` file always exists in practice, but it creates a maintenance burden: if the domain ever changes, four separate files need updating. A single shared configuration source (all scripts reading from the same `.env` path using a shared helper function or a common variable at the top) would be more maintainable. The `worktree-registry.sh` script notably does NOT read from `docker/.env` at all -- it hardcodes the domain directly into the `site_url` field construction on line 38 with no fallback mechanism.

**M2: worktree-hosts.sh sudo escalation passes user-controlled data to shell**

In `worktree-hosts.sh`, the `append_to_hosts` function (line 33) passes `$line` into `sudo sh -c "echo '$line' >> ..."`. If `$line` were to contain single quotes, this would break out of the quoting and allow command injection. In practice, `$line` is always `127.0.0.1 wt-N.domain` (constructed on line 62), so the risk is effectively nil in normal usage. However, the pattern of embedding variables inside `sudo sh -c '...'` via single-quote interpolation is fragile. Similarly, `remove_from_hosts` (line 46) passes `$pattern` (a hostname) into `sudo sh -c "grep -v '$pattern' ..."`, which has the same theoretical fragility. The `remove-all` case (line 104) passes a regex pattern, which is even more complex. This is not exploitable in the current usage but is a pattern worth noting for future maintenance.

**M3: worktree-wp-setup.sh hardcodes DB credentials**

The WordPress provisioning script (lines 43-59) hardcodes database credentials (`DB_USER='root'`, `DB_PASSWORD='mysql8'`) and weak WordPress security keys (`worktree-${WORKTREE_INDEX}-auth-key` etc.) into the generated `.env` file. This is appropriate for development worktrees that are ephemeral and local-only, but should be called out to confirm these worktree sites are never exposed beyond localhost. The Traefik routing uses the `web` (HTTP, not HTTPS) entrypoint for worktree sites, which confirms they are intended for local development only.

### Low

**L1: Inconsistent error exit behavior in worktree-nginx.sh remove**

The `remove` subcommand in `worktree-nginx.sh` (line 83) exits with status 1 when the config file is not found, while the `add` subcommand in `worktree-hosts.sh` (line 66) exits with status 0 when the entry already exists. Both are reasonable choices individually, but the inconsistency means the cleanup script needs `|| true` guards on nginx removal (which it correctly has on line 26 of `worktree-cleanup.sh`) while not needing them for hosts removal. This is handled correctly in practice but adds cognitive load when reading the cleanup flow.

**L2: worktree-cleanup-all.sh uses MAIN_WORKTREE_RESOLVED for nginx path**

In `worktree-cleanup-all.sh` (line 17), the nginx config directory is resolved via `SCRIPT_DIR/../..` rather than using the `$MAIN_WORKTREE` argument. This works because both paths resolve to the same project root, but creates a subtle difference from the rest of the script which uses `$MAIN_WORKTREE` consistently. If the script were ever invoked from a different location or with a non-standard main worktree path, the nginx cleanup would target a different directory than the git cleanup.

**L3: worktree-merge.sh rebase targets "main" literally**

The merge script (line 22) runs `git -C "$WORKTREE_PATH" rebase main`, hardcoding the branch name "main". If the default branch were ever renamed (e.g., to "master" or "develop"), this script would need updating. This is acceptable for this project but is worth noting.

**L4: Test spec parallel-worktrees-test remains in repository**

The end-to-end test spec at `.claude/specs/parallel-worktrees-test/` was created by task pw-7-1 as a validation artifact. It contains 7 files totaling 264 lines. While useful as documentation and for future re-testing, it will persist indefinitely in the repository unless explicitly cleaned up. Consider whether it should be kept (as a reusable test fixture) or removed after the spec completes.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | PASS | `eslint .` clean |
| Tests | PASS | 81 test files, 1193 tests passing |
| Build | PASS | Built in 2.16s, all chunks generated |
| Script permissions | PASS | All 9 scripts have `rwxr-xr-x` |
| Shebangs | PASS | All scripts use `#!/usr/bin/env bash` |
| `set -euo pipefail` | PASS | All scripts set strict error mode |

## What's Good

The shell script architecture is clean and well-factored. Each script has a single responsibility: `worktree-setup.sh` creates, `worktree-merge.sh` rebases, `worktree-cleanup.sh` tears down, `worktree-registry.sh` manages metadata. The Docker infrastructure scripts (`worktree-nginx.sh`, `worktree-db.sh`, `worktree-hosts.sh`, `worktree-wp-setup.sh`) follow the same pattern. This separation of concerns means each script can be tested and debugged independently.

The SKILL.md documentation is thorough and carefully structured. The Parallel Batch Identification algorithm is described with worked examples from real completed specs, not abstract cases. The parallel execution mode has 14 numbered steps with clear narration templates, error recovery procedures for 5 distinct failure scenarios, and an explicit sequential fallback clause. The continuation logic correctly handles the interaction between phase boundaries, pause thresholds, and intra-phase continuation with a clear priority ordering.

The error recovery design is deliberately conservative: post-merge validation failures and merge conflicts both halt the pipeline immediately and leave worktrees intact for human inspection. This is the right trade-off for an AI orchestration system where the human needs visibility into failure states. The stale worktree detection in Step 0 provides automatic cleanup on the next session start, preventing resource leaks from interrupted sessions.

The registry management uses JSON with `jq` for structured data, which is more robust than text-file parsing for tracking active worktrees. The upsert pattern in `worktree-registry.sh add` (line 50-67) handles duplicate registrations gracefully by removing-then-adding.

The `worktree-db.sh` script includes input validation (`validate_db_name` function, line 17-22) that restricts database names to alphanumeric characters and underscores, preventing SQL injection through crafted task IDs. This is a good defensive practice.

The verification report in `pw-7-2-verification.md` is exceptionally thorough, tracing the batch identification algorithm against two real specs step by step. The discovery that compound-fields has two parallelizable phases (contrary to the brief's claim) demonstrates the value of rigorous verification over assumption-based documentation.

The test spec design (parallel-worktrees-test) is well-considered: trivially simple tasks (plain text file creation) that isolate pipeline mechanics from code correctness, with a Phase 2 task that explicitly validates Phase 1 merge-back by checking for artifact existence.

The documentation agents are instructed to write progress entries in their worktrees but to NOT update the shared `progress/index.yaml`, with the orchestrator handling that centrally after all rebases. This design correctly prevents the most likely merge conflict source in the parallel flow.

## Recommendations

The four hardcoded domain fallbacks (M1) could be consolidated. The simplest approach would be a shared function in a `worktree-common.sh` sourced by all scripts, or each script could consistently read from `docker/.env` the way `worktree-nginx.sh` and `worktree-wp-setup.sh` already do. The `worktree-registry.sh` script should also read from `docker/.env` rather than hardcoding the domain directly. This is not urgent since the `.env` file always exists in this project, but would improve maintainability.

The sudo escalation pattern in `worktree-hosts.sh` (M2) could use a heredoc or `tee -a` approach instead of `sudo sh -c "echo '...' >> ..."` to avoid the shell-within-a-shell quoting. For example: `echo "$line" | sudo tee -a "$HOSTS_FILE" > /dev/null`. This eliminates the theoretical injection vector while being simpler to read.

The test spec (L4) should have its fate decided: either keep it as a permanent test fixture with a note in its README explaining it is reusable, or plan to remove it when the parallel-worktrees spec is moved to completed.

## Recommendation: APPROVE

The parallel-worktrees spec is a substantial infrastructure addition (9 scripts, ~480 lines of SKILL.md documentation, Docker configuration, and agent modifications) that was executed methodically across 7 phases with 6 intermediate reviews. All validations pass cleanly. The medium-severity issues (M1-M3) are all about hardcoded values and defensive coding patterns in development-only infrastructure -- none represent correctness bugs or security vulnerabilities in the current deployment context. The architecture is sound, the error recovery is conservative and well-documented, and the sequential fallback has been rigorously verified. The changes are ready to ship.
