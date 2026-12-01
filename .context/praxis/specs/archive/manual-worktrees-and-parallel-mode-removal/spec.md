# Feature: Manual Worktrees and Parallel-Mode Removal

## Problem Statement

Praxis currently couples worktrees to `work-next`'s parallel-execution mode. The coupling has decayed: parallel mode hasn't been used productively, it bloats `work-next/SKILL.md` with ~310 lines of irrelevant orchestration content, and the supporting scripts under `.frameworks/praxis/scripts/` carry praxis-specific assumptions (task-id naming, `praxis/task-` branch prefix, registry tracking) that prevent re-use for the actual emerging need: running multiple frameworks (e.g., praxis + discovery) against the same repository concurrently in separate worktrees.

Separately, ESLint walks into `.claude/parallel-worktrees/wt-discovery/` and reports lint failures from a sibling worktree — a tool-leak that's already biting and would worsen as the manual-worktree pattern is adopted more widely.

This spec demolishes parallel mode from praxis entirely, re-homes the worktree scripts as project-owned tooling under `./scripts/worktrees/`, reshapes them for human-driven use via Makefile targets, and fixes the lint-leak invariant.

## Epistemic Humility

### What We Know (HIGH confidence)

- The ESLint leak is one-line fixable in `eslint.config.js` (`globalIgnores()` addition). Empirically confirmed by running `npm run lint` and observing 2 errors + 1 warning from files inside `.claude/parallel-worktrees/wt-discovery/`.
- tsc currently avoids the leak by include-luck (whitelist), not explicit exclude. `tsconfig.app.json` and `tsconfig.node.json` both use `include` patterns rooted at `src/` and `vite-plugins/` / `scripts/`. Adding an explicit `exclude` makes the invariant defence-in-depth.
- Vitest already excludes `.claude/parallel-worktrees/**` in `vite.config.ts:128`. The bare-glob convention without leading `./` is the project pattern.
- Parallel-mode excision from `work-next/SKILL.md` is largely clean line-range deletion: lines 181-217, 218-288, 289-317, 318-430, 432-445, 447-507 delete as contiguous blocks. Three small surgical edits remain (line 522 remove crash example, 602-603 remove Rule 3, 641-642 remove worktree+parallel-progress git command variants). Estimated post-excision: ~330 lines (down from 644). No dangling cross-references.
- The `orchestrator-control-flow.md` diagram is ~45-50% parallel-mode content. Needs rewrite: delete Parallel Execution Mode subgraph (lines 146-221), WAS_PARALLEL decision node (lines 232-243), parallel styling (line 271), parallel-rationale prose (lines 277-289). Update changelog and intro accordingly.
- Two lessons delete entirely: `parallel-mode-debt.md` and `worktree-test-sync.md`. `total_lessons` 48 → 46. `.frameworks/praxis/routes/audit/categories/lessons-compliance.md:31` references `parallel-mode-debt` as an example — needs replacement (suggestion: `fixture-isolation-for-round-trip-tests`, also project-historical).
- Existing scripts (with `wt-discovery` precedent) work for the desired manual flow with reshaping: drop task-id assumption, drop `praxis/` branch prefix, drop `wt-` directory prefix, error-on-collision, add `--from premium|free` source-DB selection, drop `/etc/hosts` mutation, drop registry.
- Docker infrastructure (`wce-premium-wt-rt` Traefik HostRegexp + `nginx/conf.d/worktrees/*.conf` include) is preserved as-is. It's the substrate the new flow writes into. The wildcard subdomain routes via dnsmasq; `/etc/hosts` mutation is unnecessary.
- Source-DB names are `wordpress_free` (free site) and `wordpress_premium` (premium site), as per each site's `.env`.

### What We're Assuming (MEDIUM confidence)

