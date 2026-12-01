#!/usr/bin/env bash
# plugin-check.sh: the disposable stock-WordPress Plugin Check harness (`make plugin-check`).
#
# Installs the packaged free plugin (build/wporg/section-editor-kit/, or $ARTIFACT) into a throwaway
# stock WordPress (separate database, container paths /tmp/pcp-wp and /tmp/pcp-sek-core-check)
# inside the FREE php-cli container, activates it on a stock classic theme (twentytwentyone),
# runs a starter-install smoke, runs Plugin Check (passes A, A_repo, V, V_repo, K, K_repo),
# writes build/pcp-report.json on the host, and tears everything down. It never touches the
# dev site: no command runs against /var/www/html and nothing is written under site/.
#
# Usage:   bash scripts/plugin-check.sh            (or: make plugin-check [ARTIFACT=<path>])
# Input:   ARTIFACT  plugin tree to check; host path relative to the repo root or absolute.
#                    Default: build/wporg/section-editor-kit, the wporg channel's tree
#                    (`npm run release:free` builds it; plan decision P4), the only build
#                    wp.org's Plugin Check judges. Needs section-editor-kit.php at its root.
#                    It is only read (copied into the container), never modified.
#                    A github-channel build (build/github/section-editor-kit) always reports
#                    a severity-9 plugin_updater_detected ERROR in Pass A_repo for its
#                    `Update URI` header alone, so this gate is red on it by design.
# Needs:   the free stack up (`make up SITE=free`), host jq, wordpress.org egress from php-cli.
#
# Exit codes (mirrors scripts/check-package.mjs):
#   0  the gate is green: zero plugin_repo ERRORs on the artifact (Pass A-repo, Pass V-repo under
#      vendor/section-editor-kit/, Pass K-repo under src/), no artifact line in the debug log
#      during activation or the smoke, every smoke assertion passed, teardown succeeded.
#   1  the harness ran and the gate is red: a plugin_repo ERROR, an artifact line in the debug
#      log, a failed activation, or a failed smoke assertion. The last line names which.
#   2  the harness could not run: Docker/free stack unreachable, ARTIFACT missing or lacking
#      section-editor-kit.php, no wordpress.org egress, a download/install step failed, Plugin
#      Check output unparsable, the smoke could not drive the services, or teardown failed.
#      2 wins over 1.
#
# Passes (every one runs with --format=strict-json; the -repo runs add --categories=plugin_repo,
# because result items carry no category and the gate reads only the -repo runs):
#   A       artifact, static + runtime checks (--require=<plugin-check>/cli.php), no exclusions.
#   V       vendor-inclusive: Plugin Check skips vendor/ by default (Plugin_Request_Utility::
#           get_directories_to_ignore), so a throwaway mu-plugin drops `vendor` from the
#           wp_plugin_check_ignore_directories filter for V and V_repo only.
#           Expected item: V and V_repo each carry one first-party WARNING,
#           WordPress.NamingConventions.PrefixAllGlobals.InvalidPrefixPassed at
#           includes/AdminPages.php:1, the first file PHPCS processes ('The "sekeditor/theme"
#           prefix is not a valid ... prefix').
#           It is a Plugin Check 2.1.0 artefact, not a missing prefix. Prefix_Scanner.php splits
#           candidate names on `_` (with `-` and `\` folded to `_`), never on `/`, so the hooks
#           sekeditor/theme_directory and sekeditor/theme_uri yield the candidate
#           "sekeditor/theme". In V's vendor-inclusive pool it survives the subset pruning and
#           clears the threshold, and PHPCS rejects it as invalid. A and A_repo (the stock
#           reviewer view, vendor ignored) detect only "sekeditor" and stay clean. Every
#           PrefixAllGlobals item is a WARNING (Prefixing_Check.php forces it), so it never
#           touches the gate. The maker accepted it and kept the sekeditor/* hook convention
#           (psl-2-7 decision-1). Any other first-party PrefixAllGlobals item in any pass is real.
#   K       sek-core stub: the plugin_review_phpcs check runs plugin-review.xml, which carries its
#           own <exclude-pattern>*/vendor/*</exclude-pattern>, so V never runs it on vendor/.
#           K copies vendor/section-editor-kit/sek-core/src/ to /tmp/pcp-sek-core-check/src
#           (outside any vendor/ path) behind a stub plugin header and checks that directory.
# Gate = ERRORs in A_repo + ERRORs under vendor/section-editor-kit/ in V_repo + ERRORs under src/
# in K_repo. Third-party vendor/ items are counted, never gated.
#
# Secrets: the database root password is read inside the mysql container ($MYSQL_ROOT_PASSWORD,
# handed to the client as MYSQL_PWD); the harness user's password is random per run and travels
# on stdin only, never in an argument list. Containers are reached through compose SERVICE names.

set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

COMPOSE_FILE="$ROOT/docker/free-site/docker-compose.yml"
STOCK=/tmp/pcp-wp
STUB=/tmp/pcp-sek-core-check
HELP="$STOCK/pcp-h"
PLUGIN_DIR="$STOCK/wp-content/plugins/section-editor-kit"
PC_DIR="$STOCK/wp-content/plugins/plugin-check"
MU_FILE="$STOCK/wp-content/mu-plugins/pcp-allow-vendor.php"
LOG="$STOCK/wp-content/debug.log"
DB_NAME=wordpress_pcp
DB_USER=pcp_harness
THEME=twentytwentyone
FIELDS=file,line,column,type,code,message,docs
MARK_RE='section-editor-kit|SEKEditor\\|sekeditor_'

