#!/usr/bin/env bash
# free-stack.sh: the maker-run proof of the public README's Docker instructions
# (public-source-launch psl-4-3, gate maker-review).
#
# RUN IT AS:  bash <this file> <EXPORT_CLONE> > <this file>.log 2>&1; echo "exit=$?"
# <EXPORT_CLONE> is a fresh `git clone` of a `--keep-stage` export stage
# (`npm run export:source -- --dry-run --keep-stage` prints `stage_dir:`), made
# OUTSIDE the monorepo. Never run this against the monorepo itself.
#
# WHAT IT DOES. In the export clone, it follows the README's build, Docker and
# test instructions in order: npm ci, build:free, the two untracked env files,
# `make up SITE=free`, the Composer installs, the Sage theme build, WordPress
# install and activation, `make isAccessible SITE=free`, `make test SITE=free`
# (PHPUnit), and `npx playwright test --project=spot-check-free` (its
# setup-free project runs first, by Playwright's `dependencies`). Every Make
# target carries SITE=free (the Makefile default is `premium`). One Playwright
# process only (lesson playwright-concurrent-dispatch-shared-docker-race).
# It prints, at the end: readme_docker_steps:, phpunit:, spot_check_free:, and
# (from the exit trap) restored_dev_site:.
#
# GUARDS.
#  - set -euo pipefail; an absolute cd; no pipeline ends in an early-exit
#    reader (output goes to a log file, then is read).
#  - A trap ALWAYS restores the monorepo's free dev stack at exit:
#    `make up SITE=free` from /data/projects/wp-component-editor, then
#    `make isAccessible SITE=free`, then a curl of https://<free domain>/ whose
#    status is recorded (-k: the free dev site's certificate expired on
#    2026-10-13, and the Makefile's own isAccessible uses -sk).
#  - The argument is checked: it must resolve outside the monorepo, be its own
#    git top level, and hold no pro/ and no Pro plugin (a true free-only clone).
#
# STATED LIMITS (the gate announcement repeats them).
#  1. SHARED DOCKER PROJECT. docker/free-site/docker-compose.yml names the
#     project `sek-free` and bind-mounts ../../site relative to itself. Bringing
#     the stack up from the clone RECREATES the monorepo's sek-free containers
#     on the clone's tree (same named volumes, so the dev database is reused)
#     until the trap restores them. The compose file also makes Docker create
#     two root-owned empty directories: `docker/free-site/nginx/worktrees/`
#     INSIDE the clone (it goes with the clone when the clone is deleted; if
#     `rm` fails with EACCES, record it and leave it), and
#     `wp-component-editor-worktrees` BESIDE the clone (../../../ from
#     docker/free-site), which is left in place and recorded.
#  2. HOST RESOURCES THE README ONLY DESCRIBES. The external `traefik` network,
#     the `shared_composer_cache` volume and the HTTPS proxy already exist on
#     this host, so this run cannot prove the README's instructions for
#     creating them (the network and volume commands, the proxy, the host
#     name, the certificate resolver label).
#  3. THE TWO UNTRACKED ENV FILES. A clean clone has neither docker/free-site/.env
#     nor site/.env. To reuse the dev database and hostname, this script copies
#     the monorepo's two files into the clone with `cp` (never cat, echo, sed or
#     any read that prints) and deletes them from the clone in the trap. So the
#     README's own env-file instructions are NOT proven by this run; they are
#     judged against the keys docker-compose.yml and site/.env.example need.
#     The one value read from the copied docker/free-site/.env is APP_URL,
#     into a shell variable, never printed (only used for `core install`, which
#     runs only when the dev database holds no WordPress yet).
#  4. THE DEV DATABASE IS REUSED. WordPress is normally already installed in it,
#     so README step 3's `core install` is skipped here (recorded as skipped),
#     and the active theme is recorded first and restored by the trap if the
#     run changed it. The Playwright suite writes to that database as it does
#     in the monorepo (its own fixtures and cleanup).
#  5. Docker, make, Composer and the Playwright browser download run here on
#     the host and containers; this script is the only thing that runs them.

set -euo pipefail

MONO=/data/projects/wp-component-editor
cd "$MONO"

