# Implementation Plan: Manual Worktrees and Parallel-Mode Removal

**Spec**: `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/spec.md`
**Created**: 2026-05-13
**Complexity**: 8hr total (sum of phase estimates)

## Approach

The work splits into five phases that each leave the repo in a working state. Phases 1 (lint-leak fix) and 4 (praxis demolition) are independent and could be done in any order against the rest; Phases 2 (scripts re-home) and 3 (Makefile targets) form a dependent pair; Phase 5 (MEMORY.md cleanup) is independent and trivial. Recommended order: 1 → 2 → 3 → 4 → 5 (lint fix first as a fast confidence-builder, scripts before Make targets that call them, praxis demolition after scripts move because the work-next route was the parallel-mode caller).

We're using a **composite-script-over-atomic-scripts** pattern for the new `./scripts/worktrees/` layer because:

- The existing scripts at `.frameworks/praxis/scripts/worktree-*.sh` are already atomic and single-purpose; reshaping them is a smaller diff than rewriting.
- Composite scripts (`create.sh`, `create-docker.sh`, `cleanup.sh`) give a single failure surface and let Makefile recipes stay one-liners.
- `set -euo pipefail` in the composites propagates errors cleanly without Make trying to handle multi-step orchestration.
- Existing project Makefile conventions use `$(filter-out $@,$(MAKECMDGOALS))` + `%:` no-op pattern for positional args (see [Makefile:30](Makefile#L30), [Makefile:45](Makefile#L45)), giving us `make worktree discovery` for free.

We're using **filesystem-state-as-truth instead of a registry** for cleanup detection because:

- The registry (`.claude/parallel-worktrees/.registry.json`) duplicated state already authoritatively held in git, the nginx config dir, and MySQL itself.
- Each cleanup sub-step (nginx config remove, DB drop, worktree remove, branch delete) is independently idempotent; "thing doesn't exist" is treated as success.
- `git worktree list` provides the same inventory that the registry's `list` subcommand provided.

### Alternatives Considered

- **Keep scripts under `.frameworks/praxis/scripts/`**: Rejected. Scripts no longer have a praxis dependency. Storing them there would imply parallel mode could be revived, which contradicts the demolition. User confirmed in dialogue.
- **Composite scripts as Makefile inline recipes**: Rejected. Multi-step shell orchestration inside Makefile recipes is awkward (each line is a fresh shell unless joined with `&&`), and error propagation is fiddlier than `set -euo pipefail` in a composite shell script.
- **Keep the registry for `make worktree-list`**: Rejected. `git worktree list` provides the inventory. The registry was duplication.
- **Soft-disable parallel mode (keep code, comment out)**: Rejected. User wanted clean break, no historical pointer in `work-next/SKILL.md`.
- **Strip `wt-` from nginx server_name too**: Rejected. The directory and branch drop `wt-` (per user preference for arbitrary identifiers), but the nginx `server_name` keeps `wt-` for hostname-namespacing safety. Asymmetry is intentional.

## Implementation Phases

### Phase 1: Lint-leak fix

**Goal**: Stop ESLint walking into `.claude/parallel-worktrees/wt-discovery/` and add defence-in-depth for tsc.
**Complexity**: 15min
**Dependencies**: None

**Tasks**:

1. **mwpr-1-1**: Add `.claude/parallel-worktrees/**` to ESLint global-ignores and add explicit `exclude` to both tsconfig files.
   - Files:
     - [eslint.config.js:9](eslint.config.js#L9) — extend the `globalIgnores()` array. Current value: `['dist', 'site']`. New value: `['dist', 'site', '.claude/parallel-worktrees/**']`.
     - [tsconfig.app.json](tsconfig.app.json) — add `"exclude": [".claude/parallel-worktrees/**"]` as a top-level key alongside `compilerOptions` and `include`.
     - [tsconfig.node.json](tsconfig.node.json) — add `"exclude": [".claude/parallel-worktrees/**"]` as a top-level key alongside `compilerOptions` and `include`.
   - Pattern: Follow the existing bare-glob convention used in [vite.config.ts:128](vite.config.ts#L128) (`'.claude/parallel-worktrees/**'` — no leading `./`). This matches the project's existing vitest exclude.
   - Validation: `npm run lint && npm run type-check` from main worktree. Both must exit 0 with **zero** output mentioning `.claude/parallel-worktrees/`. Use `npm run lint 2>&1 | rg parallel-worktrees` and `npm run type-check 2>&1 | rg parallel-worktrees` — both must produce no output.
   - Generator template: `coding/general.md` — config-file edits (JSON + JS export), not React component work, not refactor, not skill authoring.
   - Evaluator template: `evaluator/prompt.md` — runs full suite (type-check, lint, test, build) and confirms the bare-glob convention matches.
   - Context files:
     - `eslint.config.js` — the file being edited; flat-config shape with `globalIgnores()`.
     - `tsconfig.app.json` — the file being edited; existing `include` pattern shows whitelist style.
     - `tsconfig.node.json` — the file being edited; existing `include` covers `vite.config.ts`, `scripts/*.test.ts`, `vite-plugins/**/*.ts`.
     - `vite.config.ts:120-150` — pattern reference showing the existing vitest exclude convention with bare-glob `.claude/parallel-worktrees/**`.

**Gotchas**:
- ESLint v9 flat-config uses `globalIgnores()` from `eslint/config`, not a top-level `ignores` key. The existing call at [eslint.config.js:9](eslint.config.js#L9) is the right place — just extend the array.
- tsc's `exclude` is additive to `include` rather than overriding it. Adding `exclude: [".claude/parallel-worktrees/**"]` does not weaken the existing `include` whitelist; it adds defence-in-depth in case the whitelist is ever broadened.
- The bare-glob convention (`.claude/parallel-worktrees/**` without leading `./`) is project-consistent; do not introduce a `./` prefix.

### Phase 2: Worktree scripts re-home and reshape

**Goal**: Move worktree scripts from `.frameworks/praxis/scripts/` to `./scripts/worktrees/`, delete three scripts no longer needed, reshape the remaining six to drop praxis-specific assumptions, and add two new composite wrappers.
**Complexity**: 4hr
**Dependencies**: Phase 1

**Tasks**:

1. **mwpr-2-1**: Move and reshape the six surviving worktree scripts, delete three, and add two composites. Single task because the changes form a coherent atomic move-and-reshape — splitting risks leaving the repo with a half-moved script set.
   - Files (delete from `.frameworks/praxis/scripts/`):
     - [.frameworks/praxis/scripts/worktree-hosts.sh](.frameworks/praxis/scripts/worktree-hosts.sh) — delete. dnsmasq wildcard makes `/etc/hosts` mutation unnecessary.
     - [.frameworks/praxis/scripts/worktree-registry.sh](.frameworks/praxis/scripts/worktree-registry.sh) — delete. Registry dropped; filesystem state is authoritative.
     - [.frameworks/praxis/scripts/worktree-cleanup-all.sh](.frameworks/praxis/scripts/worktree-cleanup-all.sh) — delete. Bulk parallel-batch cleanup; concept gone.
   - Files (move and reshape — git mv then edit):
     - `.frameworks/praxis/scripts/worktree-setup.sh` → `./scripts/worktrees/setup.sh`. Reshape: accepts `<id>` (positional); creates `.claude/parallel-worktrees/<id>/` on branch `<id>` (drop `wt-` prefix and `praxis/task-` namespace from existing [worktree-setup.sh:11-13](.frameworks/praxis/scripts/worktree-setup.sh#L11-L13)); symlinks node_modules. **Errors** on existing worktree path or existing branch — remove the destroy-and-recreate logic at [worktree-setup.sh:22-31](.frameworks/praxis/scripts/worktree-setup.sh#L22-L31), replace with `echo "ERROR: worktree already exists at <path>"; exit 1` and similarly for branch. No registry call (remove call to `worktree-registry.sh`).
     - `.frameworks/praxis/scripts/worktree-wp-setup.sh` → `./scripts/worktrees/wp-setup.sh`. Reshape: accepts `<id> [--from premium|free]`, defaults `--from premium`. DB name becomes `wordpress_<id>` (was `wordpress_wt_${WORKTREE_INDEX}` at [worktree-wp-setup.sh:97](.frameworks/praxis/scripts/worktree-wp-setup.sh#L97)). Source-DB clone reads from `wordpress_premium` (default) or `wordpress_free` (when `--from free`) — replace hardcoded `wordpress` at [worktree-wp-setup.sh:118](.frameworks/praxis/scripts/worktree-wp-setup.sh#L118). `WP_HOME` URL becomes `http://wt-<id>.${APP_URL}` (keep `wt-` in domain — was `wt-${WORKTREE_INDEX}.${APP_URL}` at [worktree-wp-setup.sh:102](.frameworks/praxis/scripts/worktree-wp-setup.sh#L102)). Search-replace URL mirrors the new `wt-<id>` domain. Build command becomes `npm run build:premium` or `npm run build:free` based on `--from` — replace hardcoded `npm run build` at [worktree-wp-setup.sh:129](.frameworks/praxis/scripts/worktree-wp-setup.sh#L129). The `--env`-reading discipline at [worktree-wp-setup.sh:22-48](.frameworks/praxis/scripts/worktree-wp-setup.sh#L22-L48) currently reads `site/.env` for DB creds and `docker/.env` for APP_URL — paths need updating for the new docker layout (free/premium-site subdirs); read `docker/premium-site/.env` for the premium case, `docker/free-site/.env` for free.
     - `.frameworks/praxis/scripts/worktree-db.sh` → `./scripts/worktrees/db.sh`. Behaviour unchanged — `create`/`drop`/`clone` subcommands against `wce_mysql`. The container name `wce_mysql` at [worktree-db.sh:13](.frameworks/praxis/scripts/worktree-db.sh#L13) may need updating to match the current docker layout — confirm at implementation by reading `docker/premium-site/docker-compose.yml` and `docker/free-site/docker-compose.yml` for the actual container names.
     - `.frameworks/praxis/scripts/worktree-nginx.sh` → `./scripts/worktrees/nginx.sh`. Reshape: `add` subcommand accepts `<id>`, generates `docker/{premium,free}-site/nginx/worktrees/<id>.conf` (path needs adjustment for the new docker layout) with `server_name wt-<id>.${APP_URL}` — was `wt-${WT_INDEX}.${APP_URL}` at [worktree-nginx.sh:54](.frameworks/praxis/scripts/worktree-nginx.sh#L54). Read APP_URL from `docker/{premium,free}-site/.env` instead of `docker/.env` ([worktree-nginx.sh:10](.frameworks/praxis/scripts/worktree-nginx.sh#L10)). Drop the `worktree-hosts.sh` invocation if any. Reload subcommand uses the matching container name (`wce_premium_nginx` or `wce_free_nginx` — confirm at implementation).
     - `.frameworks/praxis/scripts/worktree-merge.sh` → `./scripts/worktrees/merge.sh`. Reshape: accepts `<id>` (positional), derives worktree path `.claude/parallel-worktrees/<id>` and branch `<id>` from it. Rebase-and-fast-forward behaviour unchanged — preserve [worktree-merge.sh:29-37](.frameworks/praxis/scripts/worktree-merge.sh#L29-L37) verbatim aside from arg shape.
     - `.frameworks/praxis/scripts/worktree-cleanup.sh` → `./scripts/worktrees/cleanup.sh`. Reshape: accepts `<id>`. **Refuse** if `git -C .claude/parallel-worktrees/<id> status --porcelain` returns non-empty (uncommitted changes — safety flip from existing `--force` behaviour at [worktree-cleanup.sh:42](.frameworks/praxis/scripts/worktree-cleanup.sh#L42)). Best-effort sequence: nginx config remove if file exists ([worktree-cleanup.sh:26](.frameworks/praxis/scripts/worktree-cleanup.sh#L26) pattern but with new path), DB drop `wordpress_<id>` if exists, `git worktree remove` (without `--force`), branch delete. Drop the registry deregister call ([worktree-cleanup.sh:60-63](.frameworks/praxis/scripts/worktree-cleanup.sh#L60-L63)) and the `has_browser_validation` registry lookup ([worktree-cleanup.sh:18-22](.frameworks/praxis/scripts/worktree-cleanup.sh#L18-L22)) — detect "was this a docker worktree?" via filesystem (nginx config file presence). Drop the `worktree-hosts.sh` remove call.
   - Files (new composites):
     - `./scripts/worktrees/create.sh` — invokes `setup.sh <id>`. Shebang `#!/usr/bin/env bash`, `set -euo pipefail`. Passes positional arg straight through. Logs `[worktree-create] Creating lightweight worktree for <id>...` and a success message on completion.
     - `./scripts/worktrees/create-docker.sh` — invokes `setup.sh <id>`, then `wp-setup.sh <id> [--from premium|free]`, then `nginx.sh add <id>`, then `nginx.sh reload`. Single failure surface via `set -euo pipefail`. Defaults `--from premium` when not passed. Logs per-step progress.
   - Pattern: Follow existing script conventions in `.frameworks/praxis/scripts/`:
     - `#!/usr/bin/env bash` shebang + `set -euo pipefail`
     - Args validation block at top (`if [ $# -lt N ]; then echo "usage: ..."; exit 1; fi`)
     - `[script-name]` prefix on log lines (e.g., `echo "[worktree-setup] Creating worktree..."`)
     - Read configuration from `.env` files via `rg "^KEY=" file | cut -d= -f2 | tr -d "'"` — see [worktree-wp-setup.sh:25-29](.frameworks/praxis/scripts/worktree-wp-setup.sh#L25-L29).
     - Container path mapping via host-mount derivation — see [worktree-wp-setup.sh:50-56](.frameworks/praxis/scripts/worktree-wp-setup.sh#L50-L56).
   - Validation: Manual smoke test sequence after authoring:
     - `bash ./scripts/worktrees/create.sh smoke-test-foo` → check `.claude/parallel-worktrees/smoke-test-foo/` exists, branch `smoke-test-foo` exists, `node_modules` symlinked.
     - `bash ./scripts/worktrees/create.sh smoke-test-foo` again → should ERROR (existing worktree).
     - `bash ./scripts/worktrees/cleanup.sh smoke-test-foo` → removes worktree + branch cleanly.
     - `bash ./scripts/worktrees/create-docker.sh smoke-test-bar` → check worktree exists + `wordpress_smoke-test-bar` DB exists + `docker/premium-site/nginx/worktrees/smoke-test-bar.conf` exists. `curl -sk -o /dev/null -w '%{http_code}' "https://wt-smoke-test-bar.${APP_URL}"` returns 2xx/3xx.
     - `bash ./scripts/worktrees/cleanup.sh smoke-test-bar` → removes everything.
     - `bash ./scripts/worktrees/create-docker.sh smoke-test-baz --from free` → docker worktree against free site; build profile is free.
   - Generator template: `coding/refactor.md` — the existing nine scripts are being replaced with reshaped versions in a new location; the `refactors-replace` principle applies (the old scripts must not survive alongside the new ones). The shell-script-replacing-shell-script shape fits the refactor template's removal-not-addition framing better than `general.md`.
   - Evaluator template: `evaluator/prompt.md` — full suite + qualitative review. Will run type-check / lint / build / test even though shell scripts don't directly affect those validations; ensures no regression. Manual smoke test verdicts go in the generator handoff's Acceptance Reasoning section.
   - Context files:
     - `.frameworks/praxis/scripts/worktree-setup.sh` — current implementation; pattern reference for git worktree creation + node_modules symlinking; lines 22-31 show the destroy-and-recreate behaviour that flips to error-on-collision.
     - `.frameworks/praxis/scripts/worktree-wp-setup.sh` — current implementation; complex script with `.env` reading, container path derivation, search-replace, build step. Lines 97 (DB name), 102 (WP_HOME), 118 (clone source), 129 (build cmd) are the four pin-points to reshape.
     - `.frameworks/praxis/scripts/worktree-db.sh` — current implementation; minimal reshape needed (only container name + relocation).
     - `.frameworks/praxis/scripts/worktree-nginx.sh` — current implementation; nginx config template + container reload.
     - `.frameworks/praxis/scripts/worktree-merge.sh` — current implementation; rebase-and-fast-forward logic to preserve verbatim.
     - `.frameworks/praxis/scripts/worktree-cleanup.sh` — current implementation; reshape into safety-flipped (no `--force`) + registry-removed + hosts-removed form.
     - `docker/premium-site/docker-compose.yml` — to confirm current container names (mysql, nginx, php-cli) and nginx volume mounts for the worktree-config-include path.
     - `docker/premium-site/.env` — example `.env` to confirm APP_URL key shape.
     - `docker/free-site/docker-compose.yml` — to confirm free-site container names diverge correctly (`wce_free_*` vs `wce_premium_*`).
     - `package.json` — scripts section confirming `build:premium` and `build:free` exist as expected.
     - `Makefile:30, 36, 39, 45` — existing positional-arg idiom pattern (`$(filter-out $@,$(MAKECMDGOALS))`) used in `composer`, `php`, `wp`, `npm` targets — same pattern will be used in Phase 3.

**Gotchas**:
- The docker compose layout in the existing scripts predates the free/premium split. Scripts read `docker/.env` and use `wce_mysql` / `wce_nginx` / `wce_php_cli` container names; the current layout has `docker/free-site/` and `docker/premium-site/` subdirs with `wce_free_*` and `wce_premium_*` containers. Every script touching docker needs path/container-name updates. Confirm by reading the current docker-compose files at task time.
- The `MAIN_WORKTREE` derivation in existing scripts uses `$(cd "$SCRIPT_DIR/../../.." && pwd)` ([worktree-wp-setup.sh:16](.frameworks/praxis/scripts/worktree-wp-setup.sh#L16)) — relative path from `.frameworks/praxis/scripts/` to repo root. When scripts move to `./scripts/worktrees/`, the relative path becomes `$(cd "$SCRIPT_DIR/../.." && pwd)`. Easy to miss in 4+ scripts.
- The composite `create-docker.sh` needs to handle the `--from premium|free` flag before passing through. Use a simple `case "$1" in ... esac` parser; don't reach for `getopts` for one flag.
- Existing scripts use `rg` not `grep` per the project's zsh alias convention (CLAUDE.md). Keep this — `rg "^DB_USER=" "$SITE_ENV" | cut -d= -f2 | tr -d "'"`. Bash scripts running outside zsh need `rg` installed (project assumes it; safe).
- `worktree-cleanup.sh`'s safety flip (refuse if uncommitted changes) needs careful handling around the `--force` flag at [worktree-cleanup.sh:42](.frameworks/praxis/scripts/worktree-cleanup.sh#L42) — without `--force`, `git worktree remove` itself refuses if there are uncommitted changes, so the safety check is partly redundant. But explicit pre-check gives a clearer error message than git's default.

### Phase 3: Makefile targets

**Goal**: Add four user-facing Makefile targets that wrap the composite scripts, using the project's existing positional-arg convention.
**Complexity**: 30min
**Dependencies**: Phase 2

**Tasks**:

1. **mwpr-3-1**: Add `worktree`, `worktree-docker`, `worktree-merge`, `worktree-cleanup` targets to the project Makefile.
   - Files:
     - `Makefile` — add four new targets at the bottom (before the trailing `%:` no-op). Each is a one-liner using `$(filter-out $@,$(MAKECMDGOALS))` to capture the positional argument.
   - Pattern: Follow existing positional-arg targets — see [Makefile:30](Makefile#L30) (`composer`), [Makefile:36](Makefile#L36) (`php`), [Makefile:39](Makefile#L39) (`wp`), [Makefile:45](Makefile#L45) (`npm`). All use the `$(filter-out $@,$(MAKECMDGOALS))` idiom. The trailing `%:` `@:` no-op (last 2 lines of Makefile) catches the positional args so Make doesn't try to run them as targets.
   - Concrete recipe shape (paste-ready):
     ```makefile
     worktree: ## Create a lightweight worktree (usage: make worktree <id>)
     	@bash ./scripts/worktrees/create.sh $(filter-out $@,$(MAKECMDGOALS))

     worktree-docker: ## Create a worktree with WP site (usage: make worktree-docker <id> [from=premium|free])
     	@bash ./scripts/worktrees/create-docker.sh $(filter-out $@,$(MAKECMDGOALS)) $(if $(from),--from $(from))

     worktree-merge: ## Rebase worktree branch onto current main and fast-forward (usage: make worktree-merge <id>)
     	@bash ./scripts/worktrees/merge.sh $(filter-out $@,$(MAKECMDGOALS))

     worktree-cleanup: ## Remove worktree + branch + Docker resources (usage: make worktree-cleanup <id>)
     	@bash ./scripts/worktrees/cleanup.sh $(filter-out $@,$(MAKECMDGOALS))
     ```
   - Validation: Manual smoke test after authoring:
     - `make worktree mk-test` → matches Phase 2 manual smoke test verdict.
     - `make worktree-docker mk-test-docker` → as above with docker.
     - `make worktree-docker mk-test-free from=free` → docker against free site.
     - `make worktree-cleanup mk-test` and `make worktree-cleanup mk-test-docker` and `make worktree-cleanup mk-test-free` → clean removal.
     - Run `make worktree-merge` against a worktree that has commits ahead of main; verify rebase-and-fast-forward succeeds.
   - Generator template: `coding/general.md` — Makefile editing, not React component / refactor / skill authoring.
   - Evaluator template: `evaluator/prompt.md` — runs full suite; manual smoke-test verdicts in generator handoff.
   - Context files:
     - `Makefile` — the file being edited; positional-arg pattern at lines 32, 38, 41, 46 plus the `%:` no-op pattern at end of file.
     - `./scripts/worktrees/create.sh` — the composite script the `worktree` target wraps (produced by Phase 2).
     - `./scripts/worktrees/create-docker.sh` — the composite script the `worktree-docker` target wraps (produced by Phase 2).
     - `./scripts/worktrees/merge.sh` — script the `worktree-merge` target wraps (produced by Phase 2).
     - `./scripts/worktrees/cleanup.sh` — script the `worktree-cleanup` target wraps (produced by Phase 2).

**Gotchas**:
- Make targets with positional args from `$(MAKECMDGOALS)` interact oddly with `make -j`. Single-target invocation is the only sane use case — document in target help string if needed.
- The `$(if $(from),--from $(from))` pattern only emits the flag when `from=` is passed. Without it, `create-docker.sh` defaults to premium internally.
- The `%:` no-op at end of Makefile (line `%: \n\t@:`) is essential — without it, `make worktree discovery` tries to run `discovery` as a target after running `worktree`, which fails. Already present in this Makefile.

### Phase 4: Praxis parallel-mode demolition

**Goal**: Excise parallel mode from `work-next/SKILL.md` and `orchestrator-control-flow.md` so future readers cannot tell parallel mode ever existed. Delete the two parallel-mode-specific lessons. Fix the lessons-compliance example reference.
**Complexity**: 2hr
**Dependencies**: None (independent of Phases 1-3)

**Tasks**:

1. **mwpr-4-1**: Excise parallel mode from `.frameworks/praxis/routes/work-next/SKILL.md` and rewrite the `orchestrator-control-flow.md` diagram. Single task because both files describe the same orchestrator behaviour from different angles; editing them together keeps them consistent.
   - Files:
     - `.frameworks/praxis/routes/work-next/SKILL.md` — delete contiguous line ranges 181-217 (Parallel Batch Identification), 218-288 (Worktree Lifecycle + Browser Provisioning), 289-317 (Parallel Dispatch / waves), 318-430 (Sequential Merge + Progress Index Update + Cleanup), 432-445 (Display Results — Parallel), 447-507 (Error Recovery — Parallel Mode). Plus three small surgical edits: line 522 (remove "Subagent crash during generator wave" example from `task_status_intent` examples), lines 602-603 (remove Rule 3 "Intra-phase continuation (parallel mode only)"), lines 641-642 (remove worktree+parallel-progress git command variants from "What You Do NOT Do" section). Result: file goes from 644 lines to ~330 lines. Sections that remain: Session Start, Pipeline Execution, Control Flow, Task Status Intent, Task Completion (sequential variant), Continuation Logic (Rules 1, 2, 4, 5), Failure Handling, What You Do NOT Do (sequential commit only).
     - `.frameworks/praxis/diagrams/orchestrator-control-flow.md` — delete the Parallel Execution Mode subgraph (lines 146-221), the WAS_PARALLEL decision node and its re-scan branches (lines 232-243), the parallel CSS class definitions and node assignments (line 271 and `classDef parallel` at line 265), the "Parallel mode" rationale in the Key Design Decisions prose (lines 277-289). Update the changelog at lines 13/15 (which currently mention parallel-mode milestones) and the intro at line 20 (which says "both sequential and parallel" — rewrite as sequential-only).
   - Pattern: Two separate Edit calls (paired-phase Edit pattern from composition-diagram.md). Each line-range deletion is a single Edit with `old_string` containing enough surrounding context to be unique. Don't try to do all six deletions as one giant Edit — split into per-range Edits for clarity and idempotency.
   - Validation:
     - `wc -l .frameworks/praxis/routes/work-next/SKILL.md` returns ~330 (±50).
     - `rg -c 'parallel|worktree|wt-|praxis/task-' .frameworks/praxis/routes/work-next/SKILL.md` returns 0.
     - `rg -c 'parallel|worktree|wt-|WAS_PARALLEL' .frameworks/praxis/diagrams/orchestrator-control-flow.md` returns 0.
     - Cold read of both files: parallel mode should be undetectable.
     - Type-check / lint / test / build all still pass (these are documentation files; no runtime impact).
   - Generator template: `coding/praxis-route-update.md` — edits an existing `.frameworks/praxis/routes/<route-name>/SKILL.md` (the route already exists, frontmatter is preserved verbatim, this is targeted-edit not route-authoring). The diagram edit (`orchestrator-control-flow.md` under `.frameworks/praxis/diagrams/`) is collateral to the route update; the template's "Sections-To-TOUCH and Sections-NOT-To-TOUCH" discipline applies to both files. Phase Po (Portability-Grep) is skipped per the template's project-bound rationale.
   - Evaluator template: `evaluator/prompt-markdown-only.md` — deliverable is markdown only, `validations` array is empty (or `[]` aside from a `grep` check). Phase A (Two-Pass Acceptance Audit) applies because acceptance criteria are enumerable (line-range deletions, surgical edits, grep verifications).
   - Context files:
     - `.frameworks/praxis/routes/work-next/SKILL.md` — the file being edited; line-range map from Phase 2 research is the cut list.
     - `.frameworks/praxis/diagrams/orchestrator-control-flow.md` — the diagram being edited.
     - `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/spec.md` — the spec; especially the "What We Know" section that lists exact line ranges to delete.

2. **mwpr-4-2**: Delete two parallel-mode-specific lesson detail files, remove their index entries, and update the lessons-compliance example reference. Single task because the lesson deletions are coupled (both reference parallel mode; both index entries must be removed; the index `total_lessons` count is single-source-of-truth).
   - Files:
     - Delete `.context/praxis/lessons/parallel-mode-debt.md`.
     - Delete `.context/praxis/lessons/worktree-test-sync.md`.
     - Edit `.context/praxis/lessons/index.yaml` — remove the two lesson entries (worktree-test-sync at index.yaml lines 96-100 and parallel-mode-debt at lines 162-166 per the spec); decrement `total_lessons` from 48 to 46 (line 1 of the index file).
     - Edit `.frameworks/praxis/routes/audit/categories/lessons-compliance.md:31` — currently uses `parallel-mode-debt` as an example of a "project-historical" lesson. Replace with `fixture-isolation-for-round-trip-tests` (also project-historical — it cites a specific prior fixture-corruption incident) per the spec's recommendation.
   - Pattern: The two-step write-then-edit pattern for lesson management (lesson detail files are deleted; index is edited). Project memory note: "Progress sessions: Write `.md` file first, then Edit `index.yaml` to register" — the reverse here: delete `.md` file then Edit `index.yaml` to deregister.
   - Validation:
     - `ls .context/praxis/lessons/parallel-mode-debt.md` returns "No such file".
     - `ls .context/praxis/lessons/worktree-test-sync.md` returns "No such file".
     - `rg 'parallel-mode-debt|worktree-test-sync' .context/praxis/lessons/index.yaml` returns 0 matches.
     - `rg '^total_lessons: 46$' .context/praxis/lessons/index.yaml` returns 1 match.
     - `rg 'parallel-mode-debt' .frameworks/praxis/routes/audit/categories/lessons-compliance.md` returns 0 matches.
     - Cross-grep sanity: `rg 'parallel-mode-debt|worktree-test-sync' .frameworks/ .context/praxis/lessons/` returns 0 matches in non-archive locations.
   - Generator template: `coding/skill-implementation.md` — modifies praxis infrastructure (lesson files + lessons-compliance.md under `.frameworks/praxis/routes/audit/categories/`). Markdown / YAML content. Inherits the per-agent manifest-append checklist discipline (Write file → append index entry → only then advance, in reverse here: delete file → remove index entry → only then validate).
   - Evaluator template: `evaluator/prompt-markdown-only.md` — markdown / YAML changes only, no runtime impact. The lesson-deletion-vs-deletion-of-references parity (Phase A applicable) catches if a lesson is referenced elsewhere it shouldn't be.
   - Context files:
     - `.context/praxis/lessons/index.yaml` — the index being edited; current state has 48 lessons.
     - `.context/praxis/lessons/parallel-mode-debt.md` — about to be deleted; included so the agent can verify it's the right file before deleting.
     - `.context/praxis/lessons/worktree-test-sync.md` — same as above.
     - `.frameworks/praxis/routes/audit/categories/lessons-compliance.md:25-40` — the section containing the `parallel-mode-debt` example reference; agent needs to read the surrounding category-definition text to confirm the replacement (`fixture-isolation-for-round-trip-tests`) fits the "project-historical" category framing.
     - `.context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` — read to confirm it's a suitable project-historical example replacement.

**Gotchas**:
- The line numbers in `work-next/SKILL.md` shift as deletions are applied. Apply deletions in **reverse order** (highest line range first) so earlier line numbers remain valid for subsequent Edits.
- `orchestrator-control-flow.md` is a Mermaid diagram; deleting nodes within a subgraph must preserve the surrounding Mermaid syntax (no dangling arrows, no orphan class assignments). Validate the diagram parses with `npx @mermaid-js/mermaid-cli` against the post-edit file if available; otherwise rely on cold-read verification.
- `lessons-compliance.md:31`'s `parallel-mode-debt` example replacement needs to be a lesson that's also "project-historical" (cites a specific prior incident, verification requires history rather than pattern matching). `fixture-isolation-for-round-trip-tests` fits — it cites the fixture-corruption-via-round-trip-test incident.
- The `total_lessons` decrement is single-line; if other tooling reads it via grep, mismatched count creates a quiet inconsistency. Cross-check by running `rg -c '^  - id:' .context/praxis/lessons/index.yaml` and confirming the result is 46.

### Phase 5: MEMORY.md cleanup

**Goal**: Remove the "Parallel Worktree Execution Notes" section from the auto-memory tree.
**Complexity**: 15min
**Dependencies**: None (independent of Phases 1-4)

**Tasks**:

1. **mwpr-5-1**: Delete the "Parallel Worktree Execution Notes" section from `MEMORY.md` and any associated detail file under the user's auto-memory directory.
   - Files:
     - `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` — find the "## Parallel Worktree Execution Notes" section (currently lines 30-37 of the loaded memory snapshot in the spec's startup context); delete the whole section including its heading.
     - Glob `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/*.md` and inspect each for content that exclusively describes parallel-mode worktree execution; delete those files. Likely candidates have names like `parallel_worktrees.md`, `parallel_mode.md`, or similar — but confirm by reading each before deleting.
   - Pattern: Memory index + detail file pattern — `MEMORY.md` is the index, individual memory files are detail. Removing an entry from the index without deleting the detail file leaves orphan content. Removing the detail file without updating the index leaves broken references.
   - Validation:
     - `rg -i 'parallel.worktree|parallel mode' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/` returns 0 matches.
     - Cold read of `MEMORY.md` — no parallel-mode-specific content remains.
     - Note: This Phase modifies the user's auto-memory tree (outside the project repo). Changes are not git-tracked and can't be rolled back via `git restore`. Take care.
   - Generator template: `coding/general.md` — markdown editing outside `.frameworks/praxis/`; not skill-implementation (not under `.frameworks/`), not praxis-route-update (not a SKILL.md edit), not refactor (deletion, not replacement of one approach with another).
   - Evaluator template: `evaluator/prompt-markdown-only.md` — markdown-only, no runtime impact.
   - Context files:
     - `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` — the index file being edited; "## Parallel Worktree Execution Notes" section is the target.
     - The memory directory itself — agent will need to `ls` to discover candidate detail files for deletion.

**Gotchas**:
- The memory tree is outside the project repo; changes are not git-tracked. Cannot rollback via git. Confirm deletions before executing.
- "Parallel Worktree Execution Notes" content may overlap with other memory sections (Sequential Execution Notes, Worktree Test Sync, etc.). Read carefully — delete only the section explicitly about parallel-mode orchestration, not the general "sequential execution only" feedback memory which is still relevant.
- If a memory file is referenced by `MEMORY.md` but doesn't exclusively describe parallel-mode (e.g., contains mixed content), edit it surgically rather than deleting.

## Diagram Impact

- `.frameworks/praxis/diagrams/orchestrator-control-flow.md`: affected by **mwpr-4-1** — delete Parallel Execution Mode subgraph (lines 146-221), WAS_PARALLEL decision node (lines 232-243), parallel styling and class assignments (lines 265, 271), parallel-rationale prose (lines 277-289). Update changelog at lines 13/15 and intro at line 20. Diagram becomes sequential-only.

No other diagrams under `.context/praxis/diagrams/` or `.frameworks/praxis/diagrams/` reference parallel mode (per Phase 2 sweep). `task-execution-pipeline.md`, `feedback-loop.md`, `template-composition-flow.md` are unaffected — they describe pipeline structure / feedback loops / template composition, all mode-agnostic.

## Lesson Suggestions

- **Phase 1**: None. Single-file config edits with clear acceptance criteria; no specific risk patterns matching the lessons catalogue.

- **Phase 2**: `refactors-replace` (weight 3, process) — when a task is a refactor (migrate, replace), default to removing the old approach. The nine `worktree-*.sh` scripts are being replaced; six move locations + reshape, three delete entirely. Keeping the old scripts at `.frameworks/praxis/scripts/` alongside the new ones at `./scripts/worktrees/` would create permanent baggage. The lesson's removal-not-addition discipline is directly applicable.

- **Phase 3**: None. Makefile target authoring is mechanical pattern application against existing project conventions; no risk patterns matching the lessons catalogue.

- **Phase 4**: `handoff-runtime-read` (weight 5, process) — when a task's predecessors modified the same file, re-read their handoffs at runtime because line numbers go stale across sequential edits. mwpr-4-1 applies six contiguous line-range deletions to `work-next/SKILL.md` in sequence; line numbers shift after each deletion. The lesson's reverse-order-application or runtime-rediscovery discipline catches this. Also `sweep-table-in-handoff` (weight 3, process) — embed a candidate/decision/reason sweep table in the generator handoff to make the cut list auditable by structure, not by careful reading.

- **Phase 5**: None. Single-file edit with clear acceptance criteria.

## Codebase Patterns Identified

- **Shell scripts**: `#!/usr/bin/env bash` shebang + `set -euo pipefail` + args-validation block + `[script-name]` log-line prefix + `rg` not bash `grep`. Read `.env` via `rg "^KEY=" file | cut -d= -f2 | tr -d "'"`. Container path mapping via `WORKTREE_REL="${WORKTREE_PATH#"${MAIN_WORKTREE}/"}"` derivation. See `.frameworks/praxis/scripts/worktree-*.sh` for canonical examples.

- **Makefile positional args**: `$(filter-out $@,$(MAKECMDGOALS))` captures positional args; `%: @:` no-op at end of file absorbs the args as no-op targets. See [Makefile:30, 36, 39, 45, last-2-lines](Makefile).

- **Glob exclude conventions**: Bare-glob `.claude/parallel-worktrees/**` without leading `./` matches the existing vitest exclude in [vite.config.ts:128](vite.config.ts#L128). ESLint flat-config uses `globalIgnores()` from `eslint/config` at the top of the config array.

- **Lesson management**: `total_lessons` count + entry list in `.context/praxis/lessons/index.yaml`; individual `<id>.md` files for full content. Add: write `.md` first, then Edit `index.yaml`. Remove: delete `.md` first, then Edit `index.yaml`. Decrement `total_lessons` accordingly.

- **Mermaid diagram edits**: Subgraphs are bounded blocks (`subgraph "name" ... end`); deleting must preserve surrounding syntax. CSS-like `classDef` + node-class-assignment pairs must be deleted together. Cross-edges to deleted nodes must be removed.

## Deviation Budget

**Expected deviations**: 2 across the 6 tasks (one deviation per ~3 tasks; healthy exploration).

**Reasoning**: The plan is well-scoped — each phase has discrete deliverables, validation is concrete, the leak/script ground-truth is empirically established. Likely deviation points:

- **Phase 2**: Docker container names and `.env` paths have evolved since the scripts were authored (the layout now has `docker/free-site/` and `docker/premium-site/` subdirs). Reshape may surface more pin-points than the four listed. Expect 1 deviation.
- **Phase 4**: The work-next SKILL.md line ranges came from agent analysis; cold-applying them against the live file may reveal off-by-one shifts, especially after the surgical edits at lines 522, 602-603, 641-642. Expect 1 deviation (likely a re-read of the file to find updated anchor lines).

Phases 1, 3, 5 are small enough that deviation is unlikely.

### Retrospective acknowledgement — Phase 2 overrun (5 actual vs ~1 anticipated)

Phase 2 (mwpr-2-1) produced **5 budget-counted deviations** from a single task — a 5x overrun against the ~1 anticipated for Phase 2 and ~2.5x the spec's total budget of 2 deviations across 6 tasks. The mwpr-2-review surfaced this as M4 ("technically overrun; warrants explicit retrospective acknowledgement"); the human approved the acknowledgement at the review-fix gate.

Each individual deviation is well-grounded against on-disk reality (D1: docker/.env absent; D2: docker-compose mounts narrower than plan assumed; D3: nginx default.conf missing include directive; D4: Traefik routing scope decision with free-site router gap; D5: orchestrator-control-flow.md diagram referencing old script names, deferred to Phase 4). The overrun is a **signal**, not a failure: the plan's docker-layout pin-points were authored against a layout that has since drifted by approximately three dimensions (per-site `.env` paths, narrower mount scope, missing nginx activation directive), and the budget was set conservatively at ~1 per ~3 tasks without modelling that the first substantive task touched the docker-infrastructure surface where drift had already accumulated.

**Recommendation for Phase 3 (mwpr-3-1, Makefile targets)**: the Phase 3 generator should re-read `docker/{premium,free}-site/docker-compose.yml` and `docker/{premium,free}-site/nginx/default.conf` before pinning Makefile-target argument shapes, lest the same docker-layout drift surface again. Phase 3's surface is narrower (Makefile recipes calling the new composite scripts) so a repeat of the 5x overrun is unlikely, but the re-read is cheap insurance.

The overrun is acknowledged here rather than absorbed silently — per the documentation template's framing of `expected_per_10_tasks` as a reflection signal (descriptive, not constraining), surfacing this acknowledgement at the project-plan level preserves the audit trail and prevents the budget instrument from quietly normalising over-budget runs.

## Dependencies & Integration Points

**External dependencies**: None added.

**Integration points**:
- [Makefile](Makefile) — four new targets added before the `%:` no-op (currently at the file's end).
- [eslint.config.js:9](eslint.config.js#L9) — `globalIgnores()` array extended.
- [tsconfig.app.json](tsconfig.app.json) — top-level `exclude` key added.
- [tsconfig.node.json](tsconfig.node.json) — top-level `exclude` key added.
- `.frameworks/praxis/routes/work-next/SKILL.md` — six line-range deletions + three surgical edits.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md` — subgraph + node + styling deletions.
- `.context/praxis/lessons/index.yaml` — two entries removed, count decremented.
- `.frameworks/praxis/routes/audit/categories/lessons-compliance.md:31` — example reference replaced.

**File system layout changes**:
- New directory: `./scripts/worktrees/` containing 8 shell scripts.
- Removed directory contents: `.frameworks/praxis/scripts/` — 9 worktree scripts removed (3 deleted entirely, 6 moved and reshaped).
- The directory `.frameworks/praxis/scripts/` may become empty after Phase 2; if so, leave the empty directory in place (it's a known praxis-infrastructure location and other frameworks may add scripts there).

## Risk Assessment

**High risk areas**:

- **Docker layout drift since script authoring** (Phase 2): The existing scripts assume `docker/.env` and `wce_mysql` / `wce_nginx` / `wce_php_cli` container names. The current layout has free/premium subdirs and prefixed container names. Mitigation: read the current `docker/{premium,free}-site/docker-compose.yml` and `.env` files at task-execution time before reshaping. The wp-setup.sh, db.sh, and nginx.sh reshapes are the most affected.

- **work-next SKILL.md line-number drift** (Phase 4): Six contiguous deletions applied in sequence shift line numbers for subsequent edits. Mitigation: apply deletions in **reverse order** (highest line range first) so unaffected line numbers remain valid. Or do per-Edit re-reads (more turns, more cost, more reliable).

**Unknown complexity**:

- **`worktree-merge.sh` UX against long-lived branches**: The rebase-and-fast-forward model is fine for short-lived branches; for `wt-discovery` (~weeks old, many commits behind main), the rebase may surface many conflicts. The script's abort-and-report behaviour preserves clean state but the user-side conflict resolution isn't tested. Acceptable risk — first real-world merge will reveal whether the model needs adjustment; spec's `review_triggers` calls this out explicitly.

- **MEMORY.md detail file discovery** (Phase 5): The auto-memory tree's contents aren't enumerated in this spec. Phase 5's "discover candidate detail files" step requires reading the directory at task-execution time. Acceptable risk — small directory, easy to inspect.

## Success Criteria

- [ ] `npm run lint` exits 0 with no `.claude/parallel-worktrees/` output (acceptance #1).
- [ ] `npm run type-check` exits 0 with explicit `exclude` in both tsconfig files (acceptance #2).
- [ ] `make worktree <id>` creates a working lightweight worktree (acceptance #3).
- [ ] `make worktree-docker <id>` creates worktree + live WP site reachable via Traefik wildcard (acceptance #4).
- [ ] `make worktree-merge <id>` rebases-and-fast-forwards; conflicts abort cleanly (acceptance #5).
- [ ] `make worktree-cleanup <id>` refuses on uncommitted changes, otherwise removes idempotently (acceptance #6).
- [ ] Worktree creation errors on collision (no destruction, no `--force` flag) (acceptance #7).
- [ ] `work-next/SKILL.md` is ~330 lines, zero parallel-mode references (acceptance #8).
- [ ] `orchestrator-control-flow.md` shows only sequential flow (acceptance #9).
- [ ] `parallel-mode-debt.md` + `worktree-test-sync.md` deleted; `total_lessons` is 46 (acceptance #10).
- [ ] `lessons-compliance.md:31` no longer references `parallel-mode-debt` (acceptance #11).
- [ ] `MEMORY.md` "Parallel Worktree Execution Notes" section removed (acceptance #12).
- [ ] `wt-discovery` worktree continues to function throughout (acceptance #13).
- [ ] All validations passing.
- [ ] No regression in existing functionality.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from actual codebase
  - `eslint.config.js:9`, `vite.config.ts:128`, `Makefile:30`/`36`/`39`/`45`, `.frameworks/praxis/scripts/worktree-setup.sh:22-31`, etc.

- [x] No placeholders or TODOs in implementation steps
  - Every task names exact files, exact line ranges (where applicable), and concrete edit shapes.

- [x] Every task has executable validation command
  - Phase 1: `npm run lint 2>&1 | rg parallel-worktrees`
  - Phase 2: `bash ./scripts/worktrees/create.sh smoke-test-foo` smoke-test sequence
  - Phase 3: `make worktree mk-test` smoke-test sequence
  - Phase 4: `rg -c 'parallel|worktree|wt-|praxis/task-' .frameworks/praxis/routes/work-next/SKILL.md` (must return 0)
  - Phase 5: `rg -i 'parallel.worktree|parallel mode' /home/tom/.claude/.../memory/` (must return 0)

- [x] Integration points mapped to specific files
  - All four config files (eslint, tsconfig×2, Makefile) named with line numbers; SKILL.md / diagram / lesson-index named with line ranges.

- [x] Gotchas documented with mitigation strategies
  - Phase 2: docker-layout drift mitigation (read current compose files at task time).
  - Phase 4: line-number drift mitigation (apply deletions in reverse order).
  - Phase 5: not-git-tracked mitigation (confirm before deleting).

- [x] External dependencies have versions specified
  - None added (no external deps in this spec).

- [x] Edge cases listed with test approaches
  - Phase 2: collision-error test (`create.sh` twice with same id).
  - Phase 2: cleanup-with-uncommitted-changes test.
  - Phase 2: `--from free` build profile test.
  - Phase 3: `make worktree-docker` with and without `from=` arg.

- [x] Lesson suggestions target genuine risk patterns
  - Phase 2: `refactors-replace` (script replacement, old must not survive).
  - Phase 4: `handoff-runtime-read` (line-number drift across sequential edits) + `sweep-table-in-handoff` (cut-list auditability).
  - Phases 1, 3, 5: no lessons (no specific risk patterns match).

- [x] Template selections have rationale
  - Phase 1: `general.md` — config-file edits.
  - Phase 2: `refactor.md` — old approach being replaced; `refactors-replace` principle.
  - Phase 3: `general.md` — Makefile editing.
  - Phase 4 (mwpr-4-1): `praxis-route-update.md` — targeted edit to existing SKILL.md.
  - Phase 4 (mwpr-4-2): `skill-implementation.md` — modifies praxis infrastructure (lessons + audit categories).
  - Phase 5: `general.md` — markdown editing outside `.frameworks/`.
  - Evaluator: `prompt.md` for runtime-code phases (1-3); `prompt-markdown-only.md` for documentation phases (4-5).

- [x] Context files reference actual codebase paths
  - Every task names specific files with rationale: pattern reference / file being edited / sibling docs / docker-compose for current layout / lesson detail files.

## Phase Sequencing Summary

```
Phase 1 (lint fix, 15min) ─┐
                           ├─► Phase 2 (scripts, 4hr) ─► Phase 3 (Makefile, 30min)
                           │
Phase 4 (praxis demo, 2hr) ┘─── independent

Phase 5 (MEMORY.md, 15min) ─── independent
```

Recommended order: 1 → 2 → 3 → 4 → 5. Total: ~7hr clock time; ~8hr with deviation budget.