STATE_TOUCHED=0
HARNESS_MSG=""
GATE_REASONS=""
TEARDOWN_FAILED=""
WORK=""

dc() { docker compose -f "$COMPOSE_FILE" "$@"; }
cx() { dc exec -T -w /tmp php-cli "$@"; }
cxr() { dc exec -T -w /tmp --user root php-cli "$@"; }
wpx() { dc exec -T -w /tmp php-cli wp --path="$STOCK" "$@"; }
mysql_admin() { dc exec -T mysql sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot'; }
put() { cx sh -c 'cat > "$1"' _ "$1"; }
say() { printf '[plugin-check] %s\n' "$*"; }

die2() {
    HARNESS_MSG="$*"
    say "HARNESS ERROR: $*"
    exit 2
}

on_err() {
    local rc=$1 line=$2 cmd=$3
    trap - ERR
    HARNESS_MSG="unexpected failure (exit $rc) at scripts/plugin-check.sh:$line: $cmd"
    say "HARNESS ERROR: $HARNESS_MSG"
    exit 2
}

teardown() {
    set +e
    if [ "$STATE_TOUCHED" = 1 ]; then
        say "teardown: dropping database $DB_NAME and user $DB_USER, removing $STOCK and $STUB"
        printf '%s\n' "DROP DATABASE IF EXISTS $DB_NAME;" "DROP USER IF EXISTS '$DB_USER'@'%';" | mysql_admin >/dev/null 2>&1
        cxr rm -rf "$STOCK" >/dev/null 2>&1
        cxr rm -rf "$STUB" >/dev/null 2>&1
        # Verify from outside, one statement per resource so one failure cannot hide another.
        local out
        out="$(printf '%s\n' "SHOW DATABASES LIKE '$DB_NAME';" | mysql_admin 2>/dev/null)" || out="unreachable"
        [ -z "$out" ] || TEARDOWN_FAILED="$TEARDOWN_FAILED database:$DB_NAME"
        out="$(printf '%s\n' "SELECT user FROM mysql.user WHERE user='$DB_USER';" | mysql_admin 2>/dev/null)" || out="unreachable"
        [ -z "$out" ] || TEARDOWN_FAILED="$TEARDOWN_FAILED mysql-user:$DB_USER"
        if cx test -e "$STOCK" >/dev/null 2>&1; then TEARDOWN_FAILED="$TEARDOWN_FAILED path:$STOCK"; fi
        if cx test -e "$STUB" >/dev/null 2>&1; then TEARDOWN_FAILED="$TEARDOWN_FAILED path:$STUB"; fi
    fi
    if [ -n "$WORK" ] && [ -d "$WORK" ]; then rm -rf "$WORK" || TEARDOWN_FAILED="$TEARDOWN_FAILED host-scratch:$WORK"; fi
}

on_exit() {
    local rc=$?
    trap - EXIT ERR INT TERM
    set +e
    teardown
    if [ -n "$TEARDOWN_FAILED" ]; then
        say "TEARDOWN FAILED, left behind:$TEARDOWN_FAILED"
        [ -n "$HARNESS_MSG" ] || HARNESS_MSG="teardown failed, left behind:$TEARDOWN_FAILED"
        rc=2
    fi
    case "$rc" in
        0) say "exit=0 PASS: zero plugin_repo errors on the artifact, clean activation and smoke, teardown complete" ;;
        1) say "exit=1 FAIL: $GATE_REASONS" ;;
        *) say "exit=$rc HARNESS FAILED: ${HARNESS_MSG:-interrupted}" ; rc=2 ;;
    esac
    exit "$rc"
}

trap 'on_err $? $LINENO "$BASH_COMMAND"' ERR
trap on_exit EXIT
trap 'HARNESS_MSG="interrupted"; exit 2' INT TERM

WORK="$(mktemp -d)"

# ---------------------------------------------------------------------------------------------
# Preflight: nothing here changes any state.
# ---------------------------------------------------------------------------------------------
command -v jq >/dev/null 2>&1 || die2 "host jq not found"
command -v docker >/dev/null 2>&1 || die2 "docker not found"

ART_IN="${ARTIFACT:-build/wporg/section-editor-kit}"
case "$ART_IN" in /*) ART="$ART_IN" ;; *) ART="$ROOT/$ART_IN" ;; esac
[ -d "$ART" ] || die2 "ARTIFACT directory not found: $ART_IN"
[ -f "$ART/section-editor-kit.php" ] || die2 "ARTIFACT lacks section-editor-kit.php at its root: $ART_IN"
ART="$(cd "$ART" && pwd)"
ART_FILES="$(find "$ART" -type f | wc -l | tr -d ' ')"
ART_VERSION="$(sed -n 's/^[[:space:]*]*Version:[[:space:]]*//p' "$ART/section-editor-kit.php" | head -1 | tr -d '\r ')"
[ -n "$ART_VERSION" ] || die2 "could not read the Version: header of $ART/section-editor-kit.php"

# Versions are derived, never typed. The host reads the pins so no command touches /var/www/html.
WP_PIN="$(sed -n "s/^\\\$wp_version = '\\(.*\\)';/\\1/p" "$ROOT/site/web/wp/wp-includes/version.php" | head -1)"
[[ "$WP_PIN" =~ ^[0-9]+\.[0-9]+(\.[0-9]+)?$ ]] || die2 "could not derive the pinned WordPress version from site/web/wp/wp-includes/version.php (got '$WP_PIN')"
PC_PIN="$(jq -r '.["require-dev"]["wpackagist-plugin/plugin-check"] // empty' "$ROOT/site/composer.json")"
[[ "$PC_PIN" =~ ^[0-9]+\.[0-9]+(\.[0-9]+)?$ ]] || die2 "could not derive an exact plugin-check pin from site/composer.json require-dev (got '$PC_PIN')"

