# Evaluator Result: mwpr-2-1

```yaml
status:
  typecheck: passed
  lint: passed
  test: passed
  build: passed
  browser: not-applicable
  overall: failed
```

---

## Phase 1 — Mechanical Results

All four validation commands were run to completion with no failures.

### type-check

Command: `npm run type-check`
Exit code: 0
Output:
```
> wp-component-editor@0.0.0 type-check
> tsc -b --noEmit
```

### lint

Command: `npm run lint`
Exit code: 0
Output:
```
> wp-component-editor@0.0.0 lint
> eslint .
```

### test

Command: `npm run test --`
Exit code: 0
Result: 112 test files passed, 1777 tests passed. stderr lines are pre-existing React act() warnings and expected console output (already present in the repo prior to this diff). No test failures.

Summary line:
```
 Test Files  112 passed (112)
       Tests  1777 passed (1777)
   Start at  11:51:00
   Duration  18.78s
```

### build

Command: `npm run build`
Exit code: 0
Result: vite build succeeded, 2909 modules transformed, 37 output assets produced.

---

## Phase 2 — Browser

`browser` is not in the task's `validations` array. Skipped. Status: `not-applicable`.

---

## Phase 3 — Deletion-Completeness Check

### Orphan-reference sweep

All nine deleted script names were swept via `rg -F '<name>' --type-not md`. Every sweep returned zero matches. No orphan references survive in non-markdown files.

```
worktree-hosts.sh:       0 matches (non-md)
worktree-registry.sh:    0 matches (non-md)
worktree-cleanup-all.sh: 0 matches (non-md)
worktree-setup.sh:       0 matches (non-md)
worktree-wp-setup.sh:    0 matches (non-md)
worktree-db.sh:          0 matches (non-md)
worktree-nginx.sh:       0 matches (non-md)
worktree-merge.sh:       0 matches (non-md)
worktree-cleanup.sh:     0 matches (non-md)
```

The generator's per-file disposition table (audit-trail / exempted SKILL.md / D5 diagram) was cross-checked. All surviving markdown-file references are in the spec's own context files, archived spec history, the explicitly-exempted `SKILL.md`, or the D5 diagram (Phase 4 scope). Clean.

### New scripts — existence and executable bit

```
ls -la ./scripts/worktrees/
 rwxr-xr-x  cleanup.sh      2.9k
 rwxr-xr-x  create-docker.sh 943
 rwxr-xr-x  create.sh        339
 rwxr-xr-x  db.sh           2.8k
 rwxr-xr-x  merge.sh        1.3k
 rwxr-xr-x  nginx.sh        4.5k
 rwxr-xr-x  setup.sh        1.8k
 rwxr-xr-x  wp-setup.sh     5.8k

OK exec: setup.sh
OK exec: wp-setup.sh
OK exec: db.sh
OK exec: nginx.sh
OK exec: merge.sh
OK exec: cleanup.sh
OK exec: create.sh
OK exec: create-docker.sh
```

All 8 scripts exist and have the executable bit set.

### Old directory state

`ls .frameworks/praxis/scripts/ 2>/dev/null` returned empty output — the directory itself no longer exists. This is expected git behaviour: `git rm` on all files in a directory removes the directory entry as well (git does not track empty directories). The generator's acceptance reasoning stated the "empty directory itself stays in place"; that was aspirational rather than accurate — git rm of all tracked files removes the directory. This is normal and not a functional problem; the directory absence does not affect any downstream consumer.

`git status --short .frameworks/praxis/scripts/` confirms all 9 files staged as deleted (`D`).

Phase 3 verdict: **clean**.

---

## Phase 4 — Reshape Pin-Point Verification

### Check 1 — Branch and directory names drop `praxis/task-` and `wt-` prefixes

