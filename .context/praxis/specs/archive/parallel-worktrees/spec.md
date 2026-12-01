# Feature: Parallel Task Execution via Git Worktrees

## Problem Statement

Praxis executes tasks sequentially — one coding-agent at a time, even when multiple tasks in a phase have no dependencies on each other. This leaves parallelism opportunities on the table. Across 8 completed specs with task indexes, 13 phases had 2-4 parallelizable roots, representing ~17 tasks that could have run concurrently. For larger specs like wordpress-fields (45 tasks, 5 parallelizable phases), the time savings compound significantly.

The solution is to give each parallel task its own git worktree — a separate working directory with shared git history — and dispatch existing agents (coding-agent, validation-agent) in parallel across worktrees. The orchestrator (work-next) manages worktree lifecycle, parallel dispatch, merge-back, and cleanup. A multi-site Docker setup enables browser testing per worktree.

## Epistemic Humility

### What We Know (HIGH confidence)

- Git worktrees provide clean filesystem isolation with shared git history — well-documented, widely used for parallel AI agent workflows
- The existing agent architecture (coding-agent, validation-agent) works reliably at 86% success rate across 388+ tasks
- Dependency graph analysis from task indexes is deterministic — we have 8 real indexes to validate against
- node_modules symlinks work for read-only access (tasks rarely add dependencies, and it's flagged upfront in spec creation when they do)
- The Docker setup supports multiple databases and nginx server blocks within existing containers
- Sub-agents must be first-level Task tool calls — no agent nesting (validated in v1.3.0, documented in lessons.md)
- DNS is managed via /etc/hosts entries pointing to localhost

### What We're Assuming (MEDIUM confidence)

- Parallel coding-agents modifying non-overlapping files won't create merge conflicts. Tasks in the same phase with independent dependencies *should* touch different files, but this isn't guaranteed by the dependency structure alone
- The Task tool supports spawning multiple agents in a single message and waiting for all — this is how parallel dispatch works. If it serializes instead, parallelism benefit is lost
- Traefik v3.6 wildcard HostRegexp on the `web` entrypoint works without SSL cert configuration. The existing HTTP→HTTPS redirect may need to be bypassed for worktree routes
- Worktree creation + node_modules symlink is fast enough (~seconds) to not add meaningful overhead
- The existing coding-agent and validation-agent work correctly when given a non-default working directory path in their prompt

### What We Don't Know (Questions to resolve)

- Whether post-merge validation catches all integration issues, or if some failures only surface at runtime
- The practical overhead of worktree creation + Docker site setup — if > 30 seconds per worktree, small batches may not benefit
- Whether /etc/hosts entries can be managed programmatically without sudo, or if we need a different DNS approach
- How the 5-task pause threshold interacts with parallel batches — does a batch of 4 count as 4 toward the threshold?
- Whether Traefik's HTTP→HTTPS redirect can be selectively disabled for worktree subdomains while keeping it for the main site

### How We'll Learn

- Phase 1 (worktree lifecycle) validates creation/cleanup overhead
- Phase 3 (parallel dispatch) validates that Task tool actually achieves concurrency
- Phase 4 (Docker multi-site) validates infrastructure feasibility — if Traefik/nginx/DB setup is too complex, we can fall back to serializing browser tasks
- Phase 7 (integration testing) validates the full pipeline end-to-end
- Review triggers at phase boundaries catch assumptions that were wrong

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Parallel coding-agents won't create merge conflicts for independent tasks | Assumed (medium confidence) | Pending | - | Phase 3 testing with real task batches | - |
| A2 | Task tool supports true parallel dispatch (multiple Task calls in one message) | Assumed (medium confidence) | Pending | - | Phase 3 implementation | - |
| A3 | Traefik wildcard HostRegexp works on web entrypoint without SSL | Assumed (medium confidence) | Pending | - | Phase 4 Docker setup | - |
| A4 | Worktree creation overhead is < 10 seconds | Assumed (high confidence) | Pending | - | Phase 1 timing measurements | - |
| A5 | Agents work correctly when given non-default working directory | Assumed (medium confidence) | Pending | - | Phase 3 first parallel run | - |
| A6 | /etc/hosts can be managed without sudo | Assumed (low confidence) | Pending | - | Phase 4 implementation | - |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Worktree Lifecycle | git worktree create/symlink/merge/cleanup utilities callable by work-next | pending | - | - |
| 2 | Dependency Graph Analysis | Algorithm to identify parallelizable batches from task index | pending | - | - |
| 3 | Parallel Dispatch | Modify work-next skill to support parallel coding-agent + validation-agent rounds | pending | 1, 2 | - |
| 4 | Multi-Site Docker | nginx config templating, DB provisioning, Traefik routing, /etc/hosts management | pending | 1 | - |
| 5 | Post-Merge & Recovery | Post-merge validation, human escalation on conflict, stale worktree cleanup | pending | 3 | - |
| 6 | Browser Testing Per Site | agent-browser directed at worktree-specific URLs in parallel flow | pending | 4, 5 | - |
| 7 | Integration Testing & Polish | End-to-end test with real spec, fallback verification, interruption recovery | pending | 3, 5, 6 | - |

## Requirements

### Worktree Lifecycle Management

1. work-next creates worktrees at `/data/projects/wp-component-editor-worktrees/wt-{task-id}/` via `git worktree add`
2. Each worktree gets a branch named `praxis/task-{task-id}` off current HEAD
3. `node_modules` is symlinked from main worktree by default
4. If the task brief mentions `package.json` changes, run `npm ci` instead of symlinking
5. After successful merge-back, worktrees are removed via `git worktree remove` and branches deleted
6. On error/interruption, stale worktrees are detected and cleaned up on next work-next invocation
7. A worktree registry file tracks active worktrees for recovery (not committed to git)

### Dependency Graph Analysis

1. At the start of each cycle, work-next reads the task index and builds the dependency graph
2. Identifies a "parallelizable batch" — all pending tasks in the current phase whose dependencies are all satisfied
3. If batch size is 1, falls back to sequential mode (existing flow, completely unchanged)
4. If batch size > 1, enters parallel mode
5. No hard cap on parallelism — the dependency graph dictates batch size (historically max 4)

### Parallel Dispatch

1. work-next creates one worktree per task in the batch
2. Spawns coding-agents in parallel (one Task call per worktree, all in the same message)
3. Waits for all coding-agents to return
4. Spawns validation-agents in parallel (one per worktree)
5. Waits for all validation-agents to return
6. For tasks that failed validation: spawn coding-agent retry in that worktree, then re-validate — up to 3 total attempts per task
7. Tasks that exhaust retries are marked failed; successful tasks proceed to merge

### Sequential Merge-Back

1. Successful worktrees merge to main one at a time, in dependency order
2. Preferred strategy: fast-forward if possible, merge commit otherwise
3. After each merge, run post-merge validation (type-check + test in main worktree)
4. If post-merge validation fails: stop execution, show the human what conflicted, request manual intervention
5. After all merges complete and validate, clean up worktrees

### Documentation & Commits

1. After all merges complete, documentation-agent runs for each completed task (sequentially, in main worktree)
2. One git commit per task in main worktree
3. Progress sessions numbered by completion order
4. Diagrams-agent runs if applicable (sequential, in main)

### Multi-Site Docker

1. Each worktree gets a WordPress site within the existing Docker containers: separate nginx server block, separate database
2. Nginx config is templated — work-next generates additional server blocks for active worktrees
3. Databases created in existing MySQL container (e.g., `wordpress_wt_1`, `wordpress_wt_2`)
4. Traefik routes via wildcard `HostRegexp(`^.+\.wp-component-editor\.dev\.tom-hopkins\.com$`)` on the `web` entrypoint (HTTP, no SSL)
5. URLs follow pattern: `wt-{N}.wp-component-editor.dev.tom-hopkins.com`
6. `/etc/hosts` entries added as part of worktree setup, removed during cleanup
7. WordPress installed in each worktree's `site/` directory via WP-CLI
8. Plugin built in each worktree (`npm run build` outputs to worktree's `site/web/app/plugins/wp-component-editor/dist`)

### Sequential Fallback

1. When the dependency graph yields a batch of 1, the existing sequential flow runs unchanged
2. No code path changes for sequential mode — it's the natural fallback
3. Specs with deep dependency chains (like compound-fields with 0 parallelizable phases) always run sequentially

## Architecture Overview

### Execution Flow — Parallel Mode

```
work-next (skill, runs in main conversation)
│
├── Analyze dependency graph → identify parallelizable batch (size N)
│
├── Setup (per worktree):
│   ├── git worktree add ../wp-component-editor-worktrees/wt-{task-id} -b praxis/task-{task-id}
│   ├── ln -s ../../wp-component-editor/node_modules node_modules
│   ├── [If browser task] Generate nginx server block, create DB, add /etc/hosts entry
│   └── Update worktree registry
│
├── Coding Round:
│   ├── Spawn N coding-agents in parallel (one Task call each, same message)
│   │   Each receives: task brief + worktree path as working directory
│   └── Wait for all to return
│
├── Validation Round:
│   ├── Spawn N validation-agents in parallel (one per worktree)
│   │   Each runs: validation commands in the worktree directory
│   └── Wait for all to return
│
├── Retry Loop (per failed worktree):
│   ├── Spawn coding-agent with error context → validate → up to 3 attempts
│   └── Mark exhausted tasks as failed
│
├── Merge (sequential):
│   ├── For each successful worktree (in dependency order):
│   │   ├── git merge praxis/task-{task-id} (from main worktree)
│   │   ├── Run post-merge validation (type-check + test)
│   │   └── If fails → stop, escalate to human
│   └── All merges validated
│
├── Browser Testing (if any tasks have browser validation):
│   ├── npm run build (in main worktree, outputs to site/)
│   ├── Run pre-checks (Docker up, site accessible)
│   └── Spawn browser-testing-agent per site
│
├── Documentation (sequential):
│   ├── Spawn documentation-agent per completed task
│   ├── Git commit per task
│   └── Spawn diagrams-agent if applicable
│
├── Cleanup:
│   ├── git worktree remove (each worktree)
│   ├── git branch -d praxis/task-{task-id} (each branch)
│   ├── [If browser] Remove nginx server block, drop DB, remove /etc/hosts entry
│   └── Clear worktree registry
│
└── Continuation logic (phase boundary / pause threshold)
```

### Execution Flow — Sequential Mode (Unchanged)

```
work-next → coding-agent → validation-agent → [browser-testing-agent] → documentation-agent → [diagrams-agent] → commit
```

Falls back to this when batch size is 1. No changes to existing sequential code path.

### Agent Architecture — No New Agent Types

```
main conversation (skill: work-next)
  ├── Task: coding-agent (worktree 1)     ← level 1 ✓
  ├── Task: coding-agent (worktree 2)     ← level 1 ✓  (parallel)
  ├── Task: coding-agent (worktree 3)     ← level 1 ✓  (parallel)
  ├── Task: validation-agent (worktree 1) ← level 1 ✓
  ├── Task: validation-agent (worktree 2) ← level 1 ✓  (parallel)
  ├── Task: validation-agent (worktree 3) ← level 1 ✓  (parallel)
  ├── Task: documentation-agent           ← level 1 ✓  (sequential, main)
  └── Task: browser-testing-agent         ← level 1 ✓  (sequential, per site)
```

All agents are first-level Task calls. No sub-agent nesting. Each agent gets a lean, focused context.

### Directory Structure

```
/data/projects/
  wp-component-editor/                    ← main worktree (existing repo)
    .claude/                              ← Praxis config, specs, skills
    site/                                 ← main WordPress install
    node_modules/                         ← shared via symlink
    docker/                               ← Docker config
    src/                                  ← source code
  wp-component-editor-worktrees/          ← created by work-next as needed
    .registry.yaml                        ← active worktree tracking (not committed)
    wt-lp-1-1/                           ← worktree for task lp-1-1
      site/                              ← separate WordPress install
      node_modules → ../wp-component-editor/node_modules
      src/                               ← checked out source
    wt-lp-1-2/                           ← worktree for task lp-1-2
      site/
      node_modules → ../wp-component-editor/node_modules
      src/
```

### Docker Multi-Site Architecture

```
Traefik (existing, v3.6)
  ├── Host(`wp-component-editor.dev.tom-hopkins.com`) → websecure → nginx:80 (main)
  └── HostRegexp(`^.+\.wp-component-editor\.dev\.tom-hopkins\.com$`) → web → nginx:80 (worktrees)

Nginx (existing container: wce_nginx)
  ├── server { server_name localhost; root /var/www/html/web; }     ← main site
  ├── server { server_name wt-1.*; root /var/www/worktrees/wt-lp-1-1/web; }  ← worktree 1
  └── server { server_name wt-2.*; root /var/www/worktrees/wt-lp-1-2/web; }  ← worktree 2

MySQL (existing container: wce_mysql)
  ├── wordpress       ← main site database
  ├── wordpress_wt_1  ← worktree 1 database
  └── wordpress_wt_2  ← worktree 2 database

Docker Volume Mounts (updated docker-compose.yml):
  nginx:
    - ../site:/var/www/html                                    ← main (existing)
    - ../wp-component-editor-worktrees:/var/www/worktrees      ← worktree sites
  php-fpm:
    - ../site:/var/www/html
    - ../wp-component-editor-worktrees:/var/www/worktrees
```

## Data Models

### Worktree Registry (ephemeral, not committed)

```yaml
# /data/projects/wp-component-editor-worktrees/.registry.yaml
active:
  - task_id: lp-1-1
    worktree_index: 1
    path: /data/projects/wp-component-editor-worktrees/wt-lp-1-1
    branch: praxis/task-lp-1-1
    site_url: http://wt-1.wp-component-editor.dev.tom-hopkins.com
    db_name: wordpress_wt_1
    has_browser_validation: false
    created: 2026-03-07T10:00:00Z
  - task_id: lp-1-2
    worktree_index: 2
    path: /data/projects/wp-component-editor-worktrees/wt-lp-1-2
    branch: praxis/task-lp-1-2
    site_url: http://wt-2.wp-component-editor.dev.tom-hopkins.com
    db_name: wordpress_wt_2
    has_browser_validation: true
    created: 2026-03-07T10:00:00Z
```

### Task Index — No Schema Changes

The existing task index schema is unchanged. Parallelism is determined at runtime from the `dependencies` arrays. No new fields needed on tasks.

## Testing Strategy

1. **Dependency graph analysis** — Unit test the batch identification algorithm against real task indexes from completed specs (undo-redo: 1 parallelizable phase, wordpress-fields: 5 parallelizable phases, compound-fields: 0 parallelizable phases). Verify correct identification of independent tasks and correct fallback to sequential when no parallelism exists.

2. **Worktree lifecycle** — Integration test: create worktree, verify symlink, run build, verify output goes to worktree's site/, merge back, verify clean state, remove worktree. Test interruption recovery: create worktree, leave it orphaned, verify next invocation detects and cleans up.

3. **Parallel agent dispatch** — Verify coding-agents receive correct worktree paths and produce changes in the right directories. Verify validation-agents run commands in the correct worktree. Can be tested with a minimal 2-task batch.

4. **Docker multi-site** — Verify nginx config generation produces valid server blocks. Verify database creation and WordPress install via WP-CLI. Verify Traefik routes worktree subdomains correctly. Browser test against a worktree site URL.

5. **Post-merge validation** — Test the merge-one-at-a-time-and-validate flow. Verify that a failing merge stops execution and presents clear information to the human.

6. **Sequential fallback** — Confirm the existing sequential flow is completely unchanged when batch size is 1. Run a spec with chained dependencies and verify identical behavior to current system.

## Acceptance Criteria

1. Given a phase with N independent tasks (N > 1), work-next creates N worktrees and dispatches N coding-agents in parallel
2. Given a phase with all tasks chained (or only 1 pending), work-next runs sequentially (existing behavior, unchanged)
3. Each worktree has its own branch, build output, and (for browser tasks) WordPress site
4. Post-merge validation runs in main after each worktree merge
5. Post-merge validation failure stops execution and shows the human what conflicted
6. Stale worktrees from interrupted sessions are detected and cleaned up on next work-next invocation
7. node_modules is symlinked by default, full `npm ci` only when package.json is in scope
8. Browser testing uses worktree-specific URLs routed through Traefik
9. Progress sessions and commits happen sequentially in main after all merges complete
10. The existing sequential flow is completely unchanged when parallelism isn't available

## Review Triggers

- After Phase 1: verify worktree lifecycle overhead is acceptable (< 10 seconds creation)
- After Phase 3: verify parallel dispatch achieves true concurrency (not serialized by Task tool)
- After Phase 4: verify Docker multi-site works with current Traefik setup
- After Phase 7: full pipeline review before marking spec complete
- When 3+ tasks deviate from plan
- User request