RUNNING="$(dc ps --status running --services 2>/dev/null)" || die2 "docker compose unreachable for docker/free-site (run: make up SITE=free)"
for svc in php-cli mysql; do
    printf '%s\n' "$RUNNING" | { while IFS= read -r l; do [ "$l" = "$svc" ] && exit 0; done; exit 1; } \
        || die2 "free stack service '$svc' is not running (run: make up SITE=free)"
done

API_JSON="$(cx curl -fsS --max-time 20 https://api.wordpress.org/core/version-check/1.7/ 2>/dev/null)" \
    || die2 "no wordpress.org egress from the php-cli container (api.wordpress.org unreachable)"
WP_LATEST="$(printf '%s' "$API_JSON" | jq -r '.offers[0].current // empty')"
[ -n "$WP_LATEST" ] || die2 "wordpress.org version-check response carried no offers[0].current"
WP_LATEST_MM="$(printf '%s' "$WP_LATEST" | sed -E 's/^([0-9]+\.[0-9]+).*/\1/')"
TESTED_UPTO="$(sed -n 's/^Tested up to:[[:space:]]*//p' "$ART/readme.txt" 2>/dev/null | head -1 | tr -d '\r ')"
CURRENCY_NEWER=false
if [ -n "$TESTED_UPTO" ] && [ "$TESTED_UPTO" != "$WP_LATEST_MM" ] \
    && [ "$(printf '%s\n%s\n' "$TESTED_UPTO" "$WP_LATEST_MM" | sort -V | tail -1)" = "$WP_LATEST_MM" ]; then
    CURRENCY_NEWER=true
fi
WP_MATCH=false
[ "$WP_PIN" = "$WP_LATEST" ] && WP_MATCH=true

say "artifact: $ART ($ART_FILES files, Version $ART_VERSION)"
say "WordPress pinned $WP_PIN, latest offer $WP_LATEST (latest major.minor $WP_LATEST_MM, readme Tested up to '$TESTED_UPTO'); Plugin Check pin $PC_PIN"
if [ "$CURRENCY_NEWER" = true ]; then
    say "!!! CURRENCY: latest WordPress major.minor $WP_LATEST_MM is newer than the readme's Tested up to $TESTED_UPTO (B043 outdated_tested_upto_header returns)"
fi

# ---------------------------------------------------------------------------------------------
# Pre-run sweep (idempotence after a killed run). Exact names only: the mysql service is shared.
# ---------------------------------------------------------------------------------------------
STATE_TOUCHED=1
say "pre-run sweep: DROP DATABASE IF EXISTS $DB_NAME, DROP USER IF EXISTS '$DB_USER'@'%', rm -rf $STOCK $STUB"
LEFT_DB="$(printf '%s\n' "SHOW DATABASES LIKE '$DB_NAME';" | mysql_admin)"
[ -z "$LEFT_DB" ] || say "pre-run sweep: removing leftover database $DB_NAME"
LEFT_USER="$(printf '%s\n' "SELECT user FROM mysql.user WHERE user='$DB_USER';" | mysql_admin)"
[ -z "$LEFT_USER" ] || say "pre-run sweep: removing leftover user $DB_USER"
printf '%s\n' "DROP DATABASE IF EXISTS $DB_NAME;" "DROP USER IF EXISTS '$DB_USER'@'%';" | mysql_admin
for p in "$STOCK" "$STUB"; do
    if cx test -e "$p"; then say "pre-run sweep: removing leftover $p"; fi
    cxr rm -rf "$p"
done

# ---------------------------------------------------------------------------------------------
# The disposable install.
# ---------------------------------------------------------------------------------------------
DB_PASS="$(head -c 48 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | cut -c1-32)"
ADMIN_PASS="$(head -c 48 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | cut -c1-32)"
[ "${#DB_PASS}" -ge 24 ] && [ "${#ADMIN_PASS}" -ge 24 ] || die2 "random password generation failed"

say "creating database $DB_NAME and user $DB_USER (random password, grants on $DB_NAME.* only)"
printf '%s\n' \
    "CREATE DATABASE $DB_NAME;" \
    "CREATE USER '$DB_USER'@'%' IDENTIFIED BY '$DB_PASS';" \
    "GRANT ALL ON $DB_NAME.* TO '$DB_USER'@'%';" \
    "FLUSH PRIVILEGES;" | mysql_admin

say "wp core download $WP_PIN into $STOCK"
wpx core download --version="$WP_PIN" --locale=en_US >"$WORK/core-download.log" 2>&1 \
    || { cat "$WORK/core-download.log"; die2 "wp core download $WP_PIN failed"; }
cx mkdir -p "$HELP" || die2 "could not create helper dir $HELP"

printf '%s\n' "$DB_PASS" | wpx config create --dbname="$DB_NAME" --dbuser="$DB_USER" --dbhost=mysql --prompt=dbpass \
    >"$WORK/config-create.log" 2>&1 || { cat "$WORK/config-create.log"; die2 "wp config create failed"; }
wpx config set WP_DEBUG true --raw >/dev/null
wpx config set WP_DEBUG_LOG "$LOG" >/dev/null
wpx config set WP_DEBUG_DISPLAY false --raw >/dev/null
printf '%s\n' "$ADMIN_PASS" | wpx core install --url=http://pcp.invalid --title="PCP harness" --admin_user=pcpadmin \
    --admin_email=admin@pcp.invalid --prompt=admin_password --skip-email >"$WORK/core-install.log" 2>&1 \
    || { cat "$WORK/core-install.log"; die2 "wp core install failed"; }

