# Script Reshape Map

This document is the deletion authorisation contract and the per-script reshape spec for `mwpr-2-1`. Treat it as the load-bearing reference for what survives, what dies, and what changes shape.

## Final state — `./scripts/worktrees/` directory layout

```
./scripts/worktrees/
├── setup.sh            # atomic: git worktree add + symlinks (reshape of worktree-setup.sh)
├── wp-setup.sh         # atomic: WP-CLI setup + DB clone + build (reshape of worktree-wp-setup.sh)
├── db.sh               # atomic: MySQL create/drop/clone (reshape of worktree-db.sh)
├── nginx.sh            # atomic: nginx config write + reload (reshape of worktree-nginx.sh)
├── merge.sh            # atomic: rebase-and-fast-forward (reshape of worktree-merge.sh)
├── cleanup.sh          # composite: nginx + DB + worktree + branch teardown (reshape of worktree-cleanup.sh)
├── create.sh           # NEW composite: setup only (lightweight)
└── create-docker.sh    # NEW composite: setup + wp-setup + nginx + reload
```

Every script must have the executable bit set after creation. Run `chmod +x ./scripts/worktrees/*.sh` once after writing.

## Final state — `.frameworks/praxis/scripts/` directory

This directory becomes **empty** after your work. Every script currently in it goes away. The empty directory itself stays in place (it is a known praxis-infrastructure location and other frameworks may put scripts there in future).

## Deletion authorisation contract

The following nine files are tracked in git. Use `git rm` for each.

| File | Tracking | Removal command | Reason |
|---|---|---|---|
| `.frameworks/praxis/scripts/worktree-hosts.sh` | tracked | `git rm` | dnsmasq wildcard makes `/etc/hosts` mutation unnecessary; functionality not migrated. |
| `.frameworks/praxis/scripts/worktree-registry.sh` | tracked | `git rm` | Registry dropped. Filesystem state (`git worktree list`, nginx config presence, MySQL `SHOW DATABASES`) is authoritative; no functionality migrated. |
| `.frameworks/praxis/scripts/worktree-cleanup-all.sh` | tracked | `git rm` | Bulk parallel-batch cleanup; concept gone. No functionality migrated. |
| `.frameworks/praxis/scripts/worktree-setup.sh` | tracked | `git rm` | Reshape lives at `./scripts/worktrees/setup.sh`. |
| `.frameworks/praxis/scripts/worktree-wp-setup.sh` | tracked | `git rm` | Reshape lives at `./scripts/worktrees/wp-setup.sh`. |
| `.frameworks/praxis/scripts/worktree-db.sh` | tracked | `git rm` | Reshape lives at `./scripts/worktrees/db.sh`. |
| `.frameworks/praxis/scripts/worktree-nginx.sh` | tracked | `git rm` | Reshape lives at `./scripts/worktrees/nginx.sh`. |
| `.frameworks/praxis/scripts/worktree-merge.sh` | tracked | `git rm` | Reshape lives at `./scripts/worktrees/merge.sh`. |
| `.frameworks/praxis/scripts/worktree-cleanup.sh` | tracked | `git rm` | Reshape lives at `./scripts/worktrees/cleanup.sh`. |

After all deletions: `rg -F 'worktree-setup.sh|worktree-wp-setup.sh|worktree-db.sh|worktree-nginx.sh|worktree-merge.sh|worktree-cleanup.sh|worktree-cleanup-all.sh|worktree-hosts.sh|worktree-registry.sh' .` must return ZERO matches anywhere except (a) inside the spec's own context files (this folder + project-plan.md + spec.md — these are audit-trail and acceptable) and (b) the `.frameworks/praxis/routes/work-next/SKILL.md` file (which still references parallel-mode worktree usage and is the subject of Phase 4's demolition — leave it alone for Phase 2). Any other surviving reference is an orphan and must be updated or removed.

The `refactors-replace` lesson (prescribed for this task, weight 3) is non-negotiable here: a refactor moves the old approach out, it does not preserve both. The deletion list is exhaustive and mandatory.

## Per-script reshape spec

Each entry below names the OLD script, the NEW destination, and the substantive reshape decisions. Read the OLD script in full before reshaping — these notes are NOT a complete diff, they are pin-points.

---

### setup.sh — atomic worktree creation

**Old**: `.frameworks/praxis/scripts/worktree-setup.sh`
**New**: `./scripts/worktrees/setup.sh`

