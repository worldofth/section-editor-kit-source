# Predecessor Output — Phase 2 (mwpr-2-1)

Phase 2 produced eight executable shell scripts under `./scripts/worktrees/`. The four targets you are about to add to the Makefile each wrap one of the four **composite** scripts. The remaining four are atomic scripts the composites call into — you should NOT reference them from Makefile recipes.

Read each script you wrap before pinning its Makefile recipe shape. The signatures below reflect the as-merged state (verified against working-tree at task-creation time); cross-check by running `head -20 ./scripts/worktrees/<script>.sh` if anything looks off.

## Composite scripts (each gets one Makefile target)

### `./scripts/worktrees/create.sh <id>`

Lightweight worktree creation. Invokes `setup.sh <id>` internally.

- One positional argument: `<id>`.
- No flags.
- Exits non-zero on collision (existing worktree path or existing branch).

### `./scripts/worktrees/create-docker.sh <id> [--from premium|free]`

Docker-routable worktree provisioning. Invokes `setup.sh` then `wp-setup.sh` then `nginx.sh add` then `nginx.sh reload`.

- One positional argument: `<id>`.
- One optional flag: `--from premium` (default) or `--from free`.
- The flag MUST come AFTER the positional `<id>` argument — the script's parser reads `$1` as the id first, then iterates the remaining args looking for `--from`.
- The script validates that `--from` value is exactly `premium` or `free`; any other value exits non-zero with an error message.

### `./scripts/worktrees/merge.sh <id>`

Rebase the worktree branch onto the current main-worktree branch and fast-forward.

- One positional argument: `<id>`.
- No flags.
- Auto-detects the target branch from the main worktree's current HEAD via `git rev-parse --abbrev-ref HEAD` — does NOT hardcode `main`.
- On conflict: prints `REBASE_CONFLICT`, lists the conflicted files, runs `git rebase --abort` to restore clean state, exits non-zero. User resolves manually outside the script.

### `./scripts/worktrees/cleanup.sh <id>`

Composite teardown: nginx config + DB + worktree + branch.

- One positional argument: `<id>`.
- No flags.
- Refuses if the worktree has uncommitted changes — safety flip from the prior `--force` behaviour. Pre-check prints an explicit error and exits 1 before attempting any teardown step.
- Detects "was this a docker worktree?" via filesystem state — checks for `docker/{premium,free}-site/nginx/worktrees/<id>.conf` presence.
- Each teardown sub-step is best-effort + idempotent (`|| true`).

## Atomic scripts (called BY the composites — do NOT wrap)

These exist for the composites to call into. Do NOT add Makefile targets for them; they have no human-driven use case that the composites do not already cover.

- `./scripts/worktrees/setup.sh <id>` — atomic worktree creation
- `./scripts/worktrees/wp-setup.sh <id> [--from premium|free]` — atomic WP-CLI provisioning
- `./scripts/worktrees/db.sh <site> <subcommand> <args...>` — atomic MySQL helper (`<site>` is `premium|free`)
- `./scripts/worktrees/nginx.sh <site> <subcommand> [args...]` — atomic nginx config helper (`<site>` is `premium|free`; subcommands are `add <id>`, `remove <id>`, `reload`)

## Phase 2 deviations that affect Phase 3 wording

D1–D5 are recorded in `tasks/index.yaml` under `mwpr-2-1.deviations`. Two of them affect how the Makefile help strings should be worded:

- **D2 + D3 + D4 combined**: `make worktree-docker <id> from=free` will provision the worktree (script-level work succeeds) but is NOT end-to-end routable until a human follow-up adds (a) a free-site Traefik wildcard router, (b) a docker-compose volume mount that exposes `.claude/parallel-worktrees/`, and (c) an `include /etc/nginx/conf.d/worktrees/*.conf;` directive in `docker/free-site/nginx/default.conf`. The premium-site path routes correctly today because the premium docker-compose already has the wildcard `HostRegexp` router; only the volume-mount + include-directive D2/D3 fixes are needed for premium end-to-end use.
- **D5**: `.frameworks/praxis/diagrams/orchestrator-control-flow.md` still references the old `worktree-*.sh` names. Phase 4 owns that fix. Do NOT touch the diagram from this task.

The Makefile help strings should be **honest** about provisioning vs routability, but should NOT try to encode the follow-up Traefik/docker-compose work into recipe comments — the spec records that work in the deviations table and `project-plan.md`'s retrospective acknowledgement. Recipe help-strings stay tight: usage shape, target purpose, that is all.

## Out-of-scope for this task

- Do NOT modify any file under `./scripts/worktrees/` — Phase 2 deliverables are frozen.
- Do NOT modify `docker/{premium,free}-site/docker-compose.yml` — D2 follow-up is a separate human-driven fix.
- Do NOT modify `docker/{premium,free}-site/nginx/default.conf` — D3 follow-up is the same.
- Do NOT modify `.frameworks/praxis/diagrams/orchestrator-control-flow.md` — D5 is owned by Phase 4 (`mwpr-4-1`).
- Do NOT run smoke tests (`make worktree …`, `make worktree-docker …`, etc.). Smoke testing is the human's responsibility post-merge per the spec's Testing Strategy.