wpx theme install "$THEME" --activate >"$WORK/theme.log" 2>&1 || { cat "$WORK/theme.log"; die2 "wp theme install $THEME failed"; }
THEME_VERSION="$(wpx theme get "$THEME" --field=version)"
wpx plugin install plugin-check --version="$PC_PIN" --activate >"$WORK/pc-install.log" 2>&1 \
    || { cat "$WORK/pc-install.log"; die2 "wp plugin install plugin-check $PC_PIN failed"; }

say "copying the artifact into $PLUGIN_DIR"
cx mkdir -p "$PLUGIN_DIR"
dc cp "$ART/." "php-cli:$PLUGIN_DIR" >/dev/null 2>&1 || die2 "docker compose cp of the artifact failed"
cxr chown -R 1000:1000 "$PLUGIN_DIR" || die2 "chown of the copied artifact failed"
cx test -f "$PLUGIN_DIR/section-editor-kit.php" || die2 "copy check: section-editor-kit.php missing inside the container"
CT_FILES="$(cx sh -c 'find "$1" -type f | wc -l' _ "$PLUGIN_DIR" | tr -d ' \r')"
[ "$CT_FILES" = "$ART_FILES" ] || die2 "copy check: container has $CT_FILES files, host artifact has $ART_FILES"
INSTALLED_VERSION="$(wpx plugin get section-editor-kit --field=version)"
[ "$INSTALLED_VERSION" = "$ART_VERSION" ] || die2 "wp plugin list shows version '$INSTALLED_VERSION', artifact header says '$ART_VERSION'"

# ---------------------------------------------------------------------------------------------
# Helper files (embedded; removed with $STOCK by teardown).
# ---------------------------------------------------------------------------------------------
put "$HELP/parse.php" <<'PHP'
<?php
// Usage: php parse.php <raw-in> <json-out>. Slices the first "[{" (or "No errors found" -> []).
$raw = (string) file_get_contents($argv[1]);
$arr = null;
$pos = strpos($raw, '[{');
if ($pos !== false) {
    $rest = substr($raw, $pos);
    $eol = strpos($rest, "\n");
    $candidates = $eol === false ? [$rest] : [substr($rest, 0, $eol), $rest];
    foreach ($candidates as $c) {
        $dec = json_decode(trim($c), true);
        if (is_array($dec)) { $arr = $dec; break; }
    }
} elseif (strpos($raw, 'No errors found') !== false || trim($raw) === '[]') {
    $arr = [];
}
if ($arr === null) { fwrite(STDERR, "unparsable Plugin Check output\n"); exit(1); }
file_put_contents($argv[2], json_encode(array_values($arr), JSON_UNESCAPED_SLASHES));
PHP

put "$HELP/stub.php" <<'PHP'
<?php
/**
 * Plugin Name: SEK Core Check Stub
 * Version: 1.0.0
 */
PHP

put "$HELP/pcp-allow-vendor.php" <<'PHP'
<?php
/**
 * Throwaway harness mu-plugin: let Plugin Check scan vendor/ (Passes V and V_repo only).
 */
add_filter(
    'wp_plugin_check_ignore_directories',
    static function ($dirs) {
        return array_values(array_diff((array) $dirs, ['vendor']));
    }
);
PHP

put "$HELP/smoke.php" <<'PHP'
<?php
// Starter-install smoke: drives the services the admin_post_sekeditor_install_starter /
// admin_post_sekeditor_remove_starter handlers drive, in the handlers' own order, constructed with the
// same inputs sekeditor_bootstrap() uses. Run with `wp eval-file`.
function pcp_line(string $status, string $name, string $detail = ''): void
{
    echo 'SMOKE ', $status, ' ', $name, ($detail !== '' ? ' :: ' . $detail : ''), "\n";
}
function pcp_check(string $name, bool $ok, string $detail = ''): bool
{
    pcp_line($ok ? 'PASS' : 'FAIL', $name, $detail);
    return $ok;
}
function pcp_snapshot(string $dir): array
{
    $out = [];
    if (!is_dir($dir)) {
        return $out;
    }
    $it = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS),
        RecursiveIteratorIterator::SELF_FIRST
    );
    foreach ($it as $f) {
        $rel = substr($f->getPathname(), strlen($dir) + 1);
        $out[$rel] = $f->isDir() ? 'dir' : sha1_file($f->getPathname());
    }
    ksort($out);
    return $out;
}

wp_set_current_user(1);
require_once ABSPATH . 'wp-admin/includes/file.php';

// Runtime proof that the --no-dev vendor/ and the materialised sek-core load on stock WordPress.
pcp_check('autoload-sek-class', class_exists(\SEKEditor\StarterInstaller::class));
pcp_check('autoload-sek-core-trait', trait_exists(\SEKEditor\Core\Support\ArrayRegistry::class), 'SEKEditor\\Core\\Support\\ArrayRegistry');
pcp_check('autoload-sek-core-class', class_exists(\SEKEditor\Core\ValueObjects\FieldTypeImpl::class), 'SEKEditor\\Core\\ValueObjects\\FieldTypeImpl');
pcp_check('autoload-symfony-yaml', class_exists(\Symfony\Component\Yaml\Yaml::class));
pcp_check('autoload-opis-json-schema', class_exists(\Opis\JsonSchema\Validator::class));
pcp_check('bootstrap-ran', function_exists('sekeditor') && function_exists('sekeditor_render_sections'));