- Three of nine existing scripts can be deleted entirely with no functional loss: `worktree-hosts.sh` (dnsmasq wildcard makes hosts mutation unnecessary), `worktree-registry.sh` (registry dropped, filesystem state is authoritative), `worktree-cleanup-all.sh` (parallel-batch-cleanup concept gone).
- Composite scripts (e.g., `create-docker.sh`) are the right wrapper shape — single failure surface, clean Makefile recipes, atomic scripts stay single-purpose underneath.
- Cleanup is best-effort and idempotent: each sub-step (drop DB, remove nginx config, remove worktree, delete branch) attempts independently with `|| true`; "thing doesn't exist" treated as success. Detection of "was this a docker worktree?" via filesystem state (nginx config presence) rather than registry.
- Branch naming asymmetry is correct: directory and branch drop `wt-` (so the branch is just `<id>`); nginx `server_name` keeps `wt-` (`wt-<id>.${APP_URL}`) for hostname-namespacing safety.
- `MEMORY.md`'s "Parallel Worktree Execution Notes" section deletes entirely — content is parallel-mode-specific orchestrator guidance no longer applicable. Manual-worktree commands are self-documenting via the Makefile.
- Makefile targets use positional id arguments (`make worktree discovery`), implemented via `MAKECMDGOALS` trick or `$(filter-out $@,$(MAKECMDGOALS))` idiom for goal-as-argument.
- `worktree-cleanup` refuses if the worktree has uncommitted changes (safety flip from existing `--force` behaviour).
- `worktree-merge` preserves the existing rebase-and-fast-forward behaviour, including conflict abort + user-resolves-manually semantics.

### What We Don't Know (Questions to resolve during implementation)