`rg -F 'praxis/task-' ./scripts/worktrees/` → 0 matches.
`rg -F 'wt-${TASK_ID}' ./scripts/worktrees/` → 0 matches.
`rg -F 'wt-${ID}' ./scripts/worktrees/` → 4 matches:
- `nginx.sh:82: server_name wt-${ID}.${APP_URL};`
- `wp-setup.sh:147: WP_HOME='http://wt-${ID}.${APP_URL}'`
- `wp-setup.sh:172: "http://wt-${ID}.${APP_URL}" \`
- `create-docker.sh:38: echo "[create-docker] Done. Worktree ready at wt-${ID}.<APP_URL>"`

All four are in hostname/URL context — the `wt-` prefix in `server_name` and `WP_HOME` is intentional per spec convention. No directory-path or branch-name use of the prefix. **Pass.**

### Check 2 — No old hardcoded container names

`rg -F 'wce_mysql' ./scripts/worktrees/` → 0 matches.
`rg -F 'wce_nginx' ./scripts/worktrees/` → 0 matches.
`rg -F 'wce_php_cli' ./scripts/worktrees/` → 0 matches.

New container names are `wce_${SITE}_mysql`, `wce_${SITE}_nginx`, `wce_${FROM}_php_cli` with interpolation. **Pass.**

### Check 3 — `set -euo pipefail` discipline

All 8 scripts have `set -euo pipefail` in the first 3 lines:
```
OK: ./scripts/worktrees/cleanup.sh
OK: ./scripts/worktrees/create-docker.sh
OK: ./scripts/worktrees/create.sh
OK: ./scripts/worktrees/db.sh
OK: ./scripts/worktrees/merge.sh
OK: ./scripts/worktrees/nginx.sh
OK: ./scripts/worktrees/setup.sh
OK: ./scripts/worktrees/wp-setup.sh
```
**Pass.**

### Check 4 — `[script-name]` log-prefix discipline

```
cleanup prefix uses: 9
create-docker prefix uses: 4
create prefix uses: 2
db prefix uses: 9
merge prefix uses: 4
nginx prefix uses: 9
setup prefix uses: 10
wp-setup prefix uses: 21
```

All scripts use their basename as the log prefix, no zero-use scripts, no surviving `[worktree-*]` prefixes. **Pass.**

### Check 5 — Error-on-collision in `setup.sh`

Lines 23-32 of `setup.sh`:
```bash
# Error on collision instead of destroy-and-recreate
if [ -e "$WORKTREE_PATH" ]; then
    echo "[setup] ERROR: worktree already exists at ${WORKTREE_PATH}"
    exit 1
fi

if git -C "$MAIN_WORKTREE" rev-parse --verify "$BRANCH_NAME" >/dev/null 2>&1; then
    echo "[setup] ERROR: branch '${BRANCH_NAME}' already exists — delete it first or choose a different id"
    exit 1
fi
```

No `--force`, no `git worktree remove` in this path. **Pass.**

### Check 6 — Safety flip in `cleanup.sh`

Lines 15-22 of `cleanup.sh`:
```bash
if git -C "${MAIN_WORKTREE}" worktree list --porcelain | rg -q "worktree ${WORKTREE_PATH}$" 2>/dev/null; then
    DIRTY="$(git -C "${WORKTREE_PATH}" status --porcelain 2>/dev/null || true)"
    if [ -n "$DIRTY" ]; then
        echo "[cleanup] ERROR: worktree has uncommitted changes — refusing to clean up. Resolve manually then re-run."
        exit 1
    fi
fi
```

Pattern is present: `git status --porcelain` → non-empty result → `ERROR ... refusing to clean up; exit 1`. **Pass.**

### Check 7 — Filesystem-state-as-truth in `cleanup.sh`

Lines 24-31 of `cleanup.sh`:
```bash
PREMIUM_CONF="${MAIN_WORKTREE}/docker/premium-site/nginx/worktrees/${ID}.conf"
FREE_CONF="${MAIN_WORKTREE}/docker/free-site/nginx/worktrees/${ID}.conf"
IS_DOCKER_WORKTREE=false

if [ -f "$PREMIUM_CONF" ] || [ -f "$FREE_CONF" ]; then
    IS_DOCKER_WORKTREE=true