$themeDir = apply_filters('sekeditor/theme_directory', get_template_directory());
$method = get_filesystem_method([], $themeDir, true);
if ($method !== 'direct') {
    pcp_line('HARNESSFAIL', 'filesystem-method', 'get_filesystem_method() returned "' . $method . '" for ' . $themeDir);
    exit(0);
}
pcp_check('theme-is-classic', !is_file($themeDir . '/templates/index.html'), basename($themeDir));

$configLoader = new \SEKEditor\ConfigLoader($themeDir);
$demoImporter = new \SEKEditor\DemoImporter($configLoader);
$starterInstaller = new \SEKEditor\StarterInstaller($themeDir, SEKEDITOR_PLUGIN_DIR . 'starter', get_stylesheet_directory());

$before = pcp_snapshot($themeDir);
$plan = $starterInstaller->plan();
pcp_check('plan-has-no-blockers', $plan['blockers'] === [], json_encode($plan['blockers']));
pcp_check('not-installed-before', !$starterInstaller->isInstalled());

// handleInstallStarter order: install(), import(starter), pageId(), recordPageId().
$result = $starterInstaller->install(false);
pcp_check('install-ok', !empty($result['ok']), json_encode($result));
$written = (array) ($result['written'] ?? []);
pcp_check('install-wrote-files', count($written) > 0, count($written) . ' files');
$missing = [];
foreach ($plan['items'] as $item) {
    if (isset($item['path']) && in_array($item['type'], ['config', 'section', 'post-type', 'page-template'], true)) {
        if (!is_file($themeDir . '/' . $item['path'])) {
            $missing[] = $item['path'];
        }
    }
}
pcp_check('install-planned-files-in-theme-dir', $missing === [], $missing === [] ? 'all planned files present' : implode(',', $missing));
pcp_check('install-recorded', $starterInstaller->isInstalled());

$starter = \SEKEditor\DemoDescriptor::starter();
$pageId = 0;
try {
    $demoImporter->import($starter);
    $pageId = $demoImporter->pageId($starter);
} catch (\Throwable $e) {
    pcp_line('FAIL', 'demo-import', get_class($e) . ': ' . $e->getMessage());
}
$page = $pageId > 0 ? get_post($pageId) : null;
pcp_check('demo-page-created', $page instanceof WP_Post && $page->post_type === 'page', 'page id ' . $pageId);
pcp_check(
    'demo-page-marked-starter',
    $pageId > 0 && get_post_meta($pageId, '_sekeditor_demo_content', true) === $starter->markerValue,
    'marker ' . $starter->markerValue
);
if ($pageId > 0) {
    $starterInstaller->recordPageId($pageId);
}
$manifest = $starterInstaller->manifest();
pcp_check('manifest-page-id', is_array($manifest) && (int) ($manifest['pageId'] ?? 0) === $pageId);

// handleRemoveStarter order: uninstall(), then DemoImporter::remove(starter).
$undone = $starterInstaller->uninstall();
pcp_check('uninstall-ok', !empty($undone['ok']), json_encode($undone));
$removed = $demoImporter->remove($starter);
pcp_check('remove-deleted-page', in_array($pageId, array_map('intval', (array) ($removed['pages'] ?? [])), true), json_encode($removed['pages'] ?? []));
pcp_check('demo-page-gone', $pageId > 0 && !get_post($pageId));
$leftover = get_posts([
    'post_type' => 'any',
    'post_status' => 'any',
    'posts_per_page' => -1,
    'fields' => 'ids',
    'meta_key' => '_sekeditor_demo_content', // phpcs:ignore WordPress.DB.SlowDBQuery
    'meta_value' => $starter->markerValue, // phpcs:ignore WordPress.DB.SlowDBQuery
]);
pcp_check('no-starter-marked-entities-left', $leftover === [], json_encode($leftover));
pcp_check('theme-dir-restored', pcp_snapshot($themeDir) === $before);
pcp_check('install-record-cleared', !$starterInstaller->isInstalled());
pcp_line('DONE', 'smoke-complete');
PHP

# ---------------------------------------------------------------------------------------------
# Activation (debug stays on for this step and the smoke only).
# ---------------------------------------------------------------------------------------------
# </dev/null on both: classify() feeds a loop from a file, and an exec -T call would swallow it.
read_log() { cx sh -c 'cat "$1" 2>/dev/null || true' _ "$LOG" </dev/null | tr -d '\r'; }
truncate_log() { cx sh -c ': > "$1"' _ "$LOG" </dev/null; }
strip_ts() { local s=$1; s="${s#\[*\] }"; printf '%s' "$s"; }

declare -A BASE_SET=()
declare -A DEAC_SET=()
DEAC_LOADED=0

load_deactivated_set() {
    [ "$DEAC_LOADED" = 0 ] || return 0
    DEAC_LOADED=1
    say "evidence run: same wp-cli call with the artifact deactivated"
    # </dev/null: classify() feeds its loop from a file, and an exec -T call would swallow it.
    wpx plugin deactivate section-editor-kit >/dev/null 2>&1 </dev/null || true
    truncate_log
    wpx option get blogname >/dev/null 2>&1 </dev/null || true
    local l
    while IFS= read -r l; do
        [ -n "$l" ] || continue
        DEAC_SET["$(strip_ts "$l")"]=1
    done < <(read_log)
    wpx plugin activate section-editor-kit >/dev/null 2>&1 </dev/null || true
    truncate_log
}