if [ "$#" != "1" ]; then echo "usage: bash free-stack.sh <EXPORT_CLONE>"; exit 2; fi
CLONE="$(realpath "$1")"
case "$CLONE" in
  "$MONO"|"$MONO"/*) echo "the export clone must be outside the monorepo: $CLONE"; exit 2 ;;
esac
if [ ! -d "$CLONE" ]; then echo "not a directory: $CLONE"; exit 2; fi
if [ "$(git -C "$CLONE" rev-parse --show-toplevel)" != "$CLONE" ]; then echo "$CLONE is not the top level of its own git repository"; exit 2; fi
if [ -e "$CLONE/pro" ]; then echo "the clone holds pro/: it is not a free-only export"; exit 2; fi
if [ -e "$CLONE/site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php" ]; then echo "the clone holds the Pro plugin: it is not a free-only export"; exit 2; fi
if [ ! -f "$MONO/docker/free-site/.env" ] || [ ! -f "$MONO/site/.env" ]; then echo "the monorepo's two env files are missing; this run reuses them"; exit 2; fi
if [ -e "$CLONE/docker/free-site/.env" ] || [ -e "$CLONE/site/.env" ]; then echo "the clone already holds an env file; use a fresh clone"; exit 2; fi
if [ "$(node -v)" != "$(tr -d '[:space:]' < "$CLONE/.nvmrc")" ]; then echo "node $(node -v) does not match the clone's .nvmrc"; exit 2; fi

LOG_DIR="$MONO/.context/praxis/specs/public-source-launch/tasks/psl-4-3/handoffs/free-stack-logs"
mkdir -p "$LOG_DIR"
FREE_DOMAIN="$(jq -r '.wordpress.free.domain' "$MONO/.context/praxis/config/commands.json")"
if [ -z "$FREE_DOMAIN" ] || [ "$FREE_DOMAIN" = "null" ]; then echo "no free domain in commands.json"; exit 2; fi

copied_env=0
orig_theme=""
overall=0
steps=()

restore_dev_site() {
  local rc=$?
  set +e
  echo "--- trap: restoring the monorepo free dev stack (original exit $rc)"
  if [ "$copied_env" = "1" ]; then
    rm -f "$CLONE/docker/free-site/.env" "$CLONE/site/.env"
    echo "removed the two env copies from the clone"
  fi
  cd "$MONO" || exit 1
  make up SITE=free > "$LOG_DIR/restore-up.log" 2>&1
  local up_rc=$?
  if [ -n "$orig_theme" ]; then
    local now
    now="$(make wp-cli SITE=free CMD='option get stylesheet' 2> /dev/null)"
    if [ "$now" != "$orig_theme" ]; then
      make wp-cli SITE=free CMD="theme activate $orig_theme" > "$LOG_DIR/restore-theme.log" 2>&1
      echo "restored the active theme to $orig_theme (exit $?)"
    fi
  fi
  make isAccessible SITE=free > "$LOG_DIR/restore-isaccessible.log" 2>&1
  local acc_rc=$?
  local code
  code="$(curl -k -sS -o /dev/null -w '%{http_code}' --max-time 20 "https://$FREE_DOMAIN/")"
  echo "restored_dev_site: make up exit=$up_rc; make isAccessible exit=$acc_rc; https://$FREE_DOMAIN/ http=$code"
  if [ "$up_rc" != "0" ] || [ "$acc_rc" != "0" ]; then exit 1; fi
  exit "$rc"
}
trap restore_dev_site EXIT

# run_step <name> <log file name> <critical: 1|0> <command...>: the command runs
# in the clone, its output goes to a log, its exit is recorded.
run_step() {
  local name="$1" logname="$2" critical="$3"
  shift 3
  local rc
  echo "--- step: $name"
  set +e
  (cd "$CLONE" && "$@") > "$LOG_DIR/$logname" 2>&1
  rc=$?
  set -e
  steps+=("$name=$rc")
  echo "    exit=$rc (log: $LOG_DIR/$logname)"
  if [ "$rc" != "0" ]; then
    overall=1
    if [ "$critical" = "1" ]; then echo "a prerequisite step failed; stopping"; exit 1; fi
  fi
  return 0
}

count_of() {
  # count_of <word(s)> <file>: the number on a Playwright summary line such as "  12 passed (3m)".
  local v
  v="$(awk -v w="$1" '$0 ~ "^ *[0-9]+ " w {print $1; exit}' "$2")"
  echo "${v:-0}"
}

echo "clone: $CLONE"
echo "free dev domain (from commands.json): $FREE_DOMAIN"

# README: Build and test it (no Docker).
run_step "npm ci" npm-ci.log 1 npm ci
run_step "npm run build:free" build-free.log 1 npm run build:free

# README step 1 (the env files): COPIED, not created. See STATED LIMITS 3.
cp "$MONO/docker/free-site/.env" "$CLONE/docker/free-site/.env"
cp "$MONO/site/.env" "$CLONE/site/.env"
copied_env=1
echo "--- step: env files copied into the clone (not printed, removed by the trap)"
steps+=("env-copy=0")

# README step 2.
run_step "make up SITE=free" make-up.log 1 make up SITE=free
run_step "make composer SITE=free install" composer.log 1 make composer SITE=free install
run_step "make composer-theme SITE=free install" composer-theme.log 1 make composer-theme SITE=free install
run_step "make test-setup SITE=free" test-setup.log 1 make test-setup SITE=free
run_step "sage theme: npm ci" theme-npm-ci.log 1 npm --prefix site/web/app/themes/sage ci
run_step "sage theme: npm run build" theme-build.log 1 npm --prefix site/web/app/themes/sage run build

# README step 3. Record the active theme first so the trap can restore it.
set +e
orig_theme="$(cd "$CLONE" && make wp-cli SITE=free CMD='option get stylesheet' 2> /dev/null)"
set -e
echo "active theme before: ${orig_theme:-unknown}"
set +e
(cd "$CLONE" && make wp-cli SITE=free CMD='core is-installed') > "$LOG_DIR/core-is-installed.log" 2>&1
installed_rc=$?
set -e
if [ "$installed_rc" = "0" ]; then
  echo "--- step: core install SKIPPED (the reused dev database already holds WordPress)"
  steps+=("core-install=skipped")
else
  app_url="$(awk -F= '/^APP_URL=/ {print $2; exit}' "$CLONE/docker/free-site/.env" | tr -d "\"'")"
  run_step "core install" core-install.log 1 make wp-cli SITE=free CMD="core install --url=https://$app_url --title=SEK --admin_user=admin --admin_password=admin --admin_email=admin@example.test --skip-email"
fi
run_step "make permalinks SITE=free" permalinks.log 0 make permalinks SITE=free
run_step "theme activate sage" theme-activate.log 0 make wp-cli SITE=free CMD='theme activate sage'
run_step "plugin activate" plugin-activate.log 0 make wp-cli SITE=free CMD='plugin activate section-editor-kit contact-form-7 wordpress-seo'
run_step "make isAccessible SITE=free" is-accessible.log 1 make isAccessible SITE=free

# README step 4.
run_step "make test SITE=free" make-test.log 0 make test SITE=free
phpunit_ok="$(rg -o 'OK \([0-9]+ tests?, [0-9]+ assertions?\)' "$LOG_DIR/make-test.log" || true)"
phpunit_fail="$(rg -o 'Tests: [0-9]+, Assertions: [0-9]+[^.]*' "$LOG_DIR/make-test.log" || true)"
phpunit_skip="$(rg -o 'Premium test directory not found[^.]*' "$LOG_DIR/make-test.log" || true)"

run_step "npx playwright install chromium" playwright-install.log 1 npx playwright install chromium
run_step "npx playwright test --project=spot-check-free" playwright.log 0 npx playwright test --project=spot-check-free --output test-results/psl-4-3
pw_passed="$(count_of passed "$LOG_DIR/playwright.log")"
pw_failed="$(count_of failed "$LOG_DIR/playwright.log")"
pw_skipped="$(count_of skipped "$LOG_DIR/playwright.log")"
pw_flaky="$(count_of flaky "$LOG_DIR/playwright.log")"
pw_setup="$(rg -c 'setup-free' "$LOG_DIR/playwright.log" || true)"

echo "--- summary"
echo "readme_docker_steps: ${steps[*]}"
echo "phpunit: ${phpunit_ok:-no OK line}${phpunit_fail:+ | $phpunit_fail} | ${phpunit_skip:-no premium-skip line}"
echo "spot_check_free: passed=$pw_passed failed=$pw_failed skipped=$pw_skipped flaky=$pw_flaky setup_free_lines=${pw_setup:-0}"
echo "overall: $overall"
exit "$overall"