**Args**: `<id>` (single positional). The old script took `<task-id> <main-worktree-path>`. The new script derives main-worktree from `$SCRIPT_DIR/../..` (script lives in `./scripts/worktrees/`, so two levels up is the repo root).

**Reshape pin-points**:

- Drop the `praxis/task-` branch prefix entirely. The new branch name IS `<id>`. Existing line 11: `BRANCH_NAME="praxis/task-${TASK_ID}"` → `BRANCH_NAME="${ID}"`.
- Drop the `wt-` directory prefix. New: `WORKTREE_PATH="${WORKTREES_PARENT}/${ID}"`.
- **Error on collision instead of destroy-and-recreate.** Lines 22–31 of the old script forcibly remove a stale worktree and delete a stale branch. The new script must `echo "ERROR: worktree already exists at <path>"; exit 1` if the path exists, and similarly for the branch. No `--force`, no destruction.
- Drop the call to `worktree-registry.sh` (the old script does not invoke it directly, but the new script must NOT reach for a registry).
- Keep the node_modules symlink step verbatim.
- Keep the verify block at the end.
- Keep the `[setup]` log prefix discipline — replace `[worktree-setup]` since this is no longer a `worktree-*` script.

---

### wp-setup.sh — WordPress site provisioning

**Old**: `.frameworks/praxis/scripts/worktree-wp-setup.sh`
**New**: `./scripts/worktrees/wp-setup.sh`

**Args**: `<id> [--from premium|free]`. Defaults `--from premium`. The old script took `<worktree-index> <worktree-path>`.

**Reshape pin-points**:

- Source-DB and per-site selection driven by `--from`:
  - `--from premium` → source DB `wordpress_premium`, build `npm run build:premium`, site dir `docker/premium-site/`, MySQL container `wce_premium_mysql`, php-cli container `wce_premium_php_cli`.
  - `--from free` → source DB `wordpress_free`, build `npm run build:free`, site dir `docker/free-site/`, MySQL container `wce_free_mysql`, php-cli container `wce_free_php_cli`.
- Read `APP_URL` from `docker/<site>-site/.env`, not `docker/.env` (the old path does not exist).
- Read DB credentials from `site/.env` (Bedrock; unchanged from old script). If the keys are missing, fall back to `root` / `mysql8` and log a warning.
- Generate `.claude/parallel-worktrees/<id>/site/.env` with `DB_NAME='wordpress_<id>'` (the old script used `wordpress_wt_${WORKTREE_INDEX}`).
- Generate `WP_HOME='http://wt-<id>.${APP_URL}'`. Keep the `wt-` in the hostname per spec convention.
- WP-CLI search-replace runs via `docker exec <site-php-cli-container> wp ...`. Replace `https://${APP_URL}` (the original URL) with `http://wt-${ID}.${APP_URL}` (the new URL). Note the protocol shift from `https://` to `http://` — the worktree route hits Traefik's `web` (port-80) entrypoint, not `websecure`.
- Run `npm run build:premium` or `npm run build:free` per `--from` flag, from inside the worktree directory.
- Keep the symlink steps for site/vendor, site/web/wp, plugin vendor, theme vendor — but recompute `CONTAINER_MAIN_SITE` and `CONTAINER_WORKTREE` for the new path layout. The container mount path is still `/var/www/html` (confirm by reading docker-compose).
- The `MAIN_WORKTREE` derivation: `SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"` then `MAIN_WORKTREE="$(cd "$SCRIPT_DIR/../.." && pwd)"` (the script is two levels deep under repo root now, not three).
- Random-salt generation block (`generate_salt`) stays verbatim.

---

### db.sh — MySQL helper

**Old**: `.frameworks/praxis/scripts/worktree-db.sh`
**New**: `./scripts/worktrees/db.sh`

**Args**: `<subcommand> <args...>`. Subcommands: `create <db>`, `drop <db>`, `clone <source-db> <target-db>`. Adds `<site>` discrimination.

**Reshape pin-points**:

- Container name is now per-site. Add a leading `--site premium|free` flag (default `premium`), OR derive site from a `SITE` environment variable, OR (preferred for simplicity) accept the container name as an env var `MYSQL_CONTAINER` and let the caller set it. Whichever shape you pick, the existing hardcoded `wce_mysql` at line 13 cannot stand.
- Suggested shape: positional arg `<site>` as the first arg, then subcommand. So: `db.sh premium create wordpress_foo`, `db.sh free clone wordpress_free wordpress_bar`. This keeps the callers explicit and avoids env-var stash patterns. If you prefer the env-var shape, document it in a header comment.
- MySQL credentials default unchanged: `MYSQL_USER="${MYSQL_USER:-root}"`, `MYSQL_PASS="${MYSQL_ROOT_PASSWORD:-mysql8}"`.
- Keep the `validate_db_name` function and all three subcommands. Validation rejects DB names with characters outside `[a-zA-Z0-9_]`.

---

### nginx.sh — per-site nginx config

**Old**: `.frameworks/praxis/scripts/worktree-nginx.sh`
**New**: `./scripts/worktrees/nginx.sh`

**Args**: `<site> <subcommand> [args...]` where `<site>` is `premium` or `free` and subcommands are `add <id>`, `remove <id>`, `reload`.

**Reshape pin-points**:

- Configs written into `docker/<site>-site/nginx/worktrees/<id>.conf` (not `docker/nginx/worktrees/wt-<index>.conf`).
- `server_name wt-<id>.${APP_URL};` — keep the `wt-` prefix in the hostname per spec convention.
- Read `APP_URL` from `docker/<site>-site/.env`.
- `CONTAINER_ROOT="/var/www/html/.claude/parallel-worktrees/${ID}/site/web"` — the worktree lives at `.claude/parallel-worktrees/<id>/` and the container mounts the project root at `/var/www/html`.
- `add` should error if the worktree-path doesn't exist (the worktree must be set up before nginx is provisioned).
- `reload` does `docker exec wce_<site>_nginx nginx -s reload`.
- The fastcgi `php-fpm:9000` reference works because both per-site docker-compose files use the service name `php-fpm` on the default network. Keep verbatim.

---

### merge.sh — rebase-and-fast-forward

**Old**: `.frameworks/praxis/scripts/worktree-merge.sh`
**New**: `./scripts/worktrees/merge.sh`

**Args**: `<id>` (positional). The old script took `<worktree-path> <main-worktree-path>`; the new script derives both.

**Reshape pin-points**:

- Derive `WORKTREE_PATH=".claude/parallel-worktrees/${ID}"` and `MAIN_WORKTREE="$(cd "$SCRIPT_DIR/../.." && pwd)"`.
- Branch name is `${ID}` (no `praxis/task-` prefix), to match the new setup.sh.
- Detect target branch via `git -C "$MAIN_WORKTREE" rev-parse --abbrev-ref HEAD` — unchanged.
- Rebase-and-fast-forward logic at lines 28–37 of the old script: preserve verbatim. On conflict, echo `REBASE_CONFLICT`, list conflicted files via `git diff --name-only --diff-filter=U`, and `git rebase --abort` to restore clean state. User resolves manually.

---

### cleanup.sh — composite teardown

**Old**: `.frameworks/praxis/scripts/worktree-cleanup.sh`
**New**: `./scripts/worktrees/cleanup.sh`

**Args**: `<id>` (positional).

**Reshape pin-points**:

- **Refuse on uncommitted changes.** Before any teardown, run `git -C "${MAIN_WORKTREE}" worktree list --porcelain | rg -q "worktree ${WORKTREE_PATH}$"` to confirm the worktree exists, then `git -C "${WORKTREE_PATH}" status --porcelain` — if the result is non-empty, echo `ERROR: worktree has uncommitted changes — refusing to clean up. Resolve manually then re-run.` and exit 1. This is the safety flip from the old script's `--force` removal.
- **Filesystem-state-as-truth detection.** Drop the registry-lookup block at lines 18–22 of the old script. Instead, detect "was this a docker worktree?" by checking whether `docker/premium-site/nginx/worktrees/<id>.conf` OR `docker/free-site/nginx/worktrees/<id>.conf` exists. If either exists, run the docker-teardown steps. If neither exists, skip them (it was a lightweight worktree).
- **Best-effort idempotent teardown sequence**, each step independent with `|| true`:
  1. Remove nginx config (if file exists): `bash "${SCRIPT_DIR}/nginx.sh" premium remove <id> 2>/dev/null || true` AND the same for free. Try both; "not found" is treated as success.
  2. Reload nginx for the site whose config was removed: `bash "${SCRIPT_DIR}/nginx.sh" premium reload || true` (and/or free).
  3. Drop database `wordpress_<id>` from BOTH MySQL containers (best-effort, "not found" is success): `bash "${SCRIPT_DIR}/db.sh" premium drop wordpress_<id> || true` and same for free.
  4. Remove the git worktree: `git -C "${MAIN_WORKTREE}" worktree remove "${WORKTREE_PATH}" || true` (no `--force` — if there are uncommitted changes git itself refuses, which we already pre-checked anyway).
  5. Delete the branch: `git -C "${MAIN_WORKTREE}" branch -d "${ID}" 2>/dev/null || git -C "${MAIN_WORKTREE}" branch -D "${ID}" || true`.