# classify <label> : reads $WORK/<label>.log, writes $WORK/<label>.artifact and $WORK/<label>.env
classify() {
    local label=$1 l s
    : >"$WORK/$label.artifact"
    : >"$WORK/$label.env"
    while IFS= read -r l; do
        [ -n "$l" ] || continue
        s="$(strip_ts "$l")"
        if [[ "$s" =~ $MARK_RE ]]; then
            printf '%s\n' "$l" >>"$WORK/$label.artifact"
        elif [ -n "${BASE_SET[$s]+x}" ]; then
            printf '%s\n' "$l" >>"$WORK/$label.env"
        else
            load_deactivated_set
            if [ -n "${DEAC_SET[$s]+x}" ]; then
                printf '%s\n' "$l  [environment: also logged with the artifact deactivated]" >>"$WORK/$label.env"
            else
                printf '%s\n' "$l" >>"$WORK/$label.artifact"
            fi
        fi
    done <"$WORK/$label.log"
}

say "environment baseline (Plugin Check and theme active, artifact not yet active)"
wpx option get blogname >/dev/null 2>&1 || true
read_log >"$WORK/baseline.log"
while IFS= read -r l; do
    [ -n "$l" ] || continue
    BASE_SET["$(strip_ts "$l")"]=1
done <"$WORK/baseline.log"
truncate_log

say "wp plugin activate section-editor-kit"
ACT_RC=0
wpx plugin activate section-editor-kit >"$WORK/activation.out" 2>&1 || ACT_RC=$?
read_log >"$WORK/activation.log"
classify activation
cat "$WORK/activation.out"
ACT_ART="$(wc -l <"$WORK/activation.artifact" | tr -d ' ')"
add_reason() { GATE_REASONS="${GATE_REASONS:+$GATE_REASONS; }$*"; }
[ "$ACT_RC" = 0 ] || add_reason "activation failed (exit $ACT_RC): $(head -c 300 "$WORK/activation.out" | tr '\n' ' ')"
[ "$ACT_ART" = 0 ] || add_reason "$ACT_ART artifact line(s) in the debug log during activation"

# ---------------------------------------------------------------------------------------------
# Starter-install smoke.
# ---------------------------------------------------------------------------------------------
SMOKE_FAILS=0
SMOKE_ART=0
: >"$WORK/smoke.out"
: >"$WORK/smoke.log"
: >"$WORK/smoke.artifact"
: >"$WORK/smoke.env"
if [ "$ACT_RC" = 0 ]; then
    say "starter-install smoke"
    truncate_log
    SMOKE_RC=0
    wpx eval-file "$HELP/smoke.php" >"$WORK/smoke.out" 2>&1 || SMOKE_RC=$?
    read_log >"$WORK/smoke.log"
    classify smoke
    cat "$WORK/smoke.out"
    if [ -n "$(sed -n '/^SMOKE HARNESSFAIL /p' "$WORK/smoke.out")" ]; then
        die2 "smoke could not drive the services: $(sed -n 's/^SMOKE HARNESSFAIL //p' "$WORK/smoke.out" | head -1)"
    fi
    SMOKE_FAILS="$(sed -n '/^SMOKE FAIL /p' "$WORK/smoke.out" | wc -l | tr -d ' ')"
    SMOKE_ART="$(wc -l <"$WORK/smoke.artifact" | tr -d ' ')"
    if [ -z "$(sed -n '/^SMOKE DONE /p' "$WORK/smoke.out")" ]; then
        SMOKE_FAILS=$((SMOKE_FAILS + 1))
        add_reason "smoke did not complete (wp eval-file exit $SMOKE_RC): $(tail -c 300 "$WORK/smoke.out" | tr '\n' ' ')"
    fi
    [ "$SMOKE_FAILS" = 0 ] || add_reason "$SMOKE_FAILS smoke assertion(s) failed"
    [ "$SMOKE_ART" = 0 ] || add_reason "$SMOKE_ART artifact line(s) in the debug log during the smoke"
else
    printf '%s\n' "SMOKE SKIPPED :: the artifact did not activate" >"$WORK/smoke.out"
fi

# ---------------------------------------------------------------------------------------------
# Plugin Check passes under reviewer-faithful conditions (production, WP_DEBUG off).
# ---------------------------------------------------------------------------------------------
wpx config set WP_DEBUG false --raw >/dev/null
ENV_PROBE="$(wpx eval 'echo wp_get_environment_type(), " ", (int) WP_DEBUG;' 2>/dev/null | tail -1 | tr -d '\r')"
[ "$ENV_PROBE" = "production 0" ] || die2 "check environment is '$ENV_PROBE', expected 'production 0'"
say "check environment: $ENV_PROBE"

: >"$WORK/commands.tsv"
run_pass() {
    local name=$1
    shift
    printf '%s\t%s\n' "$name" "$*" >>"$WORK/commands.tsv"
    say "pass $name"
    dc exec -T -w /tmp -e PCP_STOCK="$STOCK" -e PCP_H="$HELP" php-cli sh -c \
        'n=$1; shift; wp --path="$PCP_STOCK" "$@" > "$PCP_H/$n.raw" 2> "$PCP_H/$n.err"; echo $? > "$PCP_H/$n.rc"' _ "$name" "$@"
    cx php "$HELP/parse.php" "$HELP/$name.raw" "$HELP/$name.json" \
        || { cx sh -c 'head -c 600 "$1"; head -c 600 "$2"' _ "$HELP/$name.raw" "$HELP/$name.err"; die2 "Plugin Check produced unparsable output for pass $name"; }
}

PC_ARGS_A=(plugin check section-editor-kit --format=strict-json --fields="$FIELDS" --require="$PC_DIR/cli.php")
PC_ARGS_K=(plugin check "$STUB" --slug=section-editor-kit --format=strict-json --fields="$FIELDS")

run_pass A "${PC_ARGS_A[@]}"
run_pass A_repo "${PC_ARGS_A[@]}" --categories=plugin_repo