fi
```

No reference to `registry.json`, `worktree-registry.sh`, or `worktree-hosts.sh`. Confirmed via `rg -F 'registry' ./scripts/worktrees/cleanup.sh` → 0 matches; `rg -F 'hosts' ./scripts/worktrees/cleanup.sh` → 0 matches. **Pass.**

### Check 8 — Idempotent cleanup

All teardown sub-steps in `cleanup.sh` have `|| true`:
- Lines 38-39: `nginx.sh premium remove` and `nginx.sh free remove` — both `2>/dev/null || true`
- Lines 42-43: `nginx.sh premium reload` and `nginx.sh free reload` — both `2>/dev/null || true`
- Lines 46-47: `db.sh premium drop` and `db.sh free drop` — both `2>/dev/null || true`
- Line 57: `git worktree remove` → `|| true` (guarded by existence check at line 55)
- Lines 64-65: `branch -d || branch -D || true`

**Pass.**

### Check 9 — No hardcoded credentials

`rg -F 'password=' ./scripts/worktrees/` returns 4 matches in `db.sh` — all in the form `-p"$MYSQL_PASS"`, a variable reference. `MYSQL_PASS` is set at line 31 of `db.sh`:
```bash
MYSQL_PASS="${MYSQL_ROOT_PASSWORD:-mysql8}"
```
This is the acceptable default-fallback pattern. No hardcoded literal credential. **Pass.**

### Check 10 — `MAIN_WORKTREE` derivation depth

All scripts that derive `MAIN_WORKTREE` use `"$(cd "$SCRIPT_DIR/../.." && pwd)"` (two levels up):
- `setup.sh:11`
- `wp-setup.sh:32`
- `nginx.sh:46`
- `merge.sh:11`
- `cleanup.sh:11`

Two levels is correct: scripts live at `./scripts/worktrees/*.sh`, two levels below repo root. The old scripts had three levels (`.frameworks/praxis/scripts/`). **Pass.**

### Check 11 — Composite scripts propagate errors

`create.sh` line 1-3: `#!/usr/bin/env bash\nset -euo pipefail`. Invokes `setup.sh` via `bash "${SCRIPT_DIR}/setup.sh"` — subshell, errors propagate via `set -euo pipefail`.
`create-docker.sh` line 1-3: same. Invokes all four sub-scripts via `bash "${SCRIPT_DIR}/..."` subshells.
**Pass.**

### Check 12 — `create-docker.sh --from` flag handling

Lines 13-29 of `create-docker.sh`:
```bash
while [ $# -gt 0 ]; do
    case "$1" in
        --from)
            FROM="$2"
            shift 2
            ;;
        *)
            echo "[create-docker] Unknown argument: $1"
            exit 1
            ;;
    esac
done

if [ "$FROM" != "premium" ] && [ "$FROM" != "free" ]; then
    echo "[create-docker] ERROR: --from must be 'premium' or 'free', got '${FROM}'"
    exit 1
fi
```

`--from` is parsed in a `while/case` loop, defaults to `premium` (line 10), validates against `premium|free` (lines 26-29). Passed through to `wp-setup.sh` (line 35: `--from "${FROM}"`), `nginx.sh add` (line 36: site arg `"${FROM}"`), and `nginx.sh reload` (line 37: site arg `"${FROM}"`). **Pass.**

Phase 4 verdict: **clean**.

---

## Phase 5 — Qualitative Code Review

Two findings, one moderate and one minor:

### Finding 1 (Moderate) — Unguarded `git diff` before `rebase --abort` in `merge.sh`

**File:** `scripts/worktrees/merge.sh`, lines 36-39
**Issue:** In the rebase-conflict else-block, `git -C "$WORKTREE_PATH" diff --name-only --diff-filter=U` runs under `set -euo pipefail` without a `|| true` guard. If `git diff` exits non-zero for any reason (e.g., internal git error in a mid-rebase state), the script exits before `git rebase --abort` runs, leaving the worktree permanently in a mid-rebase state.

**Why it matters:** `rebase --abort` is the recovery operation. If it doesn't execute, the worktree requires manual intervention. This is a correctness concern in an error-handling code path — the safest place to have `|| true`.

**In practice,** `git diff --name-only --diff-filter=U` returns exit code 0 regardless of whether unmerged files are found. The risk is low but real under strict `set -euo pipefail` semantics.

**Suggestion:** Add `|| true` to the `git diff` line:
```bash
git -C "$WORKTREE_PATH" diff --name-only --diff-filter=U || true
```

### Finding 2 (Minor) — `eval` used for a fixed two-word command in `wp-setup.sh`

**File:** `scripts/worktrees/wp-setup.sh`, line 177
**Issue:** `(cd "$WORKTREE_PATH" && eval "$BUILD_SCRIPT")` where `BUILD_SCRIPT` is always `"npm run build:premium"` or `"npm run build:free"` (set 12 lines above via a simple conditional). `eval` is unnecessary here — it obscures the failure surface and introduces cognitive overhead without benefit. The security concern is non-existent given the controlled input, but shell-script clarity is a stated review criterion.

**Why it matters:** `eval` with a string splits on whitespace and invokes the result — for these specific values it works correctly, but the pattern is harder to read and makes `shellcheck` unhappy.

**Suggestion:** Replace with a direct approach:
```bash
(cd "$WORKTREE_PATH" && npm run "build:${FROM}")
```
This eliminates the `BUILD_SCRIPT` variable entirely and makes the site-selection logic explicit at the call site.

---

## Phase 6 — Deviation Audit

The generator reported five deviations (D1–D5). Each was cross-checked against the code and the context files.

### D1 — `docker/.env` does not exist; per-site `.env` used

**Expected by plan:** `docker/.env` for `APP_URL`.
**Reality:** `docker/premium-site/.env` and `docker/free-site/.env`.
**Generator action:** `SITE_ENV="${DOCKER_SITE_DIR}/.env"` in both `wp-setup.sh` and `nginx.sh`, where `DOCKER_SITE_DIR` is `docker/${FROM}-site`.
**Audit verdict:** Well-explained. The plan's gotcha 1 anticipated this. The generator read the actual files and corrected the path. The deviation note is grounded.

### D2 — docker-compose mounts only `site/`, not project root

**Expected by plan:** Project root mounted at `/var/www/html` in containers.
**Reality:** `../../site:/var/www/html` — only the Bedrock `site/` directory is at `/var/www/html` inside containers.
**Generator action:** Code uses `CONTAINER_ROOT="/var/www/html/.claude/parallel-worktrees/${ID}/site/web"` per spec convention, with a `NOTE:` comment in both `wp-setup.sh` (lines 94-101) and `nginx.sh` (lines 18-24) explicitly documenting that the container paths will not resolve until docker-compose volume mounts are updated.
**Audit verdict:** Well-explained. The deviation is pre-existing in the docker layout, not introduced by this refactor. The comment is appropriately prominent.

### D3 — nginx `default.conf` lacks `include /etc/nginx/conf.d/worktrees/*.conf;`

**Expected by plan:** Include directive assumed present.
**Reality:** Neither `docker/premium-site/nginx/default.conf` nor the free equivalent contains the directive. The `worktrees/` directory IS bind-mounted into the container.
**Generator action:** Documented in `nginx.sh` header (lines 11-16). No code change to `default.conf` — correctly deferred as a one-line edit that accompanies the D2 docker-compose fix.
**Audit verdict:** Well-explained. Identified correctly as an activation step requiring human follow-up, not in scope for the script reshape.

### D4 — Traefik routing asymmetry; Option A chosen

**Expected by plan:** Option A implied (per spec "make worktree-docker mk-test-free from=free" smoke test).
**Reality:** Premium site has wildcard `HostRegexp` router; free site does not, causing free-site worktree requests to route into premium nginx.
**Generator action:** Option A chosen. `create-docker.sh` passes `$FROM` to `nginx.sh`, which writes configs into the correct site's `nginx/worktrees/` directory. Free-site Traefik wildcard router gap documented as a scope expansion requiring a compose-file change, not made in this task.
**Audit verdict:** Well-grounded. The routing gap is real and correctly identified. The decision to flag rather than expand scope is appropriate.

### D5 — `orchestrator-control-flow.md` references old script names

**Expected by plan:** Orphan reference check should be clean.
**Reality:** `.frameworks/praxis/diagrams/orchestrator-control-flow.md` references `worktree-setup.sh`, `worktree-merge.sh`, `worktree-cleanup.sh`, `worktree-cleanup-all.sh`.
**Generator action:** Left unchanged. Correctly identified as Phase 4's demolition scope (same as `SKILL.md`).
**Audit verdict:** Deviation is well-explained and the scope decision is correct. The diagram is in the parallel-mode orchestration flow that Phase 4 owns.

Phase 6 verdict: All five deviations are well-explained and grounded in actual file state. None represent a "changed the design because I felt like it" deviation. **Clean.**

---

## Phase 7 — Sweep-Table Audit

### Deletion sweep table

Present. 9 rows, one per deleted script. Each row contains: file path, deletion command (`git rm` confirmed), and orphan-reference sweep result. A separate per-file disposition table covers all matching files with classification (audit-trail / exempted SKILL.md / deviation D5 diagram / historical audit artefacts). The table is substantive and makes the refactor structurally auditable. **Present and complete.**

### Reshape pin-point matrix

Present. 19 rows covering every substantive reshape decision. Each row contains: old behaviour, old location (file:line), new behaviour, new location, and status (applied / deviation with description). The two deviation rows reference D1 and D2 explicitly. **Present and complete.**

Phase 7 verdict: **clean**.

---

## Verdict

```yaml
verdict: iterate
iteration: 1
```

**Rationale:** Phases 1 (mechanical), 3 (deletion completeness), 4 (structural checks), 6 (deviation audit), and 7 (sweep tables) are all clean. Two qualitative findings were identified in Phase 5:

1. **Finding 1 (Moderate):** Unguarded `git diff` before `rebase --abort` in `merge.sh:37` — under `set -euo pipefail`, a `diff` failure in the conflict-handling else-block would skip `rebase --abort`, leaving the worktree in a mid-rebase state. Fix: add `|| true` to the `git diff` line.

2. **Finding 2 (Minor):** `eval "$BUILD_SCRIPT"` in `wp-setup.sh:177` — unnecessary complexity for a fixed two-word string. Fix: replace with `npm run "build:${FROM}"` directly.

Per the verdict rules: "Qualitative issues only (Phase 5) found, iteration < 3 → iterate." This is iteration 1.

The generator should fix both findings and resubmit as iteration 2.
