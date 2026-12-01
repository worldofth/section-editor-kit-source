# Generator Result — mwpr-3-1: Add worktree Makefile targets

## What was implemented

Four new Make targets were appended to `/data/projects/wp-component-editor/Makefile`, immediately before the trailing `%: @:` no-op block. Each target wraps one of the four composite shell scripts produced in Phase 2:

- `worktree` — lightweight wrapper for `./scripts/worktrees/create.sh`, passing positional `<id>` via the `$(filter-out $@,$(MAKECMDGOALS))` idiom.
- `worktree-docker` — wrapper for `./scripts/worktrees/create-docker.sh`, passing positional `<id>` plus the optional `$(if $(from),--from $(from))` flag expansion for the `from=premium|free` keyword.
- `worktree-merge` — wrapper for `./scripts/worktrees/merge.sh`, passing positional `<id>`.
- `worktree-cleanup` — wrapper for `./scripts/worktrees/cleanup.sh`, passing positional `<id>`.

Each recipe is a single tab-indented `@bash ...` one-liner. The `@` prefix suppresses Make's command echo, matching the surrounding `composer:`, `php:`, `wp:`, and `npm:` target style. No `.PHONY` declarations were added (the existing file uses none). No new top-level variables were introduced. The `from=` keyword is the only Make-level variable consumed by the new targets, and it already existed as a natural Make invocation pattern — no variable declaration is needed.

## Files changed

- `/data/projects/wp-component-editor/Makefile` — Four targets added at lines 117-127. The `%: @:` no-op block is preserved verbatim at lines 129-130. Original file was 119 lines; the edit added 12 lines (4 targets × 2 lines each + 4 blank-line separators), yielding a 131-line file.

## Deviations

No deviations.

Script-signature cross-check (conducted before editing):

- `create.sh`: `usage: $0 <id>` — confirmed; one positional, no flags. Matches predecessor-output.md.
- `create-docker.sh`: `usage: $0 <id> [--from premium|free]` — confirmed; `$1` read as `<id>`, then `while` loop parses `--from`. The `$(if $(from),--from $(from))` expansion places `--from` after the positional, matching the script's parser requirement.
- `merge.sh`: `usage: $0 <id>` — confirmed; one positional, no flags, auto-detects target branch via `git rev-parse --abbrev-ref HEAD`.
- `cleanup.sh`: `usage: $0 <id>` — confirmed; one positional, no flags.

Docker reality re-check (conducted before editing):

- `docker/premium-site/docker-compose.yml`: wildcard `HostRegexp` Traefik router is present (`^.+\.wp-component-editor\.dev\.tom-hopkins\.com$`). Premium worktrees route correctly today, pending only the volume-mount (D2) and nginx include-directive (D3) fixes.
- `docker/free-site/docker-compose.yml`: no wildcard Traefik router — only the exact `Host(${APP_URL})` rule. Confirmed that D2 (free-site wildcard router) has not been done outside this spec since Phase 2. The `worktree-docker` help string accurately describes provisioning capability without over-promising routability.
- `docker/premium-site/nginx/default.conf` and `docker/free-site/nginx/default.conf`: neither contains an `include /etc/nginx/conf.d/worktrees/*.conf;` directive. D3 is not done. Help string wording remains honest.

No drift observed between the prompt's descriptions and on-disk reality. No help-string adjustments were needed beyond what the prompt specified.

## Coordination notes

None. The four targets are pure additions to a single file. No sibling tasks own Makefile. Phase 4 (`mwpr-4-1`) owns `.frameworks/praxis/diagrams/orchestrator-control-flow.md` (D5); Phase 5 owns `MEMORY.md`. No cross-task interface assumptions were introduced.

## Lessons applied

No lessons prescribed. The `lessons` array for this task is empty in `tasks/index.yaml`.

Observation for phase review consideration: the pattern of adding Make targets that are thin wrappers over composite shell scripts is a recurring shape in this spec and potentially in future specs. If the project adds further script-based workflow tooling (e.g., a future `scripts/db/` or `scripts/deploy/` layer), the same one-liner wrapper idiom applies without variation. A brief Makefile-target-authoring pattern note in the lessons index (category: platform, weight: 1) could reduce the conventions-doc read burden for future tasks. The evaluator or phase review may decide whether this rises to lesson weight. It is recorded here rather than silently absorbed.