cx mkdir -p "$(dirname "$MU_FILE")"
cx cp "$HELP/pcp-allow-vendor.php" "$MU_FILE"
run_pass V "${PC_ARGS_A[@]}"
run_pass V_repo "${PC_ARGS_A[@]}" --categories=plugin_repo
cx rm -f "$MU_FILE"
if cx test -e "$MU_FILE"; then die2 "the vendor mu-plugin is still present after Pass V_repo"; fi

say "building the sek-core stub in $STUB"
cx sh -c 'set -e; mkdir -p "$1/src"; cp -r "$2/vendor/section-editor-kit/sek-core/src/." "$1/src/"; cp "$3" "$1/sek-core-check.php"' \
    _ "$STUB" "$PLUGIN_DIR" "$HELP/stub.php" || die2 "could not copy vendor/section-editor-kit/sek-core/src from the artifact into the stub"
run_pass K "${PC_ARGS_K[@]}"
run_pass K_repo "${PC_ARGS_K[@]}" --categories=plugin_repo

# ---------------------------------------------------------------------------------------------
# The report, written inside the container and copied out.
# ---------------------------------------------------------------------------------------------
put "$HELP/report.php" <<'PHP'
<?php
// Usage: php report.php <helper-dir>. Reads meta.json, <pass>.json and the log files; writes
// report.json, summary.txt and verdict.txt into the helper dir.
$h = $argv[1];
$meta = json_decode((string) file_get_contents("$h/meta.json"), true);
$stockPlugin = $meta['paths']['plugin'] . '/';
$stubRoot = $meta['paths']['stub'] . '/';
$lines = static function (string $f): array {
    return is_file($f) ? array_values(array_filter(array_map('rtrim', file($f)), static fn($l) => $l !== '')) : [];
};
$keys = ['A', 'A_repo', 'V', 'V_repo', 'K', 'K_repo'];
$passes = [];
$counts = [];
$forms = [];
foreach ($keys as $k) {
    $passes[$k] = json_decode((string) file_get_contents("$h/$k.json"), true) ?: [];
    $c = ['ERROR' => 0, 'WARNING' => 0, 'total' => 0];
    foreach ($passes[$k] as $it) {
        $t = (string) ($it['type'] ?? '');
        $c[$t] = ($c[$t] ?? 0) + 1;
        $c['total']++;
    }
    $counts[$k] = $c;
    $form = 'empty';
    foreach ($passes[$k] as $it) {
        $f = (string) ($it['file'] ?? '');
        if ($f !== '') { $form = $f[0] === '/' ? 'absolute' : 'relative'; break; }
    }
    $forms[$k] = $form;
}
$rel = static function (array $it, string $root): string {
    $f = (string) ($it['file'] ?? '');
    if (strpos($f, $root) === 0) {
        $f = substr($f, strlen($root));
    }
    return strpos($f, './') === 0 ? substr($f, 2) : $f;
};
$under = static function (array $items, string $root, string $prefix, ?string $type) use ($rel): array {
    $out = [];
    foreach ($items as $it) {
        if ($type !== null && ($it['type'] ?? '') !== $type) { continue; }
        if (strpos($rel($it, $root), $prefix) === 0) { $out[] = $it; }
    }
    return $out;
};
$gateA = array_values(array_filter($passes['A_repo'], static fn($it) => ($it['type'] ?? '') === 'ERROR'));
$gateV = $under($passes['V_repo'], $stockPlugin, 'vendor/section-editor-kit/', 'ERROR');
$gateK = $under($passes['K_repo'], $stubRoot, 'src/', 'ERROR');
$third = 0;
$thirdRepo = 0;
foreach ($passes['V'] as $it) {
    $r = $rel($it, $stockPlugin);
    if (strpos($r, 'vendor/') === 0 && strpos($r, 'vendor/section-editor-kit/') !== 0) { $third++; }
}
foreach ($passes['V_repo'] as $it) {
    $r = $rel($it, $stockPlugin);
    if (strpos($r, 'vendor/') === 0 && strpos($r, 'vendor/section-editor-kit/') !== 0) { $thirdRepo++; }
}
$ignored = [];
foreach (['K', 'K_repo'] as $k) {
    foreach ($passes[$k] as $it) {
        if (strpos($rel($it, $stubRoot), 'src/') === 0) { continue; }
        $key = ($it['file'] ?? '') . '|' . ($it['code'] ?? '') . '|' . ($it['type'] ?? '');
        $ignored[$key] = ['file' => $it['file'] ?? '', 'type' => $it['type'] ?? '', 'code' => $it['code'] ?? ''];
    }
}
$reasons = [];
if ($gateA) { $reasons[] = count($gateA) . ' plugin_repo ERROR(s) on the artifact (Pass A-repo)'; }
if ($gateV) { $reasons[] = count($gateV) . ' plugin_repo ERROR(s) under vendor/section-editor-kit/ (Pass V-repo)'; }
if ($gateK) { $reasons[] = count($gateK) . ' plugin_repo ERROR(s) under src/ of the sek-core stub (Pass K-repo)'; }
if ($meta['activation']['exit_code'] !== 0) { $reasons[] = 'activation failed (exit ' . $meta['activation']['exit_code'] . ')'; }
if (count($lines("$h/activation.artifact")) > 0) { $reasons[] = 'artifact line(s) in the debug log during activation'; }
if (count($lines("$h/smoke.artifact")) > 0) { $reasons[] = 'artifact line(s) in the debug log during the smoke'; }
if ($meta['smoke']['failures'] > 0) { $reasons[] = $meta['smoke']['failures'] . ' smoke failure(s)'; }
$result = $reasons ? 'fail' : 'pass';

