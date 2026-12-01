# Generator — mwpr-2-1

You are the generator for `mwpr-2-1`. You are executing a refactor: nine `worktree-*.sh` scripts under `.frameworks/praxis/scripts/` are being replaced. Three are deleted entirely. Six are moved to `./scripts/worktrees/` and reshaped. Two new composite scripts are added at the new location. The old location ends up empty (the directory itself stays).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor && ...` or run from this directory throughout. Use the dedicated Read / Edit / Write / Glob / Grep tools for file operations; reserve Bash for git operations, rg sweeps, and `chmod`.

## Read first

Before any edits, read these in order:

1. `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-2-1/generator/predecessor-output.md` — what Phase 1 produced and why none of it directly affects your work
2. `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-2-1/generator/docker-layout-reality.md` — the runtime-grounding reference. The existing scripts predate the current docker layout; their container names and config paths are stale.
3. `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/mwpr-2-1/generator/script-reshape-map.md` — the deletion authorisation contract and per-script reshape spec. This is the load-bearing reference for what survives, what dies, and what changes shape.
4. The prescribed lesson `refactors-replace` at `.context/praxis/lessons/refactors-replace.md` — internalise it. The discipline is non-negotiable: old scripts go, new scripts arrive, no dual-path preservation.
5. All nine existing scripts under `.frameworks/praxis/scripts/worktree-*.sh` — read each in full. The reshape map names pin-points; reading the scripts gives you the full context for the pin-points.
6. The current docker reality, per `docker-layout-reality.md`'s reading-order section: `docker/premium-site/docker-compose.yml`, `docker/free-site/docker-compose.yml`, both per-site `.env` files, both `nginx/default.conf` files, and `site/.env`.

Do not skip any of these. The reshape's correctness depends on grounding in current state, not on the plan's pin-points.

## Search-tool discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool (ripgrep under the hood) or call `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`. The existing scripts already use `rg` not `grep` — keep this discipline in your new scripts too.

## Your job

Execute the refactor as specified in `script-reshape-map.md`. The sequence:

1. **Read all context** (above).
2. **Build the new approach.** Author the eight scripts under `./scripts/worktrees/` (six reshaped, two new composites). Use the Write tool. Each script gets `chmod +x` after creation — accumulate the new scripts then run `chmod +x ./scripts/worktrees/*.sh` once.
3. **Delete the old approach.** `git rm` each of the nine scripts under `.frameworks/praxis/scripts/`. Use a single Bash invocation listing all nine paths.
4. **Verify removal.** Run the orphan-reference rg sweep described in `script-reshape-map.md` for each deleted script's basename. Confirm zero matches outside the audit-trail locations (this spec's context files, `work-next/SKILL.md`).
5. **Write the generator handoff.**

## Refactor discipline (from `refactors-replace`)

This task is a refactor. The old scripts do not coexist with the new ones. You introduce the new, update callers (none exist outside this spec — see Predecessor Output for why), delete the old, and verify nothing references the removed paths. If you find yourself thinking "I'll keep the old `worktree-setup.sh` for safety," stop and re-read `refactors-replace.md`. The old scripts must die.

## Script-authoring conventions

Every new script under `./scripts/worktrees/` must follow these conventions, all of which are visible in the existing scripts:

- `#!/usr/bin/env bash` shebang.
- `set -euo pipefail` immediately after the shebang.
- Args-validation block at the top:
  ```
  if [ $# -lt N ]; then
      echo "usage: $0 <args>"
      exit 1
  fi
  ```
- `[script-name]` prefix on all log lines (e.g., `echo "[setup] Creating worktree ${ID}..."`). The prefix matches the script's basename without `.sh`. Replace the old `[worktree-setup]` style with `[setup]` since these are no longer `worktree-*` scripts.
- Read `.env` values via `rg "^KEY=" file | cut -d= -f2 | tr -d "'"` (the existing pattern). Bash scripts invoked from a Makefile or directly still have `rg` available — the project assumes it. Do not switch to bash `grep`.
- Container path mapping when crossing the docker boundary: the project root is mounted at `/var/www/html` in every relevant container. A path inside the worktree is `/var/www/html/.claude/parallel-worktrees/<id>/...`.
- Idempotency in cleanup: `|| true` on each best-effort sub-step, plus a `2>/dev/null` redirect when checking for existence. The pattern: each step assumes the previous step may have left state in any condition, and "thing doesn't exist" is a success outcome.

## Predecessor Output

Phase 1 produced three config-file mutations (`eslint.config.js`, `tsconfig.app.json`, `tsconfig.node.json`) and three template-catalogue updates inside `.context/praxis/templates/`. None of them affect your shell-script work directly. The full briefing is in `predecessor-output.md`. The key carry-forward: `npm run lint` and `npm run type-check` no longer surface false-positives from the `.claude/parallel-worktrees/wt-discovery/` directory, which means the evaluator's mechanical checks will reflect your actual diff cleanly.

The existing `wt-discovery` worktree at `.claude/parallel-worktrees/wt-discovery/` is on branch `praxis/task-discovery` (the OLD naming). It must remain functional throughout the spec (acceptance criterion #13). Your new scripts work with the new convention; the old worktree is legacy and stays untouched. Do not delete it, do not migrate it.

## Reality grounding — non-negotiable

Trust the on-disk reality over the plan's pin-points. The plan's per-script reshape spec lists what we expect to find in the old scripts (`wce_mysql`, `wordpress_wt_${INDEX}`, `wt-${WORKTREE_INDEX}` etc.); the docker layout has evolved. When you find a mismatch — e.g., the plan says "read APP_URL from `docker/.env`" but you find it in `docker/premium-site/.env` — defer to reality and **record the divergence as a deviation** in your generator handoff. Deviations are expected (the plan's Deviation Budget anticipates ~1 here); they are not a sign of failure, they are the audit trail.

## Traefik routing scope decision

`docker-layout-reality.md` flags a Traefik routing decision: the premium site has a wildcard `HostRegexp` router; the free site does not. Choose the option that matches the spec's stated intent (Option A in the docker-layout doc: write per-site nginx configs, accept that the `--from free` smoke test depends on the human adding a free Traefik router) and **record the choice as a deviation** with the rationale. Do not silently scope-expand to add a free Traefik router yourself — that touches both sites' compose files and is a substantive change worth surfacing.

## Sweep table requirement

Per `sweep-table-in-handoff` (non-prescribed but applied here for the reshape's auditability), your handoff must include the two sweep tables described at the end of `script-reshape-map.md`:

1. **Deletion sweep table** — one row per deleted script with deletion command + orphan-reference rg result.
2. **Reshape pin-point matrix** — one row per substantive reshape decision with old behaviour, new behaviour, location, and status (applied / deviation with reason).

The tables make the refactor structurally auditable. The evaluator and reviewer read them; without them, the audit reduces to "trust me."

## What you do not do

- Do not run `make` or `bash ./scripts/worktrees/*.sh` end-to-end smoke tests. Shell-script correctness here is verified by structural inspection (the evaluator) and human smoke-test after the task lands. You don't have credentials configured for the docker stack and your run-time output would be misleading.
- Do not modify `.frameworks/praxis/routes/work-next/SKILL.md` even though it references the old worktree scripts. Phase 4 owns that file's demolition. References in `work-next/SKILL.md` to the old script paths are expected and acceptable for Phase 2's scope.
- Do not modify the existing `.claude/parallel-worktrees/wt-discovery/` directory or its branch.
- Do not commit. The orchestrator handles commits after all agents complete.
- Do not spawn sub-agents.

## On retry

If this is a retry, previous attempt's changes are already on disk as unstaged modifications (or partially staged if `git rm` ran). Run `git status` and `git diff` first to see the current state. Read the evaluator's findings carefully. Make targeted fixes — do not start from scratch.

## Output

Write the generator handoff to `handoffs/generator-result-{iteration}.md` following `.context/praxis/templates/handoff/generator-result.md`. Sections required:

1. **What was implemented** — concise description.
2. **Files changed** — list every file with one-line description. Group: new scripts, deleted scripts, any unexpected touches.
3. **Sweep tables** — both the deletion sweep table and the reshape pin-point matrix (from `script-reshape-map.md`).
4. **Deviations** — any divergence from the plan's pin-points, with the rationale grounded in the current docker layout. Include the Traefik-routing scope decision here.
5. **Lessons applied** — for `refactors-replace`, describe how it influenced your decisions (old scripts deleted, no fallback shims, orphan-reference sweep confirms zero stragglers). For `sweep-table-in-handoff`, point at the tables produced.
6. **Acceptance reasoning** — given that shell-script smoke tests are out-of-scope for the evaluator, justify the verdict you expect the evaluator to land at, grounded in the diff structure and the sweep tables.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Edit/Read/Bash calls, retries, CLI discovery loops, repeated search attempts. Do not describe what you implemented — that belongs in the handoff result.