- Drop the `worktree-hosts.sh` invocation entirely.
- Drop the registry-deregister call.
- Drop the `WORKTREE_INDEX` lookup.

---

### create.sh — NEW lightweight composite

**New**: `./scripts/worktrees/create.sh`

**Args**: `<id>` (positional).

**Shape**:

```bash
#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
    echo "usage: $0 <id>"
    exit 1
fi

ID="$1"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "[create] Creating lightweight worktree '${ID}'..."
bash "${SCRIPT_DIR}/setup.sh" "${ID}"
echo "[create] Done. Worktree ready at .claude/parallel-worktrees/${ID}/"
```

Single failure surface via `set -euo pipefail` — if `setup.sh` errors, `create.sh` propagates the error and `bash` returns non-zero.

---

### create-docker.sh — NEW docker-routable composite

**New**: `./scripts/worktrees/create-docker.sh`

**Args**: `<id> [--from premium|free]`. Default `--from premium`.

**Shape**:

```bash
#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 1 ]; then
    echo "usage: $0 <id> [--from premium|free]"
    exit 1
fi

ID="$1"
FROM="premium"
shift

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

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "[create-docker] Creating docker-routable worktree '${ID}' from ${FROM}..."
bash "${SCRIPT_DIR}/setup.sh" "${ID}"
bash "${SCRIPT_DIR}/wp-setup.sh" "${ID}" --from "${FROM}"
bash "${SCRIPT_DIR}/nginx.sh" "${FROM}" add "${ID}"
bash "${SCRIPT_DIR}/nginx.sh" "${FROM}" reload
echo "[create-docker] Done. Worktree ready at wt-${ID}.<APP_URL>"
```

Use simple positional/flag parsing — do not reach for `getopts` for one flag.

## Sweep table requirement

Your generator handoff (`handoffs/generator-result.md`) must include two sweep tables:

### Deletion sweep table

| Identifier | Status | Notes |
|---|---|---|
| `.frameworks/praxis/scripts/worktree-hosts.sh` | Deleted via `git rm` | (or: deletion failed, here is why) |
| `.frameworks/praxis/scripts/worktree-registry.sh` | Deleted via `git rm` | |
| `.frameworks/praxis/scripts/worktree-cleanup-all.sh` | Deleted via `git rm` | |
| `.frameworks/praxis/scripts/worktree-setup.sh` | Deleted via `git rm` (reshape lives at ./scripts/worktrees/setup.sh) | |
| ... | | |

Followed by the orphan-reference sweep: `rg -F` for each deleted script name across the project tree, with a per-match disposition (audit-trail vs orphan).

### Reshape pin-point matrix

| Old behaviour | Old location | New behaviour | New location | Status |
|---|---|---|---|---|
| Hardcoded `wce_mysql` container | `worktree-db.sh:13` | Per-site dispatch via `<site>` arg | `db.sh` | Applied / deviation: (describe) |
| `praxis/task-` branch prefix | `worktree-setup.sh:11` | Branch is `<id>` literally | `setup.sh` | Applied |
| `wt-` directory prefix | `worktree-setup.sh:13` | Directory is `<id>` literally | `setup.sh` | Applied |
| Destroy-and-recreate on collision | `worktree-setup.sh:22-31` | Error on collision (no `--force`) | `setup.sh` | Applied |
| `wordpress_wt_${INDEX}` DB name | `worktree-wp-setup.sh:97` | `wordpress_<id>` | `wp-setup.sh` | Applied |
| ... | | | | |

The matrix is the audit-trail. If you depart from a listed pin-point, the row's Status column captures the deviation reason.

This table fulfils the `sweep-table-in-handoff` discipline. Without it, the deletion + reshape audit is "trust me, I read every script" — with it, the audit is structural.