- Whether tsc-explicit-exclude in tsconfig conflicts with any current project-references behaviour. Should be safe (`exclude` doesn't override `references`), but worth a `npm run type-check` confirmation after the edit.
- Whether `worktree-merge.sh`'s rebase-onto-current-branch model behaves cleanly when the manual worktree has been long-lived (weeks of commits, main has moved significantly). The script logic is correct; the UX of a many-conflict rebase isn't tested. Mitigation: existing abort-and-report behaviour preserved; user resolves manually outside the script.
- Whether any active spec metadata or audit baselines reference `.frameworks/praxis/scripts/worktree-*` paths in a way that breaks at runtime when the scripts move. The Phase 2 sweep flagged historical audit/spec references as audit-trail (not prescriptive) — broken paths in old audit baselines are expected and acceptable.
- Whether the positional-arg Make target idiom (`make worktree discovery`) interacts cleanly with parallel `-j` invocations or other Make features. Single-target invocation is the only use case, so likely safe.
- Whether `worktree-wp-setup.sh`'s search-replace step needs adjustment for the new domain pattern (`wt-<id>.${APP_URL}` rather than the old `wt-<index>.${APP_URL}`). The mechanism is the same; the source-URL pattern read from `.env` is the same. Should work without changes beyond the identifier substitution.

### How We'll Learn

- Run `npm run lint` after Phase 1 (ESLint fix) to confirm leak is closed.
- Manually invoke `make worktree foo` and `make worktree-docker foo` after Phase 2-3 to confirm scripts work end-to-end against the live Docker stack. Curl against the new subdomain to verify routing.
- Visually inspect `work-next/SKILL.md` and `orchestrator-control-flow.md` after Phase 4 — read them cold, confirm parallel mode is undetectable. Grep for `parallel mode|parallel-mode-debt|worktree-test-sync` returns zero results in non-archive locations.
- After full spec completion, attempt a real-world flow: create a fresh manual worktree, do some work in it, merge it back via `make worktree-merge`, clean up via `make worktree-cleanup`. Tests the end-to-end UX.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Three scripts (`worktree-hosts.sh`, `worktree-registry.sh`, `worktree-cleanup-all.sh`) can be deleted entirely without functional loss | Assumed (high confidence) | Confirmed | Phase 2 (mwpr-2-1) | Phase 2 (mwpr-2-1): three scripts deleted via `git rm`, orphan-reference sweep returns zero matches outside audit-trail locations. Dispositions confirmed: dnsmasq wildcard covers DNS (no /etc/hosts mutation needed), filesystem-state-as-truth detection replaces registry lookups. | The three scripts were functionally obsolete. Deletion is confirmed safe. |
| A2 | Composite scripts (`create.sh`, `create-docker.sh`) are the right wrapper shape vs. Makefile-inline orchestration | Assumed (high confidence — user confirmed in dialogue) | Pending | Phase 2-3 (structural) + human post-merge (runtime) | Structural verification: composites exist, have executable bits, propagate errors via `set -euo pipefail` and subshell invocation (Check 11 passed). Runtime smoke test (do the composites actually work end-to-end?) deferred to manual verification post-merge. | Composite-script shape is correct structurally. Leave pending the runtime smoke test; update to Confirmed after Phase 2 lands and human verifies end-to-end routing. |
| A3 | Filesystem-state-as-truth for cleanup (nginx config presence ⇒ docker worktree) is reliable | Assumed (medium confidence) | Pending | Phase 2 (structural) + human post-merge (runtime) | Structural verification: `cleanup.sh:25-31` checks for nginx config file existence at `docker/${SITE}-site/nginx/worktrees/${ID}.conf`. No registry or /etc/hosts references (verified by `rg -F 'registry\|hosts' ./scripts/worktrees/cleanup.sh → 0 matches`). Runtime smoke test (partial-state cleanup idempotence) deferred to manual verification. | Detection logic structurally correct and properly replaces registry-lookup approach. Leave pending runtime smoke test; update to Confirmed after manual testing confirms idempotent cleanup handles all cases. |
| A4 | Domain asymmetry (`wt-<id>` in nginx server_name but not in branch/directory) is a coherent convention | Assumed (medium confidence — user confirmed) | Confirmed | Phase 2 (mwpr-2-1) | Phase 2 implementation: directory and branch drop `wt-` (id `foo` → `.claude/parallel-worktrees/foo/`, branch `foo`). Nginx `server_name` keeps `wt-` (e.g., `server_name wt-${ID}.${APP_URL};`). WP_HOME follows hostname (e.g., `WP_HOME='http://wt-${ID}.${APP_URL}'`). Asymmetry verified in diff and evaluator Check 1. | The asymmetry is confirmed coherent and correctly implemented. Filesystem namespace is `<id>`, domain namespace is `wt-<id>`. |
| A5 | Positional Make argument idiom (`make worktree discovery`) works reliably | Assumed (medium confidence) | Confirmed (Structural) | Phase 3 (mwpr-3-1) | Phase 3 structural verification: five concrete `rg -F` sweep checks confirmed target presence (all four `worktree:`, `worktree-docker:`, `worktree-merge:`, `worktree-cleanup:` present), recipe shape (`$(filter-out $@,$(MAKECMDGOALS))` appears 11 times = 4 new + 7 pre-existing), conditional-flag shape (`$(if $(from),--from $(from))` appears exactly once in `worktree-docker`), no-op preservation (`%:` block at line 129 within 5 lines of EOF), and scope containment (only `Makefile` modified). Qualitative review: all four recipes match the canonical positional-arg idiom established by `composer`, `php`, `wp`, `npm` targets (tab indentation, `@` prefix, help-string convention verified). | The positional Make argument idiom is structurally confirmed correctly applied in all four new targets — idiom shape, recipe formulation, and integration with existing targets all match the established pattern. Runtime smoke-test side (does `make worktree <id>` actually work end-to-end against the live Docker stack?) remains pending and is the human's post-merge responsibility per Testing Strategy. Advance to fully Confirmed only after manual end-to-end smoke testing. |
| A6 | `worktree-merge.sh`'s rebase model handles long-lived manual branches acceptably (abort-and-report on conflict, user resolves manually) | Assumed (low-medium confidence) | Pending | - | Real-world flow after full spec completion | - |
| A7 | Excising parallel mode from `work-next/SKILL.md` is clean line-range deletion + 3 small surgical edits; zero dangling cross-references | Assumed (high confidence — research-confirmed) | Refined | Phase 4 (mwpr-4-1, iterations 1–2) | Two-iteration execution: Iteration 1 applied 20 cuts per plan (6 contiguous block deletions + 3 surgical edits to SKILL.md; 10 cuts to diagram). Cold-read verification (iteration-1 evaluator Spot-Check 6) revealed two detectable parallel-mode references in NOT-to-touch sections, triggering an iterate verdict and scope revision. Iteration 2 applied two additional surgical edits (SC6-M1 removing parenthetical from Continuation Logic intro, SC6-M2 removing GO_PARALLEL dead-end node from exec_mode). Post-iteration-2 validation: SKILL.md 644→313 lines (-331); diagram 289→183 lines (-106); all 7 verification commands passed; cold-read confirms parallel mode undetectable; no dangling cross-references (rule numbers updated, all cross-edges valid). | The assumption's core claim is confirmed: excision is clean (line-range deletion + surgical edits) with zero dangling cross-references. However, achieving full cold-read compliance required revising the NOT-to-touch boundaries and applying a fourth surgical edit beyond the original three. This reveals the scope definition was underspecified for the cold-read criterion, not that the assumption was wrong. Refined status reflects that the excision is correct and complete; the refinement documents the scope-revision step required to satisfy the acceptance criterion. |
| A8 | Source-DB names are `wordpress_free` and `wordpress_premium` per each site's `.env` | Confirmed (user-stated) | Confirmed | Spec authoring | User dialogue | Confirmed |
| A9 | ESLint leak into `.claude/parallel-worktrees/` closes with single-line `globalIgnores()` addition + explicit `exclude` in tsconfig files (defence-in-depth) | Assumed (high confidence) | Confirmed | Phase 1 (mwpr-1-1) | `npm run lint && npm run type-check` both exit 0 with zero output mentioning worktree path; `rg '.claude/parallel-worktrees' eslint.config.js tsconfig.app.json tsconfig.node.json` returns exactly three matches | All three edits landed; type-check and lint pass cleanly; leak closed |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every N tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Lint-leak fix | Add `.claude/parallel-worktrees/**` to ESLint `globalIgnores()`; add explicit `exclude` to `tsconfig.app.json` and `tsconfig.node.json`. Verify `npm run lint` and `npm run type-check` pass with zero references to the worktree path. (Config-file edits; lightweight evaluation.) | planned | - | project-plan.md |
| 2 | Scripts re-home + reshape | Move 6 scripts from `.frameworks/praxis/scripts/` to `./scripts/worktrees/`. Reshape each per F2 spec (drop task-id, drop prefixes, error-on-collision, add `--from` flag, drop hosts mutation, drop registry). Delete 3 scripts (`worktree-hosts.sh`, `worktree-registry.sh`, `worktree-cleanup-all.sh`). Add composite scripts (`create.sh`, `create-docker.sh`). Verify with manual smoke test against a throwaway id. (Shell scripting; manual evaluation.) | pending | 1 | - |
| 3 | Makefile targets | Add 4 Make targets (`worktree`, `worktree-docker`, `worktree-merge`, `worktree-cleanup`) using positional-id idiom (`make worktree discovery`). Each is a one-liner calling the corresponding composite script. (Makefile editing; lightweight evaluation.) | pending | 2 | - |
| 4 | Praxis parallel-mode demolition | Excise parallel mode from `work-next/SKILL.md` (line-range deletes + 3 surgical edits). Rewrite `orchestrator-control-flow.md` to remove parallel subgraph. Delete two lesson files, edit lessons index, fix `lessons-compliance.md:31`. (Markdown surgery; cold-read evaluation + grep verification.) | planned | - | project-plan.md |
| 5 | MEMORY.md cleanup | Delete "Parallel Worktree Execution Notes" section and any associated detail files in the user's auto-memory tree. (Markdown editing; lightweight evaluation.) | planned | - | project-plan.md |

## Requirements

### F1 — Lint-leak fix

- `eslint.config.js`: add `'.claude/parallel-worktrees/**'` to the existing `globalIgnores()` call.
- `tsconfig.app.json`: add `"exclude": [".claude/parallel-worktrees/**"]`.
- `tsconfig.node.json`: add `"exclude": [".claude/parallel-worktrees/**"]`.

### F2 — Worktree script re-home and reshape

**Move location**: from `.frameworks/praxis/scripts/` to `./scripts/worktrees/`.

**Delete**: `worktree-hosts.sh`, `worktree-registry.sh`, `worktree-cleanup-all.sh`.

**Keep and reshape** (renamed without `worktree-` prefix since the new location implies the domain):

- `setup.sh` (was `worktree-setup.sh`): accepts `<id>`, creates `.claude/parallel-worktrees/<id>/` on branch `<id>`, symlinks node_modules. **Errors** on existing worktree path or existing branch (no destruction, no `--force` flag). No registry call.
- `wp-setup.sh` (was `worktree-wp-setup.sh`): accepts `<id> [--from premium|free]`, defaults `premium`. Symlinks vendor dirs. Generates `site/.env` with DB name `wordpress_<id>`. Clones source DB (`wordpress_premium` or `wordpress_free` based on `--from`). Runs WP-CLI search-replace for URL. Runs `npm run build:premium` or `npm run build:free` matching `--from`. No `/etc/hosts` mutation.
- `db.sh` (was `worktree-db.sh`): unchanged behaviour — create/drop/clone DBs against `wce_mysql` container. Keep, just relocate.
- `nginx.sh` (was `worktree-nginx.sh`): accepts `<id>`, generates `docker/nginx/worktrees/<id>.conf` with `server_name wt-<id>.${APP_URL}` (keeps `wt-` in domain per convention). Reload subcommand unchanged. Drop any hosts.sh integration.
- `merge.sh` (was `worktree-merge.sh`): accepts `<id>`, derives worktree path, rebases worktree branch onto current main branch, fast-forwards. Behaviour unchanged from current script; just relocated and arg-shape changed to take `<id>`.
- `cleanup.sh` (was `worktree-cleanup.sh`): accepts `<id>`. **Refuses** if the worktree has uncommitted changes (safety flip from existing `--force` behaviour). Best-effort sequence: nginx config remove (if file exists), DB drop (if exists), worktree remove, branch delete. Each sub-step independent + idempotent. No registry deregister.

**Add composite scripts**:

- `create.sh <id>`: invokes `setup.sh`. Lightweight worktree creation.
- `create-docker.sh <id> [--from premium|free]`: invokes `setup.sh` then `wp-setup.sh` then `nginx.sh add` then nginx reload. Single failure surface; `set -euo pipefail` propagates errors.

### F3 — Makefile targets

- `make worktree <id>`: calls `./scripts/worktrees/create.sh <id>`.
- `make worktree-docker <id> [from=premium|free]`: calls `./scripts/worktrees/create-docker.sh <id> [--from <profile>]`.
- `make worktree-merge <id>`: calls `./scripts/worktrees/merge.sh <id>`.
- `make worktree-cleanup <id>`: calls `./scripts/worktrees/cleanup.sh <id>`.

Argument shape: positional (`make worktree discovery`), implemented via `MAKECMDGOALS`/`$(filter-out $@,$(MAKECMDGOALS))` idiom. The `from=` parameter for `worktree-docker` remains keyword-style (Makefile convention for optional flags).

### F4 — Praxis parallel-mode demolition

- `.frameworks/praxis/routes/work-next/SKILL.md`: delete lines 181-217, 218-288, 289-317, 318-430, 432-445, 447-507. Surgical edits at line 522 (remove crash example), 602-603 (remove Rule 3 "Intra-phase continuation (parallel mode only)"), 641-642 (remove worktree+parallel-progress git command variants). Result reads as if parallel mode never existed.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md`: remove Parallel Execution Mode subgraph (lines 146-221), WAS_PARALLEL decision node (lines 232-243), parallel styling assignments (line 271), parallel-rationale prose (lines 277-289). Update changelog and intro accordingly so the diagram presents sequential flow as the only mode.
- Delete: `.context/praxis/lessons/parallel-mode-debt.md`, `.context/praxis/lessons/worktree-test-sync.md`.
- Edit `.context/praxis/lessons/index.yaml`: remove two lesson entries (worktree-test-sync at lines 96-100 and parallel-mode-debt at lines 162-166); decrement `total_lessons` 48 → 46.
- Edit `.frameworks/praxis/routes/audit/categories/lessons-compliance.md:31`: replace `parallel-mode-debt` example with `fixture-isolation-for-round-trip-tests` (also project-historical), or remove the example.

### F5 — MEMORY.md cleanup

- Delete the "Parallel Worktree Execution Notes" section from `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md`.
- Delete any associated detail files under that memory directory that exclusively describe parallel-worktree execution.
- Replace with nothing — manual-worktree workflow is self-documenting via Makefile.

## Architecture Overview

The change is decomposition: praxis stops owning worktree infrastructure; project-level tooling owns it; framework concurrency emerges from running `claude` in parallel worktrees rather than from praxis orchestrating sub-task isolation.

```
Before (parallel mode):
  /work-next → batch eval → setup N worktrees → wave-dispatch N×subagents → merge → cleanup
                              ↓
                  .frameworks/praxis/scripts/worktree-*.sh

After:
  /work-next (sequential only) → no worktree knowledge
                              ↓
                  (no script invocations)

  Separately, human-driven:
  make worktree foo → ./scripts/worktrees/create.sh
  make worktree-docker foo → ./scripts/worktrees/create-docker.sh → atomic scripts
  make worktree-merge foo → ./scripts/worktrees/merge.sh
  make worktree-cleanup foo → ./scripts/worktrees/cleanup.sh
```

**Coupling becomes one-directional**: Makefile depends on scripts. Scripts depend on Docker compose state. Praxis depends on neither. Tool configs (eslint, tsconfig, vitest) all ignore the worktree directory uniformly.

**Alternatives considered**:

1. *Keep scripts under `.frameworks/praxis/scripts/`* — rejected because the scripts no longer have a praxis dependency. Storing them there would imply parallel mode could be revived, which contradicts the demolition.
2. *Composite scripts as Makefile inline recipes* — rejected. Composite shell scripts give a single failure surface; Make recipes stay one-liners.
3. *Keep the registry for `make worktree-list`* — rejected; `git worktree list` provides the inventory, registry is duplication.
4. *Soft-disable parallel mode (keep code, comment out)* — rejected; user wanted clean break, no historical pointer.
5. *Strip `wt-` from nginx server_name too* — rejected; hostname-namespacing safety is worth the asymmetry.

## Data Models

**Worktree directory layout** (unchanged location, simplified contents):

```
.claude/parallel-worktrees/
├── .gitignore              # already present, keeps worktree contents out of main repo
└── <id>/                   # one directory per manual worktree
    ├── (full git working tree on branch <id>)
    └── (symlinked node_modules, site/vendor, site/web/wp, plugin vendor, theme vendor)
```

**Script directory layout** (new):

```
./scripts/worktrees/
├── setup.sh                # atomic: git worktree add + symlinks
├── wp-setup.sh             # atomic: WP-CLI setup + DB clone + build
├── db.sh                   # atomic: MySQL create/drop/clone
├── nginx.sh                # atomic: nginx config write + reload
├── merge.sh                # atomic: rebase-and-fast-forward
├── cleanup.sh              # composite: nginx + DB + worktree + branch teardown
├── create.sh               # composite: setup only (lightweight)
└── create-docker.sh        # composite: setup + wp-setup + nginx + reload
```

**No new persistent data structures** — the registry is gone, no new JSON files, no new state. The git worktree itself + the docker nginx conf + the MySQL database are the only artefacts. All three are independently inspectable via standard tools (`git worktree list`, `ls docker/nginx/worktrees/`, `docker exec wce_mysql mysql -e 'SHOW DATABASES'`).

## Testing Strategy

Infrastructure / documentation work — no automated tests required. Manual smoke tests are the canonical verification.

- **F1 (lint leak)**: Run `npm run lint` and `npm run type-check` from main worktree with `wt-discovery` present. Both must exit 0 with no output mentioning `.claude/parallel-worktrees/`.
- **F2 (scripts)**: Manual end-to-end smoke test: `make worktree test-foo` → confirm directory exists, branch exists, node_modules symlinked. `make worktree-docker test-bar` → confirm worktree + DB + nginx config exist, `curl -H "Host: wt-test-bar.${APP_URL}" localhost` returns WP page. `make worktree-cleanup test-foo` and `make worktree-cleanup test-bar` → confirm clean removal of all artefacts.
- **F3 (Makefile)**: Covered by F2 smoke tests.
- **F4 (praxis demolition)**: Two cold reads of the edited files (work-next, orchestrator-control-flow) — parallel mode should be undetectable. `rg 'parallel mode|parallel-mode-debt|worktree-test-sync' .frameworks/ .context/praxis/lessons/` returns zero results in non-archive locations.
- **F5 (MEMORY.md)**: Visual inspection.

**Validation types applicable**:
- Type-checking and linting (Phase 1)
- Manual smoke testing (Phases 2-3)
- Cold-read documentation review + grep verification (Phase 4)
- Visual inspection (Phase 5)

No browser testing required — there is no user-facing UI flow in this spec.

## Acceptance Criteria

1. `npm run lint` passes with no `.claude/parallel-worktrees/` output, even with `wt-discovery` present.
2. `npm run type-check` passes with explicit exclude in `tsconfig.app.json` and `tsconfig.node.json`.
3. `make worktree <id>` creates a working lightweight worktree at `.claude/parallel-worktrees/<id>/` on branch `<id>`, with node_modules symlinked.
4. `make worktree-docker <id>` creates a worktree + live WP site reachable via the Traefik wildcard at `wt-<id>.${APP_URL}`. Default source DB is `wordpress_premium`; `from=free` clones `wordpress_free` and runs `npm run build:free`.
5. `make worktree-merge <id>` rebases the worktree branch onto current main and fast-forwards. On conflict, aborts cleanly and reports — user resolves manually.
6. `make worktree-cleanup <id>` refuses if the worktree has uncommitted changes; otherwise removes all artefacts (worktree, branch, nginx config, DB) idempotently.
7. Worktree creation errors on collision (existing directory or existing branch) — no destruction, no `--force` flag.
8. `.frameworks/praxis/routes/work-next/SKILL.md` is ~330 lines (was 644), contains zero `parallel|worktree|wt-|praxis/task-` references.
9. `.frameworks/praxis/diagrams/orchestrator-control-flow.md` shows only sequential flow — no parallel subgraph, no WAS_PARALLEL node, no parallel styling.
10. `parallel-mode-debt.md` and `worktree-test-sync.md` are deleted from `.context/praxis/lessons/`. `index.yaml` `total_lessons` is 46.
11. `.frameworks/praxis/routes/audit/categories/lessons-compliance.md:31` no longer references `parallel-mode-debt`.
12. `MEMORY.md` "Parallel Worktree Execution Notes" section is removed.
13. The existing `wt-discovery` worktree continues to function unmodified throughout the spec.

## Review Triggers

- After Phase 1 (lint leak) — first reality-test of the explicit-exclude approach.
- After Phase 2 (scripts re-home) — confirms the reshape assumptions held; first end-to-end smoke test of the new flow.
- If `worktree-merge.sh`'s rebase model causes problems for long-lived branches — would need a different merge strategy.
- If any praxis route other than `work-next` turns out to depend on the worktree scripts (research said none do; if implementation reveals otherwise, re-scope).
- After full spec completion — real-world flow attempt.
- User request.