$cmds = [];
foreach ($lines("$h/commands.tsv") as $l) {
    [$n, $a] = explode("\t", $l, 2) + [1 => ''];
    $cmds[$n] = array_merge(['wp', '--path=' . $meta['paths']['stock']], $a === '' ? [] : explode(' ', $a));
}
$report = [
    'generated_at' => gmdate('c'),
    'artifact' => $meta['artifact'],
    'wordpress' => $meta['wordpress'],
    'plugin_check_version' => $meta['plugin_check_version'],
    'theme' => $meta['theme'],
    'check_environment' => $meta['check_environment'],
    'path_forms' => $forms,
    'commands' => $cmds,
    'activation' => [
        'exit_code' => $meta['activation']['exit_code'],
        'baseline_log_lines' => $lines("$h/baseline.log"),
        'debug_log_lines' => $lines("$h/activation.log"),
        'artifact_lines' => $lines("$h/activation.artifact"),
        'environment_lines' => $lines("$h/activation.env"),
    ],
    'smoke' => [
        'assertion_lines' => $lines("$h/smoke.out"),
        'debug_log_lines' => $lines("$h/smoke.log"),
        'artifact_lines' => $lines("$h/smoke.artifact"),
        'environment_lines' => $lines("$h/smoke.env"),
    ],
    'passes' => $passes,
    'pass_counts' => $counts,
    'pass_k_ignored' => array_values($ignored),
    'gate' => [
        'plugin_repo_errors' => ['count' => count($gateA), 'items' => $gateA],
        'sek_core_plugin_repo_errors' => ['count' => count($gateV), 'items' => $gateV],
        'sek_core_stub_plugin_repo_errors' => ['count' => count($gateK), 'items' => $gateK],
        'third_party_vendor_items' => $third,
        'third_party_vendor_items_plugin_repo' => $thirdRepo,
        'result' => $result,
        'reasons' => $reasons,
    ],
];
file_put_contents("$h/report.json", json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));

$s = [];
foreach ($keys as $k) {
    $c = $counts[$k];
    $s[] = sprintf('pass %-7s ERROR %-4d WARNING %-4d total %-4d (path form: %s)', $k, $c['ERROR'], $c['WARNING'], $c['total'], $forms[$k]);
}
$s[] = sprintf('gate: plugin_repo_errors=%d sek_core_plugin_repo_errors=%d sek_core_stub_plugin_repo_errors=%d third_party_vendor_items=%d (V) / %d (V_repo)', count($gateA), count($gateV), count($gateK), $third, $thirdRepo);
$s[] = 'gate result: ' . $result . ($reasons ? ' (' . implode('; ', $reasons) . ')' : '');
file_put_contents("$h/summary.txt", implode("\n", $s) . "\n");
file_put_contents("$h/verdict.txt", "result=$result\nreasons=" . implode('; ', $reasons) . "\n");
PHP

for f in baseline.log activation.log activation.artifact activation.env smoke.out smoke.log smoke.artifact smoke.env commands.tsv; do
    put "$HELP/$f" <"$WORK/$f"
done

jq -n \
    --arg art "$ART_IN" --argjson files "$ART_FILES" --arg ver "$ART_VERSION" \
    --arg pin "$WP_PIN" --arg latest "$WP_LATEST" --argjson match "$WP_MATCH" \
    --arg mm "$WP_LATEST_MM" --arg tested "$TESTED_UPTO" --argjson newer "$CURRENCY_NEWER" \
    --arg pc "$PC_PIN" --arg theme "$THEME" --arg themever "$THEME_VERSION" --arg env "$ENV_PROBE" \
    --argjson actrc "$ACT_RC" --argjson smokefails "$SMOKE_FAILS" \
    --arg stock "$STOCK" --arg plugin "$PLUGIN_DIR" --arg stub "$STUB" \
    '{
      artifact: {path: $art, file_count: $files, version: $ver},
      wordpress: {pinned: $pin, latest_offer: $latest, pinned_matches_latest: $match,
                  latest_major_minor: $mm, readme_tested_up_to: $tested,
                  latest_major_minor_newer_than_tested_up_to: $newer},
      plugin_check_version: $pc,
      theme: {slug: $theme, version: $themever},
      check_environment: {probe: $env, environment_type: ($env | split(" ")[0]), wp_debug: ($env | split(" ")[1])},
      activation: {exit_code: $actrc},
      smoke: {failures: $smokefails},
      paths: {stock: $stock, plugin: $plugin, stub: $stub}
    }' | put "$HELP/meta.json"

cx php "$HELP/report.php" "$HELP" || die2 "report assembly failed"
cx cat "$HELP/summary.txt"
mkdir -p "$ROOT/build"
dc cp "php-cli:$HELP/report.json" "$WORK/report.json" >/dev/null 2>&1 || die2 "could not copy the report out of the container"
cp "$WORK/report.json" "$ROOT/build/pcp-report.json"
say "report: build/pcp-report.json"

VERDICT="$(cx cat "$HELP/verdict.txt" | tr -d '\r')"
if [ "$(printf '%s\n' "$VERDICT" | sed -n 's/^result=//p')" != "pass" ]; then
    LOCAL_DETAIL="$GATE_REASONS"
    GATE_REASONS="$(printf '%s\n' "$VERDICT" | sed -n 's/^reasons=//p')"
    [ -z "$LOCAL_DETAIL" ] || GATE_REASONS="$GATE_REASONS [detail: $LOCAL_DETAIL]"
    exit 1
fi
exit 0
